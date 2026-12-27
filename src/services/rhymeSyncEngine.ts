import type { KgRhymeCard, KgRhymeWordTiming } from '../data/kgCurriculum';

export interface RhymeSyncOverride {
  rhymeId: string;
  lines?: string[];
  lineTimings: number[];
  lineEnds?: number[];
  wordTimings?: KgRhymeWordTiming[][];
  offsetSec?: number;
  source: 'whisper' | 'lrclib' | 'ai' | 'manual';
  updatedAt: number;
}

export interface VocalEnvelope {
  frameSec: number;
  duration: number;
  /** Normalized vocal-band (300–3400 Hz) RMS energy per frame, 0..1 */
  energy: Float32Array;
  /** Cumulative vocal energy integral for syllable-to-vocal mapping */
  cumEnergy: Float64Array;
  totalEnergy: number;
  /** First detected sustained vocal onset in seconds */
  firstVocalSec: number;
  /** Last detected vocal activity end in seconds */
  lastVocalSec: number;
}

export interface ActiveLyricPointer {
  /** -1 idle, -2 intro count-in, -3 musical interlude/outro, >= 0 active line index */
  lineIdx: number;
  /** Index of the active word inside lines[lineIdx], or -1 if none */
  wordIdx: number;
  /** 0..100 progress inside the active word */
  wordProgress: number;
  /** 0..100 progress inside the active line */
  lineProgress: number;
  /** Display tokens matching words rendered for each line */
  lineTokens: string[][];
  /** Computed or verified per-word timestamps */
  resolvedWordTimings: KgRhymeWordTiming[][];
  /** Effective line start timestamps (after offset) */
  resolvedLineStarts: number[];
  /** Effective line end timestamps (after offset) */
  resolvedLineEnds: number[];
  /** Where timings came from */
  source: 'whisper' | 'lrclib' | 'ai' | 'manual' | 'exact' | 'acoustic';
}

const STORAGE_KEY = 'kg_rhyme_sync_overrides_v1';
const envelopeCache = new Map<string, VocalEnvelope>();
const envelopeInflight = new Map<string, Promise<VocalEnvelope | null>>();

/** Split a lyric line into clean spoken/sung word tokens (keeping punctuation attached). */
export function tokenizeLyricLine(line: string): string[] {
  return line
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0 && /[\p{L}\p{N}]/u.test(t));
}

