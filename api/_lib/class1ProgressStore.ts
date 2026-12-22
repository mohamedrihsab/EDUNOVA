import crypto from 'node:crypto';
import {
  CLASS1_CHAPTERS,
  MASTERY_PASS_PERCENT,
  getClass1ChapterById,
  getClass1QuestionsForChapter,
  getNextChapterInSubject,
  getPreviousChapterInSubject,
} from '../../src/data/class1Canonical.ts';
import type { UserRole } from '../../src/types/edunova.ts';

export interface StepCompletion {
  1: boolean; // Listen & Learn
  2: boolean; // Explore Visual / 3D
  3: boolean; // Play & Interact
  4: boolean; // Practice Worksheet
  5: boolean; // Master Quiz passed
}

export interface ChapterProgressRecord {
  studentId: string;
  chapterId: string;
  unitId: string;
  subjectId: string;
  steps: StepCompletion;
  bestScorePercent: number;
  attemptsCount: number;
  stars: number; // 0..3
  mastered: boolean;
  unlocked: boolean;
  overrideActive: boolean;
  updatedAt: string;
}

export interface QuizAttemptRecord {
  id: string;
  studentId: string;
  chapterId: string;
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  starsAwarded: number;
  durationSec: number;
  submittedAt: string;
}

export interface UnlockOverrideRecord {
  id: string;
  studentId: string;
  chapterId: string;
  chapterTitle: string;
  grantedBy: string;
  actorRole: UserRole;
  reason: string;
  createdAt: string;
}

export interface Class1AuditLogEntry {
  id: string;
  actorId: string;
  actorRole: UserRole;
  action: string;
  targetType: 'chapter' | 'quiz' | 'override' | 'system';
  targetId: string;
  detail: string;
  createdAt: string;
}

export interface Class1LockConfig {
  unitLocksEnabled: boolean;
  stepLocksEnabled: boolean;
  masteryPassPercent: number;
  updatedBy: string;
  updatedAt: string;
}

interface ProgressMemoryStore {
  progress: Map<string, ChapterProgressRecord>; // `${studentId}::${chapterId}`
  attempts: QuizAttemptRecord[];
  overrides: Map<string, UnlockOverrideRecord>; // `${studentId}::${chapterId}`
  auditLogs: Class1AuditLogEntry[];
  lockConfig: Class1LockConfig;
}

const GLOBAL_STORE_KEY = '__edunova_class1_progress_store_v1__';

function defaultLockConfig(): Class1LockConfig {
  return {
    unitLocksEnabled: false,
    stepLocksEnabled: false,
    masteryPassPercent: MASTERY_PASS_PERCENT,
    updatedBy: 'system-default',
    updatedAt: new Date().toISOString(),
  };
}

function getStore(): ProgressMemoryStore {
  const g = globalThis as unknown as Record<string, ProgressMemoryStore | undefined>;
  if (!g[GLOBAL_STORE_KEY]) {
    g[GLOBAL_STORE_KEY] = {
      progress: new Map(),
      attempts: [],
      overrides: new Map(),
      auditLogs: [],
      lockConfig: defaultLockConfig(),
    };
  }
  if (!g[GLOBAL_STORE_KEY]!.lockConfig) {
    g[GLOBAL_STORE_KEY]!.lockConfig = defaultLockConfig();
  }
  return g[GLOBAL_STORE_KEY]!;
}

export function getLockConfig(): Class1LockConfig {
  return { ...getStore().lockConfig };
}

export function updateLockConfig(
  patch: Partial<Pick<Class1LockConfig, 'unitLocksEnabled' | 'stepLocksEnabled' | 'masteryPassPercent'>>,
  actorId: string,
  actorRole: UserRole,
): Class1LockConfig {
  const store = getStore();
  const nextPass =
    typeof patch.masteryPassPercent === 'number'
      ? Math.max(50, Math.min(100, Math.round(patch.masteryPassPercent)))
      : store.lockConfig.masteryPassPercent;
  store.lockConfig = {
    unitLocksEnabled:
      typeof patch.unitLocksEnabled === 'boolean'
        ? patch.unitLocksEnabled
        : store.lockConfig.unitLocksEnabled,
    stepLocksEnabled:
      typeof patch.stepLocksEnabled === 'boolean'
        ? patch.stepLocksEnabled
        : store.lockConfig.stepLocksEnabled,
    masteryPassPercent: nextPass,
    updatedBy: actorId,
    updatedAt: new Date().toISOString(),
  };
  void persistDocToAppwrite('boards', 'scert-kerala-lock-config', store.lockConfig);
  appendAudit({
    actorId,
    actorRole,
    action: 'update_lock_config',
    targetType: 'system',
    targetId: 'class1-lock-policy',
    detail: `unitLocks=${store.lockConfig.unitLocksEnabled}, stepLocks=${store.lockConfig.stepLocksEnabled}, passPercent=${store.lockConfig.masteryPassPercent}%`,
  });
  return { ...store.lockConfig };
}

