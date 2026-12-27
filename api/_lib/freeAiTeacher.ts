/**
 * 100% Billing-Free Multi-Provider AI Engine (Standalone — Zero Gemini Billing, Zero Ollama)
 *
 * Routes tutor, rubric grading, and question generation requests through zero-cost
 * OpenAI-compatible endpoints in priority order:
 *   1. Groq Cloud Free Tier (optional GROQ_API_KEY — <0.5s EN/ML)
 *   2. Cerebras Free Tier (optional CEREBRAS_API_KEY — ultra-fast Llama)
 *   3. OpenRouter `:free` Tier (optional OPENROUTER_API_KEY)
 *   4. Cloudflare Workers AI Free Tier (optional CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID)
 *   5. Hugging Face Inference Router Free Tier (optional HF_TOKEN)
 *   6. Pollinations OpenAI-compatible Keyless Endpoint (works out-of-the-box, zero API key)
 *
 * Includes:
 *   - Built-in JSON extraction with markdown fence & brace balancing recovery
 *   - LRU + TTL response cache (sub-5ms repeats, avoids free-tier rate limits)
 *   - Adaptive per-provider cooldowns on HTTP 429/5xx
 *   - Speech-safe text cleaner for neural Indian English / Malayalam TTS
 */

export interface FreeTeacherRequest {
  question: string;
  systemInstruction: string;
  slideContext?: string;
  conversationSummary?: string;
  language: 'en-IN' | 'ml-IN' | 'hi-IN' | 'en-ml';
  grade: number;
  subject: string;
  chapter: string;
  topic: string;
}

export interface FreeTeacherResult {
  response_type: string;
  title: string;
  spoken_text: string;
  display_text: string;
  explanation_steps: string[];
  board_note?: string;
  suggested_next_action: string;
  follow_up_question?: string;
  provider_id: FreeProviderId;
  model: string;
  model_label: string;
  cache_hit?: boolean;
}

export type FreeProviderId =
  | 'groq'
  | 'cerebras'
  | 'openrouter'
  | 'cloudflare'
  | 'huggingface'
  | 'pollinations';

interface ProviderConfig {
  id: FreeProviderId;
  label: string;
  endpoint: string;
  model: string;
  apiKey?: string;
  extraHeaders?: Record<string, string>;
  timeoutMs: number;
  supportsJsonMode?: boolean;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const MAX_CACHE_ENTRIES = 160;
const CACHE_TTL_MS = 30 * 60 * 1000;
const responseCache = new Map<string, CacheEntry<unknown>>();
const providerCooldowns = new Map<string, number>();

let cacheHits = 0;
let cacheMisses = 0;

/** Extract the first valid JSON object or array from an LLM reply (handles code fences & prose). */
export function extractJsonObject<T = Record<string, unknown>>(raw: string): T {
  const trimmed = raw.trim();
  if (!trimmed) throw new Error('Empty JSON response');

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    // continue to fence / brace recovery
  }

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch?.[1]) {
    try {
      return JSON.parse(fenceMatch[1].trim()) as T;
    } catch {
      // continue
    }
  }

  const firstObj = trimmed.indexOf('{');
  const firstArr = trimmed.indexOf('[');
  const start =
    firstObj === -1 ? firstArr : firstArr === -1 ? firstObj : Math.min(firstObj, firstArr);
  if (start === -1) throw new Error('No JSON object found');

  const openChar = trimmed[start];
  const closeChar = openChar === '{' ? '}' : ']';
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === openChar) depth += 1;
    else if (ch === closeChar) {
      depth -= 1;
      if (depth === 0) {
        return JSON.parse(trimmed.slice(start, i + 1)) as T;
      }
    }
  }

  throw new Error('Unterminated JSON structure');
}

