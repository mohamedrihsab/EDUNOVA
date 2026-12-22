import crypto from 'node:crypto';
import type { UserRole } from '../../src/types/edunova.ts';

export type ApiHeaders = Record<string, string | string[] | undefined>;

export interface ApiRequestLike {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  params?: Record<string, string | undefined>;
  body?: unknown;
  headers?: ApiHeaders;
  ip?: string;
}

export interface ApiResponseLike {
  status: (code: number) => ApiResponseLike;
  json: (body: unknown) => void;
  setHeader?: (name: string, value: string) => unknown;
}

export interface VerifiedSession {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  studentId?: string;
  grade?: number;
  board?: string;
  medium?: string;
  provider: 'appwrite' | 'server_auth';
  tokenId: string;
  exp: number;
}

interface StoredHash {
  salt: string;
  hash: string;
  claimedAt: string;
}

interface RoleStore {
  adminHash: StoredHash | null;
  supervisorHash: StoredHash | null;
  revokedTokens: Map<string, number>;
  loginAttempts: Map<string, { count: number; resetAt: number }>;
  sessionSecret: string;
}

const GLOBAL_KEY = '__edunova_auth_store_v1__';

function deriveStableSessionSecret(): string {
  const explicit = (process.env.SESSION_SECRET || '').trim();
  if (explicit) return explicit;
  const seedParts = [
    process.env.APPWRITE_API_KEY || '',
    process.env.ADMIN_PASSCODE || '',
    process.env.SUPERVISOR_PASSCODE || '',
    process.env.GEMINI_API_KEY || '',
    process.env.APPWRITE_PROJECT_ID || '',
  ]
    .map((s) => s.trim())
    .filter(Boolean);
  if (seedParts.length > 0) {
    return crypto
      .createHmac('sha256', 'edunova-ai-session-derivation-v1')
      .update(seedParts.join('|'))
      .digest('hex');
  }
  return crypto.randomBytes(32).toString('hex');
}

function getStore(): RoleStore {
  const g = globalThis as unknown as Record<string, RoleStore | undefined>;
  if (!g[GLOBAL_KEY]) {
    g[GLOBAL_KEY] = {
      adminHash: null,
      supervisorHash: null,
      revokedTokens: new Map(),
      loginAttempts: new Map(),
      sessionSecret: deriveStableSessionSecret(),
    };
  }
  return g[GLOBAL_KEY]!;
}

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const LOGIN_WINDOW_MS = 1000 * 60 * 10; // 10 minutes
const MAX_LOGIN_ATTEMPTS = 12;

export const ROLE_RANK: Record<UserRole, number> = {
  student: 1,
  supervisor: 2,
  super_admin: 3,
};

function getAppwriteEndpoint(): string {
  return (process.env.APPWRITE_ENDPOINT || 'https://fra.cloud.appwrite.io/v1').replace(/\/+$/, '');
}

function getAppwriteProjectId(): string {
  return process.env.APPWRITE_PROJECT_ID || '6b28dd8200289292e784';
}

function getEnvPasscode(role: 'super_admin' | 'supervisor'): string {
  const raw =
    role === 'super_admin' ? process.env.ADMIN_PASSCODE || '' : process.env.SUPERVISOR_PASSCODE || '';
  return raw.trim();
}

function getEmailAllowlist(envName: 'ADMIN_EMAILS' | 'SUPERVISOR_EMAILS'): Set<string> {
  const raw = (process.env[envName] || '').trim();
  if (!raw) return new Set();
  return new Set(
    raw
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );
}

function hashPassword(password: string): StoredHash {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived, claimedAt: new Date().toISOString() };
}

