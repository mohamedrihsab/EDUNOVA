import type { ApiRequestLike, ApiResponseLike } from './_lib/auth.ts';
import healthLiveHandler from './_routes/health/live.ts';
import healthReadyHandler from './_routes/health/ready.ts';
import authHandler from './_routes/auth.ts';
import workspaceHandler from './_routes/workspace.ts';
import class1Handler from './_routes/class1.ts';
import progressHandler from './_routes/progress.ts';
import assessmentsHandler from './_routes/assessments.ts';
import overridesHandler from './_routes/overrides.ts';
import curriculumHandler from './_routes/curriculum.ts';
import tutorHandler from './_routes/ai/tutor.ts';
import ttsHandler from './_routes/ai/tts.ts';
import evaluateAnswerHandler from './_routes/ai/evaluate-answer.ts';
import generateQuestionsHandler from './_routes/ai/generate-questions.ts';

type Req = ApiRequestLike & {
  url?: string;
  query?: Record<string, string | string[] | undefined>;
};

type Res = ApiResponseLike & {
  status: (code: number) => Res & {
    json: (data: unknown) => void;
    send: (data: Buffer) => void;
  };
  setHeader: (k: string, v: string) => void;
};

type HandlerFn = (req: Req, res: Res) => unknown | Promise<unknown>;

function normalizePath(req: Req): string {
  const qPath = req.query?.__path;
  if (typeof qPath === 'string' && qPath.trim()) {
    return '/' + qPath.replace(/^\/+/, '').replace(/\/+$/, '');
  }
  const rawUrl = (req.url || '').split('?')[0];
  return rawUrl.replace(/^\/api\/?/, '/').replace(/\/+$/, '') || '/';
}

function withQuery(req: Req, extra: Record<string, string>): Req {
  const nextQuery = { ...(req.query || {}), ...extra };
  delete (nextQuery as Record<string, unknown>).__path;
  return Object.assign(Object.create(req), { query: nextQuery });
}

const EXACT_ROUTES: Record<string, HandlerFn> = {
  '/v1/health/live': healthLiveHandler as HandlerFn,
  '/v1/health/ready': healthReadyHandler as HandlerFn,
  '/v1/auth': authHandler as HandlerFn,
  '/v1/workspace': workspaceHandler as HandlerFn,
  '/v1/class1': class1Handler as HandlerFn,
  '/v1/progress': progressHandler as HandlerFn,
  '/v1/assessments': assessmentsHandler as HandlerFn,
  '/v1/overrides': overridesHandler as HandlerFn,
  '/v1/curriculum': curriculumHandler as HandlerFn,
  '/v1/ai/tutor': tutorHandler as HandlerFn,
  '/v1/ai/tts': ttsHandler as HandlerFn,
  '/v1/ai/evaluate-answer': evaluateAnswerHandler as HandlerFn,
  '/v1/ai/generate-questions': generateQuestionsHandler as HandlerFn,
};

/**
 * Single consolidated Vercel Serverless Function router.
 * Keeps deployment at 1 function (well under Vercel Hobby plan's 12-function limit)
 * while serving all /api/v1/* routes identically to Express server.ts.
 */
export default async function apiRouter(req: Req, res: Res) {
  const path = normalizePath(req);

  const exact = EXACT_ROUTES[path];
  if (exact) {
    return exact(req, res);
  }

  // Dynamic sub-routes matching previous vercel.json rewrites
  const authMatch = path.match(/^\/v1\/auth\/([^/]+)$/);
  if (authMatch) {
    return (authHandler as HandlerFn)(withQuery(req, { action: authMatch[1] }), res);
  }

  const curriculumMatch = path.match(/^\/v1\/curriculum\/([^/]+)$/);
  if (curriculumMatch) {
    return (curriculumHandler as HandlerFn)(withQuery(req, { resource: curriculumMatch[1] }), res);
  }

  const progressMatch = path.match(/^\/v1\/progress\/([^/]+)$/);
  if (progressMatch) {
    return (progressHandler as HandlerFn)(withQuery(req, { sub: progressMatch[1] }), res);
  }

  const assessmentsMatch = path.match(/^\/v1\/assessments\/([^/]+)$/);
  if (assessmentsMatch) {
    return (assessmentsHandler as HandlerFn)(withQuery(req, { sub: assessmentsMatch[1] }), res);
  }

  const overridesMatch = path.match(/^\/v1\/overrides\/([^/]+)$/);
  if (overridesMatch) {
    return (overridesHandler as HandlerFn)(withQuery(req, { sub: overridesMatch[1] }), res);
  }

  if (path === '/v1/ai/status') {
    const { getFreeTeacherProviderSummary } = await import('./_lib/freeAiTeacher.ts');
    const { getTtsCacheStats } = await import('./_routes/ai/tts.ts');
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      runtime: 'vercel_serverless',
      billing_free: true,
      ollama_used: false,
      providers: getFreeTeacherProviderSummary(),
      tts_cache: getTtsCacheStats(),
    });
    return;
  }

  res.status(404).json({ error: `API route not found: /api${path}` });
}
