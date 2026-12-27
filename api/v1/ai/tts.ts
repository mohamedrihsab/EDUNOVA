import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { z } from 'zod';

/**
 * 100% Free, Zero-Billing, Zero-Key Neural TTS Endpoint
 * Uses `msedge-tts` (https://github.com/Migushthe2nd/MsEdgeTTS) for natural neural voices:
 *   - Indian English: `en-IN-NeerjaNeural` (female) / `en-IN-PrabhatNeural` (male)
 *   - Malayalam:      `ml-IN-SobhanaNeural` (female) / `ml-IN-MidhunNeural` (male)
 *   - Hindi:          `hi-IN-SwaraNeural`
 *   - Arabic:         `ar-SA-ZariyahNeural`
 */

const TtsRequestSchema = z.object({
  text: z.string().min(1).max(1200),
  lang: z.enum(['en-IN', 'ml-IN', 'hi-IN', 'ar-SA', 'en-ml']).default('en-IN'),
  gender: z.enum(['female', 'male']).default('female'),
});

const VOICE_MAP: Record<string, { female: string; male: string }> = {
  'en-IN': { female: 'en-IN-NeerjaNeural', male: 'en-IN-PrabhatNeural' },
  'ml-IN': { female: 'ml-IN-SobhanaNeural', male: 'ml-IN-MidhunNeural' },
  'hi-IN': { female: 'hi-IN-SwaraNeural', male: 'hi-IN-MadhurNeural' },
  'ar-SA': { female: 'ar-SA-ZariyahNeural', male: 'ar-SA-HamedNeural' },
};

const MAX_CACHE_ITEMS = 80;
const audioCache = new Map<string, Buffer>();

function sanitizeTtsText(raw: string): string {
  return raw
    .replace(/[*_`#>\\{}]+/g, ' ')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickVoice(text: string, lang: string, gender: 'female' | 'male'): string {
  const hasMalayalam = /[\u0D00-\u0D7F]/.test(text);
  const hasDevanagari = /[\u0900-\u097F]/.test(text);
  const hasArabic = /[\u0600-\u06FF]/.test(text);

  if (hasMalayalam || lang === 'ml-IN') {
    return VOICE_MAP['ml-IN'][gender];
  }
  if (hasDevanagari || lang === 'hi-IN') {
    return VOICE_MAP['hi-IN'][gender];
  }
  if (hasArabic || lang === 'ar-SA') {
    return VOICE_MAP['ar-SA'][gender];
  }
  if (lang === 'en-ml') {
    return hasMalayalam ? VOICE_MAP['ml-IN'][gender] : VOICE_MAP['en-IN'][gender];
  }
  return VOICE_MAP['en-IN'][gender];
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

  const voice = pickVoice(cleanText, parsed.data.lang, parsed.data.gender);
  const cacheKey = `${voice}::${cleanText}`;

  const cached = audioCache.get(cacheKey);
  if (cached) {
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-TTS-Voice', voice);
    res.setHeader('X-TTS-Cache', 'hit');
    res.status(200).send(cached);
    return;
  }

  const tts = new MsEdgeTTS();
  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(cleanText);

    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('TTS stream timeout')), 12000);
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

    const audioBuffer = Buffer.concat(chunks);
    if (audioBuffer.length < 256) {
      throw new Error('Generated audio buffer too small');
    }

    storeInCache(cacheKey, audioBuffer);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-TTS-Voice', voice);
    res.setHeader('X-TTS-Cache', 'miss');
    res.status(200).send(audioBuffer);
  } catch {
    res.status(502).json({
      code: 'TTS_UNAVAILABLE',
      error: 'Free neural voice is temporarily unavailable; browser speech fallback will play.',
    });
  } finally {
    try {
      tts.close();
    } catch {
      // ignore close error
    }
  }
}
