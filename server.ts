import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { getCurriculumStats } from './api/_lib/knowledgeBase.ts';
import { getFreeTeacherProviderSummary } from './api/_lib/freeAiTeacher.ts';
import { getTtsCacheStats } from './api/v1/ai/tts.ts';
import { extractBearerToken, verifyBearerToken } from './api/_lib/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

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
  const appwriteConfigured = Boolean(process.env.APPWRITE_API_KEY);
  const session = verifyBearerToken(extractBearerToken(req.headers));
  const summary = getFreeTeacherProviderSummary();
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
    free_ai_providers: summary.configuredProviders,
    gemini_model: 'free-multi-provider',
    tts_mode: 'msedge_neural_free_with_browser_fallback',
    ...(session ? { curriculum_stats: getCurriculumStats() } : {}),
  });
});

// Transparent Free Engines runtime status (zero keys exposed)
app.get('/api/v1/ai/status', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    billing_free: true,
    ollama_used: false,
    providers: getFreeTeacherProviderSummary(),
    tts: {
      engine: 'msedge-tts',
      voices: {
        'en-IN': ['en-IN-NeerjaNeural', 'en-IN-PrabhatNeural'],
        'ml-IN': ['ml-IN-SobhanaNeural', 'ml-IN-MidhunNeural'],
        'hi-IN': ['hi-IN-SwaraNeural', 'hi-IN-MadhurNeural'],
        'ar-SA': ['ar-SA-ZariyahNeural', 'ar-SA-HamedNeural'],
      },
      cache: getTtsCacheStats(),
    },
    lyric_sync: {
      client_whisper: 'onnx-community/whisper-tiny.en_timestamped',
      lrclib: 'https://lrclib.net/api/search',
    },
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

// 100% Billing-Free Written Answer Rubric Evaluation (free AI + instant deterministic fallback)
app.post('/api/v1/ai/evaluate-answer', async (req: Request, res: Response) => {
  const { default: handler } = await import('./api/v1/ai/evaluate-answer.ts');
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

// 100% Billing-Free Practice Question Generator (free AI + instant deterministic fallback)
app.post('/api/v1/ai/generate-questions', async (req: Request, res: Response) => {
  const { default: handler } = await import('./api/v1/ai/generate-questions.ts');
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
