import { z } from 'zod';
import {
  type ApiRequestLike,
  type ApiResponseLike,
  requireAuth,
} from '../_lib/auth.ts';
import {
  completeChapterStep,
  getAllProgressForStudent,
  getLockConfig,
  getPersistenceMode,
  getUnitProgressSummary,
} from '../_lib/class1ProgressStore.ts';

function pickStr(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

const StepSchema = z.object({
  studentId: z.string().min(1).max(80).optional(),
  chapterId: z.string().min(1).max(120),
  step: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
});

function resolveStudentId(
  session: { role: string; studentId?: string; userId: string },
  requested?: string,
): { ok: true; studentId: string } | { ok: false; status: number; error: string } {
  const ownId = session.studentId || session.userId;
  if (session.role === 'student') {
    if (requested && requested !== ownId) {
      return { ok: false, status: 403, error: 'Students can only access their own progress.' };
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
    const target = resolveStudentId(session, pickStr(req.query?.studentId));
    if (!target.ok) return res.status(target.status).json({ error: target.error });

    const subjectId = pickStr(req.query?.subjectId);
    const allRecords = getAllProgressForStudent(target.studentId);
    const progress = subjectId ? allRecords.filter((r) => r.subjectId === subjectId) : allRecords;
    const units = getUnitProgressSummary(target.studentId);
    const lockConfig = getLockConfig();

    return res.status(200).json({
      studentId: target.studentId,
      lockConfig,
      masteryPassPercent: lockConfig.masteryPassPercent,
      persistenceMode: getPersistenceMode(),
      summary: {
        totalChapters: progress.length,
        masteredChapters: progress.filter((r) => r.mastered).length,
        unlockedChapters: progress.filter((r) => r.unlocked).length,
        totalStars: progress.reduce((sum, r) => sum + r.stars, 0),
      },
      units: subjectId ? units.filter((u) => u.subjectId === subjectId) : units,
      progress,
    });
  }

  if (method === 'POST') {
    const parsed = StepSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid step payload.', details: parsed.error.flatten() });
    }
    const target = resolveStudentId(session, parsed.data.studentId);
    if (!target.ok) return res.status(target.status).json({ error: target.error });

    const result = completeChapterStep(
      target.studentId,
      parsed.data.chapterId,
      parsed.data.step,
      session.userId,
      session.role,
    );
    if (!result.ok) return res.status(result.status).json({ error: result.error });

    return res.status(200).json({
      record: result.record,
      lockConfig: getLockConfig(),
      persistenceMode: getPersistenceMode(),
    });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
