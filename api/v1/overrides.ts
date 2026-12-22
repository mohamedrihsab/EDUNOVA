import { z } from 'zod';
import {
  type ApiRequestLike,
  type ApiResponseLike,
  requireRole,
} from '../_lib/auth.ts';
import {
  getStaffAuditSnapshot,
  grantChapterOverride,
  revokeChapterOverride,
  updateLockConfig,
} from '../_lib/class1ProgressStore.ts';

function pickStr(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

const OverridePostSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('grant'),
    studentId: z.string().min(1).max(80),
    chapterId: z.string().min(1).max(120),
    reason: z.string().max(240).optional(),
  }),
  z.object({
    action: z.literal('revoke'),
    studentId: z.string().min(1).max(80),
    chapterId: z.string().min(1).max(120),
  }),
  z.object({
    action: z.literal('policy'),
    unitLocksEnabled: z.boolean().optional(),
    stepLocksEnabled: z.boolean().optional(),
    masteryPassPercent: z.number().int().min(50).max(100).optional(),
  }),
]);

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  const method = (req.method || 'GET').toUpperCase();
  res.setHeader?.('Cache-Control', 'no-store');

  if (method === 'GET') {
    const staff = requireRole(req, res, ['supervisor', 'super_admin']);
    if (!staff) return;
    const snap = getStaffAuditSnapshot(pickStr(req.query?.studentId));
    return res.status(200).json(snap);
  }

  if (method === 'POST' || method === 'PUT') {
    const rawBody = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const sub = req.params?.sub || pickStr(req.query?.sub);
    const actionHint = sub === 'policy' ? 'policy' : rawBody.action || 'grant';
    const parsed = OverridePostSchema.safeParse({ ...rawBody, action: actionHint });
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid override or policy payload.', details: parsed.error.flatten() });
    }
    const payload = parsed.data;

    if (payload.action === 'policy') {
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

    const staff = requireRole(req, res, ['supervisor', 'super_admin']);
    if (!staff) return;
    const actorName = staff.name || staff.email || staff.userId;

    if (payload.action === 'grant') {
      const result = grantChapterOverride(
        payload.studentId,
        payload.chapterId,
        actorName,
        staff.role,
        payload.reason || '',
      );
      if (!result.ok) return res.status(result.status).json({ error: result.error });
      return res.status(200).json(result);
    }

    const result = revokeChapterOverride(payload.studentId, payload.chapterId, actorName, staff.role);
    return res.status(200).json(result);
  }

  if (method === 'DELETE') {
    const staff = requireRole(req, res, ['supervisor', 'super_admin']);
    if (!staff) return;
    const studentId = pickStr(req.query?.studentId);
    const chapterId = pickStr(req.query?.chapterId);
    if (!studentId || !chapterId) {
      return res.status(400).json({ error: 'Missing studentId or chapterId query parameter.' });
    }
    const result = revokeChapterOverride(
      studentId,
      chapterId,
      staff.name || staff.email || staff.userId,
      staff.role,
    );
    return res.status(200).json(result);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
