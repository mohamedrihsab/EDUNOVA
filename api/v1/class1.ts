import { z } from 'zod';
import {
  ACTIVE_GRADES,
  APPWRITE_CLASS1_SCHEMA,
  CLASS1_CHAPTERS,
  CLASS1_SUBJECTS,
  CLASS1_UNITS,
  MASTERY_PASS_PERCENT,
  getClass1CompletenessStats,
  getClass1QuestionsForChapter,
} from '../../src/data/class1Canonical.ts';
import {
  type ApiRequestLike,
  type ApiResponseLike,
  requireAuth,
  requireRole,
} from '../_lib/auth.ts';
import {
  completeChapterStep,
  getAllProgressForStudent,
  getLockConfig,
  getStaffAuditSnapshot,
  grantChapterOverride,
  isChapterUnlockedForStudent,
  revokeChapterOverride,
  submitClass1Quiz,
  updateLockConfig,
} from '../_lib/class1ProgressStore.ts';

function pickStr(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

const PostSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('complete_step'),
    studentId: z.string().min(1).max(80).optional(),
    chapterId: z.string().min(1).max(120),
    step: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  }),
  z.object({
    action: z.literal('submit_quiz'),
    studentId: z.string().min(1).max(80).optional(),
    chapterId: z.string().min(1).max(120),
    responses: z.record(z.string(), z.string()),
    durationSec: z.number().min(0).max(7200).optional(),
  }),
  z.object({
    action: z.literal('grant_override'),
    studentId: z.string().min(1).max(80),
    chapterId: z.string().min(1).max(120),
    reason: z.string().max(240).optional(),
  }),
  z.object({
    action: z.literal('revoke_override'),
    studentId: z.string().min(1).max(80),
    chapterId: z.string().min(1).max(120),
  }),
  z.object({
    action: z.literal('update_lock_config'),
    unitLocksEnabled: z.boolean().optional(),
    stepLocksEnabled: z.boolean().optional(),
    masteryPassPercent: z.number().int().min(50).max(100).optional(),
  }),
]);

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
  const method = (req.method || 'GET').toUpperCase();

  if (method === 'GET') {
    const session = requireAuth(req, res);
    if (!session) return;

    const action = pickStr(req.query?.action) || 'catalog';

    if (action === 'catalog') {
      const lockConfig = getLockConfig();
      return res.status(200).json({
        activeGrades: ACTIVE_GRADES,
        masteryPassPercent: lockConfig.masteryPassPercent,
        lockConfig,
        subjects: CLASS1_SUBJECTS,
        units: CLASS1_UNITS,
        chapters: CLASS1_CHAPTERS,
        stats: getClass1CompletenessStats(),
        appwriteSchema: APPWRITE_CLASS1_SCHEMA,
      });
    }

    if (action === 'lock_config') {
      return res.status(200).json({ lockConfig: getLockConfig() });
    }

    if (action === 'progress') {
      const target = resolveStudentId(session, pickStr(req.query?.studentId));
      if (!target.ok) return res.status(target.status).json({ error: target.error });
      const records = getAllProgressForStudent(target.studentId);
      const lockConfig = getLockConfig();
      return res.status(200).json({
        studentId: target.studentId,
        masteryPassPercent: lockConfig.masteryPassPercent,
        lockConfig,
        progress: records,
      });
    }

    if (action === 'quiz') {
      const chapterId = pickStr(req.query?.chapterId);
      if (!chapterId) return res.status(400).json({ error: 'Missing chapterId.' });
      const target = resolveStudentId(session, pickStr(req.query?.studentId));
      if (!target.ok) return res.status(target.status).json({ error: target.error });

      if (session.role === 'student') {
        const lock = isChapterUnlockedForStudent(target.studentId, chapterId);
        if (!lock.unlocked) {
          return res.status(403).json({ error: lock.reason || 'Chapter is locked.' });
        }
      }

      const rawQs = getClass1QuestionsForChapter(chapterId);
      const isStaff = session.role === 'supervisor' || session.role === 'super_admin';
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
      return res.status(200).json({ chapterId, questions });
    }

    if (action === 'audit') {
      const staff = requireRole(req, res, ['supervisor', 'super_admin']);
      if (!staff) return;
      const snap = getStaffAuditSnapshot(pickStr(req.query?.studentId));
      return res.status(200).json(snap);
    }

    return res.status(400).json({ error: `Unknown GET action: ${action}` });
  }

  if (method === 'POST') {
    const session = requireAuth(req, res);
    if (!session) return;

    const parsed = PostSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid request payload.', details: parsed.error.flatten() });
    }
    const payload = parsed.data;

    if (payload.action === 'complete_step') {
      const target = resolveStudentId(session, payload.studentId);
      if (!target.ok) return res.status(target.status).json({ error: target.error });
      const result = completeChapterStep(
        target.studentId,
        payload.chapterId,
        payload.step,
        session.userId,
        session.role,
      );
      if (!result.ok) return res.status(result.status).json({ error: result.error });
      return res.status(200).json({ record: result.record });
    }

    if (payload.action === 'submit_quiz') {
      const target = resolveStudentId(session, payload.studentId);
      if (!target.ok) return res.status(target.status).json({ error: target.error });
      const result = submitClass1Quiz(
        target.studentId,
        payload.chapterId,
        payload.responses,
        payload.durationSec || 0,
        session.userId,
        session.role,
      );
      if (!result.ok) return res.status(result.status).json({ error: result.error });
      return res.status(200).json(result);
    }

    if (payload.action === 'grant_override') {
      const staff = requireRole(req, res, ['supervisor', 'super_admin']);
      if (!staff) return;
      const result = grantChapterOverride(
        payload.studentId,
        payload.chapterId,
        staff.name || staff.email || staff.userId,
        staff.role,
        payload.reason || '',
      );
      if (!result.ok) return res.status(result.status).json({ error: result.error });
      return res.status(200).json(result);
    }

    if (payload.action === 'revoke_override') {
      const staff = requireRole(req, res, ['supervisor', 'super_admin']);
      if (!staff) return;
      const result = revokeChapterOverride(
        payload.studentId,
        payload.chapterId,
        staff.name || staff.email || staff.userId,
        staff.role,
      );
      return res.status(200).json(result);
    }

    if (payload.action === 'update_lock_config') {
      const admin = requireRole(req, res, ['super_admin']);
      if (!admin) return;
      const lockConfig = updateLockConfig(
        {
          unitLocksEnabled: payload.unitLocksEnabled,
          stepLocksEnabled: payload.stepLocksEnabled,
          masteryPassPercent: payload.masteryPassPercent,
        },
        admin.name || admin.email || admin.userId,
        admin.role,
      );
      return res.status(200).json({ lockConfig });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
