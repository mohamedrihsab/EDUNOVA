import type { KgRhymeWordTiming } from '../data/kgCurriculum';

/**
 * 100% Free, Zero-Billing, Open-Source In-Browser Lyric Transcription & Word Alignment.
 *
 * Uses Hugging Face Transformers.js (`@huggingface/transformers`, Apache-2.0) running
 * OpenAI Whisper (`onnx-community/whisper-tiny.en_timestamped`) directly in the browser
 * via WebGPU (with automatic WebAssembly fallback).
 *
 * - Zero API keys
 * - Zero server uploads
 * - Zero billing or quotas
 * - Model weights are cached locally in the browser after first download
 */

export interface WhisperProgressUpdate {
  stage: 'loading' | 'decoding' | 'transcribing' | 'done';
  message: string;
  /** 0..100 when available */
  percent?: number;
}

export interface WhisperAlignmentResult {
  lines: string[];
  lineTimings: number[];
  lineEnds: number[];
  wordTimings: KgRhymeWordTiming[][];
  modelId: string;
  backend: 'webgpu' | 'wasm';
}

interface RawWordChunk {
  text?: string;
  timestamp?: [number | null, number | null];
}

type AsrPipeline = (
  audio: Float32Array,
  options?: Record<string, unknown>,
) => Promise<{ text?: string; chunks?: RawWordChunk[] }>;

const MODEL_ID = 'onnx-community/whisper-tiny.en_timestamped';
const TARGET_SAMPLE_RATE = 16000;

let cachedPipeline: { pipe: AsrPipeline; backend: 'webgpu' | 'wasm' } | null = null;
let inflightPipeline: Promise<{ pipe: AsrPipeline; backend: 'webgpu' | 'wasm' }> | null = null;

async function hasWebGpu(): Promise<boolean> {
  if (typeof navigator === 'undefined') return false;
  const gpu = (navigator as unknown as { gpu?: { requestAdapter?: () => Promise<unknown | null> } }).gpu;
  if (!gpu?.requestAdapter) return false;
  try {
    const adapter = await gpu.requestAdapter();
    return Boolean(adapter);
  } catch {
    return false;
  }
}

async function getWhisperPipeline(
  onProgress?: (update: WhisperProgressUpdate) => void,
): Promise<{ pipe: AsrPipeline; backend: 'webgpu' | 'wasm' }> {
  if (cachedPipeline) return cachedPipeline;
  if (inflightPipeline) return inflightPipeline;

  inflightPipeline = (async () => {
    const { pipeline, env } = await import('@huggingface/transformers');
    env.allowLocalModels = false;
    env.useBrowserCache = true;

    const fileProgress = new Map<string, number>();
    const progressCallback = (info: Record<string, unknown>) => {
      const status = String(info.status || '');
      const file = String(info.file || 'model');
      if (status === 'progress' && typeof info.progress === 'number') {
        fileProgress.set(file, info.progress);
        const vals = Array.from(fileProgress.values());
        const avg = Math.round(vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length));
        onProgress?.({
          stage: 'loading',
          message: `Downloading free Whisper model… ${avg}% (cached once)`,
          percent: avg,
        });
      } else if (status === 'initiate' || status === 'download') {
        onProgress?.({
          stage: 'loading',
          message: 'Loading free Whisper model…',
        });
      }
    };

    // Try WebGPU first for blazing-fast GPU inference, then fall back cleanly to WASM (fp32 avoids q8 MatMulNBits bug)
    const canUseGpu = await hasWebGpu();
    if (canUseGpu) {
      try {
        const pipe = (await (pipeline as unknown as (
          task: string,
          model: string,
          opts: Record<string, unknown>,
        ) => Promise<AsrPipeline>)('automatic-speech-recognition', MODEL_ID, {
          device: 'webgpu',
          dtype: {
            encoder_model: 'fp32',
            decoder_model_merged: 'q4',
          },
          progress_callback: progressCallback,
        }));
        cachedPipeline = { pipe, backend: 'webgpu' };
        return cachedPipeline;
      } catch {
        // Fall through to WASM CPU fallback
      }
    }

    const pipe = (await (pipeline as unknown as (
      task: string,
      model: string,
      opts: Record<string, unknown>,
    ) => Promise<AsrPipeline>)('automatic-speech-recognition', MODEL_ID, {
      device: 'wasm',
      dtype: 'fp32',
      progress_callback: progressCallback,
    }));
    cachedPipeline = { pipe, backend: 'wasm' };
    return cachedPipeline;
  })();

  try {
    return await inflightPipeline;
  } finally {
    inflightPipeline = null;
  }
}

/** Decode any audio URL into a 16 kHz mono Float32Array required by Whisper. */
async function decodeAudioTo16kMono(audioSrc: string): Promise<{ pcm: Float32Array; duration: number }> {
  const res = await fetch(audioSrc);
  if (!res.ok) {
    throw new Error('Could not load song audio file in browser.');
  }
  const arrayBuffer = await res.arrayBuffer();

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    throw new Error('Web Audio API is not supported in this browser.');
  }

  const tempCtx = new AudioCtx();
  let decoded: AudioBuffer;
  try {
    decoded = await tempCtx.decodeAudioData(arrayBuffer);
  } finally {
    tempCtx.close().catch(() => {});
  }

  const duration = decoded.duration;
  const targetLength = Math.max(1, Math.ceil(duration * TARGET_SAMPLE_RATE));

  // Resample to 16 kHz mono using OfflineAudioContext
  const offline = new OfflineAudioContext(1, targetLength, TARGET_SAMPLE_RATE);
  const source = offline.createBufferSource();
  source.buffer = decoded;
  source.connect(offline.destination);
  source.start(0);
  const rendered = await offline.startRendering();
  return {
    pcm: rendered.getChannelData(0),
    duration,
  };
}

