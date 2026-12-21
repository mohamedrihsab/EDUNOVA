import { z } from 'zod';
import {
  filterChapters,
  filterLessons,
  filterQuestions,
  filterScertMaterials,
  filterSyllabus,
  getBoards,
  getCurriculumStats,
  getFlashcards,
  getImportJobs,
  getSubjects,
  gradeQuestionById,
  searchKnowledgeBase,
} from '../_lib/knowledgeBase.ts';
import {
  PRIMARY_SYLLABUS_DIRECTORY,
  PRIMARY_SYLLABUS_NOTICE,
  SCERT_CLASS1_RESOURCES,
  SCERT_SOURCE_NOTICE,
} from '../../src/data/curriculum.ts';

type ApiReq = {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
  params?: Record<string, string | undefined>;
};

type ApiRes = {
  status: (code: number) => ApiRes;
  json: (body: unknown) => void;
};

const DB_ID = process.env.APPWRITE_DATABASE_ID || 'edunova';
const RESOURCES_COL_ID = process.env.APPWRITE_RESOURCES_COLLECTION_ID || 'curriculum_resources';
const SYLLABUS_COL_ID = process.env.APPWRITE_SYLLABUS_COLLECTION_ID || 'syllabus_index';

const PostActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('search'),
    query: z.string().min(1).max(300),
    grade: z.number().int().min(1).max(12).optional(),
    subjectId: z.string().max(40).optional(),
    limit: z.number().int().min(1).max(40).optional(),
  }),
  z.object({
    action: z.literal('grade_question'),
    questionId: z.string().min(1).max(80),
    answer: z.string().max(500),
  }),
  z.object({
    action: z.literal('sync_appwrite'),
  }),
]);

function pickStr(val: string | string[] | undefined): string | undefined {
  if (Array.isArray(val)) return val[0];
  return val;
}

function pickInt(val: string | string[] | undefined): number | undefined {
  const s = pickStr(val);
  if (!s) return undefined;
  const n = Number.parseInt(s, 10);
  return Number.isFinite(n) ? n : undefined;
}

function safeAppwriteDocId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 36);
}

