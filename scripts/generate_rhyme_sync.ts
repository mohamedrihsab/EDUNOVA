import fs from 'node:fs';
import { KG_SJP_RHYMES } from '../src/data/kgSjpRhymes.ts';
import { KG_SUNG_COLLECTION_RHYMES } from '../src/data/kgSungRhymes.ts';
import { KG_VINTAGE_RHYMES } from '../src/data/kgVintageRhymes.ts';
import { KG_ENGLISH_RHYMES, type KgRhymeCard } from '../src/data/kgCurriculum.ts';

interface AcousticInfo {
  duration: number;
  firstVocal: number;
  lastVocal: number;
  gaps: [number, number][];
  energy100ms: number[];
}

interface LrcRow {
  id: string;
  status: 'SYNCED' | 'PLAIN' | 'MISS';
  diff: number | null;
  match: string | null;
  syncedLyrics: string | null;
  plainLyrics: string | null;
}

const acoustics = JSON.parse(fs.readFileSync('/tmp/rhyme_acoustics.json', 'utf8')) as Record<string, AcousticInfo>;
const sungLrc = JSON.parse(fs.readFileSync('/tmp/lrclib_sung.json', 'utf8')) as LrcRow[];
const sungMap = new Map(sungLrc.map((r) => [r.id, r]));

// Verified clean Studio LRC matches for extracted/ (Super Simple Songs)
const VERIFIED_STUDIO_SUNG_IDS = new Set([
  'ext_01_twinkle',
  'ext_02_snowflake',
  'ext_04_row_boat',
  'ext_05_old_macdonald',
  'ext_06_happy',
  'ext_07_jungle',
  'ext_09_wheels',
  'ext_10_bingo',
  'ext_11_blue',
  'ext_12_potatoes',
  'ext_14_broccoli',
  'ext_15_open_shut',
  'ext_16_one_finger',
  'ext_17_bananas',
  'ext_18_monkeys',
  'ext_19_zoo',
  'ext_20_ten_bed',
  'ext_21_farm_animals',
  'ext_22_head_shoulders',
  'ext_23_pink',
  'ext_24_weather',
]);

function tokenize(line: string): string[] {
  return line
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0 && /[\p{L}\p{N}]/u.test(t));
}

