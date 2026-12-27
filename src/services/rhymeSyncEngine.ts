import type { KgRhymeCard, KgRhymeWordTiming } from '../data/kgCurriculum';
import { GENERATED_RHYME_SYNC } from '../data/generatedRhymeSync';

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
  /** Precomputed or syllable-weighted per-word timestamps */
  resolvedWordTimings: KgRhymeWordTiming[][];
  /** Effective line start timestamps */
  resolvedLineStarts: number[];
  /** Effective line end timestamps */
  resolvedLineEnds: number[];
  /** Where timings came from */
  source: 'exact' | 'acoustic';
}

export interface ResolvedLyricTimeline {
  lines: string[];
  lineTokens: string[][];
  lineStarts: number[];
  lineEnds: number[];
  wordTimings: KgRhymeWordTiming[][];
  source: 'exact' | 'acoustic';
}

/** Split a lyric line into clean spoken/sung word tokens (keeping punctuation attached). */
export function tokenizeLyricLine(line: string): string[] {
  return line
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0 && /[\p{L}\p{N}]/u.test(t));
}

/** Estimate sung syllable weight of a word (handles ABC letters, punctuation pauses, hyphenated words). */
function estimateWordWeight(token: string): number {
  const clean = token.toLowerCase().replace(/[^a-z0-9'-]/g, '');
  if (!clean) return 0.5;

  if (clean.includes('-')) {
    const parts = clean.split('-').filter(Boolean);
    if (parts.length > 1) {
      return parts.reduce((sum, part) => sum + estimateWordWeight(part), 0);
    }
  }

  if (/^[a-z]$/.test(clean)) {
    return clean === 'w' ? 2.4 : 1.15;
  }

  const normalized = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const vowelGroups = normalized.match(/[aeiouy]{1,2}/g);
  const syllables = Math.max(1, vowelGroups ? vowelGroups.length : 1);

  let pauseBonus = 0;
  if (/[.!?]$/.test(token)) pauseBonus = 0.55;
  else if (/[,;:—–]$/.test(token)) pauseBonus = 0.3;

  return syllables + pauseBonus;
}

/** Fallback syllable-weighted word timing builder if a custom rhyme has no pre-generated data. */
function buildFallbackWordTimings(
  tokens: string[],
  lineStart: number,
  lineEnd: number,
): KgRhymeWordTiming[] {
  if (tokens.length === 0) return [];
  const safeStart = Math.max(0, lineStart);
  const safeEnd = Math.max(safeStart + 0.4, lineEnd);
  const span = safeEnd - safeStart;
  const weights = tokens.map(estimateWordWeight);
  const totalWeight = weights.reduce((a, b) => a + b, 0) || tokens.length;

  let running = 0;
  const result: KgRhymeWordTiming[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const wStart = safeStart + (running / totalWeight) * span;
    running += weights[i];
    const wEnd = i === tokens.length - 1 ? safeEnd : safeStart + (running / totalWeight) * span;
    result.push({
      text: tokens[i],
      startSec: Number(wStart.toFixed(3)),
      endSec: Number(Math.max(wStart + 0.08, Math.min(safeEnd, wEnd)).toFixed(3)),
    });
  }
  return result;
}

/** Build the resolved line & word timeline for a rhyme straight from pre-synced data. */
export function resolveLyricTimeline(
  rhyme: KgRhymeCard,
  duration: number,
  _unusedOverride?: null,
  _unusedEnvelope?: null,
): ResolvedLyricTimeline {
  const preSynced = GENERATED_RHYME_SYNC[rhyme.id];
  const lines = preSynced?.lines?.length ? preSynced.lines : rhyme.lines;
  const lineTokens = lines.map(tokenizeLyricLine);

  let lineStarts: number[];
  let lineEnds: number[];
  let source: 'exact' | 'acoustic' = 'exact';

  if (preSynced && preSynced.lineTimings.length === lines.length) {
    lineStarts = preSynced.lineTimings;
    lineEnds = preSynced.lineEnds;
    source =
      preSynced.source === 'studio_lrc' || preSynced.source === 'verified_vocal'
        ? 'exact'
        : 'acoustic';
  } else if (rhyme.lineTimings && rhyme.lineTimings.length === lines.length) {
    lineStarts = rhyme.lineTimings;
    lineEnds =
      rhyme.lineEnds && rhyme.lineEnds.length === lines.length
        ? rhyme.lineEnds
        : lineStarts.map((s, i) =>
            i < lines.length - 1 ? lineStarts[i + 1] : Math.max(s + 3, duration),
          );
    source = 'exact';
  } else {
    const safeDur = duration > 0 ? duration : lines.length * 4;
    lineStarts = lines.map((_, i) => (i / lines.length) * safeDur);
    lineEnds = lineStarts.map((s, i) => (i < lines.length - 1 ? lineStarts[i + 1] : safeDur));
    source = 'acoustic';
  }

  const wordTimings: KgRhymeWordTiming[][] = lines.map((_, i) => {
    const preWords = preSynced?.wordTimings?.[i];
    if (preWords && preWords.length === lineTokens[i].length && preWords.length > 0) {
      return preWords.map(([ws, we], wi) => ({
        text: lineTokens[i][wi],
        startSec: Math.max(0, ws),
        endSec: Math.max(0.05, we),
      }));
    }
    const existing = rhyme.wordTimings?.[i];
    if (existing && existing.length === lineTokens[i].length && existing.length > 0) {
      return existing;
    }
    return buildFallbackWordTimings(lineTokens[i], lineStarts[i], lineEnds[i]);
  });

  return { lines, lineTokens, lineStarts, lineEnds, wordTimings, source };
}

/** Resolve exact active line, word, and smooth progress bars for the current playback timestamp. */
export function resolveLyricPointer(
  currentTime: number,
  playing: boolean,
  timeline: ResolvedLyricTimeline,
): ActiveLyricPointer {
  const { lineTokens, lineStarts, lineEnds, wordTimings, source } = timeline;
  const leadIn = 0.08;

  let lineIdx = -1;
  let wordIdx = -1;
  let wordProgress = 0;
  let lineProgress = 0;

  if (playing || currentTime > 0.05) {
    if (lineStarts.length > 0 && currentTime < lineStarts[0] - leadIn) {
      lineIdx = -2;
    } else {
      for (let i = 0; i < lineStarts.length; i += 1) {
        const start = lineStarts[i] - leadIn;
        const end = lineEnds[i];
        const nextStart = i < lineStarts.length - 1 ? lineStarts[i + 1] - leadIn : Infinity;
        if (currentTime >= start && currentTime < end + 0.15) {
          lineIdx = i;
          break;
        }
        if (currentTime >= end + 0.15 && currentTime < nextStart) {
          lineIdx = -3;
          break;
        }
      }
      if (lineIdx === -1 && lineStarts.length > 0 && currentTime >= lineEnds[lineEnds.length - 1]) {
        lineIdx = -3;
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
