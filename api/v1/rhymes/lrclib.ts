import { z } from 'zod';

/**
 * 100% Free, Keyless, Open-Source Synced Lyrics Lookup via LRCLIB
 * Repository: https://github.com/tranxuanthang/lrclib
 * Public API: https://lrclib.net/api/search (no API key, no billing)
 */

const LrcLibRequestSchema = z.object({
  title: z.string().min(1).max(160),
  artist: z.string().max(120).optional(),
  durationSec: z.number().finite().positive().max(1200).optional(),
});

interface LrcLibItem {
  id?: number;
  trackName?: string;
  artistName?: string;
  albumName?: string;
  duration?: number;
  instrumental?: boolean;
  plainLyrics?: string | null;
  syncedLyrics?: string | null;
}

const LRC_TIMESTAMP_RE = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;

function parseSyncedLrc(
  syncedLrc: string,
  fallbackDurationSec?: number,
): { lines: string[]; lineTimings: number[]; lineEnds: number[] } {
  const entries: Array<{ timeSec: number; text: string }> = [];

  for (const rawLine of syncedLrc.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    LRC_TIMESTAMP_RE.lastIndex = 0;
    const matches = Array.from(trimmed.matchAll(LRC_TIMESTAMP_RE));
    if (matches.length === 0) continue;

    const text = trimmed.replace(LRC_TIMESTAMP_RE, '').trim();
    if (!text) continue;

    for (const m of matches) {
      const minutes = Number(m[1]);
      const seconds = Number(m[2]);
      const fracRaw = m[3] || '0';
      const frac = Number(fracRaw) / Math.pow(10, fracRaw.length);
      const timeSec = Number((minutes * 60 + seconds + frac).toFixed(2));
      entries.push({ timeSec, text });
    }
  }

  entries.sort((a, b) => a.timeSec - b.timeSec);

  const lines: string[] = [];
  const lineTimings: number[] = [];
  const lineEnds: number[] = [];

  for (let i = 0; i < entries.length; i += 1) {
    const cur = entries[i];
    const start = i === 0 ? cur.timeSec : Math.max(lineTimings[i - 1] + 0.25, cur.timeSec);
    lines.push(cur.text);
    lineTimings.push(Number(start.toFixed(2)));
  }

  for (let i = 0; i < lineTimings.length; i += 1) {
    const nextStart = lineTimings[i + 1];
    const rawEnd =
      typeof nextStart === 'number'
        ? nextStart - 0.1
        : fallbackDurationSec && fallbackDurationSec > lineTimings[i] + 1
          ? fallbackDurationSec - 0.5
          : lineTimings[i] + 3.5;
    lineEnds.push(Number(Math.max(lineTimings[i] + 0.5, rawEnd).toFixed(2)));
  }

  return { lines, lineTimings, lineEnds };
}

function normalizeTitle(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function scoreCandidate(item: LrcLibItem, queryTitle: string, durationSec?: number): number {
  let score = 0;
  if (item.syncedLyrics) score += 100;
  else if (item.plainLyrics) score += 15;
  if (item.instrumental) score -= 200;

  const q = normalizeTitle(queryTitle);
  const t = normalizeTitle(item.trackName || '');
  if (t === q) score += 60;
  else if (t.includes(q) || q.includes(t)) score += 30;

  if (durationSec && typeof item.duration === 'number') {
    const diff = Math.abs(item.duration - durationSec);
    if (diff <= 5) score += 45;
    else if (diff <= 15) score += 25;
    else if (diff <= 30) score += 10;
    else score -= Math.min(40, diff / 4);
  }
  return score;
}

export default async function lrclibHandler(
  req: { method?: string; body?: unknown; query?: Record<string, string | string[] | undefined> },
  res: { status: (code: number) => { json: (data: unknown) => void }; setHeader: (k: string, v: string) => void },
) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST' && req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const rawInput =
    req.method === 'GET'
      ? {
          title: typeof req.query?.title === 'string' ? req.query.title : '',
          artist: typeof req.query?.artist === 'string' ? req.query.artist : undefined,
          durationSec:
            typeof req.query?.durationSec === 'string' && Number(req.query.durationSec) > 0
              ? Number(req.query.durationSec)
              : undefined,
        }
      : req.body;

  const parsed = LrcLibRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid lyrics lookup request.' });
    return;
  }

  const { title, artist, durationSec } = parsed.data;
  const searchUrl = new URL('https://lrclib.net/api/search');
  searchUrl.searchParams.set('track_name', title);
  if (artist) searchUrl.searchParams.set('artist_name', artist);

  try {
    const response = await fetch(searchUrl.toString(), {
      headers: {
        'User-Agent': 'EduNovaKidsRhymePlayer/1.0 (https://lrclib.net)',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(9000),
    });

    if (!response.ok) {
      res.status(502).json({
        code: 'LRCLIB_UNAVAILABLE',
        error: 'Free LRCLIB service is temporarily unavailable. Use Free Whisper Sync instead.',
      });
      return;
    }

    const candidates = (await response.json()) as LrcLibItem[];
    if (!Array.isArray(candidates) || candidates.length === 0) {
      res.status(404).json({
        code: 'LRCLIB_NOT_FOUND',
        error: `No synced lyrics found on LRCLIB for "${title}". Try Free Whisper Sync (works offline on your audio).`,
      });
      return;
    }

    const best = [...candidates]
      .sort((a, b) => scoreCandidate(b, title, durationSec) - scoreCandidate(a, title, durationSec))
      .find((item) => Boolean(item.syncedLyrics || item.plainLyrics));

    if (!best) {
      res.status(404).json({
        code: 'LRCLIB_NOT_FOUND',
        error: `No usable lyrics found on LRCLIB for "${title}". Try Free Whisper Sync instead.`,
      });
      return;
    }

    if (best.syncedLyrics) {
      const parsedLrc = parseSyncedLrc(best.syncedLyrics, durationSec ?? best.duration);
      if (parsedLrc.lines.length > 0) {
        res.status(200).json({
          source: 'lrclib',
          synced: true,
          matchedTrack: best.trackName || title,
          artistName: best.artistName || 'Unknown',
          duration: best.duration,
          ...parsedLrc,
        });
        return;
      }
    }

    // Fallback to plain lyrics if only unsynced lyrics exist on LRCLIB
    const plainLines = (best.plainLyrics || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (plainLines.length === 0) {
      res.status(404).json({
        code: 'LRCLIB_EMPTY',
        error: `LRCLIB had no lyric lines for "${title}". Try Free Whisper Sync instead.`,
      });
      return;
    }

    const totalDur = durationSec || best.duration || plainLines.length * 4;
    const lineTimings = plainLines.map((_, i) => Number(((i / plainLines.length) * totalDur).toFixed(2)));
    const lineEnds = lineTimings.map((s, i) =>
      i < lineTimings.length - 1 ? lineTimings[i + 1] : Number(totalDur.toFixed(2)),
    );

    res.status(200).json({
      source: 'lrclib',
      synced: false,
      matchedTrack: best.trackName || title,
      artistName: best.artistName || 'Unknown',
      duration: best.duration,
      lines: plainLines,
      lineTimings,
      lineEnds,
    });
  } catch {
    res.status(502).json({
      code: 'LRCLIB_ERROR',
      error: 'Could not reach free LRCLIB API. Use Free Whisper Sync directly in your browser.',
    });
  }
}
