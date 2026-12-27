import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Heart,
  Music,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { KgRhymeCard, KgRhymeWordTiming } from '../../data/kgCurriculum';
import { GENERATED_RHYME_SYNC } from '../../data/generatedRhymeSync';
import { soundEffects } from '../../services/soundEffectsService';
import {
  resolveLyricPointer,
  resolveLyricTimeline,
} from '../../services/rhymeSyncEngine';
import {
  getFavoriteRhymeIds,
  recordRecentRhyme,
  toggleFavoriteRhyme,
} from '../../services/lrcSyncCodec';

interface KgRhymePlayerProps {
  rhyme: KgRhymeCard;
  onCompleteRhyme?: () => void;
  onEarnClapStar?: () => void;
  onFavoriteChange?: (favoriteIds: string[]) => void;
  onEndedAdvance?: () => void;
  autoPlayOnLoad?: boolean;
}

/**
 * Effortless Pre-Synced Karaoke Rhyme Player.
 * Every song ships with pre-generated lyrics, line timestamps, and word-level
 * acoustic/studio timings baked in — zero setup, zero downloads, zero calibration.
 */
export const KgRhymePlayer: React.FC<KgRhymePlayerProps> = ({
  rhyme,
  onCompleteRhyme,
  onEarnClapStar,
  onFavoriteChange,
  onEndedAdvance,
  autoPlayOnLoad = false,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const activeLineRef = useRef<HTMLButtonElement | null>(null);
  const lastScrolledLineRef = useRef<number>(-1);

  const preSynced = GENERATED_RHYME_SYNC[rhyme.id];

  const [playing, setPlaying] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [looping, setLooping] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(preSynced?.durationSec || 0);
  const [claps, setClaps] = useState(0);
  const [audioError, setAudioError] = useState(false);
  const [isFav, setIsFav] = useState<boolean>(() => getFavoriteRhymeIds().includes(rhyme.id));

  const stopRaf = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  useEffect(() => {
    setIsFav(getFavoriteRhymeIds().includes(rhyme.id));
    recordRecentRhyme(rhyme.id);
  }, [rhyme.id]);

  // Smooth 60fps currentTime sync while playing
  useEffect(() => {
    if (!playing) {
      stopRaf();
      return;
    }
    const tick = () => {
      if (audioRef.current) {
        setCurrentTime(audioRef.current.currentTime || 0);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return stopRaf;
  }, [playing]);

  // Reset cleanly whenever rhyme changes
  useEffect(() => {
    stopRaf();
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
      el.load();
    }
    setPlaying(false);
    setCurrentTime(0);
    setDuration(GENERATED_RHYME_SYNC[rhyme.id]?.durationSec || 0);
    setClaps(0);
    setAudioError(false);
    lastScrolledLineRef.current = -1;
    if (autoPlayOnLoad && el) {
      el.playbackRate = slowMode ? 0.85 : 1;
      el.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rhyme.id, autoPlayOnLoad]);

  // Keep playbackRate / loop / muted in sync
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.playbackRate = slowMode ? 0.85 : 1;
    if ('preservesPitch' in el) {
      (el as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch = true;
    }
  }, [slowMode, rhyme.id]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.loop = looping;
  }, [looping]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = muted;
  }, [muted]);

  useEffect(() => {
    return () => {
      stopRaf();
      audioRef.current?.pause();
    };
  }, []);

  // Build resolved line & word timeline directly from pre-generated exact sync data
  const timeline = useMemo(
    () => resolveLyricTimeline(rhyme, duration, null, null),
    [rhyme, duration],
  );

  // Resolve exact active line + active word + smooth progress
  const pointer = useMemo(
    () => resolveLyricPointer(currentTime, playing, timeline),
    [currentTime, playing, timeline],
  );

  // Gently keep active line visible while singing
  useEffect(() => {
    if (!playing || pointer.lineIdx < 0) return;
    if (lastScrolledLineRef.current === pointer.lineIdx) return;
    lastScrolledLineRef.current = pointer.lineIdx;
    activeLineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [playing, pointer.lineIdx]);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    soundEffects.playTap();
    if (playing) {
      el.pause();
      setPlaying(false);
      return;
    }
    try {
      setAudioError(false);
      el.playbackRate = slowMode ? 0.85 : 1;
      await el.play();
      setPlaying(true);
    } catch {
      setAudioError(true);
      setPlaying(false);
    }
  };

  const restart = async () => {
    const el = audioRef.current;
    if (!el) return;
    soundEffects.playFlip();
    el.currentTime = 0;
    setCurrentTime(0);
    lastScrolledLineRef.current = -1;
    try {
      await el.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  const jumpToLine = async (idx: number) => {
    const el = audioRef.current;
    if (!el) return;
    const t = pointer.resolvedLineStarts[idx] ?? 0;
    soundEffects.playTap();
    el.currentTime = t;
    setCurrentTime(t);
    lastScrolledLineRef.current = idx;
    if (!playing) {
      try {
        el.playbackRate = slowMode ? 0.85 : 1;
        await el.play();
        setPlaying(true);
      } catch {
        // ignore
      }
    }
  };

  const jumpToWord = async (wordTiming: KgRhymeWordTiming) => {
    const el = audioRef.current;
    if (!el) return;
    soundEffects.playTap();
    el.currentTime = wordTiming.startSec;
    setCurrentTime(wordTiming.startSec);
    if (!playing) {
      try {
        el.playbackRate = slowMode ? 0.85 : 1;
        await el.play();
        setPlaying(true);
      } catch {
        // ignore
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = audioRef.current;
    if (!el || !duration) return;
    const nextSec = Number(e.target.value) * duration;
    el.currentTime = nextSec;
    setCurrentTime(nextSec);
  };

  const fmt = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const progressRatio = duration > 0 ? Math.min(1, currentTime / duration) : 0;
  const displayDuration =
    fmt(duration) !== '0:00' ? fmt(duration) : preSynced?.durationLabel || rhyme.durationLabel;

  return (
    <div className={`rounded-3xl border-2 p-5 sm:p-8 space-y-5 transition-colors ${rhyme.color}`}>
      <audio
        ref={audioRef}
        src={rhyme.audioSrc}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || preSynced?.durationSec || 0)}
        onEnded={() => {
          if (!looping) {
            stopRaf();
            setPlaying(false);
            setCurrentTime(0);
            lastScrolledLineRef.current = -1;
            soundEffects.playApplause();
            onCompleteRhyme?.();
            onEndedAdvance?.();
          }
        }}
        onError={() => {
          setAudioError(true);
          setPlaying(false);
        }}
      />

      {/* Song Title + Save */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`h-16 w-16 sm:h-20 sm:w-20 rounded-3xl ${rhyme.accentBg} text-white shadow-md flex items-center justify-center text-4xl sm:text-5xl shrink-0 ${
              playing ? 'animate-bounce' : ''
            }`}
            aria-hidden="true"
          >
            {rhyme.emoji}
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-tight">
              {rhyme.title}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/85 dark:bg-slate-900/70 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700">
                <Music className="h-3.5 w-3.5 text-pink-500" />
                {rhyme.audioKind === 'vocals' ? 'Sung Vocals!' : 'Studio Sing-Along!'}
              </span>
              <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                {displayDuration}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEffects.playTap();
            const next = toggleFavoriteRhyme(rhyme.id);
            setIsFav(next.includes(rhyme.id));
            onFavoriteChange?.(next);
          }}
          aria-label={isFav ? 'Remove from saved rhymes' : 'Save rhyme to favorites'}
          className={`kid-press min-h-[48px] px-4 rounded-2xl border-2 font-display font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer ${
            isFav
              ? 'bg-rose-500 border-rose-600 text-white shadow-[0_3px_0_#BE123C]'
              : 'bg-white/90 dark:bg-slate-900/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
          }`}
        >
          <Heart className={`h-4 w-4 ${isFav ? 'fill-white text-white' : ''}`} />
          {isFav ? 'Saved' : 'Save'}
        </button>
      </div>

      {/* Simple Kid-Friendly Controls */}
      <div className="rounded-2xl bg-white/90 dark:bg-slate-900/80 border-2 border-white dark:border-slate-700 p-4 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={togglePlay}
            className={`kid-press min-h-[58px] px-7 rounded-2xl font-display font-bold text-lg text-white inline-flex items-center gap-2.5 cursor-pointer shadow-[0_4px_0_rgba(0,0,0,0.2)] ${
              playing ? 'bg-rose-500 hover:bg-rose-400' : 'bg-emerald-500 hover:bg-emerald-400'
            }`}
          >
            {playing ? (
              <>
                <Pause className="h-6 w-6 fill-current" /> Pause
              </>
            ) : (
              <>
                <Play className="h-6 w-6 fill-current" /> Play Song
              </>
            )}
          </button>

          <button
            type="button"
            onClick={restart}
            aria-label="Replay song from start"
            className="kid-press min-h-[52px] px-4 rounded-2xl bg-sky-100 dark:bg-sky-950/60 border-2 border-sky-300 dark:border-sky-700 text-sky-900 dark:text-sky-100 font-display font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" /> Again
          </button>

          <button
            type="button"
            aria-pressed={looping}
            onClick={() => {
              soundEffects.playTap();
              setLooping((v) => !v);
            }}
            className={`kid-press min-h-[52px] px-4 rounded-2xl border-2 font-display font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer ${
              looping
                ? 'bg-violet-500 border-violet-600 text-white'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Repeat className="h-4 w-4" /> Loop
          </button>

          <button
            type="button"
            aria-pressed={slowMode}
            onClick={() => {
              soundEffects.playTap();
              setSlowMode((v) => !v);
            }}
            className={`kid-press min-h-[52px] px-4 rounded-2xl border-2 font-display font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer ${
              slowMode
                ? 'bg-amber-400 border-amber-500 text-amber-950'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            🐢 Slow
          </button>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute song' : 'Mute song'}
            className="kid-press min-h-[52px] min-w-[52px] rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>

        {/* Scrubber */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums w-9">
            {fmt(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={progressRatio}
            onChange={handleSeek}
            aria-label="Song progress"
            className="flex-1 h-3 accent-pink-500 cursor-pointer"
          />
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums w-9 text-right">
            {displayDuration}
          </span>
        </div>

        {audioError && (
          <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
            Tap “Play Song” again to start the music.
          </p>
        )}
      </div>

      {/* Instant Word-by-Word Karaoke Pointer Verses */}
      <div className="space-y-2 py-1 max-h-[420px] overflow-y-auto pr-1 scroll-smooth">
        {pointer.lineIdx === -2 && (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-amber-200/85 dark:bg-amber-900/65 font-display text-sm font-bold text-amber-950 dark:text-amber-100">
            🎶 Get ready to sing…
          </div>
        )}
        {pointer.lineIdx === -3 && playing && (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-sky-100/90 dark:bg-sky-900/60 font-display text-sm font-bold text-sky-900 dark:text-sky-100">
            🎵 Music break…
          </div>
        )}

        {timeline.lines.map((line, i) => {
          const active = i === pointer.lineIdx;
          const past = pointer.lineIdx >= 0 && i < pointer.lineIdx;
          const wordTimings = pointer.resolvedWordTimings[i] ?? [];

          return (
            <button
              key={`${i}-${line.slice(0, 12)}`}
              ref={active ? activeLineRef : undefined}
              type="button"
              onClick={() => jumpToLine(i)}
              className={`relative w-full text-left overflow-hidden rounded-2xl px-4 py-3.5 transition-all duration-200 cursor-pointer ${
                active
                  ? 'bg-white dark:bg-slate-900 border-2 border-pink-500 shadow-lg'
                  : past
                    ? 'bg-white/45 dark:bg-slate-900/25 border-2 border-transparent opacity-65 hover:opacity-95'
                    : 'bg-white/60 dark:bg-slate-900/40 border-2 border-transparent hover:bg-white/85 dark:hover:bg-slate-900/65'
              }`}
            >
              {active && (
                <div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-pink-100/80 via-amber-100/55 to-transparent dark:from-pink-950/55 dark:via-amber-950/35 dark:to-transparent transition-[width] duration-75 ease-linear pointer-events-none"
                  style={{ width: `${pointer.lineProgress}%` }}
                />
              )}

              <div
                className={`relative z-10 font-display text-lg sm:text-2xl leading-relaxed flex items-start gap-2.5 ${
                  active
                    ? 'text-slate-900 dark:text-white font-bold'
                    : 'text-slate-800 dark:text-slate-100 font-medium'
                }`}
              >
                <span
                  className={`shrink-0 text-base mt-1 ${active ? 'animate-bounce' : 'opacity-45'}`}
                  aria-hidden="true"
                >
                  {active ? '🎵' : past ? '✓' : '•'}
                </span>

                {active && wordTimings.length > 0 ? (
                  <span className="flex flex-wrap items-baseline gap-x-1.5 gap-y-2 pt-2">
                    {wordTimings.map((wt, wi) => {
                      const isCurrentWord = wi === pointer.wordIdx;
                      const isPastWord = wi < pointer.wordIdx;
                      return (
                        <span
                          key={`${wi}-${wt.text}`}
                          role="button"
                          tabIndex={-1}
                          onClick={(e) => {
                            e.stopPropagation();
                            jumpToWord(wt);
                          }}
                          className={`relative inline-block rounded-lg px-1.5 py-0.5 transition-all duration-100 ${
                            isCurrentWord
                              ? 'bg-amber-300/95 dark:bg-amber-400 text-slate-950 scale-105 shadow-sm'
                              : isPastWord
                                ? 'text-pink-600 dark:text-pink-300'
                                : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {isCurrentWord && (
                            <span
                              className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[11px] leading-none text-pink-600 dark:text-amber-300 animate-bounce pointer-events-none select-none"
                              aria-hidden="true"
                            >
                              ▼
                            </span>
                          )}
                          {wt.text}
                        </span>
                      );
                    })}
                  </span>
                ) : (
                  <span>{line}</span>
                )}
              </div>
            </button>
          );
        })}

        <p className="text-[11px] font-medium text-slate-600/80 dark:text-slate-300/75 pl-1">
          Tap any line or word to jump right there and sing along!
        </p>
      </div>

      {/* Interactive Clap & Credit Footer */}
      <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-black/5 dark:border-white/10">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEffects.playClap();
              const next = claps + 1;
              setClaps(next);
              if (next % 4 === 0) {
                soundEffects.playApplause();
                onEarnClapStar?.();
              }
            }}
            className="kid-press min-h-[54px] px-6 rounded-2xl bg-pink-500 hover:bg-pink-400 text-white font-display font-bold text-base shadow-[0_4px_0_#BE185D] inline-flex items-center gap-2 cursor-pointer"
          >
            👏 Clap Along! ({claps})
          </button>
          {claps >= 4 && (
            <span className="inline-flex items-center gap-1 font-display font-bold text-sm text-amber-700 dark:text-amber-300">
              <Sparkles className="h-4 w-4" /> Star earned! <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
            </span>
          )}
        </div>

        {rhyme.sourceUrl ? (
          <a
            href={rhyme.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-medium text-slate-600/80 dark:text-slate-300/75 hover:underline"
          >
            {rhyme.license} · {rhyme.credit}
          </a>
        ) : (
          <span className="text-[11px] font-medium text-slate-600/80 dark:text-slate-300/75">
            {rhyme.license} · {rhyme.credit}
          </span>
        )}
      </div>
    </div>
  );
};
