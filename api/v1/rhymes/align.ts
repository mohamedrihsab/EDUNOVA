import fs from 'node:fs/promises';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import {
  classifyGeminiError,
  extractJsonFromText,
  getGeminiClient,
  resolveGeminiApiKey,
  runGeminiInteraction,
} from '../../_lib/geminiClient.ts';

/**
 * Dedicated v1beta audio client for `gemini-3.5-transcribe`
 * (SDK 3.0+ defaults to v1 where transcribe returns 404).
 */
let cachedAudioAi: { key: string; client: GoogleGenAI } | null = null;
function getAudioAiClient(): GoogleGenAI | null {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) return null;
  if (cachedAudioAi && cachedAudioAi.key === apiKey) return cachedAudioAi.client;
  const client = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
  cachedAudioAi = { key: apiKey, client };
  return client;
}

const AlignRequestSchema = z.object({
  rhymeId: z.string().min(1).max(120),
  audioSrc: z.string().min(1).max(300),
  title: z.string().max(160).optional(),
  knownLines: z.array(z.string().min(1).max(240)).max(80).optional(),
});

interface AlignedLinePayload {
  text: string;
  startSec: number;
  endSec: number;
  words?: Array<{ text: string; startSec: number; endSec: number }>;
}

const PUBLIC_RHYMES_ROOT = path.resolve(process.cwd(), 'public', 'assets', 'rhymes');
const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB safety cap

function resolveSafeAudioPath(audioSrc: string): string | null {
  const normalized = audioSrc.trim().replace(/^\/+/, '');
  if (!normalized.startsWith('assets/rhymes/') || !normalized.toLowerCase().endsWith('.mp3')) {
    return null;
  }
  const absPath = path.resolve(process.cwd(), 'public', normalized);
  if (!absPath.startsWith(PUBLIC_RHYMES_ROOT + path.sep)) {
    return null;
  }
  return absPath;
}

function sanitizeAlignedLines(raw: AlignedLinePayload[]): {
  lines: string[];
  lineTimings: number[];
  lineEnds: number[];
  wordTimings: Array<Array<{ text: string; startSec: number; endSec: number }>>;
} {
  const cleaned = raw
    .filter((item) => item && typeof item.text === 'string' && item.text.trim().length > 0)
    .map((item) => ({
      text: item.text.trim(),
      startSec: Number.isFinite(item.startSec) ? Math.max(0, Number(item.startSec.toFixed(2))) : 0,
      endSec: Number.isFinite(item.endSec) ? Math.max(0, Number(item.endSec.toFixed(2))) : 0,
      words: Array.isArray(item.words) ? item.words : [],
    }));

  // Ensure monotonically increasing startSec and valid endSec > startSec
  for (let i = 0; i < cleaned.length; i += 1) {
    if (i > 0 && cleaned[i].startSec < cleaned[i - 1].startSec + 0.1) {
      cleaned[i].startSec = Number((cleaned[i - 1].startSec + 0.4).toFixed(2));
    }
    if (cleaned[i].endSec <= cleaned[i].startSec + 0.2) {
      const next = cleaned[i + 1]?.startSec;
      cleaned[i].endSec = Number(
        (next && next > cleaned[i].startSec + 0.4 ? next - 0.1 : cleaned[i].startSec + 3.0).toFixed(2),
      );
    }
  }

  return {
    lines: cleaned.map((c) => c.text),
    lineTimings: cleaned.map((c) => c.startSec),
    lineEnds: cleaned.map((c) => c.endSec),
    wordTimings: cleaned.map((c) =>
      (c.words || [])
        .filter((w) => w && typeof w.text === 'string' && w.text.trim().length > 0)
        .map((w) => ({
          text: w.text.trim(),
          startSec: Math.max(c.startSec, Number((w.startSec || c.startSec).toFixed(3))),
          endSec: Math.min(c.endSec, Math.max(c.startSec + 0.05, Number((w.endSec || c.endSec).toFixed(3)))),
        })),
    ),
  };
}