function keyFor(studentId: string, chapterId: string): string {
  return `${studentId}::${chapterId}`;
}

function appendAudit(entry: Omit<Class1AuditLogEntry, 'id' | 'createdAt'>): Class1AuditLogEntry {
  const rec: Class1AuditLogEntry = {
    ...entry,
    id: `aud-${crypto.randomUUID().slice(0, 12)}`,
    createdAt: new Date().toISOString(),
  };
  const store = getStore();
  store.auditLogs.unshift(rec);
  if (store.auditLogs.length > 500) store.auditLogs.length = 500;
  void persistDocToAppwrite('audit_logs', rec.id, rec);
  return rec;
}

function getAppwriteCfg() {
  const endpoint = (process.env.APPWRITE_ENDPOINT || 'https://fra.cloud.appwrite.io/v1').replace(/\/+$/, '');
  const projectId = process.env.APPWRITE_PROJECT_ID || '6b28dd8200289292e784';
  const apiKey = (process.env.APPWRITE_API_KEY || '').trim();
  if (!apiKey || !projectId) return null;
  try {
    const u = new URL(endpoint);
    if (u.protocol !== 'https:' && u.hostname !== 'localhost') return null;
  } catch {
    return null;
  }
  const dbId = process.env.APPWRITE_DATABASE_ID || 'edunova';
  return { endpoint, projectId, apiKey, dbId };
}

function safeDocId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 36);
}

