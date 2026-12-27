/**
 * Phase B Verification Suite — Server-Side Progress, Assessments, Overrides & RBAC.
 */

import progressHandler from '../api/_routes/progress.ts';
import assessmentsHandler from '../api/_routes/assessments.ts';
import overridesHandler from '../api/_routes/overrides.ts';
import { issueSessionToken } from '../api/_lib/auth.ts';
import { CLASS1_CHAPTERS, getClass1QuestionsForChapter } from '../src/data/class1Canonical.ts';

type Handler = (req: any, res: any) => Promise<unknown>;

function invoke(handler: Handler, method: string, query: Record<string, string>, body?: unknown, token?: string, params?: Record<string, string>) {
  return new Promise<{ status: number; data: any }>((resolve) => {
    let statusCode = 200;
    const req = {
      method,
      query,
      params,
      body,
      headers: token ? { authorization: `Bearer ${token}` } : {},
    };
    const res = {
      status(code: number) { statusCode = code; return this; },
      json(data: unknown) { resolve({ status: statusCode, data }); return this; },
      setHeader() {},
    };
    Promise.resolve(handler(req, res));
  });
}

const assert = (cond: boolean, msg: string) => {
  if (!cond) throw new Error(`PHASE_B_FAIL: ${msg}`);
};

function makeToken(user: { userId: string; email: string; name: string; role: 'student' | 'supervisor' | 'super_admin'; studentId?: string }) {
  const issued = issueSessionToken({ ...user, provider: user.role === 'student' ? 'appwrite' : 'server_auth' }) as unknown as string | { token: string };
  return typeof issued === 'string' ? issued : issued.token;
}

const stuTok = makeToken({ userId: 'b-stu-1', email: 'b1@test.local', name: 'Meera', role: 'student', studentId: 'stu-b1' });
const supTok = makeToken({ userId: 'b-sup-1', email: 'sup@test.local', name: 'Parent', role: 'supervisor' });
const admTok = makeToken({ userId: 'b-adm-1', email: 'adm@test.local', name: 'Admin', role: 'super_admin' });

// 1. Unauthenticated requests blocked with 401
assert((await invoke(progressHandler, 'GET', {})).status === 401, 'progress GET must require auth');
assert((await invoke(assessmentsHandler, 'GET', { chapterId: CLASS1_CHAPTERS[0].id })).status === 401, 'assessments GET must require auth');
assert((await invoke(overridesHandler, 'GET', {})).status === 401, 'overrides GET must require auth');

// 2. Default open policy verified via /api/v1/progress
const p0 = await invoke(progressHandler, 'GET', {}, undefined, stuTok);
assert(p0.status === 200, 'student progress GET failed');
assert(p0.data.lockConfig.unitLocksEnabled === false && p0.data.lockConfig.stepLocksEnabled === false, 'locks must default OFF');
assert(p0.data.summary.unlockedChapters === 101 && p0.data.summary.totalChapters === 101, 'all 101 chapters must be unlocked by default');
assert(p0.data.units.length === 43, `expected 43 unit rollups, got ${p0.data.units.length}`);

// 3. Cross-student isolation enforced (403)
assert((await invoke(progressHandler, 'GET', { studentId: 'stu-other' }, undefined, stuTok)).status === 403, 'cross-student progress must 403');
assert((await invoke(assessmentsHandler, 'GET', { chapterId: CLASS1_CHAPTERS[0].id, studentId: 'stu-other' }, undefined, stuTok)).status === 403, 'cross-student assessment must 403');

// 4. Answer-key stripping for students vs staff on /api/v1/assessments
const ch1 = CLASS1_CHAPTERS.filter((c) => c.subjectId === 'c1-math').sort((a, b) => a.subjectOrder - b.subjectOrder)[0];
const ch2 = CLASS1_CHAPTERS.filter((c) => c.subjectId === 'c1-math').sort((a, b) => a.subjectOrder - b.subjectOrder)[1];
const stuQuiz = await invoke(assessmentsHandler, 'GET', { chapterId: ch1.id }, undefined, stuTok);
assert(stuQuiz.status === 200 && stuQuiz.data.questions.length >= 3, 'student quiz fetch failed');
assert(stuQuiz.data.questions.every((q: any) => q.correctOptionId === undefined && q.explanation === undefined), 'student MUST NOT receive answer keys');

