import { z } from 'zod';
import {
  filterChapters,
  filterExtractedChapters,
  filterExtractedTextbooks,
  filterLessons,
  filterQuestionPapers,
  filterQuestions,
  filterScertMaterials,
  filterSyllabus,
  getBoards,
  getChapterWiseCatalog,
  getChapterWisePack,
  getCurriculumStats,
  getExtractedChapterById,
  getFlashcards,
  getImportJobs,
  getSubjects,
  gradeQuestionById,
  searchKnowledgeBase,
} from '../_lib/knowledgeBase.ts';
import {
  CHAPTERS,
  PRIMARY_SYLLABUS_DIRECTORY,
  PRIMARY_SYLLABUS_NOTICE,
  SCERT_CLASS1_RESOURCES,
  SCERT_SOURCE_NOTICE,
} from '../../src/data/curriculum.ts';
import { type ApiRequestLike, type ApiResponseLike, requireAuth } from '../_lib/auth.ts';

const DB_ID = process.env.APPWRITE_DATABASE_ID || 'edunova';
const CHAPTER_CONTENT_COL_ID = process.env.APPWRITE_CHAPTER_COLLECTION_ID || 'chapter_content';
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
    action: z.literal('chapter_pack'),
    chapterId: z.string().min(1).max(80),
    includeAnswers: z.boolean().optional(),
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

  // 2. Ensure lightweight chapter_content & syllabus_index collections (zero PDF files)
  const schemaErrors: string[] = [];
  schemaErrors.push(
    ...(await ensureCollection(cfg, CHAPTER_CONTENT_COL_ID, 'Chapter-Wise Content', [
      { key: 'grade', size: 8, required: true },
      { key: 'subjectId', size: 32, required: true },
      { key: 'title', size: 200, required: true },
      { key: 'payload', size: 6000, required: true },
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

  let chaptersSeeded = 0;
  for (const ch of CHAPTERS) {
    const compactChapter = {
      id: ch.id,
      grade: ch.grade,
      subjectId: ch.subjectId,
      number: ch.number,
      title: ch.title,
      overview: ch.overview,
      durationMinutes: ch.durationMinutes,
      learningObjectives: ch.learningObjectives,
      keyVocabulary: ch.keyVocabulary,
      formulas: ch.formulas,
      commonMistakes: ch.commonMistakes,
      topics: ch.topics,
      realLifeExample: ch.realLifeExample,
      referenceUrls: SCERT_CLASS1_RESOURCES.filter((r) => r.linkedChapterId === ch.id).map((r) => r.url),
      pdfStored: false,
    };
    const r = await upsertDoc(cfg, CHAPTER_CONTENT_COL_ID, ch.id, {
      grade: String(ch.grade),
      subjectId: ch.subjectId.slice(0, 32),
      title: ch.title.slice(0, 200),
      payload: JSON.stringify(compactChapter).slice(0, 6000),
      updatedAt: now,
    });
    if (r.ok) chaptersSeeded++;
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
  const fullyFailed = chaptersSeeded === 0 && syllabusSeeded === 0;
  return {
    status: fullyFailed ? 502 : 200,
    body: {
      configured: true,
      synced: !fullyFailed,
      databaseId: DB_ID,
      collection_mode: 'chapter_wise_lightweight_json',
      pdf_binaries_uploaded: 0,
      chapters_seeded: chaptersSeeded,
      chapters_total: CHAPTERS.length,
      syllabus_entries_seeded: syllabusSeeded,
      syllabus_entries_total: PRIMARY_SYLLABUS_DIRECTORY.length,
      ...(sampleErrors.length > 0 ? { error: sampleErrors[0], errors: sampleErrors } : {}),
      stats,
      syncedAt: now,
    },
  };
}

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  const session = requireAuth(req, res);
  if (!session) return;

  const isPrivileged = session.role === 'supervisor' || session.role === 'super_admin';
  const isAdmin = session.role === 'super_admin';
  const studentLockedGrade = session.role === 'student' && session.grade ? session.grade : undefined;

  if (req.method === 'GET') {
    const resource = (req.params?.resource || pickStr(req.query?.resource) || 'stats').toLowerCase();
    const requestedGrade = pickInt(req.query?.grade);
    if (studentLockedGrade && requestedGrade && requestedGrade !== studentLockedGrade) {
      res.status(403).json({
        error: `Students can only access curriculum for Class ${studentLockedGrade}.`,
        code: 'FORBIDDEN_GRADE',
      });
      return;
    }
    const grade = studentLockedGrade ?? requestedGrade;
    const subjectId = pickStr(req.query?.subjectId);
    const subject = pickStr(req.query?.subject);
    const board = pickStr(req.query?.board);
    const category = pickStr(req.query?.category);
    const chapterId = pickStr(req.query?.chapterId);
    const lessonId = pickStr(req.query?.lessonId);
    const difficulty = pickStr(req.query?.difficulty);
    const limit = pickInt(req.query?.limit);
    const q = pickStr(req.query?.q) || pickStr(req.query?.search);
    const requestedAnswers = pickStr(req.query?.includeAnswers) === 'true';
    if (requestedAnswers && !isPrivileged) {
      res.status(403).json({
        error: 'Answer keys are restricted to Supervisors and Admins.',
        code: 'FORBIDDEN',
      });
      return;
    }
    const includeAnswers = requestedAnswers && isPrivileged;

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
      case 'chapter-catalog': {
        const items = getChapterWiseCatalog({ grade, subjectId });
        const totalKb = Number(items.reduce((acc, c) => acc + c.estimatedPackKb, 0).toFixed(1));
        res.status(200).json({
          count: items.length,
          pdf_stored: false,
          total_estimated_kb: totalKb,
          chapters: items,
        });
        return;
      }
      case 'chapter-pack': {
        if (!chapterId) {
          res.status(400).json({ error: 'Provide ?chapterId=<chapter id>' });
          return;
        }
        const pack = getChapterWisePack(chapterId, { includeAnswers });
        if (!pack) {
          res.status(404).json({ error: `Chapter "${chapterId}" not found` });
          return;
        }
        if (studentLockedGrade && pack.chapter.grade !== studentLockedGrade) {
          res.status(403).json({
            error: `This chapter belongs to Class ${pack.chapter.grade}. Students can only access Class ${studentLockedGrade}.`,
            code: 'FORBIDDEN_GRADE',
          });
          return;
        }
        res.status(200).json(pack);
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
          notice: `${SCERT_SOURCE_NOTICE} No PDF binaries are stored in EduNova.`,
          pdf_stored: false,
          count: items.length,
          materials: items,
        });
        return;
      }
      case 'textbooks': {
        const resourceId = pickStr(req.query?.resourceId);
        const books = filterExtractedTextbooks({ subject, subjectId, resourceId, search: q });
        res.status(200).json({
          pdf_stored: false,
          books_count: books.length,
          units_count: books.reduce((acc, b) => acc + b.units.length, 0),
          chapters_count: books.reduce((acc, b) => acc + b.units.reduce((ua, u) => ua + u.chapters.length, 0), 0),
          textbooks: books,
        });
        return;
      }
      case 'textbook-chapters': {
        const resourceId = pickStr(req.query?.resourceId);
        const items = filterExtractedChapters({ subject, subjectId, resourceId, search: q });
        res.status(200).json({
          pdf_stored: false,
          count: items.length,
          chapters: items,
        });
        return;
      }
      case 'textbook-chapter': {
        if (!chapterId) {
          res.status(400).json({ error: 'Provide ?chapterId=<extracted chapter id>' });
          return;
        }
        const entry = getExtractedChapterById(chapterId);
        if (!entry) {
          res.status(404).json({ error: `Extracted textbook chapter "${chapterId}" not found` });
          return;
        }
        res.status(200).json({ pdf_stored: false, entry });
        return;
      }
      case 'question-papers': {
        const resourceId = pickStr(req.query?.resourceId);
        const papers = filterQuestionPapers({ subject, subjectId, resourceId, search: q });
        res.status(200).json({
          pdf_stored: false,
          count: papers.length,
          question_papers: papers,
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
        if (!isAdmin) {
          res.status(403).json({
            error: 'Curriculum import jobs are restricted to Super Admin.',
            code: 'FORBIDDEN',
          });
          return;
        }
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
            'chapter-catalog',
            'chapter-pack',
            'chapters',
            'syllabus',
            'scert-materials',
            'textbooks',
            'textbook-chapters',
            'textbook-chapter',
            'question-papers',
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
    // Allow shorthand POST /api/v1/curriculum/search, /chapter-pack, or /sync-appwrite
    const rawBody =
      req.body && typeof req.body === 'object' && !('action' in req.body)
        ? resource === 'search'
          ? { action: 'search', ...(req.body as Record<string, unknown>) }
          : resource === 'chapter-pack'
            ? { action: 'chapter_pack', ...(req.body as Record<string, unknown>) }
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
      if (studentLockedGrade && parsed.data.grade && parsed.data.grade !== studentLockedGrade) {
        res.status(403).json({
          error: `Students can only search curriculum for Class ${studentLockedGrade}.`,
          code: 'FORBIDDEN_GRADE',
        });
        return;
      }
      const results = searchKnowledgeBase(parsed.data.query, {
        grade: studentLockedGrade ?? parsed.data.grade,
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

    if (parsed.data.action === 'chapter_pack') {
      if (parsed.data.includeAnswers && !isPrivileged) {
        res.status(403).json({
          error: 'Answer keys are restricted to Supervisors and Admins.',
          code: 'FORBIDDEN',
        });
        return;
      }
      const pack = getChapterWisePack(parsed.data.chapterId, {
        includeAnswers: Boolean(parsed.data.includeAnswers && isPrivileged),
      });
      if (!pack) {
        res.status(404).json({ error: `Chapter "${parsed.data.chapterId}" not found` });
        return;
      }
      if (studentLockedGrade && pack.chapter.grade !== studentLockedGrade) {
        res.status(403).json({
          error: `This chapter belongs to Class ${pack.chapter.grade}. Students can only access Class ${studentLockedGrade}.`,
          code: 'FORBIDDEN_GRADE',
        });
        return;
      }
      res.status(200).json(pack);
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
      if (!isAdmin) {
        res.status(403).json({
          error: 'Only Super Admin can sync curriculum packs to Appwrite.',
          code: 'FORBIDDEN',
        });
        return;
      }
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
