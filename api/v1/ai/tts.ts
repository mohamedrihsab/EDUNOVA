import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { z } from 'zod';

/**
 * 100% Free, Zero-Billing, Zero-Key Neural TTS Engine
 * Uses `msedge-tts` for crisp neural Indian English, Malayalam, Hindi, and Arabic speech:
 *   - Indian English: `en-IN-NeerjaNeural` (female) / `en-IN-PrabhatNeural` (male)
 *   - Malayalam:      `ml-IN-SobhanaNeural` (female) / `ml-IN-MidhunNeural` (male)
 *   - Hindi:          `hi-IN-SwaraNeural` / `hi-IN-MadhurNeural`
 *   - Arabic:         `ar-SA-ZariyahNeural` / `ar-SA-HamedNeural`
 *
 * Upgraded with:
 *   - Code-switched EN ↔ Malayalam segment routing (each script speaks with its native neural voice!)
 *   - Prosody rate/pitch controls (kid-friendly gentle pacing)
 *   - 120-entry LRU audio cache with hit/miss metrics
 */

const TtsRequestSchema = z.object({
  text: z.string().min(1).max(1600),
  lang: z.enum(['en-IN', 'ml-IN', 'hi-IN', 'ar-SA', 'en-ml']).default('en-IN'),
  gender: z.enum(['female', 'male']).default('female'),
  rate: z.string().regex(/^[+-]\d{1,2}%$/).optional(),
});

const VOICE_MAP: Record<string, { female: string; male: string }> = {
  'en-IN': { female: 'en-IN-NeerjaNeural', male: 'en-IN-PrabhatNeural' },
  'ml-IN': { female: 'ml-IN-SobhanaNeural', male: 'ml-IN-MidhunNeural' },
  'hi-IN': { female: 'hi-IN-SwaraNeural', male: 'hi-IN-MadhurNeural' },
  'ar-SA': { female: 'ar-SA-ZariyahNeural', male: 'ar-SA-HamedNeural' },
};

const MAX_CACHE_ITEMS = 120;
const audioCache = new Map<string, Buffer>();
let ttsHits = 0;
let ttsMisses = 0;

export function getTtsCacheStats() {
  return { size: audioCache.size, max: MAX_CACHE_ITEMS, hits: ttsHits, misses: ttsMisses };
}