/** Estimate sung syllable weight of a word (handles ABC letters, punctuation pauses, hyphenated words). */
export function estimateWordWeight(token: string): number {
  const clean = token.toLowerCase().replace(/[^a-z0-9'-]/g, '');
  if (!clean) return 0.5;

  // Split hyphenated sing-along phrases like "Tra-la-la-la"
  if (clean.includes('-')) {
    const parts = clean.split('-').filter(Boolean);
    if (parts.length > 1) {
      return parts.reduce((sum, part) => sum + estimateWordWeight(part), 0);
    }
  }

  // Single letter names ("A", "B", "W") take musical beats
  if (/^[a-z]$/.test(clean)) {
    return clean === 'w' ? 2.4 : 1.15;
  }

  // Strip trailing non-syllabic silent e
  let normalized = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  normalized = normalized.replace(/^y/, '');
  const vowelGroups = normalized.match(/[aeiouy]{1,2}/g);
  const syllables = Math.max(1, vowelGroups ? vowelGroups.length : 1);

  // Subtle extra dwell for trailing punctuation pauses
  let pauseBonus = 0;
  if (/[.!?]$/.test(token)) pauseBonus = 0.55;
  else if (/[,;:—–]$/.test(token)) pauseBonus = 0.3;

  return syllables + pauseBonus;
}

/** Distribute exact word start/end times inside a [lineStart, lineEnd] span using syllable weights + vocal envelope. */
export function buildWordTimingsForLine(
  tokens: string[],
  lineStart: number,
  lineEnd: number,
  envelope?: VocalEnvelope | null,
): KgRhymeWordTiming[] {
  if (tokens.length === 0) return [];
  const safeStart = Math.max(0, lineStart);
  const safeEnd = Math.max(safeStart + 0.4, lineEnd);
  const span = safeEnd - safeStart;

  const weights = tokens.map(estimateWordWeight);
  const totalWeight = weights.reduce((a, b) => a + b, 0) || tokens.length;

  // If we have a decoded vocal energy envelope, warp word progress through REAL sung energy
  // so words naturally hold on loud sustained notes and pause slightly during breaths!
  const useEnvelope =
    envelope &&
    envelope.frameSec > 0 &&
    safeStart < envelope.duration &&
    safeEnd > 0;

  let startFrame = 0;
  let endFrame = 0;
  let localBase = 0;
  let localSpan = 0;

  if (useEnvelope && envelope) {
    startFrame = Math.max(0, Math.min(envelope.energy.length - 1, Math.floor(safeStart / envelope.frameSec)));
    endFrame = Math.max(startFrame + 1, Math.min(envelope.energy.length, Math.ceil(safeEnd / envelope.frameSec)));
    localBase = envelope.cumEnergy[startFrame];
    localSpan = envelope.cumEnergy[endFrame] - localBase;
  }

  const timeAtEnergyFraction = (frac: number): number => {
    if (!useEnvelope || !envelope || localSpan <= 1e-4) {
      return safeStart + frac * span;
    }
    const target = localBase + frac * localSpan;
    // Binary search cumulative energy array inside [startFrame, endFrame]
    let lo = startFrame;
    let hi = endFrame;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (envelope.cumEnergy[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    // Blend 65% vocal-energy warped + 35% linear syllable rhythm so soft consonants never stall
    const energySec = lo * envelope.frameSec;
    const linearSec = safeStart + frac * span;
    return Math.max(safeStart, Math.min(safeEnd, energySec * 0.65 + linearSec * 0.35));
  };

  let running = 0;
  const result: KgRhymeWordTiming[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const startFrac = running / totalWeight;
    running += weights[i];
    const endFrac = i === tokens.length - 1 ? 1 : running / totalWeight;
    const wStart = i === 0 ? safeStart : Math.max(result[i - 1].endSec, timeAtEnergyFraction(startFrac));
    const wEnd = i === tokens.length - 1 ? safeEnd : Math.max(wStart + 0.08, timeAtEnergyFraction(endFrac));
    result.push({
      text: tokens[i],
      startSec: Number(wStart.toFixed(3)),
      endSec: Number(Math.min(safeEnd, wEnd).toFixed(3)),
    });
  }
  return result;
}

/**
 * Decode an MP3 audio file in the browser via Web Audio API and compute a smooth
 * vocal-band (300–3400 Hz) RMS energy envelope (cached per audio URL).
 */
export async function analyzeAudioVocalEnvelope(audioSrc: string): Promise<VocalEnvelope | null> {
  if (!audioSrc || typeof window === 'undefined') return null;
  const cached = envelopeCache.get(audioSrc);
  if (cached) return cached;

  const existing = envelopeInflight.get(audioSrc);
  if (existing) return existing;

  const promise = (async (): Promise<VocalEnvelope | null> => {
    try {
      const res = await fetch(audioSrc);
      if (!res.ok) return null;
      const buf = await res.arrayBuffer();
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const tempCtx = new AudioCtx();
      let audioBuffer: AudioBuffer;
      try {
        audioBuffer = await tempCtx.decodeAudioData(buf);
      } finally {
        tempCtx.close().catch(() => {});
      }

      const duration = audioBuffer.duration;
      const sampleRate = audioBuffer.sampleRate;
      const frameSec = 0.05; // 50 ms resolution
      const frameLen = Math.max(1, Math.floor(sampleRate * frameSec));
      const frameCount = Math.max(1, Math.ceil(audioBuffer.length / frameLen));

      // Mix down channels to mono
      const mono = new Float32Array(audioBuffer.length);
      const numChannels = audioBuffer.numberOfChannels;
      for (let ch = 0; ch < numChannels; ch += 1) {
        const data = audioBuffer.getChannelData(ch);
        for (let i = 0; i < data.length; i += 1) {
          mono[i] += data[i] / numChannels;
        }
      }

      // Simple one-pole bandpass approximation targeting human vocal formants (~300–3400 Hz)
      const hpAlpha = Math.exp((-2 * Math.PI * 300) / sampleRate);
      const lpAlpha = 1 - Math.exp((-2 * Math.PI * 3400) / sampleRate);
      let hpPrev = 0;
      let hpOut = 0;
      let lpOut = 0;

      const rawEnergy = new Float32Array(frameCount);
      let maxRms = 1e-6;
      for (let f = 0; f < frameCount; f += 1) {
        const start = f * frameLen;
        const end = Math.min(mono.length, start + frameLen);
        let sumSq = 0;
        for (let i = start; i < end; i += 1) {
          const x = mono[i];
          hpOut = hpAlpha * (hpOut + x - hpPrev);
          hpPrev = x;
          lpOut += lpAlpha * (hpOut - lpOut);
          sumSq += lpOut * lpOut;
        }
        const rms = Math.sqrt(sumSq / Math.max(1, end - start));
        rawEnergy[f] = rms;
        if (rms > maxRms) maxRms = rms;
      }

      // Normalize + smooth across 5 frames (~250ms) and apply gentle dynamic compression
      const energy = new Float32Array(frameCount);
      const cumEnergy = new Float64Array(frameCount + 1);
      for (let f = 0; f < frameCount; f += 1) {
        let avg = 0;
        let cnt = 0;
        for (let k = -2; k <= 2; k += 1) {
          const idx = f + k;
          if (idx >= 0 && idx < frameCount) {
            avg += rawEnergy[idx];
            cnt += 1;
          }
        }
        const norm = Math.min(1, avg / cnt / maxRms);
        // Gate ultra-quiet background floor so intros/outros stay flat
        const gated = norm < 0.1 ? norm * 0.15 : Math.pow(norm, 0.85);
        energy[f] = gated;
        cumEnergy[f + 1] = cumEnergy[f] + gated;
      }

      // Detect real first sustained vocal onset (>= 0.22 for 200ms) and last vocal activity
      let firstVocalSec = 0;
      const onsetThreshold = 0.22;
      for (let f = 0; f < frameCount - 3; f += 1) {
        if (
          energy[f] >= onsetThreshold &&
          energy[f + 1] >= onsetThreshold &&
          energy[f + 2] >= onsetThreshold
        ) {
          firstVocalSec = Math.max(0, (f - 1) * frameSec);
          break;
        }
      }

      let lastVocalSec = duration;
      for (let f = frameCount - 1; f >= 2; f -= 1) {
        if (energy[f] >= onsetThreshold) {
          lastVocalSec = Math.min(duration, (f + 2) * frameSec);
          break;
        }
      }

      const envelope: VocalEnvelope = {
        frameSec,
        duration,
        energy,
        cumEnergy,
        totalEnergy: cumEnergy[frameCount],
        firstVocalSec: Number(firstVocalSec.toFixed(2)),
        lastVocalSec: Number(Math.max(firstVocalSec + 1, lastVocalSec).toFixed(2)),
      };
      envelopeCache.set(audioSrc, envelope);
      return envelope;
    } catch {
      return null;
    } finally {
      envelopeInflight.delete(audioSrc);
    }
  })();

  envelopeInflight.set(audioSrc, promise);
  return promise;
}

/**
 * Align lyric lines to the real vocal-energy envelope using syllable weights
 * (used when a rhyme doesn't yet have explicit per-line timestamps or to improve even math).
 */
export function alignLinesToEnvelope(
  lines: string[],
  envelope: VocalEnvelope,
): { lineTimings: number[]; lineEnds: number[] } {
  const n = lines.length;
  if (n === 0) return { lineTimings: [], lineEnds: [] };

  const lineWeights = lines.map((l) => {
    const tokens = tokenizeLyricLine(l);
    return Math.max(1, tokens.reduce((sum, t) => sum + estimateWordWeight(t), 0));
  });
  const totalWeight = lineWeights.reduce((a, b) => a + b, 0);

  const startFrame = Math.max(0, Math.floor(envelope.firstVocalSec / envelope.frameSec));
  const endFrame = Math.min(
    envelope.energy.length,
    Math.ceil(envelope.lastVocalSec / envelope.frameSec),
  );
  const baseE = envelope.cumEnergy[startFrame];
  const spanE = Math.max(1e-4, envelope.cumEnergy[endFrame] - baseE);

  const frameAtEnergy = (frac: number): number => {
    const target = baseE + frac * spanE;
    let lo = startFrame;
    let hi = endFrame;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (envelope.cumEnergy[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };

  /** Snap a raw frame index to the nearest quiet valley within +/- 1.5s to land between sung phrases. */
  const snapToValley = (frame: number): number => {
    const radius = Math.round(1.5 / envelope.frameSec);
    const lo = Math.max(startFrame, frame - radius);
    const hi = Math.min(endFrame - 1, frame + radius);
    let bestFrame = frame;
    let bestScore = Infinity;
    for (let f = lo; f <= hi; f += 1) {
      const distPenalty = Math.abs(f - frame) * 0.006;
      const score = envelope.energy[f] + distPenalty;
      if (score < bestScore) {
        bestScore = score;
        bestFrame = f;
      }
    }
    return bestFrame;
  };

  const lineTimings: number[] = [envelope.firstVocalSec];
  let acc = 0;
  for (let i = 0; i < n - 1; i += 1) {
    acc += lineWeights[i];
    const rough = frameAtEnergy(acc / totalWeight);
    const snapped = snapToValley(rough);
    const prevSec = lineTimings[lineTimings.length - 1];
    const candidateSec = Math.max(prevSec + 1.0, snapped * envelope.frameSec);
    lineTimings.push(Number(Math.min(envelope.lastVocalSec - 0.8, candidateSec).toFixed(2)));
  }

  const lineEnds = lineTimings.map((t, i) =>
    i < n - 1 ? lineTimings[i + 1] : envelope.lastVocalSec,
  );
  return { lineTimings, lineEnds };
}

/** Load all saved user/AI sync overrides from localStorage. */
export function loadAllSyncOverrides(): Record<string, RhymeSyncOverride> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, RhymeSyncOverride>) : {};
  } catch {
    return {};
  }
}

export function getSyncOverride(rhymeId: string): RhymeSyncOverride | null {
  return loadAllSyncOverrides()[rhymeId] ?? null;
}

export function saveSyncOverride(override: RhymeSyncOverride): void {
  if (typeof window === 'undefined') return;
  try {
    const all = loadAllSyncOverrides();
    all[override.rhymeId] = override;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore storage quota errors
  }
}

export function clearSyncOverride(rhymeId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const all = loadAllSyncOverrides();
    delete all[rhymeId];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

/** Build the resolved line & word timeline for a rhyme at playback time. */
export function resolveLyricTimeline(
  rhyme: KgRhymeCard,
  duration: number,
  override: RhymeSyncOverride | null,
  envelope: VocalEnvelope | null,
): {
  lines: string[];
  lineTokens: string[][];
  lineStarts: number[];
  lineEnds: number[];
  wordTimings: KgRhymeWordTiming[][];
  source: 'whisper' | 'lrclib' | 'ai' | 'manual' | 'exact' | 'acoustic';
} {
  const lines = override?.lines?.length ? override.lines : rhyme.lines;
  const lineTokens = lines.map(tokenizeLyricLine);
  const offset = override?.offsetSec ?? 0;

  let baseStarts: number[];
  let baseEnds: number[];
  let source: 'whisper' | 'lrclib' | 'ai' | 'manual' | 'exact' | 'acoustic' = 'exact';

  if (override && override.lineTimings.length === lines.length) {
    baseStarts = override.lineTimings;
    baseEnds =
      override.lineEnds && override.lineEnds.length === lines.length
        ? override.lineEnds
        : baseStarts.map((s, i) => (i < lines.length - 1 ? baseStarts[i + 1] : Math.max(s + 3, duration)));
    source = override.source;
  } else if (rhyme.lineTimings && rhyme.lineTimings.length === lines.length) {
    baseStarts = rhyme.lineTimings;
    baseEnds =
      rhyme.lineEnds && rhyme.lineEnds.length === lines.length
        ? rhyme.lineEnds
        : baseStarts.map((s, i) => (i < lines.length - 1 ? baseStarts[i + 1] : Math.max(s + 3, duration)));
    source = 'exact';
  } else if (envelope && envelope.totalEnergy > 0.1) {
    const aligned = alignLinesToEnvelope(lines, envelope);
    baseStarts = aligned.lineTimings;
    baseEnds = aligned.lineEnds;
    source = 'acoustic';
  } else {
    const safeDur = duration > 0 ? duration : lines.length * 4;
    baseStarts = lines.map((_, i) => (i / lines.length) * safeDur);
    baseEnds = baseStarts.map((s, i) => (i < lines.length - 1 ? baseStarts[i + 1] : safeDur));
    source = 'acoustic';
  }

  const lineStarts = baseStarts.map((s) => Math.max(0, s + offset));
  const lineEnds = baseEnds.map((e, i) => Math.max(lineStarts[i] + 0.4, e + offset));

  // Resolve exact per-word timings (override > rhyme.wordTimings > vocal-energy syllable alignment)
  const rawWordTimings = override?.wordTimings ?? rhyme.wordTimings;
  const wordTimings: KgRhymeWordTiming[][] = lines.map((_, i) => {
    const existing = rawWordTimings?.[i];
    if (existing && existing.length === lineTokens[i].length && existing.length > 0) {
      return existing.map((w) => ({
        text: w.text,
        startSec: Math.max(0, w.startSec + offset),
        endSec: Math.max(0.05, w.endSec + offset),
      }));
    }
    return buildWordTimingsForLine(lineTokens[i], lineStarts[i], lineEnds[i], envelope);
  });

  return { lines, lineTokens, lineStarts, lineEnds, wordTimings, source };
}

/** Resolve exact active line, word, and inner progress bars for the current playback timestamp. */
export function resolveLyricPointer(
  currentTime: number,
  playing: boolean,
  timeline: ReturnType<typeof resolveLyricTimeline>,
): ActiveLyricPointer {
  const { lineTokens, lineStarts, lineEnds, wordTimings, source } = timeline;
  const leadIn = 0.08; // Slight visual anticipation so the eye lands right as the syllable hits

  let lineIdx = -1;
  let wordIdx = -1;
  let wordProgress = 0;
  let lineProgress = 0;

  if (playing || currentTime > 0.05) {
    if (lineStarts.length > 0 && currentTime < lineStarts[0] - leadIn) {
      lineIdx = -2; // Intro music before singing starts
    } else {
      for (let i = 0; i < lineStarts.length; i += 1) {
        const start = lineStarts[i] - leadIn;
        const end = lineEnds[i];
        const nextStart = i < lineStarts.length - 1 ? lineStarts[i + 1] - leadIn : Infinity;
        if (currentTime >= start && currentTime < end + 0.15) {
          lineIdx = i;
          break;
        }
        // Real musical interlude between this line's end and the next line's start!
        if (currentTime >= end + 0.15 && currentTime < nextStart) {
          lineIdx = -3;
          break;
        }
      }
      if (lineIdx === -1 && lineStarts.length > 0 && currentTime >= lineEnds[lineEnds.length - 1]) {
        lineIdx = -3; // Outro music
      }
    }

    if (lineIdx >= 0) {
      const lStart = lineStarts[lineIdx];
      const lEnd = lineEnds[lineIdx];
      const lSpan = Math.max(0.4, lEnd - lStart);
      lineProgress = Math.max(0, Math.min(100, ((currentTime - lStart) / lSpan) * 100));

      const words = wordTimings[lineIdx] ?? [];
      if (words.length > 0) {
        let found = words.length - 1;
        for (let w = 0; w < words.length; w += 1) {
          if (currentTime < words[w].endSec) {
            found = w;
            break;
          }
        }
        if (currentTime < words[0].startSec) found = 0;
        wordIdx = found;
        const ws = words[found].startSec;
        const we = words[found].endSec;
        const wSpan = Math.max(0.08, we - ws);
        wordProgress = Math.max(0, Math.min(100, ((currentTime - ws) / wSpan) * 100));
      }
    }
  }

  return {
    lineIdx,
    wordIdx,
    wordProgress,
    lineProgress,
    lineTokens,
    resolvedWordTimings: wordTimings,
    resolvedLineStarts: lineStarts,
    resolvedLineEnds: lineEnds,
    source,
  };
}
