import React, { useEffect, useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import {
  audioGuide,
  inferDirForLang,
  splitIntoSentences,
  type AudioGuideState,
} from '../services/audioGuideService';
import type { AudioLangCode } from '../data/class1Canonical';

interface SentenceHighlightReaderProps {
  audioId: string;
  text: string;
  lang?: AudioLangCode;
  dir?: 'ltr' | 'rtl';
  heading?: string;
  className?: string;
}

export const SentenceHighlightReader: React.FC<SentenceHighlightReaderProps> = ({
  audioId,
  text,
  lang = 'en-IN',
  dir,
  heading,
  className = '',
}) => {
  const [state, setState] = useState<AudioGuideState>(() => audioGuide.getState());

  useEffect(() => audioGuide.subscribe(setState), []);

  const effectiveDir = dir ?? inferDirForLang(lang);
  const sentences = useMemo(() => splitIntoSentences(text, lang), [text, lang]);
  const isOwner = state.activeId === audioId;
  const activeIdx = isOwner ? state.activeSentenceIndex : -1;

  const fontFamilyClass =
    lang === 'ar-SA'
      ? 'font-["Noto_Naskh_Arabic",serif] text-xl leading-[2.1]'
      : lang === 'ml-IN'
        ? 'font-["Noto_Sans_Malayalam",sans-serif] text-base sm:text-lg leading-[1.9]'
        : lang === 'hi-IN'
          ? 'font-["Noto_Sans_Devanagari",sans-serif] text-base sm:text-lg leading-[1.9]'
          : 'text-base sm:text-lg leading-relaxed';

  return (
    <div dir={effectiveDir} className={`space-y-3 ${className}`}>
      {heading && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            {heading}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Tap any sentence to hear it
          </span>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 p-4 sm:p-5 space-y-2">
        {sentences.map((sentence, idx) => {
          const isCurrent = activeIdx === idx && (state.speaking || state.paused);
          const isDone = activeIdx > idx && state.speaking;
          return (
            <button
              key={`${audioId}-${idx}`}
              type="button"
              onClick={() => {
                audioGuide.unlock();
                if (isOwner && state.lang === lang && state.sentences.length === sentences.length && !state.muted) {
                  audioGuide.jumpToSentence(idx);
                } else {
                  audioGuide.speak(text, lang, {
                    id: audioId,
                    dir: effectiveDir,
                    startSentenceIndex: idx,
                    unmute: true,
                  });
                }
              }}
              className={`group w-full text-start px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer flex items-start gap-2.5 ${fontFamilyClass} ${
                isCurrent
                  ? 'border-sky-500 bg-sky-100/90 dark:bg-sky-900/50 text-slate-950 dark:text-white font-semibold'
                  : isDone
                    ? 'border-transparent bg-emerald-50/50 dark:bg-emerald-950/20 text-slate-700 dark:text-slate-300'
                    : 'border-transparent hover:border-slate-200 dark:hover:border-slate-700 hover:bg-white dark:hover:bg-[#151C30] text-slate-800 dark:text-slate-200'
              }`}
            >
              <span
                className={`mt-1.5 inline-flex items-center justify-center h-6 w-6 rounded-lg shrink-0 transition-colors ${
                  isCurrent
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-200/80 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:bg-sky-100 group-hover:text-sky-700 dark:group-hover:bg-sky-900/50 dark:group-hover:text-sky-300'
                }`}
              >
                <Volume2 className="h-3.5 w-3.5" />
              </span>
              <span className="flex-1 min-w-0">{sentence}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
