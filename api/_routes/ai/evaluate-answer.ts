import { z } from 'zod';
import { runFreeAiJson } from '../../_lib/freeAiTeacher.ts';
import { evaluateAnswerDeterministic } from '../../_lib/freeGradingEngine.ts';
import { type ApiRequestLike, type ApiResponseLike } from '../../_lib/auth.ts';

const EvaluateAnswerSchema = z.object({
  question: z.string().min(1).max(1000),
  studentAnswer: z.string().min(1).max(2000),
  referenceAnswer: z.string().min(1).max(1500),
  grade: z.number().int().min(1).max(12).default(6),
  maxMarks: z.number().min(1).max(20).default(5),
  useFreeAi: z.boolean().default(true),
});

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const parsed = EvaluateAnswerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid evaluation payload', details: parsed.error.flatten() });
    return;
  }

  const { question, studentAnswer, referenceAnswer, grade, maxMarks, useFreeAi } = parsed.data;

  // Deterministic baseline runs instantaneously (zero cost, exact math/fraction support)
  const deterministic = evaluateAnswerDeterministic({
    question,
    studentAnswer,
    referenceAnswer,
    grade,
    maxMarks,
  });

  if (!useFreeAi) {
    res.status(200).json(deterministic);
    return;
  }

  // Upgrade with billing-free live AI rubric evaluation when available (never returns 503!)
  const aiResult = await runFreeAiJson<{
    awarded_marks?: number;
    max_marks?: number;
    feedback?: string;
    strengths?: string[];
    improvements?: string[];
    needs_supervisor_review?: boolean;
  }>({
    systemPrompt: [
      `You are a fair, encouraging Class ${grade} Indian school teacher evaluating a student's written answer.`,
      `Award partial credit generously when understanding is evident. Return ONLY valid JSON with keys:`,
      `{ "awarded_marks": number, "max_marks": number, "feedback": string, "strengths": string[], "improvements": string[], "needs_supervisor_review": boolean }`,
    ].join('\n'),
    userPrompt: `Question: ${question}\nReference Answer: ${referenceAnswer}\nMax Marks: ${maxMarks}\nStudent Answer: ${studentAnswer}`,
    temperature: 0.25,
    maxTokens: 420,
    cacheKey: `eval::${grade}::${maxMarks}::${question.slice(0, 80)}::${studentAnswer.trim().toLowerCase()}`,
  });

  if (!aiResult || typeof aiResult.data.awarded_marks !== 'number') {
    res.status(200).json(deterministic);
    return;
  }

  const safeAwarded = Math.max(
    0,
    Math.min(maxMarks, Math.round(aiResult.data.awarded_marks * 2) / 2),
  );

  res.status(200).json({
    ...deterministic,
    awarded_marks: safeAwarded,
    max_marks: maxMarks,
    percentage: Math.round((safeAwarded / maxMarks) * 100),
    feedback: aiResult.data.feedback?.trim() || deterministic.feedback,
    strengths:
      Array.isArray(aiResult.data.strengths) && aiResult.data.strengths.length > 0
        ? aiResult.data.strengths.map(String).slice(0, 4)
        : deterministic.strengths,
    improvements:
      Array.isArray(aiResult.data.improvements) && aiResult.data.improvements.length > 0
        ? aiResult.data.improvements.map(String).slice(0, 4)
        : deterministic.improvements,
    needs_supervisor_review: Boolean(aiResult.data.needs_supervisor_review),
    evaluator_mode: 'free_ai_live',
    provider_label: aiResult.model_label,
  });
}
