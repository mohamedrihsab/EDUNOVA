import { z } from 'zod';
import { retrieveTutorGrounding } from '../../_lib/knowledgeBase.ts';
import { getFreeTeacherProviderSummary, runFreeAiTeacher } from '../../_lib/freeAiTeacher.ts';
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

export function getTutorRuntimeStatus(): {
  livePaused: boolean;
  pauseReason: string | null;
  freeProviders: string[];
} {
  const summary = getFreeTeacherProviderSummary();
  return {
    livePaused: false,
    pauseReason: null,
    freeProviders: summary.configuredProviders,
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

  const { question, chapterId, context, language, mode, history } = parsed.data;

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

  const systemInstruction = [
    `You are Ms. Ananya, an encouraging, fictional adult Indian female school educator inside EduNova.`,
    `Grade: Class ${context.grade}, Subject: ${context.subject}, Chapter: ${context.chapter}, Topic: ${context.topic}.`,
    `Teaching style mode: ${mode}.`,
    grounding.promptContext,
    `Ground answers in the curriculum and converted textbook context above; reference actual unit/chapter names and page ranges when supplied above rather than guessing missing details. Never ask children for personal info. Keep spoken_text natural and free of raw LaTeX backslashes or markdown.`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const conversationSummary =
    history && history.length > 0
      ? `Recent classroom dialogue:\n${history.map((m) => `${m.role === 'student' ? 'Student' : 'Teacher'}: ${m.text}`).join('\n')}\n\n`
      : '';
  const slideContext = context.currentSlideText
    ? `Current board lesson text: ${context.currentSlideText}\n\n`
    : '';

  // 100% billing-free live AI Teacher cascade (Groq → OpenRouter :free → Cloudflare → Ollama → Pollinations keyless)
  const freeReply = await runFreeAiTeacher({
    question,
    systemInstruction,
    slideContext,
    conversationSummary,
    language,
    grade: context.grade,
    subject: context.subject,
    chapter: context.chapter,
    topic: context.topic,
  });

  if (freeReply) {
    res.status(200).json({
      ...freeReply,
      language,
      grade_level: context.grade,
      grounding_status: grounding.groundingStatus,
      source_references: grounding.sourceReferences,
      source_mode: 'free_ai_live',
      live_available: true,
    });
    return;
  }

  // Always-available zero-cost offline SCERT Textbook Teacher fallback
  respondOffline(
    'Free live AI providers are temporarily busy — answered instantly by the free offline SCERT Textbook Teacher.',
  );
}