// Best-effort non-blocking Appwrite sync for normalized collections (never breaks local dev if collection isn't provisioned yet)
async function persistDocToAppwrite(collectionId: string, docId: string, payload: unknown): Promise<void> {
  const cfg = getAppwriteCfg();
  if (!cfg) return;
  try {
    const safeId = safeDocId(docId);
    const body = JSON.stringify({
      documentId: safeId,
      data: { payloadJson: JSON.stringify(payload).slice(0, 16000), updatedAt: new Date().toISOString() },
    });
    const res = await fetch(`${cfg.endpoint}/databases/${cfg.dbId}/collections/${collectionId}/documents`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Appwrite-Project': cfg.projectId,
        'X-Appwrite-Key': cfg.apiKey,
      },
      body,
    });
    if (res.status === 409) {
      await fetch(`${cfg.endpoint}/databases/${cfg.dbId}/collections/${collectionId}/documents/${safeId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Appwrite-Project': cfg.projectId,
          'X-Appwrite-Key': cfg.apiKey,
        },
        body: JSON.stringify({
          data: { payloadJson: JSON.stringify(payload).slice(0, 16000), updatedAt: new Date().toISOString() },
        }),
      });
    }
  } catch {
    // Non-blocking fallback — in-memory store stays authoritative during this runtime
  }
}

export function isChapterUnlockedForStudent(studentId: string, chapterId: string): {
  unlocked: boolean;
  overrideActive: boolean;
  reason?: string;
} {
  const chapter = getClass1ChapterById(chapterId);
  if (!chapter) return { unlocked: false, overrideActive: false, reason: 'Chapter not found.' };

  const store = getStore();
  if (store.overrides.has(keyFor(studentId, chapterId))) {
    return { unlocked: true, overrideActive: true };
  }

  // By default, all units and chapters are open unless Super Admin enables unitLocksEnabled
  if (!store.lockConfig.unitLocksEnabled) {
    return { unlocked: true, overrideActive: false };
  }

  // First chapter of each subject is always unlocked
  if (chapter.subjectOrder === 1) {
    return { unlocked: true, overrideActive: false };
  }

  const prev = getPreviousChapterInSubject(chapterId);
  if (!prev) {
    return { unlocked: true, overrideActive: false };
  }

  const prevProg = store.progress.get(keyFor(studentId, prev.id));
  if (prevProg?.mastered) {
    return { unlocked: true, overrideActive: false };
  }

  return {
    unlocked: false,
    overrideActive: false,
    reason: `Complete "${prev.title}" (${store.lockConfig.masteryPassPercent}% or higher on the quiz) to unlock this chapter.`,
  };
}

function getOrCreateRecord(studentId: string, chapterId: string): ChapterProgressRecord {
  const ch = getClass1ChapterById(chapterId);
  if (!ch) throw new Error(`Unknown Class 1 chapter: ${chapterId}`);

  const store = getStore();
  const k = keyFor(studentId, chapterId);
  const existing = store.progress.get(k);
  const lock = isChapterUnlockedForStudent(studentId, chapterId);

  if (existing) {
    return {
      ...existing,
      unlocked: lock.unlocked,
      overrideActive: lock.overrideActive,
    };
  }

  return {
    studentId,
    chapterId,
    unitId: ch.unitId,
    subjectId: ch.subjectId,
    steps: { 1: false, 2: false, 3: false, 4: false, 5: false },
    bestScorePercent: 0,
    attemptsCount: 0,
    stars: 0,
    mastered: false,
    unlocked: lock.unlocked,
    overrideActive: lock.overrideActive,
    updatedAt: new Date().toISOString(),
  };
}

export function getAllProgressForStudent(studentId: string): ChapterProgressRecord[] {
  return CLASS1_CHAPTERS.map((ch) => getOrCreateRecord(studentId, ch.id));
}

export function completeChapterStep(
  studentId: string,
  chapterId: string,
  step: 1 | 2 | 3 | 4,
  actorId: string,
  actorRole: UserRole,
): { ok: true; record: ChapterProgressRecord } | { ok: false; status: number; error: string } {
  const ch = getClass1ChapterById(chapterId);
  if (!ch) return { ok: false, status: 404, error: 'Class 1 chapter not found.' };

  const lock = isChapterUnlockedForStudent(studentId, chapterId);
  if (!lock.unlocked && actorRole === 'student') {
    return { ok: false, status: 403, error: lock.reason || 'Chapter is locked.' };
  }

  const record = getOrCreateRecord(studentId, chapterId);
  const cfg = getStore().lockConfig;
  // Enforce sequential step lock for students only when enabled by Super Admin
  if (actorRole === 'student' && cfg.stepLocksEnabled && step > 1) {
    const prevStep = (step - 1) as 1 | 2 | 3 | 4;
    if (!record.steps[prevStep]) {
      return {
        ok: false,
        status: 403,
        error: `Please finish Step ${prevStep} before starting Step ${step}.`,
      };
    }
  }

  record.steps[step] = true;
  record.unlocked = true;
  record.updatedAt = new Date().toISOString();

  getStore().progress.set(keyFor(studentId, chapterId), record);
  void persistDocToAppwrite('chapter_progress', `${studentId}_${chapterId}`, record);
  appendAudit({
    actorId,
    actorRole,
    action: `complete_step_${step}`,
    targetType: 'chapter',
    targetId: chapterId,
    detail: `${ch.title} — Step ${step} completed by ${studentId}`,
  });

  return { ok: true, record };
}

export function submitClass1Quiz(
  studentId: string,
  chapterId: string,
  responses: Record<string, string>,
  durationSec: number,
  actorId: string,
  actorRole: UserRole,
):
  | {
      ok: true;
      attempt: QuizAttemptRecord;
      record: ChapterProgressRecord;
      nextChapterUnlockedId?: string;
      breakdown: { questionId: string; isCorrect: boolean; correctOptionId: string; explanation: string }[];
    }
  | { ok: false; status: number; error: string } {
  const ch = getClass1ChapterById(chapterId);
  if (!ch) return { ok: false, status: 404, error: 'Class 1 chapter not found.' };

  const lock = isChapterUnlockedForStudent(studentId, chapterId);
  if (!lock.unlocked && actorRole === 'student') {
    return { ok: false, status: 403, error: lock.reason || 'Chapter is locked.' };
  }

  const record = getOrCreateRecord(studentId, chapterId);
  const cfg = getStore().lockConfig;
  if (actorRole === 'student' && cfg.stepLocksEnabled && !record.steps[4]) {
    return {
      ok: false,
      status: 403,
      error: 'Complete Steps 1 to 4 before taking the Step 5 Mastery Quiz.',
    };
  }

  const questions = getClass1QuestionsForChapter(chapterId);
  if (questions.length === 0) {
    return { ok: false, status: 400, error: 'No quiz questions found for this chapter.' };
  }

  let correctCount = 0;
  const breakdown = questions.map((q) => {
    const picked = String(responses[q.id] || '').trim();
    const isCorrect = picked === q.correctOptionId;
    if (isCorrect) correctCount += 1;
    return {
      questionId: q.id,
      isCorrect,
      correctOptionId: q.correctOptionId,
      explanation: q.explanation,
    };
  });

  const percent = Math.round((correctCount / questions.length) * 100);
  const passed = percent >= cfg.masteryPassPercent;
  const starsAwarded = percent >= 95 ? 3 : percent >= 80 ? 2 : passed ? 1 : 0;

  const attempt: QuizAttemptRecord = {
    id: `qa-${crypto.randomUUID().slice(0, 12)}`,
    studentId,
    chapterId,
    score: correctCount,
    total: questions.length,
    percent,
    passed,
    starsAwarded,
    durationSec: Math.max(0, Math.round(durationSec || 0)),
    submittedAt: new Date().toISOString(),
  };

  record.attemptsCount += 1;
  record.bestScorePercent = Math.max(record.bestScorePercent, percent);
  record.stars = Math.max(record.stars, starsAwarded);
  if (passed) {
    record.steps[5] = true;
    record.mastered = true;
  }
  record.updatedAt = new Date().toISOString();

  const store = getStore();
  store.attempts.unshift(attempt);
  if (store.attempts.length > 1000) store.attempts.length = 1000;
  store.progress.set(keyFor(studentId, chapterId), record);

  void persistDocToAppwrite('quiz_attempts', attempt.id, attempt);
  void persistDocToAppwrite('chapter_progress', `${studentId}_${chapterId}`, record);
  appendAudit({
    actorId,
    actorRole,
    action: passed ? 'quiz_mastered' : 'quiz_attempted',
    targetType: 'quiz',
    targetId: chapterId,
    detail: `${studentId} scored ${correctCount}/${questions.length} (${percent}%) on ${ch.title}`,
  });

  const nextCh = passed ? getNextChapterInSubject(chapterId) : undefined;
  return {
    ok: true,
    attempt,
    record,
    nextChapterUnlockedId: nextCh?.id,
    breakdown,
  };
}

export function grantChapterOverride(
  studentId: string,
  chapterId: string,
  grantedBy: string,
  actorRole: UserRole,
  reason: string,
): { ok: true; override: UnlockOverrideRecord } | { ok: false; status: number; error: string } {
  const ch = getClass1ChapterById(chapterId);
  if (!ch) return { ok: false, status: 404, error: 'Class 1 chapter not found.' };

  const override: UnlockOverrideRecord = {
    id: `ovr-${crypto.randomUUID().slice(0, 12)}`,
    studentId,
    chapterId,
    chapterTitle: ch.title,
    grantedBy,
    actorRole,
    reason: reason.trim().slice(0, 240) || 'Unlocked by parent/supervisor',
    createdAt: new Date().toISOString(),
  };

  getStore().overrides.set(keyFor(studentId, chapterId), override);
  void persistDocToAppwrite('unlock_overrides', override.id, override);
  appendAudit({
    actorId: grantedBy,
    actorRole,
    action: 'grant_unlock_override',
    targetType: 'override',
    targetId: chapterId,
    detail: `Unlocked "${ch.title}" for ${studentId}: ${override.reason}`,
  });

  return { ok: true, override };
}

export function revokeChapterOverride(
  studentId: string,
  chapterId: string,
  actorId: string,
  actorRole: UserRole,
): { ok: true } {
  getStore().overrides.delete(keyFor(studentId, chapterId));
  appendAudit({
    actorId,
    actorRole,
    action: 'revoke_unlock_override',
    targetType: 'override',
    targetId: chapterId,
    detail: `Revoked override for ${studentId} on ${chapterId}`,
  });
  return { ok: true };
}

export function getPersistenceMode(): 'appwrite_cloud' | 'in_memory_dev_fallback' {
  return getAppwriteCfg() ? 'appwrite_cloud' : 'in_memory_dev_fallback';
}

export function getAttemptsForStudent(studentId: string): QuizAttemptRecord[] {
  return getStore()
    .attempts.filter((a) => a.studentId === studentId)
    .slice(0, 100);
}

export function getUnitProgressSummary(studentId: string) {
  const records = getAllProgressForStudent(studentId);
  const byUnit = new Map<
    string,
    {
      unitId: string;
      subjectId: string;
      totalChapters: number;
      masteredChapters: number;
      unlockedChapters: number;
      totalStars: number;
    }
  >();
  for (const r of records) {
    const entry = byUnit.get(r.unitId) || {
      unitId: r.unitId,
      subjectId: r.subjectId,
      totalChapters: 0,
      masteredChapters: 0,
      unlockedChapters: 0,
      totalStars: 0,
    };
    entry.totalChapters += 1;
    if (r.mastered) entry.masteredChapters += 1;
    if (r.unlocked) entry.unlockedChapters += 1;
    entry.totalStars += r.stars;
    byUnit.set(r.unitId, entry);
  }
  return Array.from(byUnit.values());
}

export function getStaffAuditSnapshot(studentId?: string) {
  const store = getStore();
  const overrides = Array.from(store.overrides.values()).filter(
    (o) => !studentId || o.studentId === studentId,
  );
  const attempts = store.attempts
    .filter((a) => !studentId || a.studentId === studentId)
    .slice(0, 60);
  const auditLogs = store.auditLogs.slice(0, 100);
  return {
    overrides,
    attempts,
    auditLogs,
    lockConfig: getLockConfig(),
    persistenceMode: getPersistenceMode(),
  };
}
