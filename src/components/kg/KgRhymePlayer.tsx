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
 * Real Copyright-Free Audio Rhyme Player.
 * Plays actual MP3 singing & classic nursery rhyme music (ZERO voiceover/TTS spelling!).
 * Features big kid-friendly Play/Pause, Loop, Slow (0.85x), Replay,
 * karaoke line highlighting, and interactive Clap Drum beat.
 */
export const KgRhymePlayer: React.FC<KgRhymePlayerProps> = ({
  rhyme,
  onCompleteRhyme,
  onEarnClapStar,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [looping, setLooping] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [claps, setClaps] = useState(0);
  const [audioError, setAudioError] = useState(false);

  // Reset player cleanly whenever rhyme changes
  useEffect(() => {
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
      el.load();
    }
    setPlaying(false);
    setProgress(0);
    setCurrentTime(0);
    setDuration(0);
    setClaps(0);
    setAudioError(false);
  }, [rhyme.id]);

  // Keep playbackRate / loop / muted in sync with audio element
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.playbackRate = slowMode ? 0.85 : 1;
    // Keep singing pitch natural on Safari/Chrome when slowed down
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

  // Stop audio on unmount
  useEffect(() => {
    return () => {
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
    setProgress(0);
    setCurrentTime(0);
    try {
      await el.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = audioRef.current;
    if (!el || !duration) return;
    const ratio = Number(e.target.value);
    el.currentTime = ratio * duration;
    setProgress(ratio);
  };

  const fmt = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const activeLineIdx = playing
    ? Math.min(rhyme.lines.length - 1, Math.floor(progress * rhyme.lines.length))
    : -1;

  return (
    <div className={`rounded-3xl border-2 p-5 sm:p-8 space-y-5 transition-colors ${rhyme.color}`}>
      <audio
        ref={audioRef}
        src={rhyme.audioSrc}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => {
          const cur = e.currentTarget.currentTime || 0;
          const dur = e.currentTarget.duration || 0;
          setCurrentTime(cur);
          if (dur > 0) setProgress(cur / dur);
        }}
        onEnded={() => {
          if (!looping) {
            setPlaying(false);
            setProgress(0);
            soundEffects.playApplause();
            onCompleteRhyme?.();
          }
        }}
        onError={() => {
          setAudioError(true);
          setPlaying(false);
        }}
      />

      {/* Song Title + Vocal/Tune Badge */}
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
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/80 dark:bg-slate-900/70 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700">
                <Music className="h-3.5 w-3.5 text-pink-500" />
                {rhyme.audioKind === 'vocals' ? 'Sung Vocals!' : 'Sing-Along Music!'}
              </span>
              <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                {fmt(duration) !== '0:00' ? fmt(duration) : rhyme.durationLabel}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Big Friendly Audio Controls */}
      <div className="rounded-2xl bg-white/85 dark:bg-slate-900/75 border-2 border-white dark:border-slate-700 p-4 space-y-3 shadow-sm">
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
            step={0.01}
            value={progress}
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
            Tap “Play Song” again to allow music in your browser.
          </p>
        )}
      </div>

      {/* Synchronized Karaoke Lyrics */}
      <div className="space-y-2 py-1">
        {rhyme.lines.map((line, i) => {
          const active = i === activeLineIdx;
          return (
            <p
              key={i}
              className={`font-display text-lg sm:text-2xl rounded-2xl px-4 py-2 transition-all duration-300 ${
                active
                  ? 'bg-white dark:bg-slate-900 text-pink-600 dark:text-pink-300 font-bold scale-[1.02] shadow-sm border-2 border-pink-300 dark:border-pink-700'
                  : 'text-slate-800 dark:text-slate-100 font-medium opacity-90'
              }`}
            >
              {active && <span className="mr-2" aria-hidden="true">🎵</span>}
              {line}
            </p>
          );
        })}
      </div>

      {/* Interactive Clap & Attribution Footer */}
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

        <a
          href={rhyme.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] font-medium text-slate-600/80 dark:text-slate-300/75 hover:underline"
        >
          {rhyme.license} · {rhyme.credit}
        </a>
      </div>
    </div>
  );
};
