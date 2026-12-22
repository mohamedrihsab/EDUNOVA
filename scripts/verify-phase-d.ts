import { readFileSync } from 'node:fs';
import { CLASS1_CHAPTERS } from '../src/data/class1Canonical.ts';
import {
  getChapterVisualBlueprint,
  type ActivityGameId,
  type ChapterSceneKey,
  type ColoringTemplateId,
} from '../src/data/class1Visuals.ts';

function assert(cond: unknown, msg: string) {
  if (!cond) {
    console.error(`FAIL: ${msg}`);
    process.exit(1);
  }
}

console.log('=== Visual & Interactive Coverage Audit (All 101 Class 1 Chapters) ===');

const usedScenes = new Set<ChapterSceneKey>();
const usedGames = new Set<ActivityGameId>();
const usedTemplates = new Set<ColoringTemplateId>();
let malayalamWithEnglishPhonics = 0;
let arabicWithEnglishPhonics = 0;
let chaptersMissingVisuals = 0;
let chaptersMissingDrawPrompt = 0;
let chaptersUnderThreeGames = 0;

for (const ch of CLASS1_CHAPTERS) {
  const bp = getChapterVisualBlueprint(ch);
  usedScenes.add(bp.sceneKey);
  usedTemplates.add(bp.coloringTemplate);
  bp.recommendedMiniGames.forEach((g) => usedGames.add(g));

  if (!bp.sceneKey || bp.visualCallouts.length < 2) {
    chaptersMissingVisuals++;
  }
  if (!bp.drawingPrompt || !bp.traceText) {
    chaptersMissingDrawPrompt++;
  }
  if (bp.recommendedMiniGames.length < 3) {
    chaptersUnderThreeGames++;
  }
  if (ch.subjectId === 'c1-malayalam' && bp.recommendedMiniGames.includes('phonics_en')) {
    malayalamWithEnglishPhonics++;
  }
  if (ch.subjectId === 'c1-arabic' && bp.recommendedMiniGames.includes('phonics_en')) {
    arabicWithEnglishPhonics++;
  }
  assert(bp.sortSpec.items.length >= 4, `Chapter ${ch.id} sortSpec has at least 4 items`);
  assert(bp.sequenceSpec.items.length >= 4, `Chapter ${ch.id} sequenceSpec has at least 4 items`);
  assert(bp.shadowTargets.length >= 4, `Chapter ${ch.id} shadowTargets has at least 4 items`);
}

assert(CLASS1_CHAPTERS.length === 101, `Expected 101 Class 1 chapters, got ${CLASS1_CHAPTERS.length}`);
assert(chaptersMissingVisuals === 0, `Chapters missing visuals: ${chaptersMissingVisuals}`);
assert(chaptersMissingDrawPrompt === 0, `Chapters missing draw/trace prompt: ${chaptersMissingDrawPrompt}`);
assert(chaptersUnderThreeGames === 0, `Chapters with <3 interactive games: ${chaptersUnderThreeGames}`);
assert(malayalamWithEnglishPhonics === 0, `Malayalam chapters forced onto English phonics: ${malayalamWithEnglishPhonics}`);
assert(arabicWithEnglishPhonics === 0, `Arabic chapters forced onto English phonics: ${arabicWithEnglishPhonics}`);

// Verify Class1ChapterPlayer wires scene illustration, activity deck, and drawing canvas
const playerSrc = readFileSync('src/components/class1/Class1ChapterPlayer.tsx', 'utf8');
assert(playerSrc.includes('<ChapterSceneIllustration'), 'Class1ChapterPlayer renders ChapterSceneIllustration');
assert(playerSrc.includes('<Class1ActivityDeck'), 'Class1ChapterPlayer renders Class1ActivityDeck');
assert(playerSrc.includes('<GuidedDrawingCanvas'), 'Class1ChapterPlayer renders GuidedDrawingCanvas');
assert(playerSrc.includes('<VocabPictureEmblem'), 'Class1ChapterPlayer renders VocabPictureEmblem');

// Verify Class1JourneyView renders visual thumbnails
const journeySrc = readFileSync('src/components/class1/Class1JourneyView.tsx', 'utf8');
assert(journeySrc.includes('<ChapterSceneIllustration'), 'Class1JourneyView renders scene thumbnails on chapter cards');

console.log(
  JSON.stringify(
    {
      status: 'VISUAL_COVERAGE_PASSED',
      totalChapters: CLASS1_CHAPTERS.length,
      distinctScenesUsed: usedScenes.size,
      distinctGamesUsed: usedGames.size,
      distinctColoringTemplates: usedTemplates.size,
      chaptersWith3PlusGames: CLASS1_CHAPTERS.length - chaptersUnderThreeGames,
      chaptersWithDrawingStudio: CLASS1_CHAPTERS.length - chaptersMissingDrawPrompt,
      malayalamWithEnglishPhonics,
      arabicWithEnglishPhonics,
    },
    null,
    2,
  ),
);
