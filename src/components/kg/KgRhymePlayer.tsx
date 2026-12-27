import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  Heart,
  Loader2,
  Music,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Star,
  Target,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { KgRhymeCard, KgRhymeWordTiming } from '../../data/kgCurriculum';
import { soundEffects } from '../../services/soundEffectsService';
import {
  analyzeAudioVocalEnvelope,
  clearSyncOverride,
  getSyncOverride,
  resolveLyricPointer,
  resolveLyricTimeline,
  saveSyncOverride,
  type RhymeSyncOverride,
  type VocalEnvelope,
} from '../../services/rhymeSyncEngine';

import {
  transcribeAndAlignWithFreeWhisper,
  type WhisperProgressUpdate,
} from '../../services/freeWhisperAligner';
import {
  exportRhymeToLrc,
  getFavoriteRhymeIds,
  parseLrcToSyncOverride,
  recordRecentRhyme,
  toggleFavoriteRhyme,
  triggerTextDownload,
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
 * Precision Karaoke Rhyme Player with Real-Time Word Pointer & Free Sync Studio.
 * Combines:
 *  1) Verified per-line / per-word timestamps (built-in or saved overrides)
 *  2) Web Audio API vocal-band (300–3400 Hz) energy envelope analysis so word
 *     highlighting tracks real sung syllables & pauses instead of uniform math
 *  3) 100% Free in-browser Whisper word-level alignment (@huggingface/transformers)
 *  4) Free keyless open-source LRCLIB synced lyrics lookup (lrclib.net)
 *  5) Live Tap-to-Sync calibration & ±0.25s nudge saved locally per song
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

  const [playing, setPlaying] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [looping, setLooping] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [claps, setClaps] = useState(0);
  const [audioError, setAudioError] = useState(false);

  // Real-time sync engine state
  const [envelope, setEnvelope] = useState<VocalEnvelope | null>(null);
  const [override, setOverride] = useState<RhymeSyncOverride | null>(() => getSyncOverride(rhyme.id));
  const [syncOpen, setSyncOpen] = useState(false);
  const [tapSyncActive, setTapSyncActive] = useState(false);
  const [tapCursor, setTapCursor] = useState(0);
  const [draftTimings, setDraftTimings] = useState<number[]>([]);
  const [editingLyrics, setEditingLyrics] = useState(false);
  const [lyricsDraft, setLyricsDraft] = useState('');
  const [aligning, setAligning] = useState<'whisper' | 'lrclib' | null>(null);
  const [whisperProgress, setWhisperProgress] = useState<WhisperProgressUpdate | null>(null);
  const [syncMsg, setSyncMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [isFav, setIsFav] = useState<boolean>(() => getFavoriteRhymeIds().includes(rhyme.id));
  const lrcInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setIsFav(getFavoriteRhymeIds().includes(rhyme.id));
    recordRecentRhyme(rhyme.id);
  }, [rhyme.id]);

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

  // Decode vocal-band RMS envelope once per MP3 (powers real syllable & pause tracking)
  useEffect(() => {
    let cancelled = false;
    setEnvelope(null);
    analyzeAudioVocalEnvelope(rhyme.audioSrc).then((env) => {
      if (!cancelled && env) {
        setEnvelope(env);
        setDuration((prev) => (prev > 0 ? prev : env.duration));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [rhyme.audioSrc]);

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
    setOverride(getSyncOverride(rhyme.id));
    setTapSyncActive(false);
    setTapCursor(0);
    setDraftTimings([]);
    setEditingLyrics(false);
    setSyncMsg(null);
    lastScrolledLineRef.current = -1;
    if (autoPlayOnLoad && el) {
      el.playbackRate = slowMode ? 0.85 : 1;
      el.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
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

  // Build resolved line & word timeline
  const timeline = useMemo(
    () => resolveLyricTimeline(rhyme, duration, override, envelope),
    [rhyme, duration, override, envelope],
  );

  // Resolve exact active line + active word + smooth progress
  const pointer = useMemo(
    () => resolveLyricPointer(currentTime, playing, timeline),
    [currentTime, playing, timeline],
  );

  // Keep active line gently visible while playing long tracks
  useEffect(() => {
    if (!playing || pointer.lineIdx < 0 || tapSyncActive) return;
    if (lastScrolledLineRef.current === pointer.lineIdx) return;
    lastScrolledLineRef.current = pointer.lineIdx;
    activeLineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [playing, pointer.lineIdx, tapSyncActive]);

  // Keyboard Spacebar support during Tap-to-Sync calibration
  useEffect(() => {
    if (!tapSyncActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !(e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        recordTapSyncLine();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tapSyncActive, tapCursor, draftTimings, timeline.lines.length, currentTime]);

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
    if (tapSyncActive) {
      recordTapSyncLine(idx);
      return;
    }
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

  const jumpToWord = async (lineIdx: number, wordTiming: KgRhymeWordTiming) => {
    if (tapSyncActive) {
      recordTapSyncLine(lineIdx);
      return;
    }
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

  const startTapSync = async () => {
    const el = audioRef.current;
    setSyncMsg({ kind: 'ok', text: 'Press Space or tap each line right as it starts singing!' });
    setDraftTimings([]);
    setTapCursor(0);
    setTapSyncActive(true);
    if (el) {
      el.currentTime = 0;
      setCurrentTime(0);
      try {
        await el.play();
        setPlaying(true);
      } catch {
        // user can hit play manually
      }
    }
  };

  const recordTapSyncLine = (explicitIdx?: number) => {
    const el = audioRef.current;
    const nowSec = Number((el?.currentTime ?? currentTime).toFixed(2));
    const idx = explicitIdx !== undefined ? explicitIdx : tapCursor;
    const total = timeline.lines.length;
    if (idx >= total) return;

    const next = [...draftTimings];
    next[idx] = nowSec;
    // Fill any skipped earlier entries smoothly so array stays valid
    for (let i = 0; i < idx; i += 1) {
      if (typeof next[i] !== 'number') {
        next[i] = i === 0 ? 0 : Number((next[i - 1] + 1).toFixed(2));
      }
    }
    setDraftTimings(next);

    if (idx >= total - 1) {
      // Save completed exact manual sync immediately!
      const sortedStarts = next.map((t, i) =>
        i === 0 ? t : Math.max(next[i - 1] + 0.3, t),
      );
      const safeEnds = sortedStarts.map((s, i) =>
        i < total - 1
          ? sortedStarts[i + 1]
          : Math.max(s + 2.5, duration || envelope?.lastVocalSec || s + 4),
      );
      const nextOverride: RhymeSyncOverride = {
        rhymeId: rhyme.id,
        lines: timeline.lines,
        lineTimings: sortedStarts,
        lineEnds: safeEnds,
        offsetSec: 0,
        source: 'manual',
        updatedAt: Date.now(),
      };
      saveSyncOverride(nextOverride);
      setOverride(nextOverride);
      setTapSyncActive(false);
      setTapCursor(0);
      soundEffects.playSparkle();
      setSyncMsg({ kind: 'ok', text: 'Saved exact line timings for this song!' });
    } else {
      setTapCursor(idx + 1);
      soundEffects.playTap();
    }
  };

  const nudgeOffset = (deltaSec: number) => {
    const baseStarts = override?.lineTimings ?? rhyme.lineTimings;
    const baseEnds = override?.lineEnds ?? rhyme.lineEnds;
    const nextOffset = Number(((override?.offsetSec ?? 0) + deltaSec).toFixed(2));
    const nextOverride: RhymeSyncOverride = {
      rhymeId: rhyme.id,
      lines: override?.lines,
      lineTimings: baseStarts,
      lineEnds: baseEnds,
      wordTimings: override?.wordTimings,
      offsetSec: nextOffset,
      source: override?.source ?? 'manual',
      updatedAt: Date.now(),
    };
    saveSyncOverride(nextOverride);
    setOverride(nextOverride);
    soundEffects.playTap();
    setSyncMsg({
      kind: 'ok',
      text: `Timing shift: ${nextOffset > 0 ? `+${nextOffset.toFixed(2)}s` : `${nextOffset.toFixed(2)}s`}`,
    });
  };

  const runFreeWhisperSync = async () => {
    setAligning('whisper');
    setWhisperProgress({ stage: 'loading', message: 'Starting free in-browser Whisper…' });
    setSyncMsg(null);
    try {
      const result = await transcribeAndAlignWithFreeWhisper(rhyme.audioSrc, (update) => {
        setWhisperProgress(update);
      });
      const nextOverride: RhymeSyncOverride = {
        rhymeId: rhyme.id,
        lines: result.lines,
        lineTimings: result.lineTimings,
        lineEnds: result.lineEnds,
        wordTimings: result.wordTimings,
        offsetSec: 0,
        source: 'whisper',
        updatedAt: Date.now(),
      };
      saveSyncOverride(nextOverride);
      setOverride(nextOverride);
      soundEffects.playSparkle();
      setSyncMsg({
        kind: 'ok',
        text: `Synced ${result.lines.length} lyric lines word-by-word using free local Whisper (${result.backend.toUpperCase()})!`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Whisper could not transcribe this recording.';
      setSyncMsg({
        kind: 'err',
        text: `${msg} You can also try Free LRCLIB or Tap-to-Sync.`,
      });
    } finally {
      setAligning(null);
      setWhisperProgress(null);
    }
  };

  const runFreeLrcLibLookup = async () => {
    setAligning('lrclib');
    setSyncMsg(null);
    try {
      const res = await fetch('/api/v1/rhymes/lrclib', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: rhyme.title,
          durationSec: duration || envelope?.duration || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        lines?: string[];
        lineTimings?: number[];
        lineEnds?: number[];
        synced?: boolean;
        matchedTrack?: string;
        error?: string;
      };
      if (!res.ok || !Array.isArray(data.lines) || !Array.isArray(data.lineTimings)) {
        setSyncMsg({
          kind: 'err',
          text: data.error || 'No match found on free LRCLIB. Try Free Whisper Sync (works on any MP3).',
        });
        return;
      }
      const nextOverride: RhymeSyncOverride = {
        rhymeId: rhyme.id,
        lines: data.lines,
        lineTimings: data.lineTimings,
        lineEnds: data.lineEnds,
        offsetSec: 0,
        source: 'lrclib',
        updatedAt: Date.now(),
      };
      saveSyncOverride(nextOverride);
      setOverride(nextOverride);
      soundEffects.playSparkle();
      setSyncMsg({
        kind: 'ok',
        text: data.synced
          ? `Loaded ${data.lines.length} synced lines from free LRCLIB (“${data.matchedTrack || rhyme.title}”). Use −0.25s/+0.25s if your recording starts earlier or later.`
          : `Loaded ${data.lines.length} plain lyric lines from free LRCLIB. Tap “Tap-to-Sync” to match timing!`,
      });
    } catch {
      setSyncMsg({
        kind: 'err',
        text: 'Could not reach free LRCLIB right now. Try Free Whisper Sync (runs offline in browser).',
      });
    } finally {
      setAligning(null);
    }
  };

  const saveEditedLyrics = () => {
    const newLines = lyricsDraft
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (newLines.length === 0) return;
    const safeDur = duration || envelope?.duration || newLines.length * 4;
    const starts = newLines.map((_, i) => Number(((i / newLines.length) * safeDur).toFixed(2)));
    const nextOverride: RhymeSyncOverride = {
      rhymeId: rhyme.id,
      lines: newLines,
      lineTimings: starts,
      offsetSec: 0,
      source: 'manual',
      updatedAt: Date.now(),
    };
    saveSyncOverride(nextOverride);
    setOverride(nextOverride);
    setEditingLyrics(false);
    setSyncMsg({ kind: 'ok', text: 'Lyrics updated! Now tap “Tap-to-Sync” to lock exact timing.' });
    soundEffects.playTap();
  };

  const resetSync = () => {
    clearSyncOverride(rhyme.id);
    setOverride(null);
    setTapSyncActive(false);
    setDraftTimings([]);
    setEditingLyrics(false);
    setSyncMsg({ kind: 'ok', text: 'Restored built-in lyrics and timestamps.' });
    soundEffects.playFlip();
  };

  const fmt = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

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
            aria-expanded={syncOpen}
            onClick={() => {
              soundEffects.playTap();
              setSyncOpen((v) => !v);
            }}
            className={`kid-press min-h-[52px] px-4 rounded-2xl border-2 font-display font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer ${
              syncOpen || tapSyncActive
                ? 'bg-indigo-600 border-indigo-700 text-white'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" /> Sync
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
            {fmt(duration) !== '0:00' ? fmt(duration) : rhyme.durationLabel}
          </span>
        </div>

        {/* Collapsible Lyric Identification & Sync Studio */}
        {syncOpen && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={aligning !== null}
                onClick={runFreeWhisperSync}
                className="kid-press min-h-[40px] px-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-display font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {aligning === 'whisper' ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Listening…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" /> Free Whisper Sync
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={aligning !== null}
                onClick={runFreeLrcLibLookup}
                className="kid-press min-h-[40px] px-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-display font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {aligning === 'lrclib' ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Searching…
                  </>
                ) : (
                  <>
                    <Music className="h-3.5 w-3.5" /> Free LRCLIB
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={tapSyncActive ? () => setTapSyncActive(false) : startTapSync}
                className={`kid-press min-h-[40px] px-3.5 rounded-xl font-display font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer border-2 ${
                  tapSyncActive
                    ? 'bg-amber-400 border-amber-500 text-amber-950'
                    : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100'
                }`}
              >
                <Target className="h-3.5 w-3.5" />
                {tapSyncActive
                  ? `Tap Line ${tapCursor + 1}/${timeline.lines.length} (Cancel)`
                  : 'Tap-to-Sync'}
              </button>

              <button
                type="button"
                onClick={() => nudgeOffset(-0.25)}
                className="kid-press min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-display font-bold text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                −0.25s
              </button>
              <button
                type="button"
                onClick={() => nudgeOffset(0.25)}
                className="kid-press min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-display font-bold text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                +0.25s
              </button>

              <button
                type="button"
                onClick={() => {
                  setLyricsDraft(timeline.lines.join('\n'));
                  setEditingLyrics((v) => !v);
                }}
                className="kid-press min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-display font-bold text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Edit Text
              </button>

              <button
                type="button"
                onClick={() => {
                  const lrc = exportRhymeToLrc(rhyme, timeline.lines, timeline.lineStarts);
                  const safeName = rhyme.title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || rhyme.id;
                  triggerTextDownload(`${safeName}.lrc`, lrc);
                  setSyncMsg({ kind: 'ok', text: `Exported ${safeName}.lrc with ${timeline.lines.length} timed lines!` });
                }}
                className="kid-press min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-display font-bold text-xs text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Export .LRC
              </button>

              <button
                type="button"
                onClick={() => lrcInputRef.current?.click()}
                className="kid-press min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-display font-bold text-xs text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" /> Import .LRC
              </button>
              <input
                ref={lrcInputRef}
                type="file"
                accept=".lrc,.txt"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  const txt = await file.text();
                  const parsed = parseLrcToSyncOverride(rhyme.id, txt);
                  if (!parsed) {
                    setSyncMsg({ kind: 'err', text: 'No valid [mm:ss.xx] timestamps found in that .LRC file.' });
                    return;
                  }
                  saveSyncOverride(parsed);
                  setOverride(parsed);
                  setSyncMsg({ kind: 'ok', text: `Imported ${parsed.lineTimings.length} synced lines from ${file.name}!` });
                }}
              />

              <button
                type="button"
                onClick={() => {
                  const next = toggleFavoriteRhyme(rhyme.id);
                  setIsFav(next.includes(rhyme.id));
                  onFavoriteChange?.(next);
                }}
                aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
                className={`kid-press min-h-[40px] px-3 rounded-xl border font-display font-bold text-xs inline-flex items-center gap-1 cursor-pointer ${
                  isFav
                    ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                {isFav ? 'Saved' : 'Save'}
              </button>

              {override && (
                <button
                  type="button"
                  onClick={resetSync}
                  className="kid-press min-h-[40px] px-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 font-display font-bold text-xs text-rose-700 dark:text-rose-200 cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>

            {editingLyrics && (
              <div className="space-y-2">
                <textarea
                  value={lyricsDraft}
                  onChange={(e) => setLyricsDraft(e.target.value)}
                  rows={5}
                  placeholder="One lyric line per row…"
                  className="w-full rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 p-3 text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-indigo-500 outline-none"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={saveEditedLyrics}
                    className="kid-press min-h-[38px] px-4 rounded-xl bg-emerald-600 text-white font-display font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" /> Save Lyrics
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingLyrics(false)}
                    className="min-h-[38px] px-3 rounded-xl font-display font-bold text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {whisperProgress && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-teal-700 dark:text-teal-300">
                  {whisperProgress.message}
                </p>
                {typeof whisperProgress.percent === 'number' && (
                  <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-[width] duration-200"
                      style={{ width: `${Math.min(100, Math.max(0, whisperProgress.percent))}%` }}
                    />
                  </div>
                )}
              </div>
            )}

            {syncMsg && (
              <p
                className={`text-xs font-semibold ${
                  syncMsg.kind === 'err'
                    ? 'text-rose-700 dark:text-rose-300'
                    : 'text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {syncMsg.text}
              </p>
            )}
          </div>
        )}

        {audioError && (
          <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
            Tap “Play Song” again to start the music.
          </p>
        )}
      </div>

      {/* Word-by-Word Karaoke Pointer Verses */}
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
          const active = tapSyncActive ? i === tapCursor : i === pointer.lineIdx;
          const past = tapSyncActive
            ? typeof draftTimings[i] === 'number'
            : pointer.lineIdx >= 0 && i < pointer.lineIdx;
          const wordTimings = pointer.resolvedWordTimings[i] ?? [];

          return (
            <button
              key={`${i}-${line.slice(0, 12)}`}
              ref={active ? activeLineRef : undefined}
              type="button"
              onClick={() => jumpToLine(i)}
              className={`relative w-full text-left overflow-hidden rounded-2xl px-4 py-3.5 transition-all duration-200 cursor-pointer ${
                active
                  ? 'bg-white dark:bg-slate-900 border-2 border-pink-500 dark:border-pink-500 shadow-lg'
                  : past
                    ? 'bg-white/45 dark:bg-slate-900/25 border-2 border-transparent opacity-65 hover:opacity-95'
                    : 'bg-white/60 dark:bg-slate-900/40 border-2 border-transparent hover:bg-white/85 dark:hover:bg-slate-900/65'
              }`}
            >
              {/* Soft inner phrase progress underlay */}
              {active && !tapSyncActive && (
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
                  {tapSyncActive && active ? '🎯' : active ? '🎵' : past ? '✓' : '•'}
                </span>

                {/* Render word-by-word bouncing pointer on active line */}
                {active && !tapSyncActive && wordTimings.length > 0 ? (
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
                            jumpToWord(i, wt);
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
                  <span>
                    {line}
                    {tapSyncActive && typeof draftTimings[i] === 'number' && (
                      <span className="ml-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                        {fmt(draftTimings[i])}
                      </span>
                    )}
                  </span>
                )}
              </div>
            </button>
          );
        })}

        <p className="text-[11px] font-medium text-slate-600/80 dark:text-slate-300/75 pl-1">
          {tapSyncActive
            ? 'Tap each line (or press Space) right when the singer starts it.'
            : 'Tip: Tap any line or word to jump right there — or open Sync to calibrate.'}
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