function getAppwriteConfig() {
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

async function ensureCollection(
  cfg: { endpoint: string; projectId: string; apiKey: string },
  collectionId: string,
  name: string,
  attrs: Array<{ key: string; size: number; required: boolean }>,
): Promise<string[]> {
  const errors: string[] = [];
  const colRes = await appwriteFetch(cfg, `/databases/${DB_ID}/collections/${collectionId}`);
  if (colRes.status === 404) {
    const createRes = await appwriteFetch(cfg, `/databases/${DB_ID}/collections`, {
      method: 'POST',
      body: JSON.stringify({
        collectionId,
        name,
        permissions: [],
        documentSecurity: false,
        enabled: true,
      }),
    });
    if (!createRes.ok && createRes.status !== 409) {
      throw new Error(`Failed to create collection ${collectionId} (HTTP ${createRes.status}): ${await createRes.text()}`);
    }
  } else if (!colRes.ok) {
    throw new Error(`Failed to inspect collection ${collectionId} (HTTP ${colRes.status}): ${await colRes.text()}`);
  }

  // Always check existing attributes so partially-created collections recover cleanly
  const existingAttrsRes = await appwriteFetch(cfg, `/databases/${DB_ID}/collections/${collectionId}/attributes`);
  const existingKeys = new Set<string>();
  if (existingAttrsRes.ok) {
    const json = (await existingAttrsRes.json()) as { attributes?: { key: string }[] };
    for (const a of json.attributes || []) existingKeys.add(a.key);
  }

  let createdAny = false;
  for (const attr of attrs) {
    if (existingKeys.has(attr.key)) continue;
    const attrRes = await appwriteFetch(cfg, `/databases/${DB_ID}/collections/${collectionId}/attributes/string`, {
      method: 'POST',
      body: JSON.stringify(attr),
    });
    if (!attrRes.ok && attrRes.status !== 409) {
      errors.push(`attr ${collectionId}.${attr.key} HTTP ${attrRes.status}: ${await attrRes.text()}`);
    } else {
      createdAny = true;
    }
  }

  if (createdAny || existingKeys.size < attrs.length) {
    for (let attempt = 0; attempt < 15; attempt++) {
      const statusRes = await appwriteFetch(cfg, `/databases/${DB_ID}/collections/${collectionId}/attributes`);
      if (statusRes.ok) {
        const json = (await statusRes.json()) as { attributes?: { key: string; status?: string }[] };
        const ready =
          attrs.every((a) => (json.attributes || []).some((ea) => ea.key === a.key && ea.status === 'available'));
        if (ready) break;
      }
      await new Promise((r) => setTimeout(r, 800));
    }
  }
  return errors;
}

async function upsertDoc(
  cfg: { endpoint: string; projectId: string; apiKey: string },
  collectionId: string,
  rawId: string,
  data: Record<string, string>,
): Promise<{ ok: boolean; error?: string }> {
  const docId = safeAppwriteDocId(rawId);
  const existing = await appwriteFetch(cfg, `/databases/${DB_ID}/collections/${collectionId}/documents/${docId}`);
  const writeRes =
    existing.status === 404
      ? await appwriteFetch(cfg, `/databases/${DB_ID}/collections/${collectionId}/documents`, {
          method: 'POST',
          body: JSON.stringify({ documentId: docId, data }),
        })
      : await appwriteFetch(cfg, `/databases/${DB_ID}/collections/${collectionId}/documents/${docId}`, {
          method: 'PATCH',
          body: JSON.stringify({ data }),
        });

  if (writeRes.ok) return { ok: true };
  return { ok: false, error: `${collectionId}/${docId} HTTP ${writeRes.status}: ${await writeRes.text()}` };
}

async function syncCurriculumToAppwrite() {
  const cfg = getAppwriteConfig();
  if (!cfg) {
    return {
      status: 503,
      body: {
        configured: false,
        synced: false,
        error:
          'APPWRITE_API_KEY is not configured in server secrets yet. Add APPWRITE_API_KEY (server API key with Databases scope) in Settings > Secrets or Vercel Environment Variables to seed Appwrite Cloud.',
      },
    };
  }

  // 1. Ensure database exists
  const dbRes = await appwriteFetch(cfg, `/databases/${DB_ID}`);
  if (dbRes.status === 404) {
    const createDb = await appwriteFetch(cfg, '/databases', {
      method: 'POST',
      body: JSON.stringify({ databaseId: DB_ID, name: 'EduNova AI', enabled: true }),
    });
    if (!createDb.ok && createDb.status !== 409) {
      return {
        status: 502,
        body: {
          configured: true,
          synced: false,
          error: `Could not create Appwrite database "${DB_ID}" (HTTP ${createDb.status}): ${await createDb.text()}`,
        },
      };
    }
  } else if (!dbRes.ok) {
    return {
      status: 502,
      body: {
        configured: true,
        synced: false,
        error: `Could not access Appwrite database "${DB_ID}" (HTTP ${dbRes.status}): ${await dbRes.text()}`,
      },
    };
  }

  // 2. Ensure curriculum_resources & syllabus_index collections with utf8mb4-safe sizes
  const schemaErrors: string[] = [];
  schemaErrors.push(
    ...(await ensureCollection(cfg, RESOURCES_COL_ID, 'Curriculum Resources', [
      { key: 'resourceType', size: 32, required: true },
      { key: 'grade', size: 8, required: true },
      { key: 'subject', size: 64, required: true },
      { key: 'title', size: 200, required: true },
      { key: 'sourceUrl', size: 512, required: false },
      { key: 'payload', size: 4000, required: true },
      { key: 'updatedAt', size: 64, required: true },
    ])),
  );

  schemaErrors.push(
    ...(await ensureCollection(cfg, SYLLABUS_COL_ID, 'Syllabus Index', [
      { key: 'board', size: 64, required: true },
      { key: 'grade', size: 8, required: true },
      { key: 'subject', size: 64, required: true },
      { key: 'title', size: 200, required: true },
      { key: 'payload', size: 2000, required: true },
      { key: 'updatedAt', size: 64, required: true },
    ])),
  );

  const now = new Date().toISOString();
  const sampleErrors: string[] = [...schemaErrors];

  let scertSeeded = 0;
  for (const item of SCERT_CLASS1_RESOURCES) {
    const r = await upsertDoc(cfg, RESOURCES_COL_ID, item.id, {
      resourceType: item.category === 'question_paper' ? 'scert_question_paper' : 'scert_textbook',
      grade: String(item.grade),
      subject: item.subject.slice(0, 64),
      title: item.title.slice(0, 200),
      sourceUrl: item.url.slice(0, 512),
      payload: JSON.stringify(item).slice(0, 4000),
      updatedAt: now,
    });
    if (r.ok) scertSeeded++;
    else if (r.error && sampleErrors.length < 4) sampleErrors.push(r.error);
  }

  let syllabusSeeded = 0;
  for (const entry of PRIMARY_SYLLABUS_DIRECTORY) {
    const r = await upsertDoc(cfg, SYLLABUS_COL_ID, entry.id, {
      board: entry.board.slice(0, 64),
      grade: String(entry.grade),
      subject: entry.subject.slice(0, 64),
      title: entry.title.slice(0, 200),
      payload: JSON.stringify(entry).slice(0, 2000),
      updatedAt: now,
    });
    if (r.ok) syllabusSeeded++;
    else if (r.error && sampleErrors.length < 4) sampleErrors.push(r.error);
  }

  const stats = getCurriculumStats();
  await upsertDoc(cfg, RESOURCES_COL_ID, 'dataset_summary_v1', {
    resourceType: 'dataset_summary',
    grade: '1-6',
    subject: 'All',
    title: 'EduNova Curriculum Index Summary',
    sourceUrl: 'https://samagra.kite.kerala.gov.in/',
    payload: JSON.stringify(stats).slice(0, 4000),
    updatedAt: now,
  });

  const fullyFailed = scertSeeded === 0 && syllabusSeeded === 0;
  return {
    status: fullyFailed ? 502 : 200,
    body: {
      configured: true,
      synced: !fullyFailed,
      databaseId: DB_ID,
      scert_pdfs_seeded: scertSeeded,
      scert_pdfs_total: SCERT_CLASS1_RESOURCES.length,
      syllabus_entries_seeded: syllabusSeeded,
      syllabus_entries_total: PRIMARY_SYLLABUS_DIRECTORY.length,
      ...(sampleErrors.length > 0 ? { error: sampleErrors[0], errors: sampleErrors } : {}),
      stats,
      syncedAt: now,
    },
  };
}

export default async function handler(req: ApiReq, res: ApiRes) {
  if (req.method === 'GET') {
    const resource = (req.params?.resource || pickStr(req.query?.resource) || 'stats').toLowerCase();
    const grade = pickInt(req.query?.grade);
    const subjectId = pickStr(req.query?.subjectId);
    const subject = pickStr(req.query?.subject);
    const board = pickStr(req.query?.board);
    const category = pickStr(req.query?.category);
    const chapterId = pickStr(req.query?.chapterId);
    const lessonId = pickStr(req.query?.lessonId);
    const difficulty = pickStr(req.query?.difficulty);
    const limit = pickInt(req.query?.limit);
    const q = pickStr(req.query?.q) || pickStr(req.query?.search);
    const includeAnswers = pickStr(req.query?.includeAnswers) === 'true';

    switch (resource) {
      case 'stats':
        res.status(200).json(getCurriculumStats());
        return;
      case 'boards':
        res.status(200).json({ boards: getBoards() });
        return;
      case 'subjects':
        res.status(200).json({ subjects: getSubjects() });
        return;
      case 'chapters': {
        const items = filterChapters({ grade, subjectId, search: q });
        res.status(200).json({ count: items.length, chapters: items });
        return;
      }
      case 'syllabus': {
        const items = filterSyllabus({ grade, board, subjectId, search: q });
        res.status(200).json({
          notice: PRIMARY_SYLLABUS_NOTICE,
          count: items.length,
          entries: items,
        });
        return;
      }
      case 'scert-materials':
      case 'scert': {
        const items = filterScertMaterials({ category, subject, subjectId, search: q });
        res.status(200).json({
          notice: SCERT_SOURCE_NOTICE,
          count: items.length,
          materials: items,
        });
        return;
      }
      case 'lessons': {
        const items = filterLessons({ grade, chapterId, lessonId });
        res.status(200).json({ count: items.length, lessons: items });
        return;
      }
      case 'questions': {
        const items = filterQuestions({ grade, subjectId, chapterId, difficulty, limit, includeAnswers });
        res.status(200).json({
          count: items.length,
          answers_included: includeAnswers,
          questions: items,
        });
        return;
      }
      case 'flashcards': {
        const items = getFlashcards({ subjectId, chapterId });
        res.status(200).json({ count: items.length, flashcards: items });
        return;
      }
      case 'imports': {
        const items = getImportJobs();
        res.status(200).json({ count: items.length, import_jobs: items });
        return;
      }
      case 'search': {
        const query = (q || '').trim();
        if (!query) {
          res.status(400).json({ error: 'Provide ?q=<search text>' });
          return;
        }
        const results = searchKnowledgeBase(query, { grade, subjectId, limit });
        res.status(200).json({ query, count: results.length, results });
        return;
      }
      default:
        res.status(404).json({
          error: `Unknown curriculum resource "${resource}"`,
          available_resources: [
            'stats',
            'boards',
            'subjects',
            'chapters',
            'syllabus',
            'scert-materials',
            'lessons',
            'questions',
            'flashcards',
            'imports',
            'search',
          ],
        });
        return;
    }
  }

  if (req.method === 'POST') {
    const resource = (req.params?.resource || pickStr(req.query?.resource) || '').toLowerCase();
    // Allow shorthand POST /api/v1/curriculum/search or /api/v1/curriculum/sync-appwrite
    const rawBody =
      req.body && typeof req.body === 'object' && !('action' in req.body)
        ? resource === 'search'
          ? { action: 'search', ...(req.body as Record<string, unknown>) }
          : resource === 'sync-appwrite'
            ? { action: 'sync_appwrite' }
            : resource === 'grade'
              ? { action: 'grade_question', ...(req.body as Record<string, unknown>) }
              : req.body
        : req.body;

    const parsed = PostActionSchema.safeParse(rawBody);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid curriculum action payload', details: parsed.error.flatten() });
      return;
    }

    if (parsed.data.action === 'search') {
      const results = searchKnowledgeBase(parsed.data.query, {
        grade: parsed.data.grade,
        subjectId: parsed.data.subjectId,
        limit: parsed.data.limit,
      });
      res.status(200).json({
        query: parsed.data.query,
        count: results.length,
        results,
      });
      return;
    }

    if (parsed.data.action === 'grade_question') {
      const result = gradeQuestionById(parsed.data.questionId, parsed.data.answer);
      if (!result) {
        res.status(404).json({ error: 'Question not found' });
        return;
      }
      res.status(200).json(result);
      return;
    }

    if (parsed.data.action === 'sync_appwrite') {
      try {
        const result = await syncCurriculumToAppwrite();
        res.status(result.status).json(result.body);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Appwrite curriculum sync failed';
        res.status(502).json({ configured: true, synced: false, error: message });
      }
      return;
    }
  }

  res.status(405).json({ error: 'Method not allowed' });
}
