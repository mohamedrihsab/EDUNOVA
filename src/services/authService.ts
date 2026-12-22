import { ID } from 'appwrite';
import { account } from '../lib/appwrite';
import { ASSETS } from '../data/curriculum';
import type { AuthSessionUser, StudentProfile } from '../types/edunova';

export interface SignInParams {
  email: string;
  password: string;
}

export interface SignUpParams {
  name: string;
  email: string;
  password: string;
  grade: number;
  board: string;
  medium: string;
}

export interface AuthConfigStatus {
  adminConfigured: boolean;
  supervisorConfigured: boolean;
  needsAdminSetup: boolean;
  needsSupervisorSetup: boolean;
  adminSource: 'env' | 'claimed' | 'unconfigured';
  supervisorSource: 'env' | 'claimed' | 'unconfigured';
}

export type AuthResult =
  | {
      ok: true;
      user: AuthSessionUser;
      newStudent?: StudentProfile;
    }
  | {
      ok: false;
      error: string;
    };

// Hold server-verified Bearer token strictly in memory (never in localStorage or sessionStorage).
let memoryBearerToken: string | null = null;

export function getAuthToken(): string | null {
  return memoryBearerToken;
}

export function setAuthToken(token: string | null): void {
  memoryBearerToken = token;
}

export function getAuthHeaders(): Record<string, string> {
  return memoryBearerToken ? { Authorization: `Bearer ${memoryBearerToken}` } : {};
}

function extractError(err: unknown, fallback: string): string {
  if (err && typeof err === 'object' && 'message' in err && typeof err.message === 'string') {
    return err.message;
  }
  return fallback;
}

async function readJsonSafe<T>(resp: Response): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  const text = await resp.text();
  if (!text) {
    return { ok: false, error: `Empty server response (HTTP ${resp.status}).` };
  }
  try {
    return { ok: true, data: JSON.parse(text) as T };
  } catch {
    const clean = text.replace(/\s+/g, ' ').trim().slice(0, 140);
    return { ok: false, error: `Server returned an unexpected response (HTTP ${resp.status}): ${clean}` };
  }
}

function buildStudentProfileFromUser(
  user: AuthSessionUser,
  overrides?: { grade?: number; board?: string; medium?: string },
): StudentProfile {
  const grade = overrides?.grade ?? user.grade ?? 6;
  const board = overrides?.board ?? user.board ?? 'Kerala State SCERT';
  const medium = overrides?.medium ?? user.medium ?? 'English Medium';
  const firstName = user.name.trim().split(/\s+/)[0] || user.name;
  return {
    id: user.studentId || `stu-${user.userId.slice(0, 12)}`,
    name: user.name,
    preferredName: firstName,
    grade,
    board,
    medium,
    avatarUrl: grade >= 6 ? ASSETS.studentAarav : '',
    points: 100,
    dailyGoalMinutes: grade <= 2 ? 25 : grade === 3 ? 35 : 45,
    voiceEnabled: true,
    aiChatEnabled: true,
    breakReminderMinutes: grade <= 2 ? 15 : 25,
  };
}

async function exchangeAppwriteJwtForSession(): Promise<AuthResult> {
  try {
    const jwtRes = await account.createJWT();
    if (!jwtRes?.jwt) {
      return { ok: false, error: 'Could not obtain a verified Appwrite session token.' };
    }
    const resp = await fetch('/api/v1/auth?action=appwrite-session', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jwt: jwtRes.jwt }),
    });
    const parsed = await readJsonSafe<{ token?: string; user?: AuthSessionUser; error?: string }>(resp);
    if (!parsed.ok) {
      return { ok: false, error: parsed.error };
    }
    const json = parsed.data;
    if (!resp.ok || !json.token || !json.user) {
      return { ok: false, error: json.error || 'Server could not verify your Appwrite session.' };
    }
    setAuthToken(json.token);
    return { ok: true, user: json.user };
  } catch (err: unknown) {
    return { ok: false, error: extractError(err, 'Unable to verify Appwrite session.') };
  }
}

