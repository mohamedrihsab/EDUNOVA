import { GoogleGenAI } from '@google/genai';

/**
 * Official Gemini Flash default model for EduNova AI (per @google/genai model aliases).
 * Uses `gemini-helium` (Gemini Flash) first, then falls back to `gemini-3.5-flash-lite`
 * on transient/quota errors for fast, low-cost tutoring.
 */
export const DEFAULT_GEMINI_MODEL = 'gemini-helium';
export const FALLBACK_GEMINI_MODEL = 'gemini-3.5-flash-lite';

export function resolveGeminiApiKey(): string | null {
  const raw = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.API_KEY ||
    ''
  ).trim();
  if (!raw || raw === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return raw;
}

export function getActiveGeminiModel(): string {
  return (process.env.GEMINI_MODEL || '').trim() || DEFAULT_GEMINI_MODEL;
}

export function getGeminiModelChain(): string[] {
  const primary = getActiveGeminiModel();
  const candidates = [primary, DEFAULT_GEMINI_MODEL, FALLBACK_GEMINI_MODEL];
  return Array.from(new Set(candidates));
}

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

export interface ClassifiedGeminiError {
  status: number;
  code: string;
  message: string;
}

export function classifyGeminiError(err: unknown): ClassifiedGeminiError {
  const rawMsg = err instanceof Error ? err.message : String(err || 'Unexpected Gemini API error');
  const statusHint = (err as { status?: number })?.status;
  const lower = rawMsg.toLowerCase();

  if (statusHint === 402 || lower.includes('402') || lower.includes('prepayment credits') || lower.includes('credits are depleted')) {
    return {
      status: 402,
      code: 'AI_CREDITS_DEPLETED',
      message:
        'Live AI Tutor is paused because this AI Studio project’s Gemini prepayment credits are depleted. Add credits or choose an active API key in Settings > Secrets, or read the textbook lesson notes below.',
    };
  }

  if (statusHint === 429 || lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      code: 'AI_RATE_LIMIT',
      message:
        'Live AI Tutor hit its rate or quota limit. Please try again in a moment, or select a billing-enabled key in Settings > Secrets.',
    };
  }

  if (
    statusHint === 403 ||
    lower.includes('permission_denied') ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid')
  ) {
    return {
      status: 403,
      code: 'AI_KEY_INVALID',
      message:
        'The attached Gemini API key was rejected. Please check or select a valid key in Settings > Secrets.',
    };
  }

  if (statusHint === 404 || lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 502,
      code: 'AI_MODEL_NOT_FOUND',
      message: `The requested Gemini model (${getActiveGeminiModel()}) is unavailable right now.`,
    };
  }

  return {
    status: 502,
    code: 'AI_UPSTREAM_ERROR',
    message: `Unable to reach Gemini AI Tutor: ${rawMsg}`,
  };
}

export function extractJsonFromText<T = Record<string, unknown>>(rawText: string): T {
  const trimmed = rawText.trim();
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(unfenced) as T;
}

function shouldTryNextModel(err: unknown): boolean {
  const statusHint = (err as { status?: number })?.status;
  const lower = (err instanceof Error ? err.message : String(err || '')).toLowerCase();
  if (statusHint === 402 || lower.includes('prepayment credits') || lower.includes('credits are depleted')) {
    // Billing depletion applies project-wide; fail fast cleanly.
    return false;
  }
  if (statusHint === 403 || lower.includes('permission_denied') || lower.includes('api_key_invalid')) {
    return false;
  }
  return (
    statusHint === 404 ||
    statusHint === 429 ||
    statusHint === 503 ||
    lower.includes('not_found') ||
    lower.includes('resource_exhausted') ||
    lower.includes('overloaded') ||
    lower.includes('temporarily unavailable')
  );
}

export async function runGeminiInteraction(
  ai: GoogleGenAI,
  params: Omit<Parameters<GoogleGenAI['interactions']['create']>[0], 'model' | 'stream'>,
) {
  const chain = getGeminiModelChain();
  let lastError: unknown;

  for (let i = 0; i < chain.length; i += 1) {
    const model = chain[i];
    try {
      const interaction = await ai.interactions.create({
        ...params,
        model,
        stream: false,
      });
      return { interaction, model };
    } catch (err) {
      lastError = err;
      if (i < chain.length - 1 && shouldTryNextModel(err)) {
        continue;
      }
      throw err;
    }
  }

  throw lastError || new Error('Gemini interaction failed');
}
