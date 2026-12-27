import type { AudioLangCode } from '../data/class1Canonical';
import {
  isIndianEnglishVoice,
  normalizeForSpeech,
  selectPreferredIndianFemaleVoice,
} from '../utils/speechNormalizer';
import {
  BUNDLED_PRAISE_EN,
  BUNDLED_PRAISE_ML,
  BUNDLED_TRY_AGAIN_EN,
  BUNDLED_TRY_AGAIN_ML,
  findBundledVoiceClip,
} from '../data/bundledVoiceManifest';

export interface AudioLanguageMeta {
  code: AudioLangCode;
  shortLabel: string;
  label: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const AUDIO_LANGUAGES: AudioLanguageMeta[] = [
  { code: 'en-IN', shortLabel: 'EN', label: 'English (India)', nativeName: 'English', dir: 'ltr' },
  { code: 'ml-IN', shortLabel: 'ML', label: 'Malayalam', nativeName: 'മലയാളം', dir: 'ltr' },
  { code: 'hi-IN', shortLabel: 'HI', label: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr' },
  { code: 'ar-SA', shortLabel: 'AR', label: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
];

export const AUDIO_SLOW_RATE = 0.78;
export const AUDIO_NORMAL_RATE = 0.96;

export const AUDIO_RATE_PRESETS: { value: number; label: string; short: string }[] = [
  { value: AUDIO_SLOW_RATE, label: 'Slow (0.8x)', short: '0.8x' },
  { value: AUDIO_NORMAL_RATE, label: 'Normal (1.0x)', short: '1.0x' },
  { value: 1.12, label: 'Fast (1.1x)', short: '1.1x' },
];

export interface VoiceSupportInfo {
  lang: AudioLangCode;
  hasNativeVoice: boolean;
  voiceName: string | null;
  availableCount: number;
  selectedByUser: boolean;
  isManualFallback: boolean;
}

export interface InstalledVoiceInfo {
  name: string;
  lang: string;
  isIndianEnglish: boolean;
  isLangMatch: boolean;
  localService: boolean;
  default: boolean;
}

export type AudioFallbackMode = 'native' | 'fallback_voice' | 'visual_timer';

export interface AudioGuideState {
  speaking: boolean;
  paused: boolean;
  muted: boolean;
  autoRead: boolean;
  activeText: string;
  activeId: string | null;
  sentences: string[];
  activeSentenceIndex: number;
  charIndex: number;
  lang: AudioLangCode;
  dir: 'ltr' | 'rtl';
  rate: number;
  hasNativeVoice: boolean;
  voiceName: string | null;
  fallbackMode: AudioFallbackMode;
  availableVoiceCount: number;
  speechStarted: boolean;
  audioError: string | null;
  preferredVoicesByLang: Partial<Record<AudioLangCode, string>>;
}

export interface SpeakOptions {
  id?: string;
  dir?: 'ltr' | 'rtl';
  rate?: number;
  autoTriggered?: boolean;
  startSentenceIndex?: number;
  unmute?: boolean;
}

type Listener = (state: AudioGuideState) => void;

const PREFS_STORAGE_KEY = 'edunova_audio_prefs_v1';

interface StoredAudioPrefs {
  rate?: number;
  muted?: boolean;
  autoRead?: boolean;
  preferredVoicesByLang?: Partial<Record<AudioLangCode, string>>;
}

export function inferDirForLang(lang: AudioLangCode): 'ltr' | 'rtl' {
  return lang.toLowerCase().startsWith('ar') ? 'rtl' : 'ltr';
}

/**
 * If a non-English chapter/hotspot passes a purely Latin-script English sentence,
 * speak it with Indian English (`en-IN`) so English words are never read by an
 * Arabic, Malayalam, or Hindi voice.
 */
export function inferSpeechLang(text: string, requestedLang: AudioLangCode): AudioLangCode {
  if (requestedLang === 'en-IN') return 'en-IN';
  const hasLatin = /[A-Za-z]/.test(text);
  if (!hasLatin) return requestedLang;
  if (requestedLang === 'ml-IN' && !/[\u0D00-\u0D7F]/.test(text)) return 'en-IN';
  if (requestedLang === 'hi-IN' && !/[\u0900-\u097F]/.test(text)) return 'en-IN';
  if (requestedLang === 'ar-SA' && !/[\u0600-\u06FF]/.test(text)) return 'en-IN';
  return requestedLang;
}

export function sanitizeForAudio(text: string): string {
  return normalizeForSpeech(text)
    .replace(/[*_`#>]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Splits multilingual text (English, Malayalam, Hindi danda `।`, Arabic `؟`/`؛`)
 * into natural sentences for reliable live highlight sync across every device.
 */
export function splitIntoSentences(text: string, _lang: AudioLangCode = 'en-IN'): string[] {
  const cleaned = text.replace(/\r\n/g, '\n').trim();
  if (!cleaned) return [];

  const blocks = cleaned.split(/\n+/).map((b) => b.trim()).filter(Boolean);
  const raw: string[] = [];

  for (const block of blocks) {
    // Match sentence-ending punctuation including Devanagari danda (।॥) and Arabic (؟؛)
    const parts = block.match(/[^.!?।॥؟؛]+(?:[.!?।॥؟؛]+|$)/g);
    if (!parts) {
      raw.push(block);
      continue;
    }
    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed) raw.push(trimmed);
    }
  }

  // Merge tiny trailing/孤立 punctuation or 1-2 character fragments into the previous sentence
  const merged: string[] = [];
  for (const seg of raw) {
    if (merged.length > 0 && seg.length <= 2 && /^[.!?।॥؟؛\-\u2022]+$/.test(seg)) {
      merged[merged.length - 1] = `${merged[merged.length - 1]}${seg}`;
    } else {
      merged.push(seg);
    }
  }

  return merged.length > 0 ? merged : [cleaned];
}

function loadPrefs(): Required<StoredAudioPrefs> {
  const defaults: Required<StoredAudioPrefs> = {
    rate: 0.95,
    muted: false,
    autoRead: false,
    preferredVoicesByLang: {},
  };
  if (typeof window === 'undefined' || !window.localStorage) return defaults;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as StoredAudioPrefs;
    const map: Partial<Record<AudioLangCode, string>> = {};
    if (parsed.preferredVoicesByLang && typeof parsed.preferredVoicesByLang === 'object') {
      (['en-IN', 'ml-IN', 'hi-IN', 'ar-SA'] as AudioLangCode[]).forEach((code) => {
        const val = parsed.preferredVoicesByLang?.[code];
        if (typeof val === 'string' && val.trim()) map[code] = val.trim();
      });
    }
    return {
      rate: typeof parsed.rate === 'number' ? Math.max(0.7, Math.min(1.25, parsed.rate)) : defaults.rate,
      muted: Boolean(parsed.muted),
      autoRead: Boolean(parsed.autoRead),
      preferredVoicesByLang: map,
    };
  } catch {
    return defaults;
  }
}

function savePrefs(prefs: Required<StoredAudioPrefs>) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

function formatSpeechError(code?: string): string {
  switch ((code || '').toLowerCase()) {
    case 'not-allowed':
      return 'Browser blocked automatic audio. Tap Read Aloud to start the teacher voice.';
    case 'audio-busy':
      return 'Audio output is busy right now. Tap Read Aloud again in a moment.';
    case 'audio-hardware':
      return 'No working speaker or audio device was detected on this device.';
    case 'network':
      return 'Network voice failed to load. Check your connection or switch to an installed device voice.';
    case 'synthesis-unavailable':
    case 'language-unavailable':
    case 'voice-unavailable':
      return 'This browser does not have a matching speech voice ready yet. Showing guided visual captions instead.';
    case 'synthesis-failed':
      return 'Browser speech synthesis could not play this line. Tap Read Aloud to retry.';
    default:
      return 'Spoken audio could not start on this device. Tap Read Aloud to retry.';
  }
}

class AudioGuideEngine {
  private listeners = new Set<Listener>();
  private runToken = 0;
  private timerId: ReturnType<typeof setTimeout> | null = null;
  private startWatchdogId: ReturnType<typeof setTimeout> | null = null;
  private lastSourceText = '';
  private lastLang: AudioLangCode = 'en-IN';
  private lastOptions: SpeakOptions = {};
  private voicesBound = false;
  private clipAudio: HTMLAudioElement | null = null;
  private state: AudioGuideState;

  private preferredVoicesByLang: Partial<Record<AudioLangCode, string>> = {};

  constructor() {
    const prefs = loadPrefs();
    this.preferredVoicesByLang = prefs.preferredVoicesByLang || {};
    const initialSupport = this.computeVoiceSupport('en-IN');
    this.state = {
      speaking: false,
      paused: false,
      muted: prefs.muted,
      autoRead: prefs.autoRead,
      activeText: '',
      activeId: null,
      sentences: [],
      activeSentenceIndex: -1,
      charIndex: 0,
      lang: 'en-IN',
      dir: 'ltr',
      rate: prefs.rate,
      hasNativeVoice: initialSupport.hasNativeVoice,
      voiceName: initialSupport.voiceName,
      fallbackMode: initialSupport.hasNativeVoice
        ? 'native'
        : initialSupport.availableCount > 0
          ? 'fallback_voice'
          : 'visual_timer',
      availableVoiceCount: initialSupport.availableCount,
      speechStarted: false,
      audioError: null,
      preferredVoicesByLang: { ...this.preferredVoicesByLang },
    };
    this.bindVoicesListener();
  }

  private resolveVoiceForLang(
    voices: SpeechSynthesisVoice[],
    lang: AudioLangCode,
  ): { voice: SpeechSynthesisVoice | null; selectedByUser: boolean; isManualFallback: boolean } {
    const savedName = this.preferredVoicesByLang[lang];
    if (savedName) {
      const match = voices.find((v) => v.name === savedName);
      if (match) {
        const prefix = lang.split('-')[0].toLowerCase();
        const isNativeMatch =
          lang === 'en-IN'
            ? isIndianEnglishVoice(match)
            : match.lang.toLowerCase().replace('_', '-').startsWith(prefix);
        return { voice: match, selectedByUser: true, isManualFallback: !isNativeMatch };
      }
    }
    const autoPicked = selectPreferredIndianFemaleVoice(voices, lang);
    return { voice: autoPicked, selectedByUser: false, isManualFallback: false };
  }

  private computeVoiceSupport(lang: AudioLangCode): VoiceSupportInfo {
    const api = this.getSpeechApi();
    if (!api) {
      return {
        lang,
        hasNativeVoice: false,
        voiceName: null,
        availableCount: 0,
        selectedByUser: false,
        isManualFallback: false,
      };
    }
    let voices: SpeechSynthesisVoice[] = [];
    try {
      voices = api.getVoices() || [];
    } catch {
      voices = [];
    }
    const prefix = lang.split('-')[0].toLowerCase();
    const hasNative =
      lang === 'en-IN'
        ? voices.some((v) => isIndianEnglishVoice(v))
        : voices.some((v) => v.lang.toLowerCase().replace('_', '-').startsWith(prefix));
    const resolved = this.resolveVoiceForLang(voices, lang);
    return {
      lang,
      hasNativeVoice: hasNative,
      voiceName: resolved.voice ? resolved.voice.name : null,
      availableCount: voices.length,
      selectedByUser: resolved.selectedByUser,
      isManualFallback: resolved.isManualFallback,
    };
  }

  private bindVoicesListener() {
    if (this.voicesBound || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.voicesBound = true;
    const refresh = () => {
      this.refreshVoiceSupport(this.state.lang);
    };
    try {
      refresh();
      window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
    } catch {
      // Ignore environments where addEventListener is unavailable
    }
  }

  private clearTimer() {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  private clearStartWatchdog() {
    if (this.startWatchdogId !== null) {
      clearTimeout(this.startWatchdogId);
      this.startWatchdogId = null;
    }
  }

  private clearAllTimers() {
    this.clearTimer();
    this.clearStartWatchdog();
  }

  private getSpeechApi(): SpeechSynthesis | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    return window.speechSynthesis;
  }

  private cancelHardwareSpeech() {
    if (this.clipAudio) {
      try {
        this.clipAudio.pause();
        this.clipAudio.currentTime = 0;
      } catch {
        // ignore audio stop errors
      }
      this.clipAudio = null;
    }
    const api = this.getSpeechApi();
    if (!api) return;
    try {
      api.cancel();
    } catch {
      // ignore cancel errors
    }
  }

  /** Play a bundled natural Indian English / Malayalam MP3 clip directly (no robotic TTS!). */
  playBundledClip(
    src: string,
    lang: AudioLangCode,
    text: string,
    opts: { id?: string; rate?: number; token?: number } = {},
  ): boolean {
    if (typeof window === 'undefined' || typeof Audio === 'undefined' || this.state.muted) {
      return false;
    }
    this.cancelHardwareSpeech();
    this.clearAllTimers();
    const token = opts.token ?? ++this.runToken;
    const rate = opts.rate ?? this.state.rate;

    try {
      const audio = new Audio(src);
      audio.preload = 'auto';
      audio.playbackRate = Math.max(0.75, Math.min(1.25, rate <= 0.86 ? 0.85 : 1));
      if ('preservesPitch' in audio) {
        (audio as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch = true;
      }
      this.clipAudio = audio;

      this.emit({
        speaking: true,
        paused: false,
        speechStarted: true,
        audioError: null,
        activeText: text,
        activeId: opts.id ?? null,
        sentences: [text],
        activeSentenceIndex: 0,
        charIndex: 0,
        lang,
        dir: inferDirForLang(lang),
        rate,
        hasNativeVoice: true,
        voiceName: lang === 'ml-IN' ? 'Built-in Malayalam HD' : 'Built-in Indian English HD',
        fallbackMode: 'native',
      });

      audio.onended = () => {
        if (token !== this.runToken) return;
        this.clipAudio = null;
        this.emit({
          speaking: false,
          paused: false,
          speechStarted: false,
          activeSentenceIndex: -1,
          charIndex: 0,
        });
      };

      audio.onerror = () => {
        if (token !== this.runToken) return;
        this.clipAudio = null;
        this.emit({ speaking: false, paused: false, speechStarted: false });
      };

      void audio.play().catch(() => {
        if (token !== this.runToken) return;
        this.clipAudio = null;
        this.emit({ speaking: false, paused: false, speechStarted: false });
      });
      return true;
    } catch {
      return false;
    }
  }

  /** Play a cheerful random bundled praise voice clip (EN-IN or ML-IN). */
  playPraise(lang: 'en-IN' | 'ml-IN' = 'en-IN') {
    const pool = lang === 'ml-IN' ? BUNDLED_PRAISE_ML : BUNDLED_PRAISE_EN;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    this.playBundledClip(pick, lang, lang === 'ml-IN' ? 'മിടുക്കൻ!' : 'Yay! Super job!', {
      id: `praise-${lang}`,
    });
  }

  /** Play a gentle random bundled try-again encouragement clip (EN-IN or ML-IN). */
  playTryAgain(lang: 'en-IN' | 'ml-IN' = 'en-IN') {
    const pool = lang === 'ml-IN' ? BUNDLED_TRY_AGAIN_ML : BUNDLED_TRY_AGAIN_EN;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    this.playBundledClip(pick, lang, lang === 'ml-IN' ? 'ഒന്നുകൂടി ശ്രമിക്കൂ!' : 'Try one more time!', {
      id: `try-${lang}`,
    });
  }

  private emit(partial: Partial<AudioGuideState>) {
    this.state = { ...this.state, ...partial };
    this.listeners.forEach((fn) => fn(this.state));
  }

  private persistPrefs() {
    savePrefs({
      rate: this.state.rate,
      muted: this.state.muted,
      autoRead: this.state.autoRead,
      preferredVoicesByLang: this.preferredVoicesByLang,
    });
  }

  listInstalledVoices(lang: AudioLangCode = 'en-IN'): InstalledVoiceInfo[] {
    const api = this.getSpeechApi();
    if (!api) return [];
    let voices: SpeechSynthesisVoice[] = [];
    try {
      voices = api.getVoices() || [];
    } catch {
      voices = [];
    }
    const prefix = lang.split('-')[0].toLowerCase();
    return voices
      .map((v) => {
        const vl = (v.lang || '').toLowerCase().replace('_', '-');
        const isIN = isIndianEnglishVoice(v);
        const isMatch = lang === 'en-IN' ? isIN : vl.startsWith(prefix);
        return {
          name: v.name,
          lang: v.lang || '',
          isIndianEnglish: isIN,
          isLangMatch: isMatch,
          localService: Boolean(v.localService),
          default: Boolean(v.default),
        };
      })
      .sort((a, b) => {
        if (a.isLangMatch !== b.isLangMatch) return a.isLangMatch ? -1 : 1;
        if (a.isIndianEnglish !== b.isIndianEnglish) return a.isIndianEnglish ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
  }

  getPreferredVoiceName(lang: AudioLangCode): string | null {
    return this.preferredVoicesByLang[lang] || null;
  }

  setPreferredVoice(lang: AudioLangCode, voiceName: string | null) {
    const trimmed = voiceName?.trim() || '';
    if (trimmed) {
      this.preferredVoicesByLang = { ...this.preferredVoicesByLang, [lang]: trimmed };
    } else {
      const next = { ...this.preferredVoicesByLang };
      delete next[lang];
      this.preferredVoicesByLang = next;
    }
    this.emit({
      preferredVoicesByLang: { ...this.preferredVoicesByLang },
      audioError: null,
    });
    this.persistPrefs();
    this.refreshVoiceSupport(this.state.lang);
  }

  testVoice(lang: AudioLangCode, sampleText?: string) {
    const defaultSample =
      lang === 'ml-IN'
        ? 'നമസ്കാരം! ഇത് മലയാളം ശബ്ദ പരിശോധനയാണ്.'
        : lang === 'hi-IN'
          ? 'नमस्ते! यह हिन्दी आवाज़ परीक्षण है।'
          : lang === 'ar-SA'
            ? 'مرحباً! هذا اختبار للصوت العربي.'
            : 'Namaste! Welcome to EduNova AI. This is your Indian English voice preview.';
    this.unlock();
    this.speak(sampleText || defaultSample, lang, {
      id: `voice-preview-${lang}`,
      dir: inferDirForLang(lang),
      unmute: true,
    });
  }

  refreshVoiceSupport(lang?: AudioLangCode) {
    const target = lang ?? this.state.lang;
    const support = this.computeVoiceSupport(target);
    this.emit({
      hasNativeVoice: support.hasNativeVoice,
      voiceName: support.voiceName,
      availableVoiceCount: support.availableCount,
      fallbackMode: support.hasNativeVoice
        ? 'native'
        : support.availableCount > 0
          ? 'fallback_voice'
          : 'visual_timer',
    });
  }

  /**
   * Call synchronously inside a user click/tap handler to nudge suspended
   * Chromium/Safari speech queues awake before speaking.
   */
  unlock() {
    const api = this.getSpeechApi();
    if (!api) return;
    try {
      if (api.paused) {
        api.resume();
      }
      // Touch getVoices() synchronously so browsers begin loading OS voice packs
      api.getVoices();
    } catch {
      // ignore unlock errors
    }
  }

  clearError() {
    if (this.state.audioError) {
      this.emit({ audioError: null });
    }
  }

  getState(): AudioGuideState {
    return this.state;
  }

  subscribe(fn: Listener): () => void {
    this.bindVoicesListener();
    this.listeners.add(fn);
    fn(this.state);
    return () => this.listeners.delete(fn);
  }

  getVoiceSupport(lang: AudioLangCode): VoiceSupportInfo {
    return this.computeVoiceSupport(lang);
  }

  listLanguageSupport(): (AudioLanguageMeta & VoiceSupportInfo)[] {
    return AUDIO_LANGUAGES.map((meta) => ({
      ...meta,
      ...this.getVoiceSupport(meta.code),
    }));
  }

  setRate(rate: number) {
    const clamped = Math.max(0.7, Math.min(1.25, Number(rate.toFixed(2))));
    this.emit({ rate: clamped });
    this.persistPrefs();
  }

  isSlow(): boolean {
    return this.state.rate <= 0.86;
  }

  toggleSlow(): boolean {
    const nextSlow = !this.isSlow();
    const nextRate = nextSlow ? AUDIO_SLOW_RATE : AUDIO_NORMAL_RATE;
    this.setRate(nextRate);
    if (this.state.speaking && !this.state.paused && this.lastSourceText) {
      this.speak(this.lastSourceText, this.lastLang, {
        ...this.lastOptions,
        rate: nextRate,
        startSentenceIndex: Math.max(0, this.state.activeSentenceIndex),
      });
    }
    return nextSlow;
  }

  cycleRate(): number {
    const idx = AUDIO_RATE_PRESETS.findIndex((p) => Math.abs(p.value - this.state.rate) < 0.08);
    const next = AUDIO_RATE_PRESETS[(idx + 1) % AUDIO_RATE_PRESETS.length].value;
    this.setRate(next);
    if (this.state.speaking && !this.state.paused && this.lastSourceText) {
      this.speak(this.lastSourceText, this.lastLang, {
        ...this.lastOptions,
        rate: next,
        startSentenceIndex: Math.max(0, this.state.activeSentenceIndex),
      });
    }
    return next;
  }

  setMuted(muted: boolean) {
    if (muted) {
      this.clearAllTimers();
      this.cancelHardwareSpeech();
      this.runToken += 1;
      this.emit({
        muted: true,
        speaking: false,
        paused: false,
        speechStarted: false,
      });
    } else {
      this.emit({ muted: false, audioError: null });
    }
    this.persistPrefs();
  }

  toggleMuted(): boolean {
    const next = !this.state.muted;
    this.setMuted(next);
    return next;
  }

  setAutoRead(autoRead: boolean) {
    this.emit({ autoRead });
    this.persistPrefs();
  }

  toggleAutoRead(): boolean {
    const next = !this.state.autoRead;
    this.setAutoRead(next);
    return next;
  }

  stop(onlyIfId?: string) {
    if (onlyIfId && this.state.activeId && this.state.activeId !== onlyIfId) {
      return;
    }
    this.runToken += 1;
    this.clearAllTimers();
    this.cancelHardwareSpeech();
    this.emit({
      speaking: false,
      paused: false,
      speechStarted: false,
      activeSentenceIndex: -1,
      charIndex: 0,
      activeText: '',
      activeId: null,
      sentences: [],
      audioError: null,
    });
  }

  pause() {
    if (!this.state.speaking || this.state.paused) return;
    this.clearAllTimers();
    if (this.clipAudio) {
      try {
        this.clipAudio.pause();
      } catch {
        // ignore
      }
      this.emit({ paused: true });
      return;
    }
    const api = this.getSpeechApi();
    if (api) {
      try {
        api.pause();
      } catch {
        // Fallback: keep activeSentenceIndex so resume replays cleanly
        this.cancelHardwareSpeech();
      }
    }
    this.emit({ paused: true });
  }

  resume() {
    if (!this.state.speaking || !this.state.paused) return;
    if (this.clipAudio) {
      void this.clipAudio.play().catch(() => {});
      this.emit({ paused: false, audioError: null });
      return;
    }
    const api = this.getSpeechApi();
    if (this.state.fallbackMode !== 'visual_timer' && api) {
      try {
        api.resume();
        if (api.speaking || api.paused) {
          this.emit({ paused: false, audioError: null });
          return;
        }
      } catch {
        // Fall through to re-speaking current sentence
      }
    }
    this.emit({ paused: false, audioError: null });
    const token = ++this.runToken;
    this.playSentenceAt(Math.max(0, this.state.activeSentenceIndex), token);
  }

  togglePause() {
    if (!this.state.speaking) {
      if (this.lastSourceText) {
        this.replay();
      }
      return;
    }
    if (this.state.paused) {
      this.resume();
    } else {
      this.pause();
    }
  }

  replay() {
    if (!this.lastSourceText) return;
    this.speak(this.lastSourceText, this.lastLang, {
      ...this.lastOptions,
      startSentenceIndex: 0,
      autoTriggered: false,
      unmute: true,
    });
  }

  jumpToSentence(index: number) {
    if (!this.state.sentences.length) return;
    const clamped = Math.max(0, Math.min(this.state.sentences.length - 1, index));
    if (this.state.muted) {
      this.emit({ activeSentenceIndex: clamped, charIndex: 0 });
      return;
    }
    const token = ++this.runToken;
    this.clearAllTimers();
    this.cancelHardwareSpeech();
    this.emit({
      speaking: true,
      paused: false,
      speechStarted: false,
      activeSentenceIndex: clamped,
      charIndex: 0,
      audioError: null,
    });
    this.playSentenceAt(clamped, token);
  }

  speak(
    text: string,
    lang: AudioLangCode = 'en-IN',
    rateOrOptions?: number | SpeakOptions,
  ) {
    const opts: SpeakOptions =
      typeof rateOrOptions === 'number' ? { rate: rateOrOptions } : rateOrOptions || {};

    if (opts.unmute && this.state.muted) {
      this.setMuted(false);
    }

    if (opts.autoTriggered && (!this.state.autoRead || this.state.muted)) {
      return;
    }

    const cleanRaw = text.replace(/\s+/g, ' ').trim();
    if (!cleanRaw) return;

    const sentences = splitIntoSentences(text, lang);
    const dir = opts.dir ?? inferDirForLang(lang);
    const rate = opts.rate !== undefined ? Math.max(0.7, Math.min(1.25, opts.rate)) : this.state.rate;

    this.lastSourceText = text;
    this.lastLang = lang;
    this.lastOptions = { id: opts.id, dir, rate };

    // If user muted audio manually, don't start voice playback
    if (this.state.muted) {
      this.emit({
        speaking: false,
        paused: false,
        speechStarted: false,
        activeText: cleanRaw,
        activeId: opts.id ?? null,
        sentences,
        activeSentenceIndex: 0,
        charIndex: 0,
        lang,
        dir,
        rate,
      });
      return;
    }

    this.runToken += 1;
    const token = this.runToken;
    this.clearAllTimers();
    this.cancelHardwareSpeech();

    // PREFER BUNDLED NATURAL INDIAN ENGLISH / MALAYALAM MP3 OVER BROWSER TTS!
    const bundledSrc = findBundledVoiceClip(cleanRaw, opts.id);
    if (bundledSrc) {
      if (this.playBundledClip(bundledSrc, lang, cleanRaw, { id: opts.id, rate, token })) {
        return;
      }
    }

    this.unlock();

    const support = this.computeVoiceSupport(lang);
    const startIdx = Math.max(
      0,
      Math.min(sentences.length - 1, opts.startSentenceIndex ?? 0),
    );
    const fallbackMode: AudioFallbackMode = support.hasNativeVoice
      ? 'native'
      : support.availableCount > 0
        ? 'fallback_voice'
        : 'visual_timer';

    this.emit({
      speaking: true,
      paused: false,
      speechStarted: false,
      audioError: null,
      activeText: cleanRaw,
      activeId: opts.id ?? null,
      sentences,
      activeSentenceIndex: startIdx,
      charIndex: 0,
      lang,
      dir,
      rate,
      hasNativeVoice: support.hasNativeVoice,
      voiceName: support.voiceName,
      availableVoiceCount: support.availableCount,
      fallbackMode,
    });

    this.playSentenceAt(startIdx, token);
  }

  private scheduleVisualFallback(sentence: string, index: number, token: number) {
    // Estimate reading time (~12 chars/sec adjusted by playback rate, min 1.2s, max 9s)
    const durationMs = Math.max(
      1200,
      Math.min(9000, Math.round((sentence.length / (12 * this.state.rate)) * 1000)),
    );
    this.timerId = setTimeout(() => {
      if (token !== this.runToken || this.state.paused) return;
      this.advanceAfterSentence(index, token);
    }, durationMs);
  }

  private advanceAfterSentence(index: number, token: number) {
    if (token !== this.runToken) return;
    this.clearStartWatchdog();
    const nextIdx = index + 1;
    if (nextIdx < this.state.sentences.length) {
      this.playSentenceAt(nextIdx, token);
    } else {
      this.emit({
        speaking: false,
        paused: false,
        speechStarted: false,
        activeSentenceIndex: -1,
        charIndex: 0,
      });
    }
  }

  private playSentenceAt(index: number, token: number) {
    if (token !== this.runToken) return;
    const sentence = this.state.sentences[index];
    if (!sentence) {
      this.emit({
        speaking: false,
        paused: false,
        speechStarted: false,
        activeSentenceIndex: -1,
        charIndex: 0,
      });
      return;
    }

    this.clearAllTimers();
    this.emit({
      activeSentenceIndex: index,
      charIndex: 0,
      speaking: true,
      paused: false,
      speechStarted: false,
    });

    const spokenSentence = sanitizeForAudio(sentence);
    if (!spokenSentence) {
      this.advanceAfterSentence(index, token);
      return;
    }

    const effectiveLang = inferSpeechLang(spokenSentence, this.state.lang);

    // Prefer 100% free neural TTS (Indian English: Neerja, Malayalam: Sobhana) with seamless fallback to browser voice
    if (typeof window !== 'undefined' && typeof Audio !== 'undefined' && typeof fetch === 'function') {
      void this.playViaFreeNeuralTts(spokenSentence, effectiveLang, index, token).then((played) => {
        if (played || token !== this.runToken || this.state.paused) return;
        this.playViaBrowserSpeech(sentence, spokenSentence, effectiveLang, index, token);
      });
      return;
    }

    this.playViaBrowserSpeech(sentence, spokenSentence, effectiveLang, index, token);
  }

  private async playViaFreeNeuralTts(
    spokenSentence: string,
    effectiveLang: AudioLangCode,
    index: number,
    token: number,
  ): Promise<boolean> {
    if (this.state.muted || token !== this.runToken) return true;
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);
      const res = await fetch('/api/v1/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: spokenSentence.slice(0, 1000),
          lang: effectiveLang,
          gender: 'female',
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!res.ok || token !== this.runToken || this.state.muted) return false;

      const blob = await res.blob();
      if (blob.size < 256 || token !== this.runToken || this.state.muted) return false;

      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.preload = 'auto';
      audio.playbackRate = Math.max(0.75, Math.min(1.25, this.state.rate));
      if ('preservesPitch' in audio) {
        (audio as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch = true;
      }
      this.clipAudio = audio;

      const cleanupUrl = () => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
      };

      audio.onended = () => {
        cleanupUrl();
        if (token !== this.runToken) return;
        this.clipAudio = null;
        this.advanceAfterSentence(index, token);
      };

      audio.onerror = () => {
        cleanupUrl();
        if (token !== this.runToken) return;
        this.clipAudio = null;
        this.playViaBrowserSpeech(spokenSentence, spokenSentence, effectiveLang, index, token);
      };

      this.emit({
        speechStarted: true,
        audioError: null,
        hasNativeVoice: true,
        fallbackMode: 'native',
        voiceName:
          effectiveLang === 'ml-IN'
            ? 'Malayalam Neural (Sobhana · Free)'
            : effectiveLang === 'hi-IN'
              ? 'Hindi Neural (Swara · Free)'
              : effectiveLang === 'ar-SA'
                ? 'Arabic Neural (Zariyah · Free)'
                : 'Indian English Neural (Neerja · Free)',
      });

      await audio.play();
      return true;
    } catch {
      return false;
    }
  }

  private playViaBrowserSpeech(
    sentence: string,
    spokenSentence: string,
    effectiveLang: AudioLangCode,
    index: number,
    token: number,
  ) {
    if (token !== this.runToken) return;
    const api = this.getSpeechApi();
    if (!api || typeof SpeechSynthesisUtterance === 'undefined') {
      this.emit({
        fallbackMode: 'visual_timer',
        audioError: 'This browser does not support spoken audio. Reading along visually instead.',
      });
      this.scheduleVisualFallback(sentence, index, token);
      return;
    }

    try {
      const voices = api.getVoices() || [];
      const resolved = this.resolveVoiceForLang(voices, effectiveLang);
      const picked = resolved.voice;
      const utt = new SpeechSynthesisUtterance(spokenSentence);
      if (effectiveLang === 'en-IN') {
        if (picked) {
          utt.voice = picked;
          utt.lang = isIndianEnglishVoice(picked) ? picked.lang || 'en-IN' : picked.lang || 'en-IN';
        } else {
          utt.lang = 'en-IN';
        }
      } else {
        utt.lang = picked ? picked.lang : effectiveLang;
        if (picked) utt.voice = picked;
      }
      utt.rate = this.state.rate;
      utt.volume = 1;
      utt.pitch = 1;

      let settled = false;
      let started = false;
      let resumedOnce = false;

      const done = () => {
        if (settled || token !== this.runToken) return;
        settled = true;
        this.clearAllTimers();
        this.advanceAfterSentence(index, token);
      };

      utt.onstart = () => {
        if (token !== this.runToken) return;
        started = true;
        this.clearStartWatchdog();
        this.emit({ speechStarted: true, audioError: null });
      };

      utt.onboundary = (event) => {
        if (token !== this.runToken || typeof event.charIndex !== 'number') return;
        if (!started) {
          started = true;
          this.clearStartWatchdog();
          this.emit({ speechStarted: true, audioError: null, charIndex: event.charIndex });
          return;
        }
        this.emit({ charIndex: event.charIndex });
      };

      utt.onend = done;
      utt.onerror = (event) => {
        if (settled || token !== this.runToken) return;
        const errCode = (event as SpeechSynthesisErrorEvent | undefined)?.error || '';
        // Ignore expected cancellations triggered when switching slides or clicking Stop
        if (errCode === 'canceled' || errCode === 'interrupted') {
          return;
        }
        settled = true;
        this.clearAllTimers();
        this.emit({
          fallbackMode: 'visual_timer',
          speechStarted: false,
          audioError: formatSpeechError(errCode),
        });
        this.scheduleVisualFallback(sentence, index, token);
      };

      // Safety watchdog in case Chromium stays stuck silently without firing onstart
      const checkStart = () => {
        if (settled || started || token !== this.runToken || this.state.paused) return;
        try {
          if (api.speaking) {
            started = true;
            this.emit({ speechStarted: true, audioError: null });
            return;
          }
          if (!resumedOnce) {
            resumedOnce = true;
            api.resume?.();
            this.startWatchdogId = setTimeout(checkStart, 950);
            return;
          }
        } catch {
          // Fall through to honest error fallback
        }
        this.emit({
          fallbackMode: 'visual_timer',
          speechStarted: false,
          audioError:
            voices.length === 0
              ? 'No speech voices are installed in this browser yet. Showing guided visual captions instead.'
              : 'Audio could not start automatically. Tap Read Aloud to enable the teacher voice.',
        });
      };
      this.startWatchdogId = setTimeout(checkStart, 1100);

      // Safety watchdog in case a browser swallows `onend`
      const maxWaitMs = Math.max(
        3500,
        Math.min(18000, Math.round((spokenSentence.length / (6 * this.state.rate)) * 1000) + 2000),
      );
      this.timerId = setTimeout(done, maxWaitMs);

      if (api.paused) {
        try {
          api.resume();
        } catch {
          // continue to speak
        }
      }
      api.speak(utt);
      if (api.paused) {
        try {
          api.resume();
        } catch {
          // ignore
        }
      }
    } catch {
      this.clearAllTimers();
      this.emit({
        fallbackMode: 'visual_timer',
        speechStarted: false,
        audioError: 'Spoken audio could not start on this device. Tap Read Aloud to retry.',
      });
      this.scheduleVisualFallback(sentence, index, token);
    }
  }
}

export const audioGuide = new AudioGuideEngine();