export async function fetchAuthStatus(): Promise<AuthConfigStatus | null> {
  try {
    const resp = await fetch('/api/v1/auth?action=status');
    if (!resp.ok) return null;
    const parsed = await readJsonSafe<AuthConfigStatus>(resp);
    return parsed.ok ? parsed.data : null;
  } catch {
    return null;
  }
}

/**
 * First-run setup for Admin or Supervisor password (permanently locks once claimed or env-configured).
 */
export async function setupRolePassword(params: {
  role: 'super_admin' | 'supervisor';
  password: string;
  displayName?: string;
}): Promise<AuthResult> {
  if (!params.password || params.password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters long.' };
  }
  try {
    const resp = await fetch('/api/v1/auth?action=setup', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const parsed = await readJsonSafe<{ token?: string; user?: AuthSessionUser; error?: string }>(resp);
    if (!parsed.ok) {
      return { ok: false, error: parsed.error };
    }
    const json = parsed.data;
    if (!resp.ok || !json.token || !json.user) {
      return { ok: false, error: json.error || 'Could not complete role setup.' };
    }
    setAuthToken(json.token);
    return { ok: true, user: json.user };
  } catch (err: unknown) {
    return { ok: false, error: extractError(err, 'Network error during role setup.') };
  }
}

/**
 * Server-verified password login for Admin or Supervisor.
 */
export async function loginWithRolePassword(params: {
  role: 'super_admin' | 'supervisor';
  password: string;
}): Promise<AuthResult> {
  if (!params.password) {
    return { ok: false, error: 'Please enter the password.' };
  }
  try {
    const resp = await fetch('/api/v1/auth?action=login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const parsed = await readJsonSafe<{ token?: string; user?: AuthSessionUser; error?: string }>(resp);
    if (!parsed.ok) {
      return { ok: false, error: parsed.error };
    }
    const json = parsed.data;
    if (!resp.ok || !json.token || !json.user) {
      return { ok: false, error: json.error || 'Incorrect password.' };
    }
    setAuthToken(json.token);
    return { ok: true, user: json.user };
  } catch (err: unknown) {
    return { ok: false, error: extractError(err, 'Unable to sign in right now.') };
  }
}

/**
 * Allows an authenticated Super Admin to set or rotate the Supervisor password.
 */
export async function updateSupervisorPasscode(
  password: string,
): Promise<{ ok: true; message: string } | { ok: false; error: string }> {
  try {
    const resp = await fetch('/api/v1/auth?action=supervisor-passcode', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ password }),
    });
    const parsed = await readJsonSafe<{ message?: string; error?: string }>(resp);
    if (!parsed.ok) {
      return { ok: false, error: parsed.error };
    }
    const json = parsed.data;
    if (!resp.ok) {
      return { ok: false, error: json.error || `HTTP ${resp.status}` };
    }
    return { ok: true, message: json.message || 'Supervisor password updated.' };
  } catch (err: unknown) {
    return { ok: false, error: extractError(err, 'Network error updating password.') };
  }
}

/**
 * Authenticates an existing user via Appwrite Account email/password and verifies via server JWT exchange.
 */
export async function signIn({ email, password }: SignInParams): Promise<AuthResult> {
  const trimmedEmail = email.trim();
  if (!trimmedEmail || !trimmedEmail.includes('@')) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (!password || password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters.' };
  }

  try {
    await account.createEmailPasswordSession({
      email: trimmedEmail,
      password,
    });
    const exchanged = await exchangeAppwriteJwtForSession();
    if (!exchanged.ok) return exchanged;

    const studentProfile =
      exchanged.user.role === 'student' ? buildStudentProfileFromUser(exchanged.user) : undefined;
    return { ok: true, user: exchanged.user, newStudent: studentProfile };
  } catch (err: unknown) {
    return {
      ok: false,
      error: extractError(err, 'Unable to sign in. Check your email and password.'),
    };
  }
}

