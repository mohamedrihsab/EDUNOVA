import { getAuthHeaders } from './authService';
import type {
  ChapterProgressRecord,
  Class1AuditLogEntry,
  Class1LockConfig,
  QuizAttemptRecord,
  UnlockOverrideRecord,
} from '../../api/_lib/class1ProgressStore';

export interface Class1QuizQuestionDTO {
  id: string;
  chapterId: string;
  unitId: string;
  type: 'single_choice';
  prompt: string;
  audioPrompt: string;
  options: { id: string; text: string }[];
  hint: string;
  correctOptionId?: string;
  explanation?: string;
}

export interface QuizSubmitResult {
  attempt: QuizAttemptRecord;
  record: ChapterProgressRecord;
  nextChapterUnlockedId?: string;
  breakdown: { questionId: string; isCorrect: boolean; correctOptionId: string; explanation: string }[];
}

async function readJsonSafe<T>(res: Response): Promise<T & { error?: string }> {
  const text = await res.text();
  try {
    return JSON.parse(text) as T & { error?: string };
  } catch {
    throw new Error(text.slice(0, 120) || `HTTP ${res.status}`);
  }
}

export async function fetchClass1Progress(studentId?: string): Promise<{
  studentId: string;
  masteryPassPercent: number;
  lockConfig: Class1LockConfig;
  progress: ChapterProgressRecord[];
}> {
  const qs = new URLSearchParams({ action: 'progress' });
  if (studentId) qs.set('studentId', studentId);
  const res = await fetch(`/api/v1/class1?${qs.toString()}`, {
    headers: { ...getAuthHeaders() },
  });
  const data = await readJsonSafe<{
    studentId: string;
    masteryPassPercent: number;
    lockConfig: Class1LockConfig;
    progress: ChapterProgressRecord[];
  }>(res);
  if (!res.ok) throw new Error(data.error || 'Failed to load Class 1 progress.');
  return data;
}

export async function fetchClass1Quiz(
  chapterId: string,
  studentId?: string,
): Promise<Class1QuizQuestionDTO[]> {
  const qs = new URLSearchParams({ action: 'quiz', chapterId });
  if (studentId) qs.set('studentId', studentId);
  const res = await fetch(`/api/v1/class1?${qs.toString()}`, {
    headers: { ...getAuthHeaders() },
  });
  const data = await readJsonSafe<{ questions: Class1QuizQuestionDTO[] }>(res);
  if (!res.ok) throw new Error(data.error || 'Could not load quiz questions.');
  return data.questions || [];
}

export async function markClass1StepDone(
  chapterId: string,
  step: 1 | 2 | 3 | 4,
  studentId?: string,
): Promise<ChapterProgressRecord> {
  const res = await fetch('/api/v1/class1', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ action: 'complete_step', chapterId, step, studentId }),
  });
  const data = await readJsonSafe<{ record: ChapterProgressRecord }>(res);
  if (!res.ok) throw new Error(data.error || 'Could not save step progress.');
  return data.record;
}

export async function submitClass1QuizAttempt(
  chapterId: string,
  responses: Record<string, string>,
  durationSec: number,
  studentId?: string,
): Promise<QuizSubmitResult> {
  const res = await fetch('/api/v1/class1', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ action: 'submit_quiz', chapterId, responses, durationSec, studentId }),
  });
  const data = await readJsonSafe<QuizSubmitResult>(res);
  if (!res.ok) throw new Error(data.error || 'Could not grade quiz.');
  return data;
}

export async function grantClass1Override(
  studentId: string,
  chapterId: string,
  reason: string,
): Promise<UnlockOverrideRecord> {
  const res = await fetch('/api/v1/class1', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ action: 'grant_override', studentId, chapterId, reason }),
  });
  const data = await readJsonSafe<{ override: UnlockOverrideRecord }>(res);
  if (!res.ok) throw new Error(data.error || 'Could not unlock chapter.');
  return data.override;
}

export async function revokeClass1Override(studentId: string, chapterId: string): Promise<void> {
  const res = await fetch('/api/v1/class1', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ action: 'revoke_override', studentId, chapterId }),
  });
  const data = await readJsonSafe<{ ok: boolean }>(res);
  if (!res.ok) throw new Error(data.error || 'Could not revoke override.');
}

export async function fetchClass1Audit(studentId?: string): Promise<{
  overrides: UnlockOverrideRecord[];
  attempts: QuizAttemptRecord[];
  auditLogs: Class1AuditLogEntry[];
  lockConfig: Class1LockConfig;
}> {
  const qs = new URLSearchParams({ action: 'audit' });
  if (studentId) qs.set('studentId', studentId);
  const res = await fetch(`/api/v1/class1?${qs.toString()}`, {
    headers: { ...getAuthHeaders() },
  });
  const data = await readJsonSafe<{
    overrides: UnlockOverrideRecord[];
    attempts: QuizAttemptRecord[];
    auditLogs: Class1AuditLogEntry[];
    lockConfig: Class1LockConfig;
  }>(res);
  if (!res.ok) throw new Error(data.error || 'Could not load audit trail.');
  return data;
}

export async function updateClass1LockConfig(
  patch: Partial<Pick<Class1LockConfig, 'unitLocksEnabled' | 'stepLocksEnabled' | 'masteryPassPercent'>>,
): Promise<Class1LockConfig> {
  const res = await fetch('/api/v1/class1', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ action: 'update_lock_config', ...patch }),
  });
  const data = await readJsonSafe<{ lockConfig: Class1LockConfig }>(res);
  if (!res.ok) throw new Error(data.error || 'Could not update lock settings.');
  return data.lockConfig;
}
