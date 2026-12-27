import React, { useEffect, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Pause,
  Play,
  Square,
  RotateCcw,
  Gauge,
  BookOpenCheck,
} from 'lucide-react';
import {
  AUDIO_LANGUAGES,
  AUDIO_RATE_PRESETS,
  audioGuide,
  type AudioGuideState,
} from '../services/audioGuideService';

function formatRate(rate: number): string {
  const preset = AUDIO_RATE_PRESETS.find((p) => Math.abs(p.value - rate) < 0.08);
  return preset ? preset.short : `${rate.toFixed(1)}x`;
}

export const GlobalAudioDock: React.FC<{ offsetForMobileNav?: boolean }> = ({
  offsetForMobileNav = false,
}) => {
  const [state, setState] = useState<AudioGuideState>(() => audioGuide.getState());

  useEffect(() => audioGuide.subscribe(setState), []);

  // Only show the dock while actively speaking/paused so idle screens stay completely clean
  if (!state.speaking && !state.paused) return null;

  const langMeta = AUDIO_LANGUAGES.find((l) => l.code === state.lang);
  const currentLine =
    state.activeSentenceIndex >= 0 && state.sentences[state.activeSentenceIndex]
      ? state.sentences[state.activeSentenceIndex]
      : state.activeText;
  const total = state.sentences.length;
  const currentNum = state.activeSentenceIndex >= 0 ? state.activeSentenceIndex + 1 : 0;

  return (
    <div
      className={`no-print fixed ${offsetForMobileNav ? 'bottom-[calc(4rem+env(safe-area-inset-bottom))] md:bottom-4' : 'bottom-[calc(0.75rem+env(safe-area-inset-bottom))] md:bottom-4'} inset-x-2.5 sm:inset-x-4 z-[35] max-w-3xl mx-auto`}
      role="region"
      aria-label="Global audio guide controls"
    >
      <div className="rounded-2xl border border-sky-300 dark:border-sky-800 bg-white/95 dark:bg-[#151C30]/95 backdrop-blur-md shadow-xl px-3 py-2 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
        {/* Live caption & language */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => {
              audioGuide.unlock();
              audioGuide.togglePause();
            }}
            aria-label={state.paused ? 'Resume audio' : 'Pause audio'}
            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] sm:min-h-[42px] sm:min-w-[42px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white cursor-pointer shrink-0"
          >
            {state.paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
              {!state.paused && state.speechStarted && (
                <span className="inline-flex items-end gap-0.5 h-2.5 shrink-0" aria-hidden="true">
                  <span className="w-0.5 h-2.5 bg-sky-600 dark:bg-sky-400 origin-bottom animate-speak-wave" />
                  <span className="w-0.5 h-2 bg-sky-600 dark:bg-sky-400 origin-bottom animate-speak-wave [animation-delay:150ms]" />
                  <span className="w-0.5 h-2.5 bg-sky-600 dark:bg-sky-400 origin-bottom animate-speak-wave [animation-delay:300ms]" />
                </span>
              )}
              <span className="truncate">
                {state.paused
                  ? 'Paused'
                  : state.fallbackMode === 'visual_timer'
                    ? 'Visual Guide · No Voice'
                    : state.speechStarted
                      ? 'Speaking Aloud'
                      : 'Starting Voice'}
              </span>
              {langMeta && <span className="font-mono-num opacity-80 shrink-0">{langMeta.shortLabel}</span>}
              {total > 1 && currentNum > 0 && (
                <span className="font-mono-num opacity-80 shrink-0">
                  {currentNum}/{total}
                </span>
              )}
            </div>
            <div
              dir={state.dir}
              className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 truncate"
            >
              {currentLine}
            </div>
            {state.audioError && !state.paused && (
              <div className="text-[11px] text-amber-700 dark:text-amber-300 truncate mt-0.5">
                {state.audioError}
              </div>
            )}
          </div>
        </div>

        {/* Transport utilities */}
        <div className="flex items-center justify-end gap-1.5 shrink-0 pt-1.5 sm:pt-0 border-t border-slate-100 dark:border-slate-800/80 sm:border-t-0">
          <button
            type="button"
            onClick={() => audioGuide.cycleRate()}
            title="Cycle playback speed"
            className="inline-flex items-center gap-1 min-h-[40px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold font-mono-num text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Gauge className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            {formatRate(state.rate)}
          </button>

          <button
            type="button"
            onClick={() => audioGuide.toggleAutoRead()}
            title={state.autoRead ? 'Auto-Read On' : 'Auto-Read Off'}
            aria-label="Toggle auto-read"
            className={`inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg border cursor-pointer shrink-0 ${
              state.autoRead
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <BookOpenCheck className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              audioGuide.unlock();
              audioGuide.replay();
            }}
            aria-label="Replay"
            title="Replay from start"
            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => audioGuide.toggleMuted()}
            aria-label={state.muted ? 'Unmute' : 'Mute'}
            title={state.muted ? 'Unmute' : 'Mute'}
            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            {state.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => audioGuide.stop()}
            aria-label="Stop and close audio bar"
            title="Stop"
            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white cursor-pointer shrink-0"
          >
            <Square className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