function sanitizeTtsText(raw: string): string {
  return raw
    .replace(/[*_`#>\\{}]+/g, ' ')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickVoiceForSegment(segment: string, lang: string, gender: 'female' | 'male'): string {
  const hasMalayalam = /[\u0D00-\u0D7F]/.test(segment);
  const hasDevanagari = /[\u0900-\u097F]/.test(segment);
  const hasArabic = /[\u0600-\u06FF]/.test(segment);

  if (hasMalayalam) return VOICE_MAP['ml-IN'][gender];
  if (hasDevanagari) return VOICE_MAP['hi-IN'][gender];
  if (hasArabic) return VOICE_MAP['ar-SA'][gender];
  if (lang === 'ml-IN') return VOICE_MAP['ml-IN'][gender];
  if (lang === 'hi-IN') return VOICE_MAP['hi-IN'][gender];
  if (lang === 'ar-SA') return VOICE_MAP['ar-SA'][gender];
  return VOICE_MAP['en-IN'][gender];
}

/** Split mixed English + Malayalam/Hindi/Arabic text into contiguous script runs so every word uses its native voice. */
function splitByScript(text: string): { chunk: string; script: 'ml' | 'hi' | 'ar' | 'latin' }[] {
  const parts = text.match(/([\u0D00-\u0D7F]+|[\u0900-\u097F]+|[\u0600-\u06FF]+|[^\u0D00-\u0D7F\u0900-\u097F\u0600-\u06FF]+)/g) || [text];
  const merged: { chunk: string; script: 'ml' | 'hi' | 'ar' | 'latin' }[] = [];

  for (const part of parts) {
    const clean = part.replace(/^[\s(),;:–—-]+|[\s(),;:–—-]+$/g, '').trim();
    if (!clean || !/[\p{L}\p{N}]/u.test(clean)) continue;
    const script: 'ml' | 'hi' | 'ar' | 'latin' = /[\u0D00-\u0D7F]/.test(clean)
      ? 'ml'
      : /[\u0900-\u097F]/.test(clean)
        ? 'hi'
        : /[\u0600-\u06FF]/.test(clean)
          ? 'ar'
          : 'latin';
    const prev = merged[merged.length - 1];
    if (prev && prev.script === script && prev.chunk.length + clean.length < 360) {
      prev.chunk = `${prev.chunk} ${clean}`;
    } else {
      merged.push({ chunk: clean, script });
    }
  }
  return merged.length > 0 ? merged : [{ chunk: text, script: 'latin' }];
}

async function synthesizeSegment(voice: string, text: string, rate?: string): Promise<Buffer> {
  const tts = new MsEdgeTTS();
  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(text, rate ? { rate } : undefined);
    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('TTS stream timeout')), 12_000);
      audioStream.on('data', (chunk: Buffer | Uint8Array) => {
        chunks.push(Buffer.from(chunk));
      });
      audioStream.on('end', () => {
        clearTimeout(timer);
        resolve();
      });
      audioStream.on('error', (err: Error) => {
        clearTimeout(timer);
        reject(err);
      });
    });
    return Buffer.concat(chunks);
  } finally {
    try {
      tts.close();
    } catch {
      // ignore close error
    }
  }
}

function storeInCache(key: string, buf: Buffer): void {
  if (audioCache.size >= MAX_CACHE_ITEMS) {
    const oldest = audioCache.keys().next().value;
    if (oldest) audioCache.delete(oldest);
  }
  audioCache.set(key, buf);
}

export default async function freeNeuralTtsHandler(
  req: {
    method?: string;
    body?: unknown;
    query?: Record<string, string | string[] | undefined>;
  },
  res: {
    status: (code: number) => {
      json: (data: unknown) => void;
      send: (data: Buffer) => void;
    };
    setHeader: (k: string, v: string) => void;
  },
) {
  if (req.method !== 'POST' && req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const rawInput =
    req.method === 'GET'
      ? {
          text: typeof req.query?.text === 'string' ? req.query.text : '',
          lang: typeof req.query?.lang === 'string' ? req.query.lang : 'en-IN',
          gender: typeof req.query?.gender === 'string' ? req.query.gender : 'female',
          rate: typeof req.query?.rate === 'string' ? req.query.rate : undefined,
        }
      : req.body;

  const parsed = TtsRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid TTS request payload.' });
    return;
  }

  const cleanText = sanitizeTtsText(parsed.data.text);
  if (!cleanText) {
    res.status(400).json({ error: 'No speakable text provided.' });
    return;
  }

  const segments =
    parsed.data.lang === 'en-ml'
      ? splitByScript(cleanText).slice(0, 6)
      : [{ chunk: cleanText, script: 'latin' as const }];

  const primaryVoice = pickVoiceForSegment(segments[0].chunk, parsed.data.lang, parsed.data.gender);
  const cacheKey = `${parsed.data.lang}::${parsed.data.gender}::${parsed.data.rate || '0%'}::${cleanText}`;

  const cached = audioCache.get(cacheKey);
  if (cached) {
    ttsHits += 1;
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-TTS-Voice', primaryVoice);
    res.setHeader('X-TTS-Cache', 'hit');
    res.status(200).send(cached);
    return;
  }

  ttsMisses += 1;
  try {
    const audioParts: Buffer[] = [];
    for (const seg of segments) {
      const segVoice =
        parsed.data.lang === 'en-ml'
          ? pickVoiceForSegment(seg.chunk, seg.script === 'ml' ? 'ml-IN' : 'en-IN', parsed.data.gender)
          : primaryVoice;
      const part = await synthesizeSegment(segVoice, seg.chunk, parsed.data.rate);
      if (part.length >= 128) audioParts.push(part);
    }

    const audioBuffer = Buffer.concat(audioParts);
    if (audioBuffer.length < 256) {
      throw new Error('Generated audio buffer too small');
    }

    storeInCache(cacheKey, audioBuffer);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-TTS-Voice', primaryVoice);
    res.setHeader('X-TTS-Cache', 'miss');
    res.setHeader('X-TTS-Segments', String(audioParts.length));
    res.status(200).send(audioBuffer);
  } catch {
    res.status(502).json({
      code: 'TTS_UNAVAILABLE',
      error: 'Free neural voice is temporarily unavailable; browser speech fallback will play.',
    });
  }
}
