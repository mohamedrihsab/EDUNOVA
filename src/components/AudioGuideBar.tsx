import React, { useEffect } from 'react';
import { inferDirForLang, audioGuide } from '../services/audioGuideService';
import type { AudioLangCode } from '../data/class1Canonical';
import { KidAudioStrip, type KidAudioLanguageOption } from '../components/kids/KidAudioStrip';

export interface AudioLangOption {
  code: AudioLangCode;
  label: string;
  text: string;
  dir?: 'ltr' | 'rtl';
}

interface AudioGuideBarProps {
  id?: string;
  text: string;
  lang?: AudioLangCode;
  dir?: 'ltr' | 'rtl';
  label?: string;
  autoSpeak?: boolean;
  compact?: boolean;
  showAutoReadToggle?: boolean;
  showMuteToggle?: boolean;
  langOptions?: AudioLangOption[];
  onLangChange?: (code: AudioLangCode) => void;
}

/**
 * Simplified AudioGuideBar delegating to the calm 3-control KidAudioStrip:
 * Listen / Pause, Slow toggle, and optional Language switch.
 * Removes technical diagnostic banners, Auto-Read switches, speed cycles,
 * and OS voice-pack popups from learner-facing screens (moved to Grown-Ups).
 */
export const AudioGuideBar: React.FC<AudioGuideBarProps> = ({
  id,
  text,
  lang = 'en-IN',
  dir,
  label = 'Listen',
  autoSpeak = false,
  compact = false,
  langOptions,
  onLangChange,
}) => {
  const effectiveDir = dir ?? inferDirForLang(lang);
  const resolvedId = id || `audio-bar-${lang}-${text.slice(0, 24)}`;

  useEffect(() => {
    const clean = text.replace(/\s+/g, ' ').trim();
    if (autoSpeak && clean) {
      audioGuide.speak(text, lang, { id: resolvedId, dir: effectiveDir, autoTriggered: true });
    }
    return () => {
      if (id) audioGuide.stop(id);
    };
  }, [autoSpeak, text, lang, id, resolvedId, effectiveDir]);

  const kidLangs: KidAudioLanguageOption[] | undefined =
    langOptions && langOptions.length >= 2
      ? langOptions.map((o) => ({ code: o.code, label: o.label }))
      : undefined;

  return (
    <div className={compact ? 'inline-block' : 'rounded-3xl bg-[#FFF9EC] dark:bg-sky-950/25 border-2 border-amber-200/70 dark:border-sky-900/60 p-3 sm:p-3.5'}>
      <KidAudioStrip
        id={resolvedId}
        text={text}
        dir={effectiveDir}
        activeLang={lang}
        languages={kidLangs}
        onLanguageChange={onLangChange}
        listenLabel={label === 'Listen to Guide' ? 'Listen' : label}
        compact={compact}
      />
    </div>
  );
};
