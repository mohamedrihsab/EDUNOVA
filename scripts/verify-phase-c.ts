import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  AUDIO_LANGUAGES,
  audioGuide,
  inferDirForLang,
  splitIntoSentences,
} from '../src/services/audioGuideService.ts';

function assert(cond: unknown, msg: string) {
  if (!cond) {
    console.error(`FAIL: ${msg}`);
    process.exit(1);
  }
  console.log(`PASS: ${msg}`);
}

function collectSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      out.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

console.log('=== Phase C Verification: Auth Header + Universal Audio & Visual Guide ===');

// 1. Supported languages & RTL inference
assert(AUDIO_LANGUAGES.length === 4, 'Supports 4 audio languages (EN, ML, HI, AR)');
assert(inferDirForLang('ar-SA') === 'rtl', 'Arabic language infers RTL direction');
assert(inferDirForLang('en-IN') === 'ltr', 'English infers LTR direction');
assert(inferDirForLang('ml-IN') === 'ltr', 'Malayalam infers LTR direction');
assert(inferDirForLang('hi-IN') === 'ltr', 'Hindi infers LTR direction');

// 2. Multilingual sentence segmentation
const enSents = splitIntoSentences('Hello friend! Let us count to ten. Are you ready?', 'en-IN');
assert(enSents.length === 3, `English split into 3 sentences (got ${enSents.length})`);

const hiSents = splitIntoSentences('नमस्ते दोस्त। आज हम गिनती सीखेंगे। क्या आप तैयार हैं?', 'hi-IN');
assert(hiSents.length === 3, `Hindi danda split into 3 sentences (got ${hiSents.length})`);

const arSents = splitIntoSentences('مرحبا يا صديقي! كيف حالك؟ هيا نتعلم.', 'ar-SA');
assert(arSents.length === 3, `Arabic punctuation split into 3 sentences (got ${arSents.length})`);

const mlSents = splitIntoSentences('നമസ്കാരം കൂട്ടുകാരേ! ഇന്ന് നമ്മൾ അക്ഷരങ്ങൾ പഠിക്കാം.', 'ml-IN');
assert(mlSents.length === 2, `Malayalam split into 2 sentences (got ${mlSents.length})`);

// 3. Headless AudioGuideEngine lifecycle (visual_timer fallback when Speech API is absent)
audioGuide.stop();
audioGuide.setMuted(false);
audioGuide.setAutoRead(false);
audioGuide.setRate(0.95);

// Auto-triggered speech must respect autoRead=false
audioGuide.speak('Should not auto-play.', 'en-IN', { id: 'auto-1', autoTriggered: true });
assert(!audioGuide.getState().speaking, 'Auto-triggered speak respects autoRead=false');

// Manual speech enters visual_timer fallback cleanly in headless env
audioGuide.speak('First sentence. Second sentence. Third sentence.', 'ar-SA', { id: 'story-1' });
let st = audioGuide.getState();
assert(st.speaking && !st.paused, 'speak() starts active playback');
assert(st.activeId === 'story-1', 'activeId tracks current owner');
assert(st.dir === 'rtl', 'Arabic speak() sets dir=rtl');
assert(st.sentences.length === 3, 'sentences array populated');
assert(st.activeSentenceIndex === 0, 'activeSentenceIndex starts at 0');
assert(st.fallbackMode === 'visual_timer', 'Gracefully uses visual_timer fallback without browser Speech API');

// Owner-guarded stop
audioGuide.stop('other-id');
assert(audioGuide.getState().speaking, 'stop(otherId) does not interrupt current owner');

// Jump, Pause, Resume
audioGuide.jumpToSentence(2);
assert(audioGuide.getState().activeSentenceIndex === 2, 'jumpToSentence(2) updates active highlight index');

audioGuide.pause();
assert(audioGuide.getState().paused && audioGuide.getState().speaking, 'pause() sets paused=true while keeping session active');
assert(audioGuide.getState().activeSentenceIndex === 2, 'pause() preserves activeSentenceIndex');

audioGuide.resume();
assert(!audioGuide.getState().paused && audioGuide.getState().speaking, 'resume() restores active playback');

// Speed cycling
audioGuide.setRate(0.78);
assert(audioGuide.cycleRate() === 0.95, 'cycleRate() advances 0.78 -> 0.95');
assert(audioGuide.cycleRate() === 1.12, 'cycleRate() advances 0.95 -> 1.12');
assert(audioGuide.cycleRate() === 0.78, 'cycleRate() wraps 1.12 -> 0.78');

// Mute stops active playback
audioGuide.setMuted(true);
st = audioGuide.getState();
assert(st.muted && !st.speaking, 'setMuted(true) stops active playback');

// Stop cleans up completely
audioGuide.setMuted(false);
audioGuide.speak('Cleanup test.', 'en-IN', { id: 'cleanup-1' });
audioGuide.stop('cleanup-1');
assert(!audioGuide.getState().speaking && audioGuide.getState().activeId === null, 'stop(ownerId) clears playback cleanly');

// 4. Single-engine Speech API audit across entire src/
const srcFiles = collectSourceFiles('src');
const directSpeechUsers = srcFiles.filter((file) => {
  if (file.replace(/\\/g, '/').endsWith('src/services/audioGuideService.ts')) return false;
  const content = readFileSync(file, 'utf8');
  return /\b(speechSynthesis|SpeechSynthesisUtterance)\b/.test(content);
});
assert(
  directSpeechUsers.length === 0,
  `No direct speechSynthesis calls outside audioGuideService.ts (found: ${directSpeechUsers.join(', ') || 'none'})`,
);

// 5. Authenticated Sign-In suppression check
const appSource = readFileSync('src/App.tsx', 'utf8');
const headerMatch = appSource.match(/\{state\.authUser \? \([\s\S]*?\) : \([\s\S]*?\)\}/);
assert(Boolean(headerMatch), 'App.tsx header cleanly branches on state.authUser');
assert(
  Boolean(headerMatch && !headerMatch[0].split(') : (')[0].includes('Sign In') && headerMatch[0].split(') : (')[0].includes('Sign Out')),
  'App.tsx authenticated branch shows Sign Out and no Sign In option',
);

const modalSource = readFileSync('src/components/SignInModal.tsx', 'utf8');
assert(
  modalSource.includes('{!authUser && ('),
  'SignInModal.tsx hides Sign In/Sign Up/Staff tabs when user is already signed in',
);

console.log('PHASE_C_PASSED');
