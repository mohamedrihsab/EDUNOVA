import React, { useEffect, useState } from 'react';
import { Languages, Pause, Play, Turtle, Volume2 } from 'lucide-react';
import type { AudioLangCode } from '../../data/class1Canonical';
import { audioGuide, type AudioGuideState } from '../../services/audioGuideService';
import { soundEffects } from '../../services/soundEffectsService';

export interface KidAudioLanguageOption {
  code: AudioLangCode;
  label: string;
}

interface KidAudioStripProps {
  id: string;
  text: string;
  dir?: 'ltr' | 'rtl';
  activeLang: AudioLangCode;
  languages?: KidAudioLanguageOption[];
  onLanguageChange?: (code: AudioLangCode) => void;
  listenLabel?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Ultra-simple 3-control audio bar designed specifically for Class 1-4 kids:
 * 1) Big Listen / Pause button
 * 2) Slow toggle (tortoise speed)
 * 3) Language switch (only when multiple languages are available)
 *
 * Technical voice diagnostics and OS voice-pack guides live exclusively in Grown-Ups.
 */
export const KidAudioStrip: React.FC<KidAudioStripProps> = ({
  id,
  text,
  dir = 'ltr',
  activeLang,
  languages,
  onLanguageChange,
  listenLabel = 'Listen',
  compact = false,
  className = '',
}) => {
  const [audioState, setAudioState] = useState<AudioGuideState>(() => audioGuide.getState());

  useEffect(() => audioGuide.subscribe(setAudioState), []);

  const isMine = audioState.activeId === id;
  const isPlaying = isMine && audioState.speaking && !audioState.paused;
  const isPaused = isMine && audioState.speaking && audioState.paused;
  const isSlow = audioState.rate <= 0.86;

  const handleListen = () => {
    soundEffects.playTap();
    audioGuide.unlock();
    if (isPlaying) {
      audioGuide.pause();
      return;
    }
    if (isPaused) {
      audioGuide.resume();
      return;
    }
    audioGuide.speak(text, activeLang, { id, dir, unmute: true });
  };

  const handleToggleSlow = () => {
    soundEffects.playTap();
    audioGuide.toggleSlow();
  };

  const handleCycleLang = () => {
    if (!languages || languages.length < 2 || !onLanguageChange) return;
    soundEffects.playFlip();
    const currentIdx = languages.findIndex((l) => l.code === activeLang);
    const next = languages[(currentIdx + 1) % languages.length];
    onLanguageChange(next.code);
    if (isMine && audioState.speaking) {
      // Caller can re-trigger or we stop cleanly so the new language text reads cleanly
      audioGuide.stop(id);
    }
  };

  const activeLangMeta = languages?.find((l) => l.code === activeLang);
  const nextLangMeta =
    languages && languages.length >= 2
      ? languages[(languages.findIndex((l) => l.code === activeLang) + 1) % languages.length]
      : null;

  return (
    <div
      dir="ltr"
      className={`flex flex-wrap items-center gap-2.5 ${className}`}
    >
      {/* 1. Primary Big Listen / Pause Button */}
      <button
        type="button"
        onClick={handleListen}
        aria-pressed={isPlaying}
        aria-label={isPlaying ? 'Pause reading' : isPaused ? 'Keep reading' : listenLabel}
        className={`kid-press inline-flex items-center justify-center gap-2.5 font-display font-semibold cursor-pointer transition-all select-none ${
          compact
            ? 'min-h-[48px] px-5 rounded-2xl text-base'
            : 'min-h-[56px] px-6 sm:px-7 rounded-2xl text-lg'
        } ${
          isPlaying
            ? 'bg-amber-400 hover:bg-amber-300 text-amber-950 shadow-[0_4px_0_#D97706]'
            : 'bg-sky-500 hover:bg-sky-400 text-white shadow-[0_4px_0_#0284C7]'
        }`}
      >
        {isPlaying ? (
          <>
            <Pause className="h-5 w-5 shrink-0 fill-current" />
            <span>Pause</span>
            <span className="inline-flex items-end gap-0.5 h-4 ml-0.5" aria-hidden="true">
              <span className="w-1 h-2 bg-amber-950/80 rounded-full animate-speak-wave" />
              <span className="w-1 h-3.5 bg-amber-950/80 rounded-full animate-speak-wave [animation-delay:140ms]" />
              <span className="w-1 h-2.5 bg-amber-950/80 rounded-full animate-speak-wave [animation-delay:280ms]" />
            </span>
          </>
        ) : isPaused ? (
          <>
            <Play className="h-5 w-5 shrink-0 fill-current" />
            <span>Keep Reading</span>
          </>
        ) : (
          <>
            <Volume2 className="h-5 w-5 shrink-0" />
            <span>{listenLabel}</span>
          </>
        )}
      </button>

      {/* 2. Simple Slow / Normal Toggle */}
      <button
        type="button"
        onClick={handleToggleSlow}
        aria-pressed={isSlow}
        aria-label={isSlow ? 'Switch to normal speed' : 'Read slowly'}
        className={`kid-press inline-flex items-center justify-center gap-2 font-display font-semibold cursor-pointer select-none border-2 ${
          compact
            ? 'min-h-[48px] px-4 rounded-2xl text-sm'
            : 'min-h-[56px] px-5 rounded-2xl text-base'
        } ${
          isSlow
            ? 'bg-emerald-100 dark:bg-emerald-950/70 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 shadow-[0_3px_0_#34D399] dark:shadow-[0_3px_0_#065F46]'
            : 'bg-white dark:bg-[#1E2942] border-[#E8E2D5] dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-[0_3px_0_#D8D0C0] dark:shadow-[0_3px_0_#0F172A]'
        }`}
      >
        <Turtle className="h-5 w-5 shrink-0" />
        <span>{isSlow ? 'Slow On' : 'Slow'}</span>
      </button>

      {/* 3. Language Switch (shown ONLY when the chapter has 2+ languages) */}
      {languages && languages.length >= 2 && onLanguageChange && nextLangMeta && (
        <button
          type="button"
          onClick={handleCycleLang}
          aria-label={`Switch language from ${activeLangMeta?.label || 'English'} to ${nextLangMeta.label}`}
          className={`kid-press inline-flex items-center justify-center gap-2 font-display font-semibold cursor-pointer select-none border-2 bg-white dark:bg-[#1E2942] border-[#E8E2D5] dark:border-slate-700 text-violet-800 dark:text-violet-200 shadow-[0_3px_0_#D8D0C0] dark:shadow-[0_3px_0_#0F172A] ${
            compact
              ? 'min-h-[48px] px-4 rounded-2xl text-sm'
              : 'min-h-[56px] px-5 rounded-2xl text-base'
          }`}
        >
          <Languages className="h-5 w-5 shrink-0 text-violet-500" />
          <span dir="auto">{activeLangMeta?.label || 'English'}</span>
        </button>
      )}
    </div>
  );
};
