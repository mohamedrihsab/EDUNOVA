import { extractJsonFromText } from './geminiClient.ts';

/**
 * 100% Billing-Free Multi-Provider AI Teacher Engine
 *
 * Routes student questions through zero-cost, open-source / free-tier
 * OpenAI-compatible endpoints (curated via https://github.com/mnfst/awesome-free-llm-apis):
 *   1. Groq Cloud Free Tier (optional GROQ_API_KEY — no credit card required)
 *   2. OpenRouter `:free` Tier (optional OPENROUTER_API_KEY — no credit card required)
 *   3. Cloudflare Workers AI Free Tier (optional CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID)
 *   4. Self-hosted Ollama (optional OLLAMA_BASE_URL — 100% offline local LLM)
 *   5. Pollinations OpenAI-compatible Free Endpoint (WORKS OUT-OF-THE-BOX, ZERO API KEY)
 *
 * Tuned specifically for warm, encouraging Indian English (en-IN),
 * natural Malayalam (ml-IN), and bilingual English+Malayalam (en-ml) teaching.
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
  provider_id: 'groq' | 'openrouter' | 'cloudflare' | 'ollama' | 'pollinations';
  model: string;
  model_label: string;
}

interface ProviderConfig {
  id: FreeTeacherResult['provider_id'];
  label: string;
  endpoint: string;
  model: string;
  apiKey?: string;
  extraHeaders?: Record<string, string>;
  timeoutMs: number;
}

const providerCooldowns = new Map<string, number>();

function getConfiguredFreeProviders(): ProviderConfig[] {
  const providers: ProviderConfig[] = [];

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    providers.push({
      id: 'groq',
      label: 'Groq Free AI Teacher',
      endpoint: 'https://api.groq.com/openai/v1/chat/completions',
      model: process.env.GROQ_MODEL?.trim() || 'llama-3.3-70b-versatile',
      apiKey: groqKey,
      timeoutMs: 10000,
    });
  }

  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (openRouterKey) {
    providers.push({
      id: 'openrouter',
      label: 'OpenRouter Free AI Teacher',
      endpoint: 'https://openrouter.ai/api/v1/chat/completions',
      model: process.env.OPENROUTER_MODEL?.trim() || 'google/gemma-3-27b-it:free',
      apiKey: openRouterKey,
      extraHeaders: {
        'HTTP-Referer': 'https://edunova.local',
        'X-Title': 'EduNova Free AI Teacher',
      },
      timeoutMs: 12000,
    });
  }

  const cfToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
  const cfAccount = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  if (cfToken && cfAccount) {
    const cfModel =
      process.env.CLOUDFLARE_AI_MODEL?.trim() || '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
    providers.push({
      id: 'cloudflare',
      label: 'Cloudflare Free AI Teacher',
      endpoint: `https://api.cloudflare.com/client/v4/accounts/${cfAccount}/ai/v1/chat/completions`,
      model: cfModel,
      apiKey: cfToken,
      timeoutMs: 12000,
    });
  }

  const ollamaBase = process.env.OLLAMA_BASE_URL?.trim();
  if (ollamaBase) {
    providers.push({
      id: 'ollama',
      label: 'Ollama Local AI Teacher',
      endpoint: `${ollamaBase.replace(/\/+$/, '')}/chat/completions`,
      model: process.env.OLLAMA_MODEL?.trim() || 'gemma3:4b',
      timeoutMs: 15000,
    });
  }

  // Always available out-of-the-box: Pollinations keyless OpenAI-compatible free endpoint
  providers.push({
    id: 'pollinations',
    label: 'Free Live AI Teacher',
    endpoint: 'https://text.pollinations.ai/openai',
    model: 'openai',
    timeoutMs: 22000,
  });

  return providers;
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
    title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : `${req.topic} — Ms. Ananya`,
    spoken_text: (spokenText || displayText).replace(/[*_`#\\]+/g, ' ').replace(/\s+/g, ' ').trim(),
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

export function getFreeTeacherProviderSummary(): {
  configuredProviders: string[];
  hasKeylessLive: boolean;
} {
  const list = getConfiguredFreeProviders();
  return {
    configuredProviders: list.map((p) => p.id),
    hasKeylessLive: list.some((p) => p.id === 'pollinations'),
  };
}

/**
 * Call free, billing-free AI teacher providers in priority order.
 * Returns null only if every online free provider fails or times out.
 */
export async function runFreeAiTeacher(req: FreeTeacherRequest): Promise<FreeTeacherResult | null> {
  const providers = getConfiguredFreeProviders();
  const sysPrompt = buildJsonSchemaPrompt(req);
  const userPrompt = `${req.slideContext || ''}${req.conversationSummary || ''}Student question (Class ${req.grade}, ${req.subject} — ${req.chapter}): ${req.question}`;

  for (const provider of providers) {
    const cooldownUntil = providerCooldowns.get(provider.id) ?? 0;
    if (cooldownUntil > Date.now()) continue;

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(provider.extraHeaders || {}),
      };
      if (provider.apiKey) {
        headers.Authorization = `Bearer ${provider.apiKey}`;
      }

      const bodyPayload: Record<string, unknown> = {
        model: provider.model,
        messages: [
          { role: 'system', content: sysPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.45,
        max_tokens: 750,
      };
      if (provider.id === 'groq' || provider.id === 'openrouter') {
        bodyPayload.response_format = { type: 'json_object' };
      }

      const res = await fetch(provider.endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(bodyPayload),
        signal: AbortSignal.timeout(provider.timeoutMs),
      });

      if (!res.ok) {
        // Short cooldown on rate-limit or server errors so subsequent requests stay snappy
        providerCooldowns.set(provider.id, Date.now() + (res.status === 429 ? 45_000 : 20_000));
        continue;
      }

      const data = (await res.json()) as {
        model?: string;
        choices?: Array<{ message?: { content?: string } }>;
      };
      const rawContent = data?.choices?.[0]?.message?.content?.trim() || '';
      if (!rawContent) continue;

      let normalized: Omit<FreeTeacherResult, 'provider_id' | 'model' | 'model_label'> | null = null;
      try {
        const parsed = extractJsonFromText<Record<string, unknown>>(rawContent);
        if (parsed && typeof parsed === 'object') {
          normalized = normalizeParsedReply(parsed, req);
        }
      } catch {
        // If a free model replied with plain helpful text instead of strict JSON, wrap it cleanly
        const cleaned = rawContent.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
        if (cleaned.length >= 12) {
          normalized = normalizeParsedReply(
            {
              response_type: 'explanation',
              title: `${req.topic} — Ms. Ananya`,
              display_text: cleaned,
              spoken_text: cleaned,
              explanation_steps: cleaned.split(/\n+/).map((l) => l.replace(/^[-*•\d.]+\s*/, '').trim()).filter(Boolean).slice(0, 4),
              suggested_next_action: 'Tap Listen to hear this explanation aloud!',
            },
            req,
          );
        }
      }

      if (!normalized) continue;

      providerCooldowns.delete(provider.id);
      return {
        ...normalized,
        provider_id: provider.id,
        model: data.model || provider.model,
        model_label: provider.label,
      };
    } catch {
      providerCooldowns.set(provider.id, Date.now() + 20_000);
    }
  }

  return null;
}
