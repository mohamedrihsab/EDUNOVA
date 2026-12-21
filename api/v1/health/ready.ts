import { getCurriculumStats } from '../../_lib/knowledgeBase.ts';
import { type ApiHeaders, extractBearerToken, verifyBearerToken } from '../../_lib/auth.ts';

type ApiReq = { method?: string; headers?: ApiHeaders };
type ApiRes = {
  setHeader?: (name: string, value: string) => void;
  status: (code: number) => ApiRes;
  json: (body: unknown) => void;
};

export default function handler(req: ApiReq, res: ApiRes) {
  const rawKey = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.API_KEY ||
    ''
  ).trim();
  const aiConfigured = Boolean(rawKey && rawKey !== 'MY_GEMINI_API_KEY');
  const appwriteConfigured = Boolean(process.env.APPWRITE_API_KEY);
  const session = verifyBearerToken(extractBearerToken(req.headers));

  res.setHeader?.('Cache-Control', 'no-store');
  res.status(200).json({
    status: 'ready',
    runtime: 'vercel_serverless',
    rust_backend_connected: false,
    rust_source_included: true,
    database_mode: appwriteConfigured ? 'appwrite_auto_cloud' : 'appwrite_sdk_local_sync',
    ai_provider: aiConfigured ? 'gemini_live' : 'unconfigured',
    gemini_model: process.env.GEMINI_MODEL || 'gemini-4-hydrogen',
    tts_mode: 'browser_speech_synthesis_fallback',
    ...(session ? { curriculum_stats: getCurriculumStats() } : {}),
  });
}
