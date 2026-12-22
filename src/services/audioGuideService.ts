import type { AudioLangCode } from '../data/class1Canonical';

export interface AudioGuideState {
  speaking: boolean;
  activeText: string;
  lang: AudioLangCode;
  rate: number;
  hasNativeVoice: boolean;
}

type Listener = (state: AudioGuideState) => void;

class AudioGuideEngine {
  private listeners = new Set<Listener>();
  private state: AudioGuideState = {
    speaking: false,
    activeText: '',
    lang: 'en-IN',
    rate: 0.9,
    hasNativeVoice: true,
  };

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    fn(this.state);
    return () => this.listeners.delete(fn);
  }

  private emit(partial: Partial<AudioGuideState>) {
    this.state = { ...this.state, ...partial };
    this.listeners.forEach((fn) => fn(this.state));
  }

  private pickVoice(lang: AudioLangCode): { voice: SpeechSynthesisVoice | null; found: boolean } {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return { voice: null, found: false };
    }
    const voices = window.speechSynthesis.getVoices();
    const prefix = lang.split('-')[0].toLowerCase();
    const exact = voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase());
    if (exact) return { voice: exact, found: true };
    const family = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (family) return { voice: family, found: true };
    const enFallback = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    return { voice: enFallback || null, found: false };
  }

  setRate(rate: number) {
    this.emit({ rate: Math.max(0.7, Math.min(1.25, rate)) });
  }

  stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.emit({ speaking: false, activeText: '' });
  }

  speak(text: string, lang: AudioLangCode = 'en-IN', rateOverride?: number) {
    const clean = text.replace(/\\[a-zA-Z]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!clean) return;

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.emit({ speaking: false, activeText: clean, lang, hasNativeVoice: false });
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const { voice, found } = this.pickVoice(lang);
      const utt = new SpeechSynthesisUtterance(clean);
      utt.lang = voice ? voice.lang : lang;
      if (voice) utt.voice = voice;
      utt.rate = rateOverride ?? this.state.rate;
      utt.onstart = () => {
        this.emit({ speaking: true, activeText: clean, lang, hasNativeVoice: found });
      };
      utt.onend = () => {
        this.emit({ speaking: false });
      };
      utt.onerror = () => {
        this.emit({ speaking: false });
      };
      window.speechSynthesis.speak(utt);
    } catch {
      this.emit({ speaking: false, activeText: clean, hasNativeVoice: false });
    }
  }
}

export const audioGuide = new AudioGuideEngine();
