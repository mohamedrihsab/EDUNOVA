import React, { useEffect, useState } from 'react';
import { Volume2, Square, RotateCcw, Gauge } from 'lucide-react';
import { audioGuide, type AudioGuideState } from '../services/audioGuideService';
import type { AudioLangCode } from '../data/class1Canonical';

interface AudioGuideBarProps {
  text: string;
  lang?: AudioLangCode;
  dir?: 'ltr' | 'rtl';
  label?: string;
  autoSpeak?: boolean;
  compact?: boolean;
}

export const AudioGuideBar: React.FC<AudioGuideBarProps> = ({
  text,
  lang = 'en-IN',
  dir = 'ltr',
  label = 'Audio Guide',
  autoSpeak = false,
  compact = false,
}) => {
  const [state, setState] = useState<AudioGuideState>({
    speaking: false,
    activeText: '',
    lang,
    rate: 0.9,
    hasNativeVoice: true,
  });

  useEffect(() => audioGuide.subscribe(setState), []);

  useEffect(() => {
    if (autoSpeak && text) {
      audioGuide.speak(text, lang);
    }
    return () => {
      audioGuide.stop();
    };
  }, [autoSpeak, text, lang]);

  const isThisSpeaking = state.speaking && state.activeText === text.replace(/\s+/g, ' ').trim();
  const isSlow = state.rate <= 0.8;

  if (compact) {
    return (
      <button
        type="button"
        onClick={() => (isThisSpeaking ? audioGuide.stop() : audioGuide.speak(text, lang))}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
          isThisSpeaking
            ? 'bg-sky-600 border-sky-600 text-white'
            : 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-200 hover:bg-sky-100 dark:hover:bg-sky-900/60'
        }`}
      >
        {isThisSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
        {isThisSpeaking ? 'Stop' : 'Listen'}
      </button>
    );
  }

  return (
    <div
      dir={dir}
      className="rounded-xl border border-sky-200 dark:border-sky-900/70 bg-sky-50/70 dark:bg-sky-950/30 p-3.5 flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <button
          type="button"
          onClick={() => (isThisSpeaking ? audioGuide.stop() : audioGuide.speak(text, lang))}
          className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
            isThisSpeaking
              ? 'bg-slate-900 text-white hover:bg-slate-800'
              : 'bg-sky-600 text-white hover:bg-sky-700'
          }`}
        >
          {isThisSpeaking ? <Square className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          {isThisSpeaking ? 'Stop Voice' : label}
        </button>

        <div className="min-w-0 text-xs text-slate-700 dark:text-slate-200">
          <div className="font-semibold text-sky-800 dark:text-sky-300">
            {isThisSpeaking ? 'Speaking aloud...' : 'Tap Listen to hear this guide'}
          </div>
          {!state.hasNativeVoice && lang !== 'en-IN' && (
            <div className="text-[11px] text-amber-700 dark:text-amber-300">
              Your device lacks a native {lang} voice; showing visual text guide clearly.
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            const nextRate = isSlow ? 0.95 : 0.78;
            audioGuide.setRate(nextRate);
            if (isThisSpeaking) audioGuide.speak(text, lang, nextRate);
          }}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg border border-sky-200 dark:border-sky-800 bg-white dark:bg-[#151C30] text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Gauge className="h-3.5 w-3.5 text-sky-600" />
          {isSlow ? 'Slow (0.8x)' : 'Normal (1.0x)'}
        </button>
        <button
          type="button"
          onClick={() => audioGuide.speak(text, lang)}
          aria-label="Replay audio"
          className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg border border-sky-200 dark:border-sky-800 bg-white dark:bg-[#151C30] text-sky-700 dark:text-sky-300 cursor-pointer hover:bg-sky-100 dark:hover:bg-sky-900/50"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
