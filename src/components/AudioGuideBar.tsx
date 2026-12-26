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
  AlertTriangle,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AUDIO_RATE_PRESETS,
  audioGuide,
  inferDirForLang,
  type AudioGuideState,
} from '../services/audioGuideService';
import type { AudioLangCode } from '../data/class1Canonical';
import { VoicePickerGuide } from './VoicePickerGuide';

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

function formatRateShort(rate: number): string {
  const preset = AUDIO_RATE_PRESETS.find((p) => Math.abs(p.value - rate) < 0.08);
  return preset ? preset.short : `${rate.toFixed(1)}x`;
}

export const AudioGuideBar: React.FC<AudioGuideBarProps> = ({
  id,
  text,
  lang = 'en-IN',
  dir,
  label = 'Listen to Guide',
  autoSpeak = false,
  compact = false,
  showAutoReadToggle = true,
  showMuteToggle = true,
  langOptions,
  onLangChange,
}) => {
  const [state, setState] = useState<AudioGuideState>(() => audioGuide.getState());
  const [voiceGuideOpen, setVoiceGuideOpen] = useState(false);

  useEffect(() => audioGuide.subscribe(setState), []);

  const effectiveDir = dir ?? inferDirForLang(lang);
  const normalizedTarget = text.replace(/\s+/g, ' ').trim();
  const isOwner = id
    ? state.activeId === id
    : state.activeText === normalizedTarget && state.activeText.length > 0;
  const isThisPlaying = state.speaking && !state.paused && isOwner;
  const isThisPaused = state.speaking && state.paused && isOwner;

  useEffect(() => {
    if (autoSpeak && normalizedTarget) {
      audioGuide.speak(text, lang, { id, dir: effectiveDir, autoTriggered: true });
    }
    return () => {
      if (id) audioGuide.stop(id);
    };
  }, [autoSpeak, text, lang, id, effectiveDir, normalizedTarget]);

  const voiceSupport = audioGuide.getVoiceSupport(lang);
  const totalSentences = isOwner ? state.sentences.length : 0;
  const currentSentenceNum =
    isOwner && state.activeSentenceIndex >= 0 ? state.activeSentenceIndex + 1 : 0;
  const progressPct =
    totalSentences > 0 && currentSentenceNum > 0
      ? Math.round((currentSentenceNum / totalSentences) * 100)
      : 0;

  if (compact) {
    return (
      <button
        type="button"
        onClick={() => {
          if (isThisPlaying) {
            audioGuide.stop(id);
          } else {
            audioGuide.unlock();
            audioGuide.speak(text, lang, { id, dir: effectiveDir, unmute: true });
          }
        }}
        aria-label={isThisPlaying ? 'Stop reading' : 'Listen aloud'}
        className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
          isThisPlaying
            ? 'bg-sky-600 border-sky-600 text-white'
            : 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-200 hover:bg-sky-100 dark:hover:bg-sky-900/60'
        }`}
      >
        {isThisPlaying ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
        {isThisPlaying ? 'Stop' : 'Listen'}
      </button>
    );
  }

  return (
    <div
      dir="ltr"
      className="rounded-xl border border-sky-200 dark:border-sky-900/70 bg-sky-50/70 dark:bg-sky-950/30 p-3 sm:p-3.5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        {/* Primary transport buttons */}
        <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
          {!isThisPlaying && !isThisPaused ? (
            <button
              type="button"
              onClick={() => {
                audioGuide.unlock();
                audioGuide.speak(text, lang, { id, dir: effectiveDir, unmute: true });
              }}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0"
            >
              <Volume2 className="h-4 w-4" />
              {label}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  audioGuide.unlock();
                  audioGuide.togglePause();
                }}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                {isThisPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                {isThisPaused ? 'Resume' : 'Pause'}
              </button>
              <button
                type="button"
                onClick={() => audioGuide.stop(id)}
                aria-label="Stop audio"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                <Square className="h-3.5 w-3.5" />
                Stop
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => {
              audioGuide.unlock();
              audioGuide.speak(text, lang, {
                id,
                dir: effectiveDir,
                startSentenceIndex: 0,
                unmute: true,
              });
            }}
            aria-label="Replay audio from start"
            title="Replay from start"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-sky-200 dark:border-sky-800 bg-white dark:bg-[#151C30] text-sky-700 dark:text-sky-300 cursor-pointer hover:bg-sky-100 dark:hover:bg-sky-900/50 shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          {/* Status readout */}
          <div className="w-full sm:w-auto sm:flex-1 min-w-0 text-xs text-slate-700 dark:text-slate-200">
            <div className="flex items-center gap-2 font-semibold text-sky-800 dark:text-sky-300">
              {isThisPlaying && (
                <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
                  <span className="w-0.5 h-3 bg-sky-600 dark:bg-sky-400 animate-pulse" />
                  <span className="w-0.5 h-2 bg-sky-600 dark:bg-sky-400 animate-pulse" />
                  <span className="w-0.5 h-3 bg-sky-600 dark:bg-sky-400 animate-pulse" />
                </span>
              )}
              <span>
                {isThisPlaying
                  ? state.fallbackMode === 'visual_timer'
                    ? 'Reading along visually...'
                    : state.speechStarted
                      ? 'Speaking aloud...'
                      : 'Starting voice...'
                  : isThisPaused
                    ? 'Paused — tap Resume to continue'
                    : state.muted
                      ? 'Audio muted — tap Listen to unmute'
                      : 'Tap Listen for guided audio'}
              </span>
              {totalSentences > 1 && currentSentenceNum > 0 && (
                <span className="font-mono-num text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {currentSentenceNum}/{totalSentences}
                </span>
              )}
            </div>
            {state.audioError && isOwner && (
              <div className="text-[11px] text-amber-800 dark:text-amber-200 mt-0.5">
                {state.audioError}
              </div>
            )}
          </div>
        </div>

        {/* Utility controls: Language, Speed, Auto-read, Mute */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto min-w-0">
          {langOptions && langOptions.length > 1 && onLangChange && (
            <div
              className="inline-flex rounded-lg border border-sky-200 dark:border-sky-800 bg-white dark:bg-[#151C30] p-0.5"
              role="group"
              aria-label="Audio guide language"
            >
              {langOptions.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => {
                    onLangChange(opt.code);
                    if (isThisPlaying || isThisPaused) {
                      audioGuide.speak(opt.text, opt.code, {
                        id,
                        dir: opt.dir ?? inferDirForLang(opt.code),
                      });
                    }
                  }}
                  className={`min-h-[40px] sm:min-h-[34px] px-2.5 rounded-md text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    opt.code === lang
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => audioGuide.cycleRate()}
            title="Change reading speed"
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-sky-200 dark:border-sky-800 bg-white dark:bg-[#151C30] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap shrink-0 font-mono-num"
          >
            <Gauge className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            {formatRateShort(state.rate)}
          </button>

          {showAutoReadToggle && (
            <button
              type="button"
              onClick={() => audioGuide.toggleAutoRead()}
              aria-pressed={state.autoRead}
              title="Auto-read each new step aloud"
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                state.autoRead
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200'
                  : 'border-sky-200 dark:border-sky-800 bg-white dark:bg-[#151C30] text-slate-600 dark:text-slate-300'
              }`}
            >
              <BookOpenCheck className="h-3.5 w-3.5" />
              Auto-Read {state.autoRead ? 'On' : 'Off'}
            </button>
          )}

          {showMuteToggle && (
            <button
              type="button"
              onClick={() => audioGuide.toggleMuted()}
              aria-label={state.muted ? 'Unmute audio guide' : 'Mute audio guide'}
              aria-pressed={state.muted}
              title={state.muted ? 'Unmute' : 'Mute'}
              className={`inline-flex items-center justify-center min-h-[38px] min-w-[38px] rounded-lg border cursor-pointer shrink-0 ${
                state.muted
                  ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                  : 'border-sky-200 dark:border-sky-800 bg-white dark:bg-[#151C30] text-sky-700 dark:text-sky-300'
              }`}
            >
              {state.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          )}

          <button
            type="button"
            onClick={() => setVoiceGuideOpen(true)}
            title="Choose voice or see Indian English setup guide"
            className="inline-flex items-center gap-1.5 min-h-[38px] px-2.5 py-1.5 rounded-lg border border-sky-200 dark:border-sky-800 bg-white dark:bg-[#151C30] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-sky-950/50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            Voice
          </button>
        </div>
      </div>

      {/* Live sentence progress track when active */}
      {(isThisPlaying || isThisPaused) && totalSentences > 1 && (
        <div className="h-1.5 w-full rounded-full bg-sky-200/70 dark:bg-sky-900/60 overflow-hidden">
          <div
            className="h-full bg-sky-600 dark:bg-sky-400 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}

      {/* Honest voice-pack diagnostic notice for ALL languages including en-IN */}
      {!voiceSupport.hasNativeVoice && (
        <div
          dir="ltr"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 dark:border-amber-900/70 bg-amber-50/80 dark:bg-amber-950/30 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200"
        >
          <div className="flex items-start gap-2 min-w-0 flex-1">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600" />
            <span>
              {lang === 'en-IN' ? (
                <>
                  No Indian English (<strong>en-IN</strong>) voice is installed on this device yet, so your browser may sound US or UK.
                  {voiceSupport.selectedByUser && voiceSupport.voiceName && (
                    <> Using your selected voice: <strong>{voiceSupport.voiceName}</strong>.</>
                  )}
                </>
              ) : (
                <>
                  This device does not have a native <strong>{lang}</strong> voice installed. We highlight each sentence visually as you follow along, or switch to <strong>EN</strong> for spoken narration.
                </>
              )}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setVoiceGuideOpen(true)}
            className="px-2.5 py-1 min-h-[30px] rounded-md bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            Voice Guide
          </button>
        </div>
      )}

      <VoicePickerGuide
        open={voiceGuideOpen}
        initialLang={lang}
        onClose={() => setVoiceGuideOpen(false)}
      />
    </div>
  );
};
