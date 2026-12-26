import { z } from 'zod';
import { retrieveTutorGrounding } from '../../_lib/knowledgeBase.ts';
import {
  classifyGeminiError,
  extractJsonFromText,
  getGeminiClient,
  runGeminiInteraction,
} from '../../_lib/geminiClient.ts';
import { buildTextbookTeacherReply } from '../../_lib/textbookTeacher.ts';
import { type ApiRequestLike, type ApiResponseLike, requireAuth } from '../../_lib/auth.ts';

const TutorRequestSchema = z.object({
  question: z.string().min(1).max(1200),
  chapterId: z.string().max(160).optional(),
  forceLive: z.boolean().optional(),
  context: z.object({
    board: z.string().default('Kerala State SCERT'),
    grade: z.number().int().min(1).max(12).default(6),
    subject: z.string().default('Mathematics'),
    chapter: z.string().default('Understanding Fractions'),
    topic: z.string().default('Equivalent Fractions'),
    currentSlideText: z.string().optional(),
  }),
  language: z.enum(['en-IN', 'ml-IN', 'hi-IN', 'en-ml']).default('en-IN'),
  mode: z
    .enum([
      'explain',
      'simple',
      'example',
      'malayalam',
      'hindi',
      'socratic',
      'hint',
      'summary',
      'harder',
      'why',
    ])
    .default('explain'),
  history: z
    .array(
      z.object({
        role: z.enum(['student', 'teacher']),
        text: z.string().max(1000),
      }),
    )
    .max(10)
    .optional(),
});

// Brief cooldown cache so repeated questions during a 402 billing pause stay instant
// unless the user explicitly clicks "Retry Live" (`forceLive: true`).
let livePausedUntilMs = 0;
let lastPauseReason = '';

export function getTutorRuntimeStatus(): { livePaused: boolean; pauseReason: string | null } {
  const paused = livePausedUntilMs > Date.now();
  return {
    livePaused: paused,
    pauseReason: paused ? lastPauseReason || 'Live Gemini Flash credits are paused.' : null,
  };
}

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const session = requireAuth(req, res);
  if (!session) return;

  const parsed = TutorRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid tutor request', details: parsed.error.flatten() });
    return;
  }

  const { question, chapterId, forceLive, context, language, mode, history } = parsed.data;

  const grounding = retrieveTutorGrounding({
    board: context.board,
    grade: context.grade,
    subject: context.subject,
    chapter: context.chapter,
    topic: context.topic,
    question,
  });

  const respondOffline = (reason: string) => {
    const reply = buildTextbookTeacherReply({
      question,
      chapterId,
      board: context.board,
      grade: context.grade,
      subject: context.subject,
      chapter: context.chapter,
      topic: context.topic,
      currentSlideText: context.currentSlideText,
      language,
      mode,
      fallbackReason: reason,
      groundingStatus: grounding.groundingStatus,
      sourceReferences: grounding.sourceReferences,
    });
    res.status(200).json(reply);
  };

  const ai = getGeminiClient();
  if (!ai) {
    respondOffline(
      'No live AI key is configured — using the free built-in Textbook Teacher grounded in your SCERT chapter.',
    );
    return;
  }

  // Respect short cooldown after 402/403 so answers return instantly without burning failed calls
  if (!forceLive && livePausedUntilMs > Date.now() && lastPauseReason) {
    respondOffline(lastPauseReason);
    return;
  }

  const langRule =
    language === 'ml-IN'
      ? 'Respond in simple, natural Malayalam suitable for a school child, keeping key terms in parentheses in English.'
      : language === 'hi-IN'
        ? 'Respond in simple, natural Hindi suitable for a school child, keeping key terms in parentheses in English.'
        : language === 'en-ml'
          ? 'Respond primarily in warm Indian English (en-IN) with helpful short Malayalam words in parentheses.'
          : 'Respond in warm, patient, natural Indian English (en-IN) suitable for a school child.';

  const systemInstruction = [
    `You are Ms. Ananya, an encouraging, fictional adult Indian female school educator inside EduNova AI.`,
    `Grade: Class ${context.grade}, Subject: ${context.subject}, Chapter: ${context.chapter}, Topic: ${context.topic}.`,
    langRule,
    `Teaching style mode: ${mode}.`,
    grounding.promptContext,
    `Ground answers in the curriculum and converted textbook context above; reference actual unit/chapter names and page ranges when supplied above rather than guessing missing details. Never ask children for personal info. Keep spoken_text free of raw LaTeX backslashes.`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const conversationSummary =
    history && history.length > 0
      ? `Recent classroom dialogue:\n${history.map((m) => `${m.role === 'student' ? 'Student' : 'Teacher'}: ${m.text}`).join('\n')}\n\n`
      : '';
  const slideContext = context.currentSlideText ? `Current board lesson text: ${context.currentSlideText}\n\n` : '';

  try {
    const { interaction, model } = await runGeminiInteraction(ai, {
      system_instruction: systemInstruction,
      input: `${slideContext}${conversationSummary}Student question: ${question}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            response_type: { type: 'string' },
            title: { type: 'string' },
            spoken_text: { type: 'string' },
            display_text: { type: 'string' },
            explanation_steps: { type: 'array', items: { type: 'string' } },
            board_note: { type: 'string' },
            suggested_next_action: { type: 'string' },
            follow_up_question: { type: 'string' },
          },
          required: ['response_type', 'title', 'spoken_text', 'display_text', 'explanation_steps', 'suggested_next_action'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      respondOffline('Live Gemini Flash returned an empty reply — showing the free Textbook Teacher answer instead.');
      return;
    }

    // Live Gemini recovered! Clear any prior cooldown pause.
    livePausedUntilMs = 0;
    lastPauseReason = '';

    const structured = extractJsonFromText<Record<string, unknown>>(raw);
    res.status(200).json({
      ...structured,
      language,
      grade_level: context.grade,
      grounding_status: grounding.groundingStatus,
      source_references: grounding.sourceReferences,
      model,
      source_mode: 'gemini_live',
      model_label: 'Gemini Flash (Live)',
      live_available: true,
    });
  } catch (err: unknown) {
    const info = classifyGeminiError(err);
    const reason =
      info.code === 'AI_CREDITS_DEPLETED'
        ? 'Gemini Flash live credits are paused on this project — answered instantly by the free built-in Textbook Teacher.'
        : info.code === 'AI_RATE_LIMIT'
          ? 'Gemini Flash is temporarily busy (rate limit) — answered by the free built-in Textbook Teacher.'
          : 'Live Gemini Flash could not be reached — answered by the free built-in Textbook Teacher.';
    if (info.code === 'AI_CREDITS_DEPLETED' || info.code === 'AI_KEY_INVALID') {
      livePausedUntilMs = Date.now() + 5 * 60 * 1000;
      lastPauseReason = reason;
    }
    respondOffline(reason);
  }
}
