import type { AudioLangCode } from '../data/class1Canonical';
import { normalizeForSpeech, selectPreferredIndianFemaleVoice } from '../utils/speechNormalizer';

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

export const AUDIO_RATE_PRESETS: { value: number; label: string; short: string }[] = [
  { value: 0.78, label: 'Slow (0.8x)', short: '0.8x' },
  { value: 0.95, label: 'Normal (1.0x)', short: '1.0x' },
  { value: 1.12, label: 'Fast (1.1x)', short: '1.1x' },
];

export interface VoiceSupportInfo {
  lang: AudioLangCode;
  hasNativeVoice: boolean;
  voiceName: string | null;
  availableCount: number;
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
}

export interface SpeakOptions {
  id?: string;
  dir?: 'ltr' | 'rtl';
  rate?: number;
  autoTriggered?: boolean;
  startSentenceIndex?: number;
}

type Listener = (state: AudioGuideState) => void;

const PREFS_STORAGE_KEY = 'edunova_audio_prefs_v1';

interface StoredAudioPrefs {
  rate?: number;
  muted?: boolean;
  autoRead?: boolean;
}

export function inferDirForLang(lang: AudioLangCode): 'ltr' | 'rtl' {
  return lang.toLowerCase().startsWith('ar') ? 'rtl' : 'ltr';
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
  const defaults = { rate: 0.95, muted: false, autoRead: false };
  if (typeof window === 'undefined' || !window.localStorage) return defaults;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as StoredAudioPrefs;
    return {
      rate: typeof parsed.rate === 'number' ? Math.max(0.7, Math.min(1.25, parsed.rate)) : defaults.rate,
      muted: Boolean(parsed.muted),
      autoRead: Boolean(parsed.autoRead),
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

class AudioGuideEngine {
  private listeners = new Set<Listener>();
  private runToken = 0;
  private timerId: ReturnType<typeof setTimeout> | null = null;
  private lastSourceText = '';
  private lastLang: AudioLangCode = 'en-IN';
  private lastOptions: SpeakOptions = {};
  private voicesBound = false;
  private state: AudioGuideState;

  constructor() {
    const prefs = loadPrefs();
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
      hasNativeVoice: true,
      voiceName: null,
      fallbackMode: 'native',
      availableVoiceCount: 0,
    };
    this.bindVoicesListener();
  }

  private bindVoicesListener() {
    if (this.voicesBound || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.voicesBound = true;
    const refresh = () => {
      const support = this.getVoiceSupport(this.state.lang);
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

  private getSpeechApi(): SpeechSynthesis | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    return window.speechSynthesis;
  }

  private cancelHardwareSpeech() {
    const api = this.getSpeechApi();
    if (!api) return;
    try {
      api.cancel();
    } catch {
      // ignore cancel errors
    }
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
    });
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
    const api = this.getSpeechApi();
    if (!api) {
      return { lang, hasNativeVoice: false, voiceName: null, availableCount: 0 };
    }
    const voices = api.getVoices() || [];
    const prefix = lang.split('-')[0].toLowerCase();
    const hasNative = voices.some((v) => v.lang.toLowerCase().replace('_', '-').startsWith(prefix));
    const picked = selectPreferredIndianFemaleVoice(voices, lang);
    return {
      lang,
      hasNativeVoice: hasNative,
      voiceName: picked ? picked.name : null,
      availableCount: voices.length,
    };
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
      this.clearTimer();
      this.cancelHardwareSpeech();
      this.runToken += 1;
      this.emit({
        muted: true,
        speaking: false,
        paused: false,
      });
    } else {
      this.emit({ muted: false });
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
    this.clearTimer();
    this.cancelHardwareSpeech();
    this.emit({
      speaking: false,
      paused: false,
      activeSentenceIndex: -1,
      charIndex: 0,
      activeText: '',
      activeId: null,
      sentences: [],
    });
  }

  pause() {
    if (!this.state.speaking || this.state.paused) return;
    this.clearTimer();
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
    const api = this.getSpeechApi();
    if (this.state.fallbackMode !== 'visual_timer' && api && api.paused) {
      try {
        api.resume();
        this.emit({ paused: false });
        return;
      } catch {
        // Fall through to re-speaking current sentence
      }
    }
    this.emit({ paused: false });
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
    this.clearTimer();
    this.cancelHardwareSpeech();
    this.emit({
      speaking: true,
      paused: false,
      activeSentenceIndex: clamped,
      charIndex: 0,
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
    this.clearTimer();
    this.cancelHardwareSpeech();

    const support = this.getVoiceSupport(lang);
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
    const nextIdx = index + 1;
    if (nextIdx < this.state.sentences.length) {
      this.playSentenceAt(nextIdx, token);
    } else {
      this.emit({
        speaking: false,
        paused: false,
        activeSentenceIndex: -1,
        charIndex: 0,
      });
    }
  }

  private playSentenceAt(index: number, token: number) {
    if (token !== this.runToken) return;
    const sentence = this.state.sentences[index];
    if (!sentence) {
      this.emit({ speaking: false, paused: false, activeSentenceIndex: -1, charIndex: 0 });
      return;
    }

    this.emit({ activeSentenceIndex: index, charIndex: 0, speaking: true, paused: false });

    const api = this.getSpeechApi();
    if (!api || typeof SpeechSynthesisUtterance === 'undefined') {
      this.scheduleVisualFallback(sentence, index, token);
      return;
    }

    const spokenSentence = sanitizeForAudio(sentence);
    if (!spokenSentence) {
      this.advanceAfterSentence(index, token);
      return;
    }

    try {
      const voices = api.getVoices() || [];
      const picked = selectPreferredIndianFemaleVoice(voices, this.state.lang);
      const utt = new SpeechSynthesisUtterance(spokenSentence);
      utt.lang = picked ? picked.lang : this.state.lang;
      if (picked) utt.voice = picked;
      utt.rate = this.state.rate;

      let settled = false;
      const done = () => {
        if (settled || token !== this.runToken) return;
        settled = true;
        this.clearTimer();
        this.advanceAfterSentence(index, token);
      };

      utt.onboundary = (event) => {
        if (token !== this.runToken || typeof event.charIndex !== 'number') return;
        this.emit({ charIndex: event.charIndex });
      };

      utt.onend = done;
      utt.onerror = () => {
        if (settled || token !== this.runToken) return;
        settled = true;
        // Gracefully degrade to visual timer highlight if hardware speech errors
        this.emit({ fallbackMode: 'visual_timer' });
        this.scheduleVisualFallback(sentence, index, token);
      };

      // Safety watchdog in case a browser swallows `onend`
      const maxWaitMs = Math.max(
        3500,
        Math.min(18000, Math.round((spokenSentence.length / (6 * this.state.rate)) * 1000) + 2000),
      );
      this.timerId = setTimeout(done, maxWaitMs);

      api.speak(utt);
    } catch {
      this.emit({ fallbackMode: 'visual_timer' });
      this.scheduleVisualFallback(sentence, index, token);
    }
  }
}

export const audioGuide = new AudioGuideEngine();