export function sanitizeForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_`#\\]+/g, ' ')
    .replace(/\$([^$]+)\$/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function getCached<T>(key: string): T | null {
  const entry = responseCache.get(key);
  if (!entry) {
    cacheMisses += 1;
    return null;
  }
  if (entry.expiresAt < Date.now()) {
    responseCache.delete(key);
    cacheMisses += 1;
    return null;
  }
  // Refresh LRU order
  responseCache.delete(key);
  responseCache.set(key, entry);
  cacheHits += 1;
  return entry.value as T;
}

function setCached<T>(key: string, value: T, ttlMs = CACHE_TTL_MS): void {
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = responseCache.keys().next().value;
    if (oldest) responseCache.delete(oldest);
  }
  responseCache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

function getConfiguredFreeProviders(preferLongTimeout = false): ProviderConfig[] {
  const providers: ProviderConfig[] = [];

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    providers.push({
      id: 'groq',
      label: 'Groq Free AI Engine',
      endpoint: 'https://api.groq.com/openai/v1/chat/completions',
      model: process.env.GROQ_MODEL?.trim() || 'llama-3.3-70b-versatile',
      apiKey: groqKey,
      timeoutMs: 11_000,
      supportsJsonMode: true,
    });
  }

  const cerebrasKey = process.env.CEREBRAS_API_KEY?.trim();
  if (cerebrasKey) {
    providers.push({
      id: 'cerebras',
      label: 'Cerebras Free AI Engine',
      endpoint: 'https://api.cerebras.ai/v1/chat/completions',
      model: process.env.CEREBRAS_MODEL?.trim() || 'llama-3.3-70b',
      apiKey: cerebrasKey,
      timeoutMs: 10_000,
      supportsJsonMode: true,
    });
  }

  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (openRouterKey) {
    providers.push({
      id: 'openrouter',
      label: 'OpenRouter Free AI Engine',
      endpoint: 'https://openrouter.ai/api/v1/chat/completions',
      model: process.env.OPENROUTER_MODEL?.trim() || 'google/gemma-3-27b-it:free',
      apiKey: openRouterKey,
      extraHeaders: {
        'HTTP-Referer': 'https://edunova.local',
        'X-Title': 'EduNova Free AI Engine',
      },
      timeoutMs: 14_000,
      supportsJsonMode: true,
    });
  }

  const cfToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
  const cfAccount = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  if (cfToken && cfAccount) {
    providers.push({
      id: 'cloudflare',
      label: 'Cloudflare Free AI Engine',
      endpoint: `https://api.cloudflare.com/client/v4/accounts/${cfAccount}/ai/v1/chat/completions`,
      model: process.env.CLOUDFLARE_AI_MODEL?.trim() || '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
      apiKey: cfToken,
      timeoutMs: 14_000,
    });
  }

  const hfToken = process.env.HF_TOKEN?.trim();
  if (hfToken) {
    providers.push({
      id: 'huggingface',
      label: 'Hugging Face Free AI Engine',
      endpoint: 'https://router.huggingface.co/v1/chat/completions',
      model: process.env.HF_MODEL?.trim() || 'meta-llama/Llama-3.3-70B-Instruct',
      apiKey: hfToken,
      timeoutMs: 15_000,
    });
  }

  // Always available out-of-the-box: Pollinations keyless OpenAI-compatible free endpoint
  providers.push({
    id: 'pollinations',
    label: 'Free Live AI Engine',
    endpoint: 'https://text.pollinations.ai/openai',
    model: 'openai',
    timeoutMs: preferLongTimeout ? 26_000 : 18_000,
  });

  return providers;
}

export function getFreeTeacherProviderSummary(): {
  configuredProviders: FreeProviderId[];
  hasKeylessLive: boolean;
  cache: { size: number; maxEntries: number; hits: number; misses: number };
  cooldownsActive: string[];
} {
  const list = getConfiguredFreeProviders();
  const now = Date.now();
  const cooldownsActive: string[] = [];
  for (const [id, until] of providerCooldowns.entries()) {
    if (until > now) cooldownsActive.push(id);
  }
  return {
    configuredProviders: list.map((p) => p.id),
    hasKeylessLive: list.some((p) => p.id === 'pollinations'),
    cache: {
      size: responseCache.size,
      maxEntries: MAX_CACHE_ENTRIES,
      hits: cacheHits,
      misses: cacheMisses,
    },
    cooldownsActive,
  };
}

/**
 * Generic billing-free chat completion helper returning raw text + provider metadata.
 */
