import { z } from 'zod';
import {
  type ApiRequestLike,
  type ApiResponseLike,
  canAccessWorkspaceKey,
  getAllowedWorkspaceKeyForStudent,
  requireAuth,
} from '../_lib/auth.ts';

const DB_ID = process.env.APPWRITE_DATABASE_ID || 'edunova';
const COL_ID = process.env.APPWRITE_STATE_COLLECTION_ID || 'student_states';

const WorkspaceKeySchema = z
  .string()
  .regex(/^[a-zA-Z0-9_-]{1,36}$/, 'Invalid workspace key');

const SavePayloadSchema = z.object({
  workspaceKey: WorkspaceKeySchema.default('default_family'),
  state: z.unknown(),
});

function getConfig() {
  const endpoint = (process.env.APPWRITE_ENDPOINT || 'https://fra.cloud.appwrite.io/v1').replace(/\/+$/, '');
  const projectId = process.env.APPWRITE_PROJECT_ID || '6b28dd8200289292e784';
  const apiKey = process.env.APPWRITE_API_KEY || '';
  if (!projectId || !apiKey) return null;
  try {
    const parsed = new URL(endpoint);
    if (parsed.protocol !== 'https:' && parsed.hostname !== 'localhost') return null;
  } catch {
    return null;
  }
  return { endpoint, projectId, apiKey };
}

async function appwriteFetch(
  cfg: { endpoint: string; projectId: string; apiKey: string },
  path: string,
  init: RequestInit = {},
) {
  return fetch(`${cfg.endpoint}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-Appwrite-Project': cfg.projectId,
      'X-Appwrite-Key': cfg.apiKey,
      ...(init.headers || {}),
    },
  });
}

async function ensureSchema(cfg: { endpoint: string; projectId: string; apiKey: string }) {
  // 1. Ensure Database exists
  const dbCheck = await appwriteFetch(cfg, `/databases/${DB_ID}`);
  if (dbCheck.status === 404) {
    await appwriteFetch(cfg, '/databases', {
      method: 'POST',
      body: JSON.stringify({ databaseId: DB_ID, name: 'EduNova AI', enabled: true }),
    });
  }

  // 2. Ensure Collection exists
  const colCheck = await appwriteFetch(cfg, `/databases/${DB_ID}/collections/${COL_ID}`);
  if (colCheck.status === 404) {
    await appwriteFetch(cfg, `/databases/${DB_ID}/collections`, {
      method: 'POST',
      body: JSON.stringify({
        collectionId: COL_ID,
        name: 'Student States',
        permissions: [],
        documentSecurity: false,
        enabled: true,
      }),
    });

    // 3. Create attributes automatically
    const attrs = [
      { key: 'workspaceKey', size: 64, required: true },
      { key: 'payload', size: 100000, required: true },
      { key: 'updatedAt', size: 64, required: true },
    ];
    for (const attr of attrs) {
      await appwriteFetch(cfg, `/databases/${DB_ID}/collections/${COL_ID}/attributes/string`, {
        method: 'POST',
        body: JSON.stringify(attr),
      });
    }

    // Brief wait so newly created attributes become available on first write
    for (let attempt = 0; attempt < 10; attempt++) {
      const statusRes = await appwriteFetch(cfg, `/databases/${DB_ID}/collections/${COL_ID}/attributes`);
      if (statusRes.ok) {
        const json = (await statusRes.json()) as { attributes?: { status?: string }[] };
        const allReady =
          (json.attributes || []).length >= 3 &&
          (json.attributes || []).every((a) => a.status === 'available');
        if (allReady) break;
      }
      await new Promise((r) => setTimeout(r, 800));
    }
  }
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizePlainValue(val: unknown, depth = 0): unknown {
  if (depth > 12 || val === null || typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
    return val;
  }
  if (Array.isArray(val)) {
    return val.map((item) => sanitizePlainValue(item, depth + 1));
  }
  if (typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(k)) continue;
      out[k] = sanitizePlainValue(v, depth + 1);
    }
    return out;
  }
  return undefined;
}

function stripAuthorityFields(state: unknown): unknown {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return state;
  const copy = { ...(state as Record<string, unknown>) };
  delete copy.activeRole;
  delete copy.authUser;
  return copy;
}

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  const session = requireAuth(req, res);
  if (!session) return;

  const cfg = getConfig();
  if (!cfg) {
    res.status(503).json({
      configured: false,
      error: 'Appwrite server credentials (APPWRITE_PROJECT_ID and APPWRITE_API_KEY) are not configured yet.',
    });
    return;
  }

  try {
    await ensureSchema(cfg);

    if (req.method === 'GET') {
      const rawKey = Array.isArray(req.query?.key) ? req.query?.key[0] : req.query?.key;
      const defaultKey =
        session.role === 'student' ? getAllowedWorkspaceKeyForStudent(session.userId) : 'default_family';
      const keyResult = WorkspaceKeySchema.safeParse(rawKey || defaultKey);
      if (!keyResult.success) {
        res.status(400).json({ error: 'Invalid workspace key' });
        return;
      }
      if (!canAccessWorkspaceKey(session, keyResult.data)) {
        res.status(403).json({ error: 'You can only access your own workspace.' });
        return;
      }
      const docRes = await appwriteFetch(
        cfg,
        `/databases/${DB_ID}/collections/${COL_ID}/documents/${keyResult.data}`,
      );
      if (docRes.status === 404) {
        res.status(200).json({ configured: true, state: null });
        return;
      }
      if (!docRes.ok) {
        const txt = await docRes.text();
        res.status(502).json({ error: `Appwrite read failed: ${txt}` });
        return;
      }
      const doc = (await docRes.json()) as { payload?: string };
      res.status(200).json({
        configured: true,
        state: doc.payload ? stripAuthorityFields(sanitizePlainValue(JSON.parse(doc.payload))) : null,
      });
      return;
    }

    if (req.method === 'POST') {
      const parsed = SavePayloadSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid workspace save payload' });
        return;
      }
      if (!canAccessWorkspaceKey(session, parsed.data.workspaceKey)) {
        res.status(403).json({ error: 'You can only save to your own workspace.' });
        return;
      }
      const sanitizedState = stripAuthorityFields(sanitizePlainValue(parsed.data.state));
      const serialized = JSON.stringify(sanitizedState);
      if (serialized.length > 98000) {
        res.status(413).json({ error: 'Workspace state exceeds storage limit' });
        return;
      }
      const data = {
        workspaceKey: parsed.data.workspaceKey,
        payload: serialized,
        updatedAt: new Date().toISOString(),
      };

      const existing = await appwriteFetch(
        cfg,
        `/databases/${DB_ID}/collections/${COL_ID}/documents/${parsed.data.workspaceKey}`,
      );
      const saveRes =
        existing.status === 404
          ? await appwriteFetch(cfg, `/databases/${DB_ID}/collections/${COL_ID}/documents`, {
              method: 'POST',
              body: JSON.stringify({ documentId: parsed.data.workspaceKey, data }),
            })
          : await appwriteFetch(
              cfg,
              `/databases/${DB_ID}/collections/${COL_ID}/documents/${parsed.data.workspaceKey}`,
              {
                method: 'PATCH',
                body: JSON.stringify({ data }),
              },
            );

      if (!saveRes.ok) {
        const txt = await saveRes.text();
        res.status(502).json({ error: `Appwrite save failed: ${txt}` });
        return;
      }
      res.status(200).json({ configured: true, saved: true });
      return;
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected Appwrite error';
    res.status(502).json({ error: message });
  }
}
