import { z } from 'zod';
import { runFreeAiJson } from '../../_lib/freeAiTeacher.ts';
import {
  generateQuestionsDeterministic,
  type GeneratedQuestionItem,
} from '../../_lib/freeGradingEngine.ts';
import { type ApiRequestLike, type ApiResponseLike } from '../../_lib/auth.ts';

const GeneratePracticeSchema = z.object({
  subject: z.string().min(1).max(80),
  chapter: z.string().min(1).max(120),
  topic: z.string().min(1).max(120),
  grade: z.number().int().min(1).max(12).default(6),
  difficulty: z.enum(['foundation', 'easy', 'medium', 'hard']).default('easy'),
  count: z.number().int().min(1).max(6).default(3),
  language: z.enum(['en-IN', 'ml-IN', 'en-ml']).default('en-IN'),
});

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const parsed = GeneratePracticeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid question generation request', details: parsed.error.flatten() });
    return;
  }

  const { subject, chapter, topic, grade, difficulty, count, language } = parsed.data;
  const langRule =
    language === 'ml-IN'
      ? 'Write questions, options, explanation, and hint in natural Malayalam script (മലയാളം).'
      : language === 'en-ml'
        ? 'Write in Indian English with helpful Malayalam words in parentheses for key terms.'
        : 'Write in clear Indian English (en-IN).';

  const aiResult = await runFreeAiJson<{ questions?: GeneratedQuestionItem[] }>({
    systemPrompt: [
      `Create original, mathematically and scientifically accurate multiple-choice practice questions for Class ${grade} students in India.`,
      langRule,
      `Return ONLY valid JSON: { "questions": [{ "question": string, "options": [{ "id": "a"|"b"|"c"|"d", "text": string }], "correctOptionId": "a"|"b"|"c"|"d", "explanation": string, "hint": string }] }`,
    ].join('\n'),
    userPrompt: `Generate ${count} distinct ${difficulty} multiple-choice questions for ${subject} — ${chapter} — ${topic}.`,
    temperature: 0.45,
    maxTokens: 1100,
    preferLongTimeout: language === 'ml-IN',
  });

  const validAiQuestions = Array.isArray(aiResult?.data?.questions)
    ? aiResult!.data.questions.filter(
        (q) =>
          q &&
          typeof q.question === 'string' &&
          Array.isArray(q.options) &&
          q.options.length === 4 &&
          ['a', 'b', 'c', 'd'].includes(q.correctOptionId),
      )
    : [];

  if (validAiQuestions.length > 0 && aiResult) {
    res.status(200).json({
      questions: validAiQuestions.slice(0, count),
      source_type: 'original_generated',
      verification_status: 'draft_ai_generated',
      generator_mode: 'free_ai_live',
      provider_label: aiResult.model_label,
    });
    return;
  }

  // Zero-billing deterministic fallback so Quiz Builder ALWAYS works instantly
  const fallback = generateQuestionsDeterministic({
    subject,
    chapter,
    topic,
    grade,
    difficulty,
    count,
  });

  res.status(200).json({
    questions: fallback,
    source_type: 'original_generated',
    verification_status: 'verified_template',
    generator_mode: 'deterministic_engine',
    provider_label: 'EduNova Question Engine (Free Offline)',
  });
}