export async function runFreeAiCompletion(opts: {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxTokens?: number;
  jsonMode?: boolean;
  preferLongTimeout?: boolean;
  cacheKey?: string;
}): Promise<{
  text: string;
  provider_id: FreeProviderId;
  model: string;
  model_label: string;
  cache_hit: boolean;
} | null> {
  if (opts.cacheKey) {
    const cached = getCached<{
      text: string;
      provider_id: FreeProviderId;
      model: string;
      model_label: string;
    }>(opts.cacheKey);
    if (cached) return { ...cached, cache_hit: true };
  }

  const providers = getConfiguredFreeProviders(opts.preferLongTimeout);
  for (const provider of providers) {
    const cooldownUntil = providerCooldowns.get(provider.id) ?? 0;
    if (cooldownUntil > Date.now()) continue;

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(provider.extraHeaders || {}),
      };
      if (provider.apiKey) headers.Authorization = `Bearer ${provider.apiKey}`;

      const bodyPayload: Record<string, unknown> = {
        model: provider.model,
        messages: [
          { role: 'system', content: opts.systemPrompt },
          { role: 'user', content: opts.userPrompt },
        ],
        temperature: opts.temperature ?? 0.4,
        max_tokens: opts.maxTokens ?? 800,
      };
      if (opts.jsonMode && provider.supportsJsonMode) {
        bodyPayload.response_format = { type: 'json_object' };
      }

      const res = await fetch(provider.endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(bodyPayload),
        signal: AbortSignal.timeout(provider.timeoutMs),
      });

      if (!res.ok) {
        providerCooldowns.set(provider.id, Date.now() + (res.status === 429 ? 45_000 : 18_000));
        continue;
      }

      const data = (await res.json()) as {
        model?: string;
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = data?.choices?.[0]?.message?.content?.trim() || '';
      if (!text) continue;

      providerCooldowns.delete(provider.id);
      const result = {
        text,
        provider_id: provider.id,
        model: data.model || provider.model,
        model_label: provider.label,
      };
      if (opts.cacheKey) setCached(opts.cacheKey, result);
      return { ...result, cache_hit: false };
    } catch {
      providerCooldowns.set(provider.id, Date.now() + 18_000);
    }
  }

  return null;
}

/**
 * Billing-free structured JSON completion across free OpenAI-compatible providers.
 */
export async function runFreeAiJson<T>(opts: {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxTokens?: number;
  preferLongTimeout?: boolean;
  cacheKey?: string;
}): Promise<{
  data: T;
  provider_id: FreeProviderId;
  model: string;
  model_label: string;
  cache_hit: boolean;
} | null> {
  const completion = await runFreeAiCompletion({
    ...opts,
    jsonMode: true,
  });
  if (!completion) return null;

  try {
    const data = extractJsonObject<T>(completion.text);
    return {
      data,
      provider_id: completion.provider_id,
      model: completion.model,
      model_label: completion.model_label,
      cache_hit: completion.cache_hit,
    };
  } catch {
    return null;
  }
}

function buildJsonSchemaPrompt(req: FreeTeacherRequest): string {
  const languageGuidance =
    req.language === 'ml-IN'
      ? 'Write title, spoken_text, display_text, explanation_steps, board_note, suggested_next_action, and follow_up_question in simple, warm, natural Malayalam script (മലയാളം). Keep difficult technical terms in parentheses in English.'
      : req.language === 'en-ml'
        ? 'Write in warm Indian English (en-IN) suitable for Kerala school children, adding helpful Malayalam script words in parentheses for key ideas.'
        : req.language === 'hi-IN'
          ? 'Write in simple, warm Hindi (Devanagari script), keeping technical terms in English parentheses.'
          : 'Write in warm, patient, natural Indian English (en-IN) suitable for a school student.';

  return [
    req.systemInstruction,
    languageGuidance,
    'Return ONLY a single valid JSON object (no markdown commentary) with these exact keys:',
    '{',
    '  "response_type": "explanation" | "hint" | "summary" | "example",',
    '  "title": "short friendly title",',
    '  "spoken_text": "natural conversational reply to read aloud, zero markdown or LaTeX backslashes",',
    '  "display_text": "clear readable explanation for the student",',
    '  "explanation_steps": ["step 1", "step 2", "step 3"],',
    '  "board_note": "short key formula or takeaway",',
    '  "suggested_next_action": "encouraging next learning step",',
    '  "follow_up_question": "one tiny gentle question to check understanding"',
    '}',
  ].join('\n');
}

