import {
  getAuthHeaders,
  restoreCurrentAuthSession,
  setAuthToken,
} from './authService';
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
  lockConfig?: Class1LockConfig;
  persistenceMode?: 'appwrite_cloud' | 'in_memory_dev_fallback';
}

let refreshInFlight: Promise<boolean> | null = null;

async function tryRefreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = restoreCurrentAuthSession()
      .then((user) => Boolean(user))
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

async function authedFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const buildInit = (): RequestInit => ({
    ...init,
    headers: {
      ...(init.headers as Record<string, string> | undefined),
      ...getAuthHeaders(),
    },
  });

  const res = await fetch(url, buildInit());
  if (res.status !== 401) return res;

  const refreshed = await tryRefreshSession();
  if (refreshed) {
    return fetch(url, buildInit());
  }

  setAuthToken(null);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('edunova:auth-expired'));
  }
  return res;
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
  persistenceMode?: 'appwrite_cloud' | 'in_memory_dev_fallback';
  progress: ChapterProgressRecord[];
}> {
  const qs = new URLSearchParams();
  if (studentId) qs.set('studentId', studentId);
  const url = qs.toString() ? `/api/v1/progress?${qs.toString()}` : '/api/v1/progress';
  const res = await authedFetch(url);
  const data = await readJsonSafe<{
    studentId: string;
    masteryPassPercent: number;
    lockConfig: Class1LockConfig;
    persistenceMode?: 'appwrite_cloud' | 'in_memory_dev_fallback';
    progress: ChapterProgressRecord[];
  }>(res);
  if (!res.ok) throw new Error(data.error || 'Failed to load Class 1 progress.');
  return data;
}

export async function fetchClass1Quiz(
  chapterId: string,
  studentId?: string,
): Promise<Class1QuizQuestionDTO[]> {
  const qs = new URLSearchParams({ chapterId });
  if (studentId) qs.set('studentId', studentId);
  const res = await authedFetch(`/api/v1/assessments?${qs.toString()}`);
  const data = await readJsonSafe<{ questions: Class1QuizQuestionDTO[] }>(res);
  if (!res.ok) throw new Error(data.error || 'Could not load quiz questions.');
  return data.questions || [];
}

export async function markClass1StepDone(
  chapterId: string,
  step: 1 | 2 | 3 | 4,
  studentId?: string,
): Promise<ChapterProgressRecord> {
  const res = await authedFetch('/api/v1/progress/step', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chapterId, step, ...(studentId ? { studentId } : {}) }),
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
  const res = await authedFetch('/api/v1/assessments/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chapterId, responses, durationSec, ...(studentId ? { studentId } : {}) }),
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
  const res = await authedFetch('/api/v1/overrides', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'grant', studentId, chapterId, reason }),
  });
  const data = await readJsonSafe<{ override: UnlockOverrideRecord }>(res);
  if (!res.ok) throw new Error(data.error || 'Could not unlock chapter.');
  return data.override;
}

export async function revokeClass1Override(studentId: string, chapterId: string): Promise<void> {
  const qs = new URLSearchParams({ studentId, chapterId });
  const res = await authedFetch(`/api/v1/overrides?${qs.toString()}`, {
    method: 'DELETE',
  });
  const data = await readJsonSafe<{ ok: boolean }>(res);
  if (!res.ok) throw new Error(data.error || 'Could not revoke override.');
}

export async function fetchClass1Audit(studentId?: string): Promise<{
  overrides: UnlockOverrideRecord[];
  attempts: QuizAttemptRecord[];
  auditLogs: Class1AuditLogEntry[];
  lockConfig: Class1LockConfig;
  persistenceMode?: 'appwrite_cloud' | 'in_memory_dev_fallback';
}> {
  const qs = new URLSearchParams();
  if (studentId) qs.set('studentId', studentId);
  const url = qs.toString() ? `/api/v1/overrides?${qs.toString()}` : '/api/v1/overrides';
  const res = await authedFetch(url);
  const data = await readJsonSafe<{
    overrides: UnlockOverrideRecord[];
    attempts: QuizAttemptRecord[];
    auditLogs: Class1AuditLogEntry[];
    lockConfig: Class1LockConfig;
    persistenceMode?: 'appwrite_cloud' | 'in_memory_dev_fallback';
  }>(res);
  if (!res.ok) throw new Error(data.error || 'Could not load audit trail.');
  return data;
}

export async function updateClass1LockConfig(
  patch: Partial<Pick<Class1LockConfig, 'unitLocksEnabled' | 'stepLocksEnabled' | 'masteryPassPercent'>>,
): Promise<Class1LockConfig> {
  const res = await authedFetch('/api/v1/overrides/policy', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'policy', ...patch }),
  });
  const data = await readJsonSafe<{ lockConfig: Class1LockConfig }>(res);
  if (!res.ok) throw new Error(data.error || 'Could not update lock settings.');
  return data.lockConfig;
}
