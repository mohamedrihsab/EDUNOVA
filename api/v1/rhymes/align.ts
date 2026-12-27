import lrclibHandler from './lrclib.ts';

/**
 * Paid Gemini lyric alignment has been completely removed.
 * This endpoint now delegates to the free, keyless open-source LRCLIB service
 * (https://github.com/tranxuanthang/lrclib). For audio-exact word timestamps,
 * the client also runs free open-source Whisper directly in the browser via
 * @huggingface/transformers (zero API keys, zero billing).
 */
export default lrclibHandler;
