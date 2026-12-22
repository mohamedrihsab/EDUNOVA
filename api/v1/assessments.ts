import { z } from 'zod';
import { getClass1QuestionsForChapter } from '../../src/data/class1Canonical.ts';
import {
  type ApiRequestLike,
  type ApiResponseLike,
  requireAuth,
} from '../_lib/auth.ts';
import {
  getAttemptsForStudent,
  getLockConfig,
  getPersistenceMode,
  isChapterUnlockedForStudent,
  submitClass1Quiz,
} from '../_lib/class1ProgressStore.ts';

function pickStr(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

const SubmitSchema = z.object({
  studentId: z.string().min(1).max(80).optional(),
  chapterId: z.string().min(1).max(120),
  responses: z.record(z.string(), z.string().max(64)),
  durationSec: z.number().min(0).max(7200).optional(),
});

function resolveStudentId(
  session: { role: string; studentId?: string; userId: string },
  requested?: string,
): { ok: true; studentId: string } | { ok: false; status: number; error: string } {
  const ownId = session.studentId || session.userId;
  if (session.role === 'student') {
    if (requested && requested !== ownId) {
      return { ok: false, status: 403, error: 'Students can only access their own assessments.' };
    }
    return { ok: true, studentId: ownId };
  }
  return { ok: true, studentId: requested || ownId };
}

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  const session = requireAuth(req, res);
  if (!session) return;

  const method = (req.method || 'GET').toUpperCase();
  res.setHeader?.('Cache-Control', 'no-store');

  if (method === 'GET') {
    const action = pickStr(req.query?.action) || 'questions';
    const target = resolveStudentId(session, pickStr(req.query?.studentId));
    if (!target.ok) return res.status(target.status).json({ error: target.error });

    if (action === 'history') {
      return res.status(200).json({
        studentId: target.studentId,
        attempts: getAttemptsForStudent(target.studentId),
        persistenceMode: getPersistenceMode(),
      });
    }

    const chapterId = pickStr(req.query?.chapterId);
    if (!chapterId) {
      return res.status(400).json({ error: 'Missing chapterId query parameter.' });
    }

    if (session.role === 'student') {
      const lock = isChapterUnlockedForStudent(target.studentId, chapterId);
      if (!lock.unlocked) {
        return res.status(403).json({ error: lock.reason || 'Chapter is locked.' });
      }
    }

    const isStaff = session.role === 'supervisor' || session.role === 'super_admin';
    const rawQs = getClass1QuestionsForChapter(chapterId);
    const questions = rawQs.map((q) => ({
      id: q.id,
      chapterId: q.chapterId,
      unitId: q.unitId,
      type: q.type,
      prompt: q.prompt,
      audioPrompt: q.audioPrompt,
      options: q.options,
      hint: q.hint,
      ...(isStaff ? { correctOptionId: q.correctOptionId, explanation: q.explanation } : {}),
    }));

    return res.status(200).json({
      chapterId,
      lockConfig: getLockConfig(),
      questions,
    });
  }

  if (method === 'POST') {
    const parsed = SubmitSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid quiz submission payload.', details: parsed.error.flatten() });
    }
    const target = resolveStudentId(session, parsed.data.studentId);
    if (!target.ok) return res.status(target.status).json({ error: target.error });

    const result = submitClass1Quiz(
      target.studentId,
      parsed.data.chapterId,
      parsed.data.responses,
      parsed.data.durationSec || 0,
      session.userId,
      session.role,
    );
    if (!result.ok) return res.status(result.status).json({ error: result.error });

    return res.status(200).json({
      ...result,
      lockConfig: getLockConfig(),
      persistenceMode: getPersistenceMode(),
    });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
