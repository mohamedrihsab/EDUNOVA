import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { getCurriculumStats, retrieveTutorGrounding } from './api/_lib/knowledgeBase.ts';
import {
  extractBearerToken,
  requireAuth,
  requireRole,
  verifyBearerToken,
} from './api/_lib/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';

function resolveGeminiApiKey(): string | null {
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

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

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

const EvaluateAnswerSchema = z.object({
  question: z.string().min(1).max(1000),
  studentAnswer: z.string().min(1).max(2000),
  referenceAnswer: z.string().min(1).max(1500),
  grade: z.number().int().min(1).max(12).default(6),
  maxMarks: z.number().min(1).max(20).default(5),
});

const GeneratePracticeSchema = z.object({
  subject: z.string().min(1).max(80),
  chapter: z.string().min(1).max(120),
  topic: z.string().min(1).max(120),
  grade: z.number().int().min(1).max(12).default(6),
  difficulty: z.enum(['foundation', 'easy', 'medium', 'hard']).default('easy'),
  count: z.number().int().min(1).max(5).default(3),
});

function buildSystemInstruction(
  ctx: z.infer<typeof TutorRequestSchema>['context'],
  language: string,
  mode: string,
): string {
  const langRule =
    language === 'ml-IN'
      ? 'Respond in simple, natural Malayalam suitable for a school child, keeping key math/science terms in parentheses in English.'
      : language === 'hi-IN'
        ? 'Respond in simple, natural Hindi (Devanagari) suitable for a school child, keeping key math/science terms in parentheses in English.'
        : language === 'en-ml'
          ? 'Respond primarily in warm Indian English (en-IN), with helpful short Malayalam phrases in parentheses for key concepts.'
          : 'Respond in warm, patient, natural Indian English (en-IN) suitable for a school child.';

  const modeRule: Record<string, string> = {
    simple: 'Use very simple everyday words and a short relatable Indian/Kerala example (like sharing appams, mangoes, or measuring ribbon).',
    example: 'Provide one clear, original worked example step by step.',
    malayalam: 'Explain clearly in Malayalam with English mathematical/scientific keywords where helpful.',
    hindi: 'Explain clearly in Hindi with English mathematical/scientific keywords where helpful.',
    socratic: 'Ask one gentle guiding question to help the student discover the next step instead of giving away the full answer immediately.',
    hint: 'Provide a concise, encouraging hint without revealing the final answer.',
    summary: 'Summarize the core idea in 3 short bullet points easy to revise.',
    harder: 'Offer a slightly more challenging follow-up thinking question and guide how to approach it.',
    why: 'Focus on the conceptual reason why this works mathematically or scientifically.',
    explain: 'Explain clearly step by step, encouraging understanding over memorization.',
  };

  return [
    `You are Ms. Ananya, an encouraging, fictional adult Indian female school educator inside EduNova AI.`,
    `Current curriculum context (Chapter-wise Kerala SCERT & NCERT curriculum edition):`,
    `Grade: Class ${ctx.grade}, Subject: ${ctx.subject}, Chapter: ${ctx.chapter}, Topic: ${ctx.topic}.`,
    langRule,
    modeRule[mode] || modeRule.explain,
    `SAFETY & ACCURACY RULES:`,
    `- Ground answers using the chapter-wise converted textbook and curriculum context provided; do not guess unprovided page numbers.`,
    `- Never request personal information from children.`,
    `- Keep tone warm, patient, respectful, and age-appropriate for Class ${ctx.grade}.`,
    `- Keep spoken_text concise (2-4 natural sentences) and free of raw LaTeX backslashes so text-to-speech reads it smoothly (e.g. write "one half" instead of "\\frac{1}{2}").`,
    `- Return valid JSON matching the requested schema.`,
  ].join('\n');
}

const app = express();
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
app.use(express.json({ limit: '1mb' }));

// Health & honest runtime capability disclosure
app.get('/api/v1/health/live', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'edunova-api-server', timestamp: new Date().toISOString() });
});

app.get('/api/v1/health/ready', (req: Request, res: Response) => {
  const aiConfigured = Boolean(resolveGeminiApiKey());
  const appwriteConfigured = Boolean(process.env.APPWRITE_API_KEY);
  const session = verifyBearerToken(extractBearerToken(req.headers));
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    status: 'ready',
    runtime: 'node_express_api',
    rust_backend_connected: false,
    rust_source_included: true,
    database_mode: appwriteConfigured ? 'appwrite_auto_cloud' : 'appwrite_sdk_local_sync',
    ai_provider: aiConfigured ? 'gemini_live' : 'unconfigured',
    gemini_model: GEMINI_MODEL,
    tts_mode: 'browser_speech_synthesis_fallback',
    ...(session ? { curriculum_stats: getCurriculumStats() } : {}),
  });
});