export default async function alignRhymeHandler(
  req: { method?: string; body?: unknown },
  res: { status: (code: number) => { json: (data: unknown) => void }; setHeader: (k: string, v: string) => void },
) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const parsed = AlignRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid align request payload', details: parsed.error.flatten() });
    return;
  }

  const { rhymeId, audioSrc, title, knownLines } = parsed.data;
  const absAudioPath = resolveSafeAudioPath(audioSrc);
  if (!absAudioPath) {
    res.status(400).json({ error: 'Unsupported audio file path' });
    return;
  }

  const ai = getGeminiClient();
  const audioAi = getAudioAiClient();
  if (!ai || !audioAi) {
    res.status(503).json({
      code: 'AI_KEY_MISSING',
      error: 'Gemini API key is not configured. Use Tap-to-Sync or add a key in Settings > Secrets.',
    });
    return;
  }

  let audioBytes: Buffer;
  try {
    const stat = await fs.stat(absAudioPath);
    if (!stat.isFile() || stat.size > MAX_AUDIO_BYTES) {
      res.status(400).json({ error: 'Audio file is missing or exceeds size limit (10 MB).' });
      return;
    }
    audioBytes = await fs.readFile(absAudioPath);
  } catch {
    res.status(404).json({ error: 'Audio file not found on server.' });
    return;
  }

  const base64Audio = audioBytes.toString('base64');

  try {
    // Step 1: Try exact verbatim transcription with `gemini-3.5-transcribe` on v1beta
    let transcriptHint = '';
    try {
      const tx = await audioAi.interactions.create({
        model: 'gemini-3.5-transcribe',
        input: [
          { type: 'audio', mime_type: 'audio/mp3', data: base64Audio },
          {
            type: 'text',
            text: `Transcribe every sung lyric line in this children's nursery rhyme${title ? ` ("${title}")` : ''} verbatim, including repeated verses and choruses. Ignore background music.`,
          },
        ],
        store: false,
      });
      transcriptHint = (tx.output_text || '').trim();
    } catch (txErr) {
      const info = classifyGeminiError(txErr);
      if (info.code === 'AI_CREDITS_DEPLETED' || info.code === 'AI_KEY_INVALID') {
        res.status(info.status).json({ code: info.code, error: info.message });
        return;
      }
      // Continue to multimodal alignment directly with gemini-helium if transcribe model unavailable
    }

    // Step 2: Multimodal timestamped line + word alignment using structured JSON
    const guidance = [
      `Listen carefully to this children's song MP3${title ? ` titled "${title}"` : ''}.`,
      'Identify EVERY sung line in exact chronological order (including repeated verses and chorus).',
      'Exclude instrumental-only intro, breaks, and outro from line timestamps.',
      'Return precise startSec and endSec (in seconds, e.g., 8.4) for every line AND word-level startSec/endSec for every word inside that line.',
      transcriptHint ? `\nVerbatim transcript reference:\n${transcriptHint}` : '',
      !transcriptHint && knownLines?.length
        ? `\nExpected lyric hint (verify against the real audio — correct any missing repeats or different words):\n${knownLines.join('\n')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    const { interaction, model } = await runGeminiInteraction(ai, {
      input: [
        { type: 'audio', mime_type: 'audio/mp3', data: base64Audio },
        { type: 'text', text: guidance },
      ],
      system_instruction:
        'You are a precision audio-to-lyric forced aligner for children’s nursery rhymes. Output only exact timestamps matched to what is genuinely sung.',
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              text: { type: 'string' },
              startSec: { type: 'number' },
              endSec: { type: 'number' },
              words: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    text: { type: 'string' },
                    startSec: { type: 'number' },
                    endSec: { type: 'number' },
                  },
                  required: ['text', 'startSec', 'endSec'],
                },
              },
            },
            required: ['text', 'startSec', 'endSec'],
          },
        },
      },
      store: false,
    });

    const rawText = (interaction.output_text || '').trim();
    if (!rawText) {
      res.status(502).json({ code: 'AI_EMPTY_RESPONSE', error: 'No lyric timestamps were returned for this track.' });
      return;
    }

    const parsedLines = extractJsonFromText<AlignedLinePayload[]>(rawText);
    if (!Array.isArray(parsedLines) || parsedLines.length === 0) {
      res.status(502).json({ code: 'AI_INVALID_RESPONSE', error: 'Could not parse lyric timestamps from model output.' });
      return;
    }

    const aligned = sanitizeAlignedLines(parsedLines);
    res.status(200).json({
      rhymeId,
      model,
      source: 'ai',
      ...aligned,
    });
  } catch (err) {
    const info = classifyGeminiError(err);
    res.status(info.status).json({ code: info.code, error: info.message });
  }
}