/** Filter out Whisper non-lyric music hallucinations like "[Music]", "(applause)", "♪". */
function cleanTokenText(raw: string): string {
  const t = raw.trim();
  if (!t) return '';
  if (/^[\[(].*[\])]$/.test(t)) return '';
  if (/^[♪♫🎵🎶*•—–-]+$/.test(t)) return '';
  if (!/[\p{L}\p{N}]/u.test(t)) return '';
  return t;
}

/**
 * Group Whisper word-level chunks into natural, kid-friendly karaoke lines
 * with monotonic line & word timestamps.
 */
function groupChunksIntoLines(
  chunks: RawWordChunk[],
  fallbackDuration: number,
): {
  lines: string[];
  lineTimings: number[];
  lineEnds: number[];
  wordTimings: KgRhymeWordTiming[][];
} {
  const words: KgRhymeWordTiming[] = [];

  for (let i = 0; i < chunks.length; i += 1) {
    const raw = chunks[i];
    const text = cleanTokenText(raw.text || '');
    if (!text) continue;

    const rawStart = raw.timestamp?.[0];
    const rawEnd = raw.timestamp?.[1];
    const prevEnd = words.length > 0 ? words[words.length - 1].endSec : 0;

    const startSec =
      typeof rawStart === 'number' && Number.isFinite(rawStart)
        ? Math.max(prevEnd, Number(rawStart.toFixed(3)))
        : prevEnd;

    let endSec: number;
    if (typeof rawEnd === 'number' && Number.isFinite(rawEnd) && rawEnd > startSec) {
      endSec = Number(rawEnd.toFixed(3));
    } else {
      endSec = Math.min(fallbackDuration, Number((startSec + 0.45).toFixed(3)));
    }

    words.push({
      text,
      startSec,
      endSec: Math.max(startSec + 0.08, endSec),
    });
  }

  if (words.length === 0) {
    throw new Error('No sung words were detected in this recording.');
  }

  const lineGroups: KgRhymeWordTiming[][] = [];
  let current: KgRhymeWordTiming[] = [];

  for (let i = 0; i < words.length; i += 1) {
    const w = words[i];
    if (current.length > 0) {
      const prev = current[current.length - 1];
      const gap = w.startSec - prev.endSec;
      const endedSentence = /[.!?]$/.test(prev.text);
      const endedClauseLong = /[,;:]$/.test(prev.text) && current.length >= 6;

      if (gap >= 0.65 || endedSentence || endedClauseLong || current.length >= 9) {
        lineGroups.push(current);
        current = [];
      }
    }
    current.push(w);
  }
  if (current.length > 0) {
    lineGroups.push(current);
  }

  const lines = lineGroups.map((group) => group.map((w) => w.text).join(' '));
  const lineTimings = lineGroups.map((group) => Number(group[0].startSec.toFixed(2)));
  const lineEnds = lineGroups.map((group, idx) => {
    const lastEnd = group[group.length - 1].endSec;
    const minEnd = lineTimings[idx] + 0.4;
    return Number(Math.max(minEnd, lastEnd).toFixed(2));
  });

  return {
    lines,
    lineTimings,
    lineEnds,
    wordTimings: lineGroups,
  };
}

/**
 * Transcribe & word-align a rhyme MP3 completely client-side with zero cost or API keys.
 */
export async function transcribeAndAlignWithFreeWhisper(
  audioSrc: string,
  onProgress?: (update: WhisperProgressUpdate) => void,
): Promise<WhisperAlignmentResult> {
  onProgress?.({
    stage: 'decoding',
    message: 'Preparing audio for free Whisper sync…',
  });
  const [{ pcm, duration }, { pipe, backend }] = await Promise.all([
    decodeAudioTo16kMono(audioSrc),
    getWhisperPipeline(onProgress),
  ]);

  onProgress?.({
    stage: 'transcribing',
    message: `Listening & aligning words locally (${backend === 'webgpu' ? 'GPU' : 'WASM'})…`,
  });

  // Note: chunk_length_s: 29 avoids the documented 30s timestamp drift bug in Whisper ONNX models
  const output = await pipe(pcm, {
    chunk_length_s: 29,
    stride_length_s: 5,
    return_timestamps: 'word',
  });

  const chunks = Array.isArray(output?.chunks) ? output.chunks : [];
  if (chunks.length === 0) {
    const text = String(output?.text || '').trim();
    if (!text) {
      throw new Error('Whisper did not detect clear sung lyrics in this audio.');
    }
    throw new Error('Whisper returned text without word timestamps for this track.');
  }

  const grouped = groupChunksIntoLines(chunks, duration || 60);
  onProgress?.({
    stage: 'done',
    message: `Aligned ${grouped.lines.length} lines free in-browser!`,
    percent: 100,
  });

  return {
    ...grouped,
    modelId: MODEL_ID,
    backend,
  };
}