// Authentication & Role Access Control routes
app.all('/api/v1/auth', async (req: Request, res: Response) => {
  const { default: handler } = await import('./api/v1/auth.ts');
  await handler(
    {
      method: req.method,
      query: req.query as Record<string, string | string[] | undefined>,
      body: req.body,
      headers: req.headers,
      ip: req.ip,
    },
    res,
  );
});

app.all('/api/v1/auth/:action', async (req: Request, res: Response) => {
  const { default: handler } = await import('./api/v1/auth.ts');
  await handler(
    {
      method: req.method,
      query: req.query as Record<string, string | string[] | undefined>,
      params: { action: String(req.params.action || '') },
      body: req.body,
      headers: req.headers,
      ip: req.ip,
    },
    res,
  );
});

// Zero-setup server-side Appwrite workspace sync (shared with Vercel route)
app.all('/api/v1/workspace', async (req: Request, res: Response) => {
  const { default: handler } = await import('./api/v1/workspace.ts');
  await handler(
    {
      method: req.method,
      query: req.query as Record<string, string | string[] | undefined>,
      body: req.body,
      headers: req.headers,
      ip: req.ip,
    },
    res,
  );
});

// Canonical SCERT Kerala Class 1 progression, mastery locks, grading & overrides
app.all('/api/v1/class1', async (req: Request, res: Response) => {
  const { default: handler } = await import('./api/v1/class1.ts');
  await handler(
    {
      method: req.method,
      query: req.query as Record<string, string | string[] | undefined>,
      body: req.body,
      headers: req.headers,
      ip: req.ip,
    },
    res,
  );
});

// Phase B dedicated REST APIs: progress, assessments, overrides
app.all(['/api/v1/progress', '/api/v1/progress/:sub'], async (req: Request, res: Response) => {
  const { default: handler } = await import('./api/v1/progress.ts');
  await handler(
    {
      method: req.method,
      query: req.query as Record<string, string | string[] | undefined>,
      params: req.params?.sub ? { sub: String(req.params.sub) } : undefined,
      body: req.body,
      headers: req.headers,
      ip: req.ip,
    },
    res,
  );
});

app.all(['/api/v1/assessments', '/api/v1/assessments/:sub'], async (req: Request, res: Response) => {
  const { default: handler } = await import('./api/v1/assessments.ts');
  await handler(
    {
      method: req.method,
      query: req.query as Record<string, string | string[] | undefined>,
      params: req.params?.sub ? { sub: String(req.params.sub) } : undefined,
      body: req.body,
      headers: req.headers,
      ip: req.ip,
    },
    res,
  );
});

app.all(['/api/v1/overrides', '/api/v1/overrides/:sub'], async (req: Request, res: Response) => {
  const { default: handler } = await import('./api/v1/overrides.ts');
  await handler(
    {
      method: req.method,
      query: req.query as Record<string, string | string[] | undefined>,
      params: req.params?.sub ? { sub: String(req.params.sub) } : undefined,
      body: req.body,
      headers: req.headers,
      ip: req.ip,
    },
    res,
  );
});

// Infused curriculum, syllabus index, Class 1 SCERT Samagra PDFs, search & Appwrite seed (shared with Vercel route)
app.all('/api/v1/curriculum', async (req: Request, res: Response) => {
  const { default: handler } = await import('./api/v1/curriculum.ts');
  await handler(
    {
      method: req.method,
      query: req.query as Record<string, string | string[] | undefined>,
      body: req.body,
      headers: req.headers,
      ip: req.ip,
    },
    res,
  );
});

app.all('/api/v1/curriculum/:resource', async (req: Request, res: Response) => {
  const { default: handler } = await import('./api/v1/curriculum.ts');
  await handler(
    {
      method: req.method,
      query: req.query as Record<string, string | string[] | undefined>,
      params: { resource: String(req.params.resource || '') },
      body: req.body,
      headers: req.headers,
      ip: req.ip,
    },
    res,
  );
});

