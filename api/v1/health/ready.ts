import { getCurriculumStats } from '../../_lib/knowledgeBase.ts';

type ApiReq = { method?: string };
type ApiRes = {
  status: (code: number) => ApiRes;
  json: (body: unknown) => void;
};

export default function handler(_req: ApiReq, res: ApiRes) {
  const aiConfigured = Boolean(
    process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY',
  );
  const appwriteConfigured = Boolean(process.env.APPWRITE_API_KEY);

  res.status(200).json({
    status: 'ready',
    runtime: 'vercel_serverless',
    rust_backend_connected: false,
    rust_source_included: true,
    database_mode: appwriteConfigured ? 'appwrite_auto_cloud' : 'appwrite_sdk_local_sync',
    ai_provider: aiConfigured ? 'gemini_live' : 'unconfigured',
    gemini_model: process.env.GEMINI_MODEL || 'gemini-helium',
    tts_mode: 'browser_speech_synthesis_fallback',
    curriculum_stats: getCurriculumStats(),
  });
}
