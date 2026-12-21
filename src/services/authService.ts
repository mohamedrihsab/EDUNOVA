import { ID } from 'appwrite';
import { account } from '../lib/appwrite';
import { ASSETS } from '../data/curriculum';
import type { AuthSessionUser, StudentProfile, UserRole } from '../types/edunova';

export interface SignInParams {
  email: string;
  password: string;
  students?: StudentProfile[];
}

export interface SignUpParams {
  name: string;
  email: string;
  password: string;
  grade: number;
  board: string;
  medium: string;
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

function extractAuthError(err: unknown, fallback: string): string {
  if (err && typeof err === 'object' && 'message' in err && typeof err.message === 'string') {
    return err.message;
  }
  return fallback;
}

/**
 * Authenticates an existing user via Appwrite Account email/password session.
 */
export async function signIn({ email, password, students = [] }: SignInParams): Promise<AuthResult> {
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
    const appwriteUser = await account.get();
    const matchedStudent = students.find(
      (s) =>
        s.name.toLowerCase() === (appwriteUser.name || '').toLowerCase() ||
        s.preferredName.toLowerCase() === (appwriteUser.name || '').toLowerCase(),
    );

    const user: AuthSessionUser = {
      userId: appwriteUser.$id,
      name: appwriteUser.name || trimmedEmail.split('@')[0],
      email: appwriteUser.email || trimmedEmail,
      role: 'student',
      studentId: matchedStudent?.id,
      provider: 'appwrite',
      signedInAt: new Date().toISOString(),
    };
    return { ok: true, user };
  } catch (err: unknown) {
    return {
      ok: false,
      error: extractAuthError(err, 'Unable to sign in. Check your email and password.'),
    };
  }
}

/**
 * Registers a new Appwrite user and provisions a class-scoped student profile.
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
    const created = await account.get();
    const studentId = `stu-${created.$id.slice(0, 12)}`;
    const firstName = trimmedName.split(/\s+/)[0] || trimmedName;

    const newStudent: StudentProfile = {
      id: studentId,
      name: trimmedName,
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

    const user: AuthSessionUser = {
      userId: created.$id,
      name: trimmedName,
      email: created.email || trimmedEmail,
      role: 'student',
      studentId,
      provider: 'appwrite',
      signedInAt: new Date().toISOString(),
    };
    return { ok: true, user, newStudent };
  } catch (err: unknown) {
    return {
      ok: false,
      error: extractAuthError(err, 'Could not create your Appwrite account right now.'),
    };
  }
}

/**
 * Classroom profile sign-in for one-tap switching between student/educator workspace profiles.
 */
export function signInWithStudentProfile(
  student: StudentProfile,
  role: UserRole = 'student',
): AuthSessionUser {
  const emailHandle = student.preferredName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'learner';
  return {
    userId: `profile-${student.id}`,
    name: role === 'student' ? student.name : role === 'supervisor' ? 'Parent / Supervisor' : 'Curriculum Admin',
    email: `${emailHandle}@edunova.local`,
    role,
    studentId: student.id,
    provider: 'workspace_profile',
    signedInAt: new Date().toISOString(),
  };
}

/**
 * Inspects active Appwrite session if present without throwing for guest visitors.
 */
export async function getCurrentAuthSession(): Promise<AuthSessionUser | null> {
  try {
    const user = await account.get();
    return {
      userId: user.$id,
      name: user.name || user.email || 'Student',
      email: user.email || '',
      role: 'student',
      provider: 'appwrite',
      signedInAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

/**
 * Ends the active Appwrite session when signed in via Appwrite and returns cleared status.
 */
export async function signOut(provider?: 'appwrite' | 'workspace_profile'): Promise<void> {
  if (provider === 'appwrite') {
    try {
      await account.deleteSession({ sessionId: 'current' });
    } catch {
      // session may already be expired
    }
  }
}