// Live AI Tutor endpoint (server-side Gemini Interactions API)
app.post('/api/v1/ai/tutor', async (req: Request, res: Response) => {
  const session = requireAuth({ headers: req.headers }, res);
  if (!session) return;

  const parsed = TutorRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid tutor request',
      details: parsed.error.flatten(),
    });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in Settings > Secrets. Add a Gemini API key to enable live AI Tutor responses.',
      code: 'AI_UNCONFIGURED',
    });
    return;
  }

  const { question, context, language, mode, history } = parsed.data;
  const conversationSummary =
    history && history.length > 0
      ? `Recent classroom dialogue:\n${history.map((m) => `${m.role === 'student' ? 'Student' : 'Teacher'}: ${m.text}`).join('\n')}\n\n`
      : '';
  const slideContext = context.currentSlideText ? `Current board lesson text: ${context.currentSlideText}\n\n` : '';

  const grounding = retrieveTutorGrounding({
    board: context.board,
    grade: context.grade,
    subject: context.subject,
    chapter: context.chapter,
    topic: context.topic,
    question,
  });

  const groundedSystemInstruction = [
    buildSystemInstruction(context, language, mode),
    grounding.promptContext,
  ]
    .filter(Boolean)
    .join('\n\n');

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: groundedSystemInstruction,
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
            explanation_steps: {
              type: 'array',
              items: { type: 'string' },
            },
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
    res.json({
      ...structured,
      language,
      grade_level: context.grade,
      grounding_status: grounding.groundingStatus,
      source_references: grounding.sourceReferences,
      model: GEMINI_MODEL,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected Gemini API error';
    res.status(502).json({
      error: `Unable to reach Gemini AI Tutor: ${message}`,
      code: 'AI_UPSTREAM_ERROR',
    });
  }
});

// Written answer rubric evaluation
app.post('/api/v1/ai/evaluate-answer', async (req: Request, res: Response) => {
  const session = requireAuth({ headers: req.headers }, res);
  if (!session) return;

  const parsed = EvaluateAnswerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid evaluation payload', details: parsed.error.flatten() });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
      code: 'AI_UNCONFIGURED',
    });
    return;
  }

  const { question, studentAnswer, referenceAnswer, grade, maxMarks } = parsed.data;

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: `You are a fair, encouraging Class ${grade} teacher evaluating a student's own-words answer. Award partial credit generously when conceptual understanding is evident. Mark uncertain cases for supervisor review.`,
      input: `Question: ${question}\nReference Answer: ${referenceAnswer}\nMax Marks: ${maxMarks}\nStudent Answer: ${studentAnswer}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            awarded_marks: { type: 'number' },
            max_marks: { type: 'number' },
            feedback: { type: 'string' },
            strengths: { type: 'array', items: { type: 'string' } },
            improvements: { type: 'array', items: { type: 'string' } },
            needs_supervisor_review: { type: 'boolean' },
          },
          required: ['awarded_marks', 'max_marks', 'feedback', 'strengths', 'improvements', 'needs_supervisor_review'],
        },
      },
    });

    const data = JSON.parse(interaction.output_text || '{}');
    res.json(data);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Evaluation error';
    res.status(502).json({ error: `AI evaluation failed: ${message}` });
  }
});

// Generate original practice questions
app.post('/api/v1/ai/generate-questions', async (req: Request, res: Response) => {
  const session = requireRole({ headers: req.headers }, res, ['supervisor', 'super_admin']);
  if (!session) return;

  const parsed = GeneratePracticeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid question generation request', details: parsed.error.flatten() });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
      code: 'AI_UNCONFIGURED',
    });
    return;
  }

  const { subject, chapter, topic, grade, difficulty, count } = parsed.data;

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: `Create original, mathematically and scientifically accurate multiple-choice practice questions for Class ${grade} students in India. Never copy copyrighted textbook wording.`,
      input: `Generate ${count} distinct ${difficulty} multiple-choice questions for ${subject} — ${chapter} — ${topic}. Each question must have 4 options (ids a, b, c, d), one correctOptionId, a clear explanation, and a gentle hint.`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  question: { type: 'string' },
                  options: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        id: { type: 'string' },
                        text: { type: 'string' },
                      },
                      required: ['id', 'text'],
                    },
                  },
                  correctOptionId: { type: 'string' },
                  explanation: { type: 'string' },
                  hint: { type: 'string' },
                },
                required: ['question', 'options', 'correctOptionId', 'explanation', 'hint'],
              },
            },
          },
          required: ['questions'],
        },
      },
    });

    const data = JSON.parse(interaction.output_text || '{"questions":[]}');
    res.json({
      ...data,
      source_type: 'original_generated',
      verification_status: 'draft_ai_generated',
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Generation error';
    res.status(502).json({ error: `Question generation failed: ${message}` });
  }
});

// Mount Vite in development or static dist in production
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EduNova AI server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start EduNova AI server:', err);
  process.exit(1);
});