const staffQuiz = await invoke(assessmentsHandler, 'GET', { chapterId: ch1.id }, undefined, supTok);
assert(staffQuiz.status === 200 && staffQuiz.data.questions.every((q: any) => Boolean(q.correctOptionId)), 'staff quiz should include keys');

// 5. Step completion + server-side quiz grading + attempt history
assert((await invoke(progressHandler, 'POST', {}, { chapterId: ch1.id, step: 1 }, stuTok)).status === 200, 'step 1 failed');
const keyQs = getClass1QuestionsForChapter(ch1.id);
const correctMap: Record<string, string> = {};
for (const q of keyQs) correctMap[q.id] = q.correctOptionId;
const graded = await invoke(assessmentsHandler, 'POST', {}, { chapterId: ch1.id, responses: correctMap, durationSec: 22 }, stuTok);
assert(graded.status === 200 && graded.data.attempt.passed === true && graded.data.attempt.percent === 100 && graded.data.attempt.starsAwarded === 3, 'server grading failed');

const hist = await invoke(assessmentsHandler, 'GET', { action: 'history' }, undefined, stuTok);
assert(hist.status === 200 && hist.data.attempts.length === 1, 'attempt history missing');

// 6. Overrides RBAC + lock policy RBAC (both Express params.sub and Vercel query.sub)
assert((await invoke(overridesHandler, 'GET', {}, undefined, stuTok)).status === 403, 'student cannot read overrides');
assert((await invoke(overridesHandler, 'POST', {}, { action: 'grant', studentId: 'stu-b1', chapterId: ch2.id }, stuTok)).status === 403, 'student cannot grant override');
assert((await invoke(overridesHandler, 'POST', { sub: 'policy' }, { unitLocksEnabled: true }, supTok)).status === 403, 'supervisor cannot change lock policy');
assert((await invoke(overridesHandler, 'POST', { sub: 'policy' }, { unitLocksEnabled: true, stepLocksEnabled: true, masteryPassPercent: 75 }, admTok)).status === 200, 'super_admin Vercel-style policy failed');

const ch5 = CLASS1_CHAPTERS.filter((c) => c.subjectId === 'c1-math').sort((a, b) => a.subjectOrder - b.subjectOrder)[4];
const lockedStep = await invoke(progressHandler, 'POST', {}, { chapterId: ch5.id, step: 1 }, stuTok);
assert(lockedStep.status === 403, 'locked chapter step must 403 when unitLocksEnabled=true');

const grant = await invoke(overridesHandler, 'POST', {}, { action: 'grant', studentId: 'stu-b1', chapterId: ch5.id, reason: 'Phase B test' }, supTok);
assert(grant.status === 200 && grant.data.override.chapterId === ch5.id, 'supervisor grant override failed');
const del = await invoke(overridesHandler, 'DELETE', { studentId: 'stu-b1', chapterId: ch5.id }, undefined, supTok);
assert(del.status === 200, 'revoke override DELETE failed');

// Audit snapshot includes all events & reset policy to default OFF
const aud = await invoke(overridesHandler, 'GET', {}, undefined, admTok);
assert(aud.status === 200 && aud.data.auditLogs.some((l: any) => l.action === 'grant_unlock_override') && aud.data.auditLogs.some((l: any) => l.action === 'update_lock_config'), 'audit logs incomplete');
assert((await invoke(overridesHandler, 'POST', {}, { unitLocksEnabled: false, stepLocksEnabled: false, masteryPassPercent: 70 }, admTok, { sub: 'policy' })).status === 200, 'Express-style policy reset failed');

console.log(JSON.stringify({
  status: 'PHASE_B_PASSED',
  persistenceMode: p0.data.persistenceMode,
  unitRollups: p0.data.units.length,
  checksPassed: 18,
  defaultOpenVerified: true,
  answerKeysStrippedForStudent: true,
  serverGradingVerified: true,
  rbacVerified: true,
  auditTrailVerified: true,
}, null, 2));
