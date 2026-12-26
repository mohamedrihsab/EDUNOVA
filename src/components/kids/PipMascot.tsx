import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { STORYBOOK_ASSETS } from '../../data/storybookAssets';
import { audioGuide } from '../../services/audioGuideService';
import { soundEffects } from '../../services/soundEffectsService';

interface PipMascotProps {
  message?: string;
  speakText?: string;
  speaking?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onTap?: () => void;
}

/**
 * Pip the friendly storybook owl — cheers young children on, waves with a soft
 * chime when tapped, and reads short hints aloud without overwhelming text.
 */
export const PipMascot: React.FC<PipMascotProps> = ({
  message,
  speakText,
  speaking = false,
  size = 'md',
  className = '',
  onTap,
}) => {
  const [waving, setWaving] = useState(false);

  const dim =
    size === 'sm'
      ? 'h-14 w-14'
      : size === 'lg'
        ? 'h-24 w-24 sm:h-28 sm:w-28'
        : 'h-16 w-16 sm:h-20 sm:w-20';

  const handlePress = () => {
    if (Math.random() > 0.5) soundEffects.playGiggle();
    else soundEffects.playWave();
    setWaving(true);
    window.setTimeout(() => setWaving(false), 650);
    if (onTap) {
      onTap();
      return;
    }
    const line = speakText || message;
    if (line) {
      audioGuide.unlock();
      audioGuide.speak(line, 'en-IN', { id: 'pip-mascot-hint', unmute: true });
    }
  };

  return (
    <div className={`flex items-center gap-3 sm:gap-4 ${className}`}>
      <button
        type="button"
        onClick={handlePress}
        aria-label="Tap Pip the owl to hear a friendly tip"
        className={`relative shrink-0 rounded-full p-1 bg-[#FFFDF7] dark:bg-amber-100/95 border-3 transition-transform cursor-pointer select-none shadow-[0_4px_0_#E8D9B5] dark:shadow-[0_4px_0_#78350F] ${
          speaking
            ? 'border-amber-400 scale-105 animate-breathe'
            : waving
              ? 'border-sky-400 scale-110 -rotate-6'
              : 'border-amber-200 dark:border-amber-300 hover:scale-105'
        } ${dim}`}
      >
        <img
          src={STORYBOOK_ASSETS.mascotPipOwl}
          alt="Pip the friendly owl"
          className="h-full w-full rounded-full object-cover"
        />
      </button>

      {message && (
        <button
          type="button"
          onClick={handlePress}
          className="kid-press relative text-left rounded-3xl bg-white dark:bg-[#1E2942] border-2 border-[#E8E2D5] dark:border-slate-700 px-4 py-3 shadow-[0_4px_0_#E8E2D5] dark:shadow-[0_4px_0_#0F172A] cursor-pointer max-w-md min-w-0"
        >
          <p className="font-display font-medium text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-snug">
            {message}
          </p>
          <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-300">
            <Volume2 className="h-3.5 w-3.5" /> Tap Pip to hear
          </span>
        </button>
      )}
    </div>
  );
};