function normalizeParsedReply(
  parsed: Record<string, unknown>,
  req: FreeTeacherRequest,
): Omit<FreeTeacherResult, 'provider_id' | 'model' | 'model_label'> | null {
  const displayText = typeof parsed.display_text === 'string' ? parsed.display_text.trim() : '';
  const spokenText = typeof parsed.spoken_text === 'string' ? parsed.spoken_text.trim() : displayText;
  if (!displayText && !spokenText) return null;

  const steps = Array.isArray(parsed.explanation_steps)
    ? parsed.explanation_steps.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 5)
    : [];

  return {
    response_type: typeof parsed.response_type === 'string' ? parsed.response_type : 'explanation',
    title:
      typeof parsed.title === 'string' && parsed.title.trim()
        ? parsed.title.trim()
        : `${req.topic} — Ms. Ananya`,
    spoken_text: sanitizeForSpeech(spokenText || displayText),
    display_text: displayText || spokenText,
    explanation_steps: steps.length > 0 ? steps : [displayText || spokenText],
    board_note: typeof parsed.board_note === 'string' ? parsed.board_note.trim() : undefined,
    suggested_next_action:
      typeof parsed.suggested_next_action === 'string' && parsed.suggested_next_action.trim()
        ? parsed.suggested_next_action.trim()
        : 'Try practicing one quick example from this chapter!',
    follow_up_question:
      typeof parsed.follow_up_question === 'string' && parsed.follow_up_question.trim()
        ? parsed.follow_up_question.trim()
        : undefined,
  };
}

/**
 * Call free AI teacher providers in priority order with LRU caching and Malayalam timeout tuning.
 * Returns null only if every online free provider fails or times out.
 */
export async function runFreeAiTeacher(req: FreeTeacherRequest): Promise<FreeTeacherResult | null> {
  const sysPrompt = buildJsonSchemaPrompt(req);
  const userPrompt = `${req.slideContext || ''}${req.conversationSummary || ''}Student question (Class ${req.grade}, ${req.subject} — ${req.chapter}): ${req.question}`;
  const isIndic = req.language === 'ml-IN' || req.language === 'hi-IN';

  // Only cache stateless questions (no multi-turn conversation history) for maximum accuracy
  const cacheKey =
    !req.conversationSummary && req.question.trim().length >= 4
      ? `tutor::${req.language}::${req.grade}::${req.subject}::${req.chapter}::${req.question.trim().toLowerCase()}`
      : undefined;

  const completion = await runFreeAiCompletion({
    systemPrompt: sysPrompt,
    userPrompt,
    temperature: 0.45,
    maxTokens: 780,
    jsonMode: true,
    preferLongTimeout: isIndic,
    cacheKey,
  });
  if (!completion) return null;

  let normalized: Omit<FreeTeacherResult, 'provider_id' | 'model' | 'model_label'> | null = null;
  try {
    const parsed = extractJsonObject<Record<string, unknown>>(completion.text);
    if (parsed && typeof parsed === 'object') {
      normalized = normalizeParsedReply(parsed, req);
    }
  } catch {
    const cleaned = completion.text.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    if (cleaned.length >= 12) {
      normalized = normalizeParsedReply(
        {
          response_type: 'explanation',
          title: `${req.topic} — Ms. Ananya`,
          display_text: cleaned,
          spoken_text: cleaned,
          explanation_steps: cleaned
            .split(/\n+/)
            .map((l) => l.replace(/^[-*•\d.]+\s*/, '').trim())
            .filter(Boolean)
            .slice(0, 4),
          suggested_next_action: 'Tap Listen to hear this explanation aloud!',
        },
        req,
      );
    }
  }

  if (!normalized) return null;
  return {
    ...normalized,
    provider_id: completion.provider_id,
    model: completion.model,
    model_label: completion.model_label,
    cache_hit: completion.cache_hit,
  };
}