function estimateWordWeight(token: string): number {
  const clean = token.toLowerCase().replace(/[^a-z0-9'-]/g, '');
  if (!clean) return 0.5;
  if (clean.includes('-')) {
    const parts = clean.split('-').filter(Boolean);
    if (parts.length > 1) return parts.reduce((sum, p) => sum + estimateWordWeight(p), 0);
  }
  if (/^[a-z]$/.test(clean)) return clean === 'w' ? 2.4 : 1.15;
  let norm = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const vg = norm.match(/[aeiouy]{1,2}/g);
  const syl = Math.max(1, vg ? vg.length : 1);
  let pause = 0;
  if (/[.!?]$/.test(token)) pause = 0.5;
  else if (/[,;:—–]$/.test(token)) pause = 0.25;
  return syl + pause;
}

function buildCumEnergy(e100: number[]): Float64Array {
  const cum = new Float64Array(e100.length + 1);
  for (let i = 0; i < e100.length; i += 1) {
    const norm = Math.max(0, Math.min(1, e100[i] / 100));
    const gated = norm < 0.12 ? norm * 0.18 : Math.pow(norm, 0.85);
    cum[i + 1] = cum[i] + gated;
  }
  return cum;
}

function fmtDuration(sec: number): string {
  const s = Math.max(1, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function parseLrcEntries(rawLrc: string): Array<{ t: number; text: string }> {
  const entries: Array<{ t: number; text: string }> = [];
  for (const rawLine of rawLrc.split(/\r?\n/)) {
    const m = rawLine.trim().match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/);
    if (!m) continue;
    const text = m[3].trim();
    if (!text) continue;
    const t = Number(m[1]) * 60 + Number(m[2]);
    entries.push({ t: round2(t), text });
  }
  entries.sort((a, b) => a.t - b.t);
  return entries;
}

function alignLinesAcoustically(
  lines: string[],
  ac: AcousticInfo,
  cum: Float64Array,
): { lineTimings: number[]; lineEnds: number[] } {
  const n = lines.length;
  if (n === 0) return { lineTimings: [], lineEnds: [] };
  const frameSec = 0.1;
  const maxFrames = ac.energy100ms.length;
  const firstSec = Math.max(0, Math.min(ac.duration - 2, ac.firstVocal));
  const lastSec = Math.max(firstSec + Math.min(4, n), Math.min(ac.duration - 0.1, ac.lastVocal));

  const startF = Math.max(0, Math.min(maxFrames - 1, Math.floor(firstSec / frameSec)));
  const endF = Math.max(startF + 1, Math.min(maxFrames, Math.ceil(lastSec / frameSec)));
  const baseE = cum[startF];
  const spanE = Math.max(1e-4, cum[endF] - baseE);

  const weights = lines.map((l) => {
    const toks = tokenize(l);
    return Math.max(1, toks.reduce((s, t) => s + estimateWordWeight(t), 0));
  });
  const totalW = weights.reduce((a, b) => a + b, 0) || n;

  const frameAtFrac = (frac: number): number => {
    const target = baseE + frac * spanE;
    let lo = startF;
    let hi = endF;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };

  // Snap boundaries toward quiet valleys within ±1.3s so lines switch between sung phrases
  const snapValley = (frame: number): number => {
    const rad = 13;
    const lo = Math.max(startF, frame - rad);
    const hi = Math.min(endF - 1, frame + rad);
    let bestF = frame;
    let bestScore = Infinity;
    for (let f = lo; f <= hi; f += 1) {
      const e = (ac.energy100ms[f] ?? 50) / 100;
      const dist = Math.abs(f - frame) * 0.018;
      const score = e + dist;
      if (score < bestScore) {
        bestScore = score;
        bestF = f;
      }
    }
    return bestF;
  };

  const starts: number[] = [round2(firstSec)];
  let accW = 0;
  for (let i = 0; i < n - 1; i += 1) {
    accW += weights[i];
    const roughF = frameAtFrac(accW / totalW);
    const snappedF = snapValley(roughF);
    const prev = starts[starts.length - 1];
    const cand = Math.max(prev + 0.8, snappedF * frameSec);
    starts.push(round2(Math.min(lastSec - 0.6, cand)));
  }

  // Respect real quiet gaps >= 1.4s: end previous line at gap start if line falls across a break
  const ends = starts.map((s, i) => {
    const nextStart = i < n - 1 ? starts[i + 1] : lastSec;
    let end = nextStart;
    for (const [gStart, gEnd] of ac.gaps) {
      if (gStart > s + 0.8 && gEnd <= nextStart + 0.35 && nextStart - gStart >= 0.8) {
        end = Math.min(end, gStart + 0.15);
        break;
      }
    }
    return round2(Math.max(s + 0.45, Math.min(ac.duration, end)));
  });

  return { lineTimings: starts, lineEnds: ends };
}

function buildCompactWordTimings(
  line: string,
  lineStart: number,
  lineEnd: number,
  ac: AcousticInfo,
  cum: Float64Array,
): [number, number][] {
  const toks = tokenize(line);
  if (toks.length === 0) return [];
  const safeStart = Math.max(0, lineStart);
  const safeEnd = Math.max(safeStart + 0.4, lineEnd);
  const span = safeEnd - safeStart;
  const frameSec = 0.1;

  const weights = toks.map(estimateWordWeight);
  const totalW = weights.reduce((a, b) => a + b, 0) || toks.length;

  const maxF = ac.energy100ms.length;
  const sF = Math.max(0, Math.min(maxF - 1, Math.floor(safeStart / frameSec)));
  const eF = Math.max(sF + 1, Math.min(maxF, Math.ceil(safeEnd / frameSec)));
  const localBase = cum[sF];
  const localSpan = cum[eF] - localBase;

  const timeAtFrac = (frac: number): number => {
    const linearSec = safeStart + frac * span;
    if (localSpan <= 1e-4) return linearSec;
    const target = localBase + frac * localSpan;
    let lo = sF;
    let hi = eF;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    const energySec = lo * frameSec;
    return Math.max(safeStart, Math.min(safeEnd, energySec * 0.6 + linearSec * 0.4));
  };

  const out: [number, number][] = [];
  let running = 0;
  for (let i = 0; i < toks.length; i += 1) {
    const f0 = running / totalW;
    running += weights[i];
    const f1 = i === toks.length - 1 ? 1 : running / totalW;
    const ws = i === 0 ? safeStart : Math.max(out[i - 1][1], timeAtFrac(f0));
    const we = i === toks.length - 1 ? safeEnd : Math.max(ws + 0.08, timeAtFrac(f1));
    out.push([round2(ws), round2(Math.min(safeEnd, we))]);
  }
  return out;
}

interface GeneratedSyncEntry {
  durationSec: number;
  durationLabel: string;
  source: 'studio_lrc' | 'verified_vocal' | 'acoustic_aligned';
  lines: string[];
  lineTimings: number[];
  lineEnds: number[];
  wordTimings: [number, number][][];
}

const allCards: Array<{ card: KgRhymeCard; col: 'sjp' | 'sung' | 'vintage' | 'classic' }> = [
  ...KG_SJP_RHYMES.map((card) => ({ card, col: 'sjp' as const })),
  ...KG_SUNG_COLLECTION_RHYMES.map((card) => ({ card, col: 'sung' as const })),
  ...KG_VINTAGE_RHYMES.map((card) => ({ card, col: 'vintage' as const })),
  ...KG_ENGLISH_RHYMES.map((card) => ({ card, col: 'classic' as const })),
];

const generated: Record<string, GeneratedSyncEntry> = {};
const stats = { studio_lrc: 0, verified_vocal: 0, acoustic_aligned: 0 };

for (const { card, col } of allCards) {
  const ac = acoustics[card.audioSrc];
  if (!ac) {
    throw new Error(`Missing acoustic analysis for ${card.id} (${card.audioSrc})`);
  }
  const cum = buildCumEnergy(ac.energy100ms);
  let lines: string[] = [...card.lines];
  let lineTimings: number[] = [];
  let lineEnds: number[] = [];
  let source: GeneratedSyncEntry['source'] = 'acoustic_aligned';

  // 1) Verified Super Simple Songs studio LRC matches (exact recording!)
  if (col === 'sung' && VERIFIED_STUDIO_SUNG_IDS.has(card.id)) {
    const row = sungMap.get(card.id);
    if (row?.syncedLyrics) {
      const entries = parseLrcEntries(row.syncedLyrics);
      if (entries.length >= 6) {
        lines = entries.map((e) => e.text);
        lineTimings = entries.map((e, i) => {
          const clamped = Math.max(0, Math.min(ac.duration - 0.8, e.t));
          return i === 0 ? round2(clamped) : round2(Math.max(0, clamped));
        });
        // Guarantee strictly monotonic starts
        for (let i = 1; i < lineTimings.length; i += 1) {
          if (lineTimings[i] <= lineTimings[i - 1] + 0.25) {
            lineTimings[i] = round2(Math.min(ac.duration - 0.5, lineTimings[i - 1] + 0.35));
          }
        }
        lineEnds = lineTimings.map((s, i) => {
          const nextS = i < lineTimings.length - 1 ? lineTimings[i + 1] : Math.max(s + 2.5, Math.min(ac.duration, ac.lastVocal + 0.5));
          // Cap overly long gaps so interludes show cleanly instead of freezing on previous line
          const maxLineDur = i < lineTimings.length - 1 ? 6.5 : 8.0;
          let end = nextS;
          for (const [gStart, gEnd] of ac.gaps) {
            if (gStart > s + 0.9 && gEnd <= nextS + 0.5 && nextS - gStart >= 1.0) {
              end = Math.min(end, gStart + 0.2);
              break;
            }
          }
          if (nextS - s > maxLineDur) {
            end = Math.min(end, s + maxLineDur - 0.6);
          }
          return round2(Math.max(s + 0.45, Math.min(ac.duration, end)));
        });
        source = 'studio_lrc';
      }
    }
  }
  // 2) Remaining special Super Simple tracks with real lyrics from LRCLIB aligned acoustically
  else if (card.id === 'ext_03_sweet_dreams') {
    const verse = [
      'Goodnight to you,',
      'Goodnight to me,',
      'Now close your eyes and go to sleep.',
      'Goodnight, sleep tight,',
      'Sweet dreams tonight.',
      'Goodnight, I love you.',
    ];
    lines = [...verse, ...verse, 'Goodnight, sleep tight,', 'Sweet dreams tonight.', 'Goodnight, I love you.'];
    const aligned = alignLinesAcoustically(lines, ac, cum);
    lineTimings = aligned.lineTimings;
    lineEnds = aligned.lineEnds;
    source = 'acoustic_aligned';
  } else if (card.id === 'ext_13_kangaroo') {
    const row = sungMap.get(card.id);
    if (row?.syncedLyrics) {
      lines = parseLrcEntries(row.syncedLyrics).map((e) => e.text);
    }
    const aligned = alignLinesAcoustically(lines, ac, cum);
    lineTimings = aligned.lineTimings;
    lineEnds = aligned.lineEnds;
    source = 'acoustic_aligned';
  } else if (card.id === 'ext_25_spider') {
    const row = sungMap.get(card.id);
    const base = row?.plainLyrics
      ? row.plainLyrics.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
      : [
          'The itsy bitsy spider went up the water spout,',
          'Down came the rain and washed the spider out.',
          'Out came the sun and dried up all the rain,',
          'Now the itsy bitsy spider went up the spout again.',
        ];
    lines = [...base, ...base];
    const aligned = alignLinesAcoustically(lines, ac, cum);
    lineTimings = aligned.lineTimings;
    lineEnds = aligned.lineEnds;
    source = 'acoustic_aligned';
  }
  // 3) SJP Clean Edu: preserve verbatim lyrics & hand-verified timestamps, validated against real MP3 duration/bounds
  else if (col === 'sjp' && card.lineTimings && card.lineTimings.length === lines.length) {
    lineTimings = card.lineTimings.map((t) => round2(Math.max(0, Math.min(ac.duration - 0.6, t))));
    for (let i = 1; i < lineTimings.length; i += 1) {
      if (lineTimings[i] <= lineTimings[i - 1] + 0.25) {
        lineTimings[i] = round2(Math.min(ac.duration - 0.4, lineTimings[i - 1] + 0.35));
      }
    }
    lineEnds = lineTimings.map((s, i) => {
      const rawEnd = card.lineEnds?.[i] ?? (i < lineTimings.length - 1 ? lineTimings[i + 1] : ac.lastVocal);
      const cap = i < lineTimings.length - 1 ? lineTimings[i + 1] : ac.duration;
      return round2(Math.max(s + 0.4, Math.min(cap, Math.min(ac.duration, rawEnd))));
    });
    source = 'verified_vocal';
  }
  // 4) Vintage & Classic: align directly to each MP3's real FFmpeg 300-3400Hz acoustic envelope + quiet valleys
  else {
    const aligned = alignLinesAcoustically(lines, ac, cum);
    lineTimings = aligned.lineTimings;
    lineEnds = aligned.lineEnds;
    source = 'acoustic_aligned';
  }

  const wordTimings = lines.map((line, idx) =>
    buildCompactWordTimings(line, lineTimings[idx], lineEnds[idx], ac, cum),
  );

  generated[card.id] = {
    durationSec: round2(ac.duration),
    durationLabel: fmtDuration(ac.duration),
    source,
    lines,
    lineTimings,
    lineEnds,
    wordTimings,
  };
  stats[source] += 1;
}

const fileContent = `/* eslint-disable */
// AUTO-GENERATED by scripts/generate_rhyme_sync.ts — DO NOT EDIT MANUALLY.
// Contains pre-verified lyrics, exact MP3 durations, line timings, and
// acoustic-energy-warped word-level [startSec, endSec] tuples for all ${allCards.length} rhymes.
// Zero runtime setup, zero API keys, zero Whisper browser download required.

export interface PreSyncedRhymeData {
  durationSec: number;
  durationLabel: string;
  source: 'studio_lrc' | 'verified_vocal' | 'acoustic_aligned';
  lines: string[];
  lineTimings: number[];
  lineEnds: number[];
  wordTimings: [number, number][][];
}

export const GENERATED_RHYME_SYNC: Record<string, PreSyncedRhymeData> = ${JSON.stringify(generated)};
`;

fs.writeFileSync('src/data/generatedRhymeSync.ts', fileContent, 'utf8');
const bytes = Buffer.byteLength(fileContent, 'utf8');
console.log(`Generated src/data/generatedRhymeSync.ts: ${allCards.length} tracks, ${(bytes / 1024).toFixed(1)} KB`);
console.log('Stats:', stats);
