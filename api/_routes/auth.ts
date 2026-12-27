import { z } from 'zod';
import {
  type ApiRequestLike,
  type ApiResponseLike,
  checkLoginRateLimit,
  claimInitialRolePassword,
  clearFailedLogins,
  clearSessionCookie,
  extractBearerToken,
  getAuthConfigurationStatus,
  isHttpsRequest,
  issueSessionToken,
  recordFailedLogin,
  requireAuth,
  requireRole,
  revokeSessionToken,
  setSessionCookie,
  setSupervisorPasswordByAdmin,
  verifyAppwriteJwt,
  verifyRolePassword,
} from '../_lib/auth.ts';

const SetupSchema = z.object({
  role: z.enum(['super_admin', 'supervisor']),
  password: z.string().min(8).max(128),
  displayName: z.string().min(2).max(80).optional(),
});

const LoginSchema = z.object({
  role: z.enum(['super_admin', 'supervisor']),
  password: z.string().min(1).max(128),
});

const AppwriteSessionSchema = z.object({
  jwt: z.string().min(20).max(4096),
});

const RotateSupervisorSchema = z.object({
  password: z.string().min(8).max(128),
});

function pickStr(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

function getClientKey(req: ApiRequestLike): string {
  const fwd = req.headers?.['x-forwarded-for'];
  const raw = Array.isArray(fwd) ? fwd[0] : fwd;
  const ip = raw ? raw.split(',')[0].trim() : req.ip || 'unknown';
  return ip.slice(0, 64);
}

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  const action = (req.params?.action || pickStr(req.query?.action) || 'status').toLowerCase();

  if (req.method === 'GET') {
    if (action === 'status') {
      res.status(200).json(getAuthConfigurationStatus());
      return;
    }
    if (action === 'me') {
      const session = requireAuth(req, res);
      if (!session) return;
      const { token } = issueSessionToken({
        userId: session.userId,
        name: session.name,
        email: session.email,
        role: session.role,
        studentId: session.studentId,
        grade: session.grade,
        board: session.board,
        medium: session.medium,
        provider: session.provider,
      });
      setSessionCookie(res, token, isHttpsRequest(req));
      res.status(200).json({
        token,
        user: {
          userId: session.userId,
          name: session.name,
          email: session.email,
          role: session.role,
          studentId: session.studentId,
          grade: session.grade,
          board: session.board,
          medium: session.medium,
          provider: session.provider,
          signedInAt: new Date().toISOString(),
        },
      });
      return;
    }
    res.status(404).json({ error: 'Unknown auth endpoint' });
    return;
  }

  if (req.method === 'POST') {
    if (action === 'setup') {
      const parsed = SetupSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Choose a password of at least 8 characters.' });
        return;
      }
      const claimed = claimInitialRolePassword(parsed.data.role, parsed.data.password);
      if (!claimed.ok) {
        res.status(claimed.status).json({ error: claimed.error });
        return;
      }
      const role = parsed.data.role;
      const defaultName = role === 'super_admin' ? 'Platform Admin' : 'Parent / Supervisor';
      const { token, session } = issueSessionToken({
        userId: `${role}-primary`,
        name: parsed.data.displayName?.trim() || defaultName,
        email: `${role}@edunova.local`,
        role,
        provider: 'server_auth',
      });
      setSessionCookie(res, token, isHttpsRequest(req));
      res.status(201).json({
        token,
        user: {
          userId: session.userId,
          name: session.name,
          email: session.email,
          role: session.role,
          provider: session.provider,
          signedInAt: new Date().toISOString(),
        },
      });
      return;
    }

    if (action === 'login') {
      const parsed = LoginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Enter a valid role and password.' });
        return;
      }
      const rateKey = `${parsed.data.role}:${getClientKey(req)}`;
      const limit = checkLoginRateLimit(rateKey);
      if (!limit.allowed) {
        res.status(429).json({
          error: `Too many sign-in attempts. Try again in ${limit.retryAfterSeconds ?? 60} seconds.`,
        });
        return;
      }
      const status = getAuthConfigurationStatus();
      const configured =
        parsed.data.role === 'super_admin' ? status.adminConfigured : status.supervisorConfigured;
      if (!configured) {
        res.status(409).json({
          error: `${parsed.data.role === 'super_admin' ? 'Admin' : 'Supervisor'} password has not been set up yet. Complete first-run setup first.`,
          code: 'SETUP_REQUIRED',
        });
        return;
      }
      if (!verifyRolePassword(parsed.data.role, parsed.data.password)) {
        recordFailedLogin(rateKey);
        res.status(401).json({ error: 'Incorrect password.' });
        return;
      }
      clearFailedLogins(rateKey);
      const role = parsed.data.role;
      const { token, session } = issueSessionToken({
        userId: `${role}-primary`,
        name: role === 'super_admin' ? 'Platform Admin' : 'Parent / Supervisor',
        email: `${role}@edunova.local`,
        role,
        provider: 'server_auth',
      });
      setSessionCookie(res, token, isHttpsRequest(req));
      res.status(200).json({
        token,
        user: {
          userId: session.userId,
          name: session.name,
          email: session.email,
          role: session.role,
          provider: session.provider,
          signedInAt: new Date().toISOString(),
        },
      });
      return;
    }

    if (action === 'appwrite-session') {
      const parsed = AppwriteSessionSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Missing Appwrite session JWT.' });
        return;
      }
      const verified = await verifyAppwriteJwt(parsed.data.jwt);
      if (!verified.ok) {
        res.status(401).json({ error: verified.error });
        return;
      }
      const studentId = verified.role === 'student' ? `stu-${verified.userId.slice(0, 12)}` : undefined;
      const { token, session } = issueSessionToken({
        userId: verified.userId,
        name: verified.name,
        email: verified.email,
        role: verified.role,
        studentId,
        grade: verified.grade,
        board: verified.board,
        medium: verified.medium,
        provider: 'appwrite',
      });
      setSessionCookie(res, token, isHttpsRequest(req));
      res.status(200).json({
        token,
        user: {
          userId: session.userId,
          name: session.name,
          email: session.email,
          role: session.role,
          studentId: session.studentId,
          grade: session.grade,
          board: session.board,
          medium: session.medium,
          provider: session.provider,
          signedInAt: new Date().toISOString(),
        },
      });
      return;
    }

    if (action === 'supervisor-passcode') {
      const session = requireRole(req, res, ['super_admin']);
      if (!session) return;
      const parsed = RotateSupervisorSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Supervisor password must be at least 8 characters long.' });
        return;
      }
      const updated = setSupervisorPasswordByAdmin(parsed.data.password);
      if (!updated.ok) {
        res.status(updated.status).json({ error: updated.error });
        return;
      }
      res.status(200).json({ ok: true, message: 'Supervisor password updated.' });
      return;
    }

    if (action === 'logout') {
      const token = extractBearerToken(req.headers);
      if (token) revokeSessionToken(token);
      clearSessionCookie(res, isHttpsRequest(req));
      res.status(200).json({ ok: true });
      return;
    }

    res.status(404).json({ error: 'Unknown auth action' });
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
