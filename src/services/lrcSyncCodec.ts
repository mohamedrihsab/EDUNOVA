/**
 * Local rhyme favorites & recently played song tracking (zero network calls).
 */

const FAVORITES_KEY = 'kg_rhyme_favorites_v1';
const RECENT_KEY = 'kg_rhyme_recent_v1';

export function formatLrcTime(seconds: number): string {
  const totalCs = Math.max(0, Math.round(seconds * 100));
  const mins = Math.floor(totalCs / 6000);
  const secs = Math.floor((totalCs % 6000) / 100);
  const cs = totalCs % 100;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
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
      // ignore storage quota errors
    }
  }
  return next;
}

export function recordRecentRhyme(rhymeId: string): string[] {
  if (typeof window === 'undefined') return [rhymeId];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(parsed)
      ? parsed.filter((x) => typeof x === 'string' && x !== rhymeId)
      : [];
    const next = [rhymeId, ...list].slice(0, 12);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [rhymeId];
  }
}
