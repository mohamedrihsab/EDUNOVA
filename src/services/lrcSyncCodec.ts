/**
 * Standard .LRC & Enhanced Word-Level JSON Lyric Sync Codec + Favorites Engine
 *
 * Lets teachers/parents:
 *   - Export any calibrated rhyme timeline as a portable `.lrc` karaoke file
 *   - Import any `.lrc` file straight into `KgRhymePlayer`
 *   - Bookmark favorite rhymes & track recently played songs locally
 */

import type { KgRhymeCard } from '../data/kgCurriculum';
import type { RhymeSyncOverride } from './rhymeSyncEngine';

const FAVORITES_KEY = 'kg_rhyme_favorites_v1';
const RECENT_KEY = 'kg_rhyme_recent_v1';

export function formatLrcTime(seconds: number): string {
  const totalCs = Math.max(0, Math.round(seconds * 100));
  const mins = Math.floor(totalCs / 6000);
  const secs = Math.floor((totalCs % 6000) / 100);
  const cs = totalCs % 100;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

export function exportRhymeToLrc(rhyme: KgRhymeCard, lines: string[], lineTimings: number[]): string {
  const header = [
    `[ti:${rhyme.title}]`,
    `[ar:${rhyme.credit || 'EduNova Rhymes'}]`,
    `[by:EduNova LRC Engine]`,
  ];
  const body = lines.map((line, i) => {
    const t = typeof lineTimings[i] === 'number' ? lineTimings[i] : i * 3;
    return `[${formatLrcTime(t)}]${line}`;
  });
  return [...header, ...body].join('\n');
}

export function parseLrcToSyncOverride(
  rhymeId: string,
  lrcText: string,
): RhymeSyncOverride | null {
  const rows: { time: number; text: string }[] = [];
  const lineRe = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\](.*)/;

  for (const rawLine of lrcText.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    const match = trimmed.match(lineRe);
    if (!match) continue;
    const mins = Number(match[1]);
    const secs = Number(match[2]);
    const fracRaw = match[3] || '0';
    const frac = fracRaw.length === 3 ? Number(fracRaw) / 1000 : Number(fracRaw) / 100;
    const text = (match[4] || '').trim();
    if (!text) continue;
    rows.push({
      time: Number((mins * 60 + secs + frac).toFixed(2)),
      text,
    });
  }

  if (rows.length === 0) return null;
  rows.sort((a, b) => a.time - b.time);

  const lines = rows.map((r) => r.text);
  const lineTimings = rows.map((r) => r.time);
  const lineEnds = lineTimings.map((t, i) =>
    i < lineTimings.length - 1 ? Math.max(t + 0.5, lineTimings[i + 1]) : t + 4,
  );

  return {
    rhymeId,
    lines,
    lineTimings,
    lineEnds,
    source: 'lrclib',
    updatedAt: Date.now(),
  };
}

export function triggerTextDownload(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  if (typeof document === 'undefined') return;
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function getFavoriteRhymeIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function toggleFavoriteRhyme(rhymeId: string): string[] {
  const current = new Set(getFavoriteRhymeIds());
  if (current.has(rhymeId)) current.delete(rhymeId);
  else current.add(rhymeId);
  const next = Array.from(current);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}

export function recordRecentRhyme(rhymeId: string): string[] {
  if (typeof window === 'undefined') return [rhymeId];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string' && x !== rhymeId) : [];
    const next = [rhymeId, ...list].slice(0, 12);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [rhymeId];
  }
}
