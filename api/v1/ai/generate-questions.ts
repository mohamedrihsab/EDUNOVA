import { z } from 'zod';
import {
  classifyGeminiError,
  extractJsonFromText,
  getGeminiClient,
  runGeminiInteraction,
} from '../../_lib/geminiClient.ts';
import { type ApiRequestLike, type ApiResponseLike, requireRole } from '../../_lib/auth.ts';

const GeneratePracticeSchema = z.object({
  subject: z.string().min(1).max(80),
  chapter: z.string().min(1).max(120),
  topic: z.string().min(1).max(120),
  grade: z.number().int().min(1).max(12).default(6),
  difficulty: z.enum(['foundation', 'easy', 'medium', 'hard']).default('easy'),
  count: z.number().int().min(1).max(5).default(3),
});

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const session = requireRole(req, res, ['supervisor', 'super_admin']);
  if (!session) return;

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in Settings > Secrets or Environment Variables.',
      code: 'AI_UNCONFIGURED',
    });
    return;
  }

  const parsed = GeneratePracticeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid question generation request', details: parsed.error.flatten() });
    return;
  }

  const { subject, chapter, topic, grade, difficulty, count } = parsed.data;

  try {
    const { interaction } = await runGeminiInteraction(ai, {
      system_instruction: `Create original, accurate multiple-choice practice questions for Class ${grade} students in India.`,
      input: `Generate ${count} distinct ${difficulty} multiple-choice questions for ${subject} — ${chapter} — ${topic}. Each question needs 4 options (ids a, b, c, d), correctOptionId, explanation, and hint.`,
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
                      properties: { id: { type: 'string' }, text: { type: 'string' } },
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
    res.status(200).json({
      ...data,
      source_type: 'original_generated',
      verification_status: 'draft_ai_generated',
    });
  } catch (err: unknown) {
    const info = classifyGeminiError(err);
    res.status(info.status).json({ error: info.message, code: info.code });
  }
}
