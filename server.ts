import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import { getCurriculumStats } from './api/_lib/knowledgeBase.ts';
import {
  classifyGeminiError,
  extractJsonFromText,
  getActiveGeminiModel,
  getGeminiClient,
  resolveGeminiApiKey,
  runGeminiInteraction,
} from './api/_lib/geminiClient.ts';
import {
  extractBearerToken,
  requireAuth,
  requireRole,
  verifyBearerToken,
} from './api/_lib/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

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

app.get('/api/v1/health/ready', async (req: Request, res: Response) => {
  const aiConfigured = Boolean(resolveGeminiApiKey());
  const appwriteConfigured = Boolean(process.env.APPWRITE_API_KEY);
  const session = verifyBearerToken(extractBearerToken(req.headers));
  const { getTutorRuntimeStatus } = await import('./api/v1/ai/tutor.ts');
  const tutorStatus = getTutorRuntimeStatus();
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    status: 'ready',
    runtime: 'node_express_api',
    rust_backend_connected: false,
    rust_source_included: true,
    database_mode: appwriteConfigured ? 'appwrite_auto_cloud' : 'appwrite_sdk_local_sync',
    ai_provider: 'free_ai_teacher',
    tutor_fallback_active: false,
    tutor_status_note: null,
    free_ai_providers: tutorStatus.freeProviders,
    gemini_model: getActiveGeminiModel(),
    tts_mode: 'msedge_neural_free_with_browser_fallback',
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

// Hybrid AI Tutor endpoint (auto Gemini Flash + zero-key SCERT Textbook Teacher fallback)
app.post('/api/v1/ai/tutor', async (req: Request, res: Response) => {
  const { default: handler } = await import('./api/v1/ai/tutor.ts');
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

// 100% Free Neural TTS endpoint (Indian English: en-IN-NeerjaNeural, Malayalam: ml-IN-SobhanaNeural)
app.all('/api/v1/ai/tts', async (req: Request, res: Response) => {
  const { default: handler } = await import('./api/v1/ai/tts.ts');
  await handler(
    {
      method: req.method,
      body: req.body,
      query: req.query as Record<string, string | string[] | undefined>,
    },
    res,
  );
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
    const { interaction } = await runGeminiInteraction(ai, {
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

    const data = extractJsonFromText<Record<string, unknown>>(interaction.output_text || '{}');
    res.json(data);
  } catch (err: unknown) {
    const info = classifyGeminiError(err);
    res.status(info.status).json({ error: info.message, code: info.code });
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
    const { interaction } = await runGeminiInteraction(ai, {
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

    const data = extractJsonFromText<Record<string, unknown>>(interaction.output_text || '{"questions":[]}');
    res.json({
      ...data,
      source_type: 'original_generated',
      verification_status: 'draft_ai_generated',
    });
  } catch (err: unknown) {
    const info = classifyGeminiError(err);
    res.status(info.status).json({ error: info.message, code: info.code });
  }
});

// Free keyless open-source LRCLIB synced lyrics lookup (zero Gemini billing)
app.all('/api/v1/rhymes/lrclib', async (req: Request, res: Response) => {
  const { default: handler } = await import('./api/v1/rhymes/lrclib.ts');
  await handler(
    {
      method: req.method,
      body: req.body,
      query: req.query as Record<string, string | string[] | undefined>,
    },
    res,
  );
});

app.post('/api/v1/rhymes/align', async (req: Request, res: Response) => {
  const { default: handler } = await import('./api/v1/rhymes/align.ts');
  await handler({ method: req.method, body: req.body }, res);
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