/**
 * Registers a new Appwrite user with least-privilege student role and class preferences.
 */
export async function signUp({
  name,
  email,
  password,
  grade,
  board,
  medium,
}: SignUpParams): Promise<AuthResult> {
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  if (trimmedName.length < 2) {
    return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
  }
  if (!trimmedEmail || !trimmedEmail.includes('@')) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (!password || password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters.' };
  }

  try {
    await account.create({
      userId: ID.unique(),
      email: trimmedEmail,
      password,
      name: trimmedName,
    });
    await account.createEmailPasswordSession({
      email: trimmedEmail,
      password,
    });
    try {
      await account.updatePrefs({ prefs: { grade, board, medium } });
    } catch {
      // prefs update is best-effort
    }

    const exchanged = await exchangeAppwriteJwtForSession();
    if (!exchanged.ok) return exchanged;

    const newStudent = buildStudentProfileFromUser(exchanged.user, { grade, board, medium });
    return { ok: true, user: exchanged.user, newStudent };
  } catch (err: unknown) {
    return {
      ok: false,
      error: extractError(err, 'Could not create your Appwrite account right now.'),
    };
  }
}

/**
 * Restores an existing authenticated session on startup/refresh:
 * 1) Checks the server's first-party HttpOnly session cookie via /api/v1/auth?action=me (covers both staff & students).
 * 2) Falls back to an active Appwrite account session -> JWT exchange.
 */
export async function restoreCurrentAuthSession(): Promise<AuthSessionUser | null> {
  try {
    const resp = await fetch('/api/v1/auth?action=me', {
      method: 'GET',
      credentials: 'same-origin',
      headers: { ...getAuthHeaders() },
    });
    if (resp.ok) {
      const parsed = await readJsonSafe<{ token?: string; user?: AuthSessionUser }>(resp);
      if (parsed.ok && parsed.data.user) {
        if (parsed.data.token) setAuthToken(parsed.data.token);
        return parsed.data.user;
      }
    }
  } catch {
    // ignore and try Appwrite fallback below
  }

  try {
    await account.get();
    const exchanged = await exchangeAppwriteJwtForSession();
    return exchanged.ok ? exchanged.user : null;
  } catch {
    return null;
  }
}

let refreshSessionPromise: Promise<boolean> | null = null;

export async function refreshAuthSessionOnce(): Promise<boolean> {
  if (!refreshSessionPromise) {
    refreshSessionPromise = restoreCurrentAuthSession()
      .then((user) => Boolean(user))
      .catch(() => false)
      .finally(() => {
        refreshSessionPromise = null;
      });
  }
  return refreshSessionPromise;
}

/**
 * Shared authenticated fetch wrapper: sends HttpOnly cookie + in-memory Bearer token,
 * silently refreshes once on 401, and triggers edunova:auth-expired only when genuinely logged out.
 */
export async function authedApiFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const buildInit = (): RequestInit => ({
    ...init,
    credentials: 'same-origin',
    headers: {
      ...(init.headers as Record<string, string> | undefined),
      ...getAuthHeaders(),
    },
  });

  const res = await fetch(url, buildInit());
  if (res.status !== 401) return res;

  const refreshed = await refreshAuthSessionOnce();
  if (refreshed) {
    const retryRes = await fetch(url, buildInit());
    if (retryRes.status !== 401) return retryRes;
  }

  setAuthToken(null);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('edunova:auth-expired'));
  }
  return res;
}

/**
 * Signs out on both the backend session revocation list and Appwrite (when applicable).
 */
export async function signOut(provider?: 'appwrite' | 'server_auth'): Promise<void> {
  const token = getAuthToken();
  try {
    await fetch('/api/v1/auth?action=logout', {
      method: 'POST',
      credentials: 'same-origin',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  } catch {
    // ignore network errors during logout
  }
  setAuthToken(null);
  if (provider === 'appwrite') {
    try {
      await account.deleteSession({ sessionId: 'current' });
    } catch {
      // session may already be expired
    }
  }
}
