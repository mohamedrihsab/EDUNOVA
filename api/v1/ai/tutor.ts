import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { retrieveTutorGrounding } from '../../_lib/knowledgeBase.ts';
import { type ApiRequestLike, type ApiResponseLike, requireAuth } from '../../_lib/auth.ts';

const TutorRequestSchema = z.object({
  question: z.string().min(1).max(1200),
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

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const session = requireAuth(req, res);
  if (!session) return;

  const apiKey = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.API_KEY ||
    ''
  ).trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in Settings > Secrets or Environment Variables.',
      code: 'AI_UNCONFIGURED',
    });
    return;
  }

  const parsed = TutorRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid tutor request', details: parsed.error.flatten() });
    return;
  }

  const { question, context, language, mode, history } = parsed.data;
  const model = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const langRule =
    language === 'ml-IN'
      ? 'Respond in simple, natural Malayalam suitable for a school child, keeping key terms in parentheses in English.'
      : language === 'hi-IN'
        ? 'Respond in simple, natural Hindi suitable for a school child, keeping key terms in parentheses in English.'
        : language === 'en-ml'
          ? 'Respond primarily in warm Indian English (en-IN) with helpful short Malayalam words in parentheses.'
          : 'Respond in warm, patient, natural Indian English (en-IN) suitable for a school child.';

  const grounding = retrieveTutorGrounding({
    board: context.board,
    grade: context.grade,
    subject: context.subject,
    chapter: context.chapter,
    topic: context.topic,
    question,
  });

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
    const interaction = await ai.interactions.create({
      model,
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
      res.status(502).json({ error: 'Empty response from Gemini API.' });
      return;
    }
    const structured = JSON.parse(raw);
    res.status(200).json({
      ...structured,
      language,
      grade_level: context.grade,
      grounding_status: grounding.groundingStatus,
      source_references: grounding.sourceReferences,
      model,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected Gemini API error';
    res.status(502).json({ error: `Unable to reach Gemini AI Tutor: ${message}`, code: 'AI_UPSTREAM_ERROR' });
  }
}
