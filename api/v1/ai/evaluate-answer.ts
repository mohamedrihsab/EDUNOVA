import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { type ApiRequestLike, type ApiResponseLike, requireAuth } from '../../_lib/auth.ts';

const EvaluateAnswerSchema = z.object({
  question: z.string().min(1).max(1000),
  studentAnswer: z.string().min(1).max(2000),
  referenceAnswer: z.string().min(1).max(1500),
  grade: z.number().int().min(1).max(12).default(6),
  maxMarks: z.number().min(1).max(20).default(5),
});

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const session = requireAuth(req, res);
  if (!session) return;

  const apiKey = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.API_KEY ||
    ''
  ).trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in Settings > Secrets or Environment Variables.',
      code: 'AI_UNCONFIGURED',
    });
    return;
  }

  const parsed = EvaluateAnswerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid evaluation payload', details: parsed.error.flatten() });
    return;
  }

  const { question, studentAnswer, referenceAnswer, grade, maxMarks } = parsed.data;
  const model = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  try {
    const interaction = await ai.interactions.create({
      model,
      system_instruction: `You are a fair, encouraging Class ${grade} teacher evaluating a student's own-words answer. Award partial credit generously when understanding is clear.`,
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
    res.status(200).json(data);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Evaluation error';
    res.status(502).json({ error: `AI evaluation failed: ${message}` });
  }
}
