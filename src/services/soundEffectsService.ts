/**
 * Zero-dependency Web Audio API chime & sound-effects engine for young learners.
 * Synthesizes gentle marimba, bell, and sparkle cues offline with zero API keys.
 */

const CHIMES_STORAGE_KEY = 'edunova_chimes_enabled_v1';

class SoundEffectsEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private listeners = new Set<(enabled: boolean) => void>();

  constructor() {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const stored = window.localStorage.getItem(CHIMES_STORAGE_KEY);
        if (stored === 'false') this.enabled = false;
      } catch {
        // ignore storage restrictions
      }
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setEnabled(value: boolean) {
    this.enabled = value;
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(CHIMES_STORAGE_KEY, String(value));
      } catch {
        // ignore storage restrictions
      }
    }
    this.listeners.forEach((fn) => fn(this.enabled));
  }

  toggle(): boolean {
    const next = !this.enabled;
    this.setEnabled(next);
    if (next) this.playTap();
    return next;
  }

  subscribe(fn: (enabled: boolean) => void): () => void {
    this.listeners.add(fn);
    fn(this.enabled);
    return () => this.listeners.delete(fn);
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    delaySec = 0,
    type: OscillatorType = 'sine',
    volume = 0.08,
    endFreq?: number,
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const startAt = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, startAt);
      if (endFreq && endFreq > 0) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, startAt + durationSec);
      }

      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(Math.min(0.14, volume), startAt + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startAt);
      osc.stop(startAt + durationSec + 0.02);
    } catch {
      // Never break UI interactions if Web Audio fails
    }
  }

  /** Soft wooden marimba bubble tap for cards and tabs. */
  playTap() {
    this.playTone(520, 0.085, 0, 'triangle', 0.06, 660);
  }

  /** Gentle ascending two-note page turn. */
  playFlip() {
    this.playTone(440, 0.1, 0, 'sine', 0.055, 587);
    this.playTone(659, 0.14, 0.06, 'sine', 0.05);
  }

  /** Sparkling star chime for correct answers and completed words. */
  playCorrect() {
    this.playTone(523.25, 0.16, 0, 'triangle', 0.085); // C5
    this.playTone(659.25, 0.18, 0.08, 'triangle', 0.085); // E5
    this.playTone(783.99, 0.3, 0.16, 'sine', 0.09); // G5
  }

  /** Friendly soft wobble for wrong quiz attempts — never a harsh buzzer. */
  playTryAgain() {
    this.playTone(330, 0.14, 0, 'sine', 0.06, 293.66);
    this.playTone(261.63, 0.2, 0.1, 'sine', 0.055, 246.94);
  }

  /** Joyful short celebration melody for earning stickers & finishing a story. */
  playFanfare() {
    this.playTone(523.25, 0.16, 0, 'triangle', 0.085); // C5
    this.playTone(659.25, 0.16, 0.1, 'triangle', 0.085); // E5
    this.playTone(783.99, 0.16, 0.2, 'triangle', 0.085); // G5
    this.playTone(1046.5, 0.42, 0.3, 'sine', 0.095); // C6
  }

  /** Cute little twinkle when Pip the mascot waves hello. */
  playWave() {
    this.playTone(698.46, 0.12, 0, 'sine', 0.055);
    this.playTone(880, 0.18, 0.08, 'sine', 0.055);
  }

  /** Play a single warm xylophone note (used in KG Rainbow Xylophone & Counting). */
  playNote(freq: number) {
    this.playTone(freq, 0.34, 0, 'triangle', 0.1);
    this.playTone(freq * 2, 0.16, 0, 'sine', 0.03);
  }

  /** Soft bouncy toy drum thump. */
  playDrum() {
    this.playTone(155, 0.18, 0, 'sine', 0.13, 62);
  }

  /** Crisp happy soap-bubble pop! */
  playPop() {
    this.playTone(480, 0.065, 0, 'sine', 0.085, 980);
  }

  /** Shiny little brass bell ting! */
  playBell() {
    this.playTone(1046.5, 0.45, 0, 'sine', 0.08);
    this.playTone(2093.0, 0.25, 0, 'sine', 0.035);
  }

  /** Playful bright shaker / tambourine sparkle. */
  playShaker() {
    this.playTone(1400, 0.04, 0, 'triangle', 0.045, 900);
    this.playTone(1700, 0.04, 0.03, 'triangle', 0.04, 1100);
    this.playTone(1900, 0.05, 0.06, 'sine', 0.035, 1300);
  }
}

export const soundEffects = new SoundEffectsEngine();
