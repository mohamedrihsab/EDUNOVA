import { getCurriculumStats } from '../../_lib/knowledgeBase.ts';
import { getFreeTeacherProviderSummary } from '../../_lib/freeAiTeacher.ts';
import { type ApiHeaders, extractBearerToken, verifyBearerToken } from '../../_lib/auth.ts';

type ApiReq = { method?: string; headers?: ApiHeaders };
type ApiRes = {
  setHeader?: (name: string, value: string) => void;
  status: (code: number) => ApiRes;
  json: (body: unknown) => void;
};

export default function handler(req: ApiReq, res: ApiRes) {
  const appwriteConfigured = Boolean(process.env.APPWRITE_API_KEY);
  const session = verifyBearerToken(extractBearerToken(req.headers));
  const providers = getFreeTeacherProviderSummary();

  res.setHeader?.('Cache-Control', 'no-store');
  res.status(200).json({
    status: 'ready',
    runtime: 'vercel_serverless',
    rust_backend_connected: false,
    rust_source_included: true,
    database_mode: appwriteConfigured ? 'appwrite_auto_cloud' : 'appwrite_sdk_local_sync',
    ai_provider: 'free_ai_teacher',
    billing_free: true,
    ollama_used: false,
    free_ai_providers: providers,
    tts_mode: 'edge_neural_free_with_browser_fallback',
    ...(session ? { curriculum_stats: getCurriculumStats() } : {}),
  });
}
