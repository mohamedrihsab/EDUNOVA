import React, { useEffect, useRef, useState } from 'react';
import {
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
import type { KgRhymeCard } from '../../data/kgCurriculum';
import { soundEffects } from '../../services/soundEffectsService';

interface KgRhymePlayerProps {
  rhyme: KgRhymeCard;
  onCompleteRhyme?: () => void;
  onEarnClapStar?: () => void;
}

/**
 * Exact-Sync Audio Rhyme Player.
 * Uses requestAnimationFrame + explicit per-verse lineTimings[] so every verse
 * highlights smoothly on the exact musical phrase, with a sweeping progress bar
 * inside the active line. Tap ANY verse to jump right to that line!
 */
export const KgRhymePlayer: React.FC<KgRhymePlayerProps> = ({
  rhyme,
  onCompleteRhyme,
  onEarnClapStar,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [looping, setLooping] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [claps, setClaps] = useState(0);
  const [audioError, setAudioError] = useState(false);

  // Stop smooth frame loop helper
  const stopRaf = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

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
    setDuration(0);
    setClaps(0);
    setAudioError(false);
  }, [rhyme.id]);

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
    const t = rhyme.lineTimings[idx] ?? 0;
    soundEffects.playTap();
    el.currentTime = t;
    setCurrentTime(t);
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

  // Compute EXACT active line index from per-verse timestamps!
  const timings =
    rhyme.lineTimings && rhyme.lineTimings.length === rhyme.lines.length
      ? rhyme.lineTimings
      : rhyme.lines.map((_, i) => (duration ? (i / rhyme.lines.length) * duration : i * 4));

  let activeLineIdx = -1;
  if (playing || currentTime > 0.05) {
    for (let i = timings.length - 1; i >= 0; i--) {
      if (currentTime >= timings[i] - 0.12) {
        activeLineIdx = i;
        break;
      }
    }
    if (activeLineIdx === -1 && playing && currentTime < (timings[0] ?? 0)) {
      activeLineIdx = -2; // Count-in intro!
    }
  }

  // Smooth inner progress (0..100%) inside the currently highlighted line
  const activeLineProgress = (() => {
    if (activeLineIdx < 0) return 0;
    const start = timings[activeLineIdx] ?? 0;
    const end =
      activeLineIdx < timings.length - 1
        ? timings[activeLineIdx + 1]
        : duration > start
          ? duration
          : start + 4;
    const span = Math.max(0.5, end - start);
    return Math.max(0, Math.min(100, ((currentTime - start) / span) * 100));
  })();

  const progressRatio = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  return (
    <div className={`rounded-3xl border-2 p-5 sm:p-8 space-y-5 transition-colors ${rhyme.color}`}>
      <audio
        ref={audioRef}
        src={rhyme.audioSrc}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={() => {
          if (!looping) {
            stopRaf();
            setPlaying(false);
            setCurrentTime(0);
            soundEffects.playApplause();
            onCompleteRhyme?.();
          }
        }}
        onError={() => {
          setAudioError(true);
          setPlaying(false);
        }}
      />

      {/* Song Title + Badge */}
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
                {fmt(duration) !== '0:00' ? fmt(duration) : rhyme.durationLabel}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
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
            step={0.002}
            value={progressRatio}
            onChange={handleSeek}
            aria-label="Song progress"
            className="flex-1 h-3 accent-pink-500 cursor-pointer"
          />
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums w-9 text-right">
            {fmt(duration) !== '0:00' ? fmt(duration) : rhyme.durationLabel}
          </span>
        </div>

        {audioError && (
          <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
            Tap “Play Song” again to start the music.
          </p>
        )}
      </div>

      {/* Exact-Sync Interactive Karaoke Verses (Tap any line to jump!) */}
      <div className="space-y-2 py-1">
        {activeLineIdx === -2 && (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-amber-200/80 dark:bg-amber-900/60 font-display text-sm font-bold text-amber-950 dark:text-amber-100">
            🎶 Get ready to sing…
          </div>
        )}
        {rhyme.lines.map((line, i) => {
          const active = i === activeLineIdx;
          const past = activeLineIdx >= 0 && i < activeLineIdx;
          return (
            <button
              key={i}
              type="button"
              onClick={() => jumpToLine(i)}
              className={`relative w-full text-left overflow-hidden rounded-2xl px-4 py-3 transition-all duration-200 cursor-pointer ${
                active
                  ? 'bg-white dark:bg-slate-900 border-2 border-pink-400 dark:border-pink-600 shadow-md scale-[1.015]'
                  : past
                    ? 'bg-white/40 dark:bg-slate-900/25 border-2 border-transparent opacity-60 hover:opacity-90'
                    : 'bg-white/55 dark:bg-slate-900/35 border-2 border-transparent hover:bg-white/80 dark:hover:bg-slate-900/60'
              }`}
            >
              {/* Smooth left-to-right karaoke fill bar inside active line */}
              {active && (
                <div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-pink-200/75 via-amber-200/65 to-pink-100/50 dark:from-pink-900/45 dark:via-amber-900/35 dark:to-pink-900/25 transition-[width] duration-75 ease-linear pointer-events-none"
                  style={{ width: `${activeLineProgress}%` }}
                />
              )}
              <span
                className={`relative z-10 font-display text-lg sm:text-2xl leading-snug flex items-center gap-2.5 ${
                  active
                    ? 'text-pink-700 dark:text-pink-200 font-bold'
                    : 'text-slate-800 dark:text-slate-100 font-medium'
                }`}
              >
                <span className={`shrink-0 text-base ${active ? 'animate-bounce' : 'opacity-40'}`} aria-hidden="true">
                  {active ? '🎵' : past ? '✓' : '•'}
                </span>
                <span>{line}</span>
              </span>
            </button>
          );
        })}
        <p className="text-[11px] font-medium text-slate-600/80 dark:text-slate-300/75 pl-1">
          Tip: Tap any line above to jump right to that verse!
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