function verifyPasswordHash(password: string, stored: StoredHash): boolean {
  try {
    const derived = crypto.scryptSync(password, stored.salt, 64);
    const expected = Buffer.from(stored.hash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function safeEqualText(a: string, b: string): boolean {
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64').toString('utf8');
}

function signPayload(encodedPayload: string): string {
  const secret = getStore().sessionSecret;
  return base64UrlEncode(crypto.createHmac('sha256', secret).update(encodedPayload).digest());
}

function purgeExpired() {
  const store = getStore();
  const now = Date.now();
  for (const [jti, exp] of store.revokedTokens.entries()) {
    if (exp <= now) store.revokedTokens.delete(jti);
  }
  for (const [key, entry] of store.loginAttempts.entries()) {
    if (entry.resetAt <= now) store.loginAttempts.delete(key);
  }
}

export function checkLoginRateLimit(key: string): { allowed: boolean; retryAfterSeconds?: number } {
  purgeExpired();
  const store = getStore();
  const now = Date.now();
  const current = store.loginAttempts.get(key);
  if (!current || current.resetAt <= now) {
    return { allowed: true };
  }
  if (current.count >= MAX_LOGIN_ATTEMPTS) {
    return { allowed: false, retryAfterSeconds: Math.ceil((current.resetAt - now) / 1000) };
  }
  return { allowed: true };
}

export function recordFailedLogin(key: string): void {
  const store = getStore();
  const now = Date.now();
  const current = store.loginAttempts.get(key);
  if (!current || current.resetAt <= now) {
    store.loginAttempts.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    store.loginAttempts.set(key, { count: current.count + 1, resetAt: current.resetAt });
  }
}

export function clearFailedLogins(key: string): void {
  getStore().loginAttempts.delete(key);
}

export function getAuthConfigurationStatus() {
  const store = getStore();
  const adminEnvSet = Boolean(getEnvPasscode('super_admin'));
  const supervisorEnvSet = Boolean(getEnvPasscode('supervisor'));
  return {
    adminConfigured: adminEnvSet || Boolean(store.adminHash),
    supervisorConfigured: supervisorEnvSet || Boolean(store.supervisorHash),
    needsAdminSetup: !adminEnvSet && !store.adminHash,
    needsSupervisorSetup: !supervisorEnvSet && !store.supervisorHash,
    adminSource: adminEnvSet ? 'env' : store.adminHash ? 'claimed' : 'unconfigured',
    supervisorSource: supervisorEnvSet ? 'env' : store.supervisorHash ? 'claimed' : 'unconfigured',
  };
}

/**
 * One-time first-run password claim for preview/initial setup.
 * Permanently locks once claimed or whenever the matching env passcode is configured.
 */
export function claimInitialRolePassword(
  role: 'super_admin' | 'supervisor',
  password: string,
): { ok: true } | { ok: false; status: number; error: string } {
  const envPass = getEnvPasscode(role);
  if (envPass) {
    return {
      ok: false,
      status: 409,
      error: `${role === 'super_admin' ? 'Admin' : 'Supervisor'} passcode is already configured via server secrets.`,
    };
  }
  const store = getStore();
  if (role === 'super_admin' && store.adminHash) {
    return {
      ok: false,
      status: 409,
      error: 'Admin password has already been claimed. Please sign in instead.',
    };
  }
  if (role === 'supervisor' && store.supervisorHash) {
    return {
      ok: false,
      status: 409,
      error: 'Supervisor password has already been claimed. Please sign in or ask Admin to rotate it.',
    };
  }
  if (password.length < 8) {
    return { ok: false, status: 400, error: 'Password must be at least 8 characters long.' };
  }

  const hashed = hashPassword(password);
  if (role === 'super_admin') store.adminHash = hashed;
  else store.supervisorHash = hashed;
  return { ok: true };
}

/**
 * Allows an authenticated super_admin to set or rotate the supervisor password.
 */
export function setSupervisorPasswordByAdmin(
  password: string,
): { ok: true } | { ok: false; status: number; error: string } {
  if (getEnvPasscode('supervisor')) {
    return {
      ok: false,
      status: 409,
      error: 'SUPERVISOR_PASSCODE is managed in server environment secrets. Update it there to rotate.',
    };
  }
  if (password.length < 8) {
    return { ok: false, status: 400, error: 'Supervisor password must be at least 8 characters long.' };
  }
  getStore().supervisorHash = hashPassword(password);
  return { ok: true };
}

/**
 * Verifies password for super_admin or supervisor. Env passcode always takes precedence.
 */
export function verifyRolePassword(role: 'super_admin' | 'supervisor', password: string): boolean {
  const envPass = getEnvPasscode(role);
  if (envPass) {
    return safeEqualText(password, envPass);
  }
  const store = getStore();
  const stored = role === 'super_admin' ? store.adminHash : store.supervisorHash;
  if (!stored) return false;
  return verifyPasswordHash(password, stored);
}

export function issueSessionToken(params: {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  studentId?: string;
  grade?: number;
  board?: string;
  medium?: string;
  provider: 'appwrite' | 'server_auth';
}): { token: string; session: VerifiedSession } {
  const now = Date.now();
  const session: VerifiedSession = {
    userId: params.userId,
    name: params.name,
    email: params.email,
    role: params.role,
    ...(params.studentId ? { studentId: params.studentId } : {}),
    ...(params.grade ? { grade: params.grade } : {}),
    ...(params.board ? { board: params.board } : {}),
    ...(params.medium ? { medium: params.medium } : {}),
    provider: params.provider,
    tokenId: crypto.randomBytes(16).toString('hex'),
    exp: now + TOKEN_TTL_MS,
  };
  const encoded = base64UrlEncode(JSON.stringify(session));
  const sig = signPayload(encoded);
  return { token: `${encoded}.${sig}`, session };
}

export function revokeSessionToken(token: string): void {
  const session = verifyBearerToken(token);
  if (!session) return;
  getStore().revokedTokens.set(session.tokenId, session.exp);
}

export const SESSION_COOKIE_NAME = 'edunova_session';

function parseCookies(headers?: ApiHeaders): Record<string, string> {
  if (!headers) return {};
  const raw = headers.cookie ?? headers.Cookie;
  const headerStr = Array.isArray(raw) ? raw.join('; ') : raw;
  if (!headerStr || typeof headerStr !== 'string') return {};
  const out: Record<string, string> = {};
  for (const part of headerStr.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) {
      try {
        out[k] = decodeURIComponent(v);
      } catch {
        out[k] = v;
      }
    }
  }
  return out;
}

export function isHttpsRequest(req: ApiRequestLike): boolean {
  const xfProto = req.headers?.['x-forwarded-proto'];
  const proto = Array.isArray(xfProto) ? xfProto[0] : xfProto;
  if (typeof proto === 'string' && proto.toLowerCase().includes('https')) return true;
  const origin = req.headers?.origin || req.headers?.referer;
  const originStr = Array.isArray(origin) ? origin[0] : origin;
  return typeof originStr === 'string' && originStr.startsWith('https://');
}

export function setSessionCookie(res: ApiResponseLike, token: string, secure: boolean): void {
  const maxAgeSec = Math.floor(TOKEN_TTL_MS / 1000);
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${maxAgeSec}`,
    secure ? 'SameSite=None; Secure' : 'SameSite=Lax',
  ];
  res.setHeader?.('Set-Cookie', attrs.join('; '));
}

export function clearSessionCookie(res: ApiResponseLike, secure: boolean): void {
  const attrs = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
    secure ? 'SameSite=None; Secure' : 'SameSite=Lax',
  ];
  res.setHeader?.('Set-Cookie', attrs.join('; '));
}

export function extractBearerToken(headers?: ApiHeaders): string | null {
  if (!headers) return null;
  const raw = headers.authorization ?? headers.Authorization;
  const val = Array.isArray(raw) ? raw[0] : raw;
  if (val && typeof val === 'string') {
    const m = val.match(/^Bearer\s+(.+)$/i);
    if (m) return m[1].trim();
  }
  const cookies = parseCookies(headers);
  const cookieToken = cookies[SESSION_COOKIE_NAME];
  return cookieToken && cookieToken.includes('.') ? cookieToken.trim() : null;
}

export function verifyBearerToken(token: string | null): VerifiedSession | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = signPayload(encoded);
  if (!safeEqualText(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(base64UrlDecode(encoded)) as VerifiedSession;
    if (!parsed || typeof parsed.userId !== 'string' || typeof parsed.role !== 'string') return null;
    if (typeof parsed.exp !== 'number' || parsed.exp <= Date.now()) return null;
    if (!['student', 'supervisor', 'super_admin'].includes(parsed.role)) return null;
    if (getStore().revokedTokens.has(parsed.tokenId)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function requireAuth(req: ApiRequestLike, res: ApiResponseLike): VerifiedSession | null {
  const token = extractBearerToken(req.headers);
  const session = verifyBearerToken(token);
  if (!session) {
    res.status(401).json({
      error: 'Authentication required. Please sign in to access this resource.',
      code: 'AUTH_REQUIRED',
    });
    return null;
  }
  return session;
}

export function requireRole(
  req: ApiRequestLike,
  res: ApiResponseLike,
  allowedRoles: UserRole[],
): VerifiedSession | null {
  const session = requireAuth(req, res);
  if (!session) return null;
  if (!allowedRoles.includes(session.role)) {
    res.status(403).json({
      error: 'You do not have permission to access this resource.',
      code: 'FORBIDDEN',
    });
    return null;
  }
  return session;
}

export function getAllowedWorkspaceKeyForStudent(userId: string): string {
  const safe = userId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 28);
  return `usr_${safe}`;
}

export function canAccessWorkspaceKey(session: VerifiedSession, key: string): boolean {
  if (session.role === 'super_admin') return true;
  if (session.role === 'supervisor') {
    return key === 'default_family' || key.startsWith('usr_') || key.startsWith('fam_');
  }
  return key === getAllowedWorkspaceKeyForStudent(session.userId);
}

/**
 * Independently verifies an Appwrite client JWT directly with Appwrite /account.
 * Assigns privileged roles strictly from server allowlists or Appwrite labels — never from client claims.
 */
export async function verifyAppwriteJwt(jwt: string): Promise<
  | {
      ok: true;
      userId: string;
      name: string;
      email: string;
      role: UserRole;
      grade?: number;
      board?: string;
      medium?: string;
    }
  | { ok: false; error: string }
> {
  const endpoint = getAppwriteEndpoint();
  const projectId = getAppwriteProjectId();
  try {
    const parsedEndpoint = new URL(endpoint);
    if (parsedEndpoint.protocol !== 'https:' && parsedEndpoint.hostname !== 'localhost') {
      return { ok: false, error: 'Invalid Appwrite endpoint configuration.' };
    }
  } catch {
    return { ok: false, error: 'Invalid Appwrite endpoint configuration.' };
  }

  try {
    const resp = await fetch(`${endpoint}/account`, {
      method: 'GET',
      headers: {
        'X-Appwrite-Project': projectId,
        'X-Appwrite-JWT': jwt,
      },
    });
    if (!resp.ok) {
      return { ok: false, error: 'Invalid or expired Appwrite session token.' };
    }
    const acct = (await resp.json()) as {
      $id?: string;
      name?: string;
      email?: string;
      labels?: string[];
      prefs?: Record<string, unknown>;
    };
    if (!acct.$id) {
      return { ok: false, error: 'Appwrite account response missing user ID.' };
    }

    const email = (acct.email || '').trim().toLowerCase();
    const labels = Array.isArray(acct.labels) ? acct.labels.map((l) => String(l).toLowerCase()) : [];
    const adminEmails = getEmailAllowlist('ADMIN_EMAILS');
    const supervisorEmails = getEmailAllowlist('SUPERVISOR_EMAILS');

    let role: UserRole = 'student';
    if (adminEmails.has(email) || labels.includes('admin') || labels.includes('super_admin')) {
      role = 'super_admin';
    } else if (supervisorEmails.has(email) || labels.includes('supervisor') || labels.includes('teacher')) {
      role = 'supervisor';
    }

    const prefs = acct.prefs && typeof acct.prefs === 'object' ? acct.prefs : {};
    const rawGrade = Number(prefs.grade);
    const grade = [1, 2, 3, 6].includes(rawGrade) ? rawGrade : undefined;
    const board = typeof prefs.board === 'string' ? prefs.board.slice(0, 64) : undefined;
    const medium = typeof prefs.medium === 'string' ? prefs.medium.slice(0, 64) : undefined;

    return {
      ok: true,
      userId: acct.$id,
      name: (acct.name || email.split('@')[0] || 'Student').slice(0, 100),
      email,
      role,
      grade,
      board,
      medium,
    };
  } catch {
    return { ok: false, error: 'Could not verify Appwrite session right now.' };
  }
}
