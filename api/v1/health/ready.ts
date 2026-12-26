import { getCurriculumStats } from '../../_lib/knowledgeBase.ts';
import { getActiveGeminiModel, resolveGeminiApiKey } from '../../_lib/geminiClient.ts';
import { type ApiHeaders, extractBearerToken, verifyBearerToken } from '../../_lib/auth.ts';

type ApiReq = { method?: string; headers?: ApiHeaders };
type ApiRes = {
  setHeader?: (name: string, value: string) => void;
  status: (code: number) => ApiRes;
  json: (body: unknown) => void;
};

export default function handler(req: ApiReq, res: ApiRes) {
  const aiConfigured = Boolean(resolveGeminiApiKey());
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
    gemini_model: getActiveGeminiModel(),
    tts_mode: 'browser_speech_synthesis_fallback',
    ...(session ? { curriculum_stats: getCurriculumStats() } : {}),
  });
}
