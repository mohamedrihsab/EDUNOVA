import {
  CHAPTERS,
  CURRICULUM_EDITION_NOTICE,
  EDUCATION_BOARDS,
  INITIAL_FLASHCARDS,
  INITIAL_IMPORT_JOBS,
  PRIMARY_SYLLABUS_DIRECTORY,
  PRIMARY_SYLLABUS_NOTICE,
  SCERT_CLASS1_QUESTION_PAPERS,
  SCERT_CLASS1_RESOURCES,
  SCERT_CLASS1_TEXTBOOKS,
  SCERT_FLAT_CHAPTERS,
  SCERT_SOURCE_NOTICE,
  SUBJECTS,
  type ExtractedQuestionPaper,
  type ExtractedTextbookBook,
  type FlatExtractedChapterEntry,
  type ScertResourceItem,
  type SyllabusIndexEntry,
} from '../../src/data/curriculum.ts';
import { LESSONS } from '../../src/data/lessons.ts';
import {
  ALL_QUESTIONS,
  CORE_QUESTIONS,
  evaluateQuestionResponse,
} from '../../src/data/questions.ts';
import type { ChapterRecord, QuestionRecord, StructuredLesson } from '../../src/types/edunova.ts';

export interface CurriculumDatasetStats {
  boards_count: number;
  subjects_count: number;
  chapters_count: number;
  chapters_by_grade: Record<string, number>;
  syllabus_entries_count: number;
  syllabus_by_board: Record<string, number>;
  scert_pdfs_count: number;
  scert_textbooks_count: number;
  scert_question_papers_count: number;
  extracted_textbook_units_count: number;
  extracted_textbook_chapters_count: number;
  extracted_exam_activities_count: number;
  pdf_binaries_stored: number;
  lessons_count: number;
  questions_count: number;
  core_questions_count: number;
  flashcards_count: number;
  import_jobs_count: number;
  source_policy: string;
}

export interface SearchHit {
  id: string;
  kind: 'chapter' | 'syllabus' | 'scert_pdf' | 'lesson' | 'flashcard' | 'textbook_chapter' | 'question_paper';
  title: string;
  grade?: number;
  subject?: string;
  board?: string;
  snippet: string;
  url?: string;
  linkedChapterId?: string;
  linkedLessonId?: string;
  score: number;
  provenance: string;
}

export interface TutorGroundingResult {
  groundingStatus: 'grounded_in_curriculum_index' | 'original_general_explanation';
  promptContext: string;
  sourceReferences: string[];
  matchedChapterIds: string[];
  matchedScertUrls: string[];
}

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'that',
  'this',
  'from',
  'into',
  'what',
  'when',
  'where',
  'which',
  'how',
  'why',
  'who',
  'can',
  'you',
  'are',
  'was',
  'were',
  'will',
  'have',
  'has',
  'had',
  'does',
  'did',
  'about',
  'please',
  'explain',
  'tell',
  'show',
  'give',
  'more',
  'very',
  'make',
  'class',
]);

function tokenize(text: string): string[] {
  return (text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function scoreMatch(haystack: string, tokens: string[], boost = 1): number {
  if (tokens.length === 0) return 0;
  const lower = haystack.toLowerCase();
  let score = 0;
  for (const tok of tokens) {
    if (lower.includes(tok)) {
      score += tok.length >= 4 ? 2 : 1;
    }
  }
  return score * boost;
}

export function getCurriculumStats(): CurriculumDatasetStats {
  const chaptersByGrade: Record<string, number> = {};
  for (const ch of CHAPTERS) {
    const k = `class_${ch.grade}`;
    chaptersByGrade[k] = (chaptersByGrade[k] || 0) + 1;
  }

  const syllabusByBoard: Record<string, number> = {};
  for (const entry of PRIMARY_SYLLABUS_DIRECTORY) {
    syllabusByBoard[entry.board] = (syllabusByBoard[entry.board] || 0) + 1;
  }

  const textbooks = SCERT_CLASS1_RESOURCES.filter((r) => r.category === 'textbook').length;
  const qps = SCERT_CLASS1_RESOURCES.filter((r) => r.category === 'question_paper').length;
  const extractedUnits = SCERT_CLASS1_TEXTBOOKS.reduce((acc, b) => acc + b.units.length, 0);
  const extractedExamActivities = SCERT_CLASS1_QUESTION_PAPERS.reduce(
    (acc, qp) => acc + qp.sections.reduce((sAcc, sec) => sAcc + sec.questions.length, 0),
    0,
  );

  return {
    boards_count: EDUCATION_BOARDS.length,
    subjects_count: SUBJECTS.length,
    chapters_count: CHAPTERS.length,
    chapters_by_grade: chaptersByGrade,
    syllabus_entries_count: PRIMARY_SYLLABUS_DIRECTORY.length,
    syllabus_by_board: syllabusByBoard,
    scert_pdfs_count: SCERT_CLASS1_RESOURCES.length,
    scert_textbooks_count: textbooks,
    scert_question_papers_count: qps,
    extracted_textbook_units_count: extractedUnits,
    extracted_textbook_chapters_count: SCERT_FLAT_CHAPTERS.length,
    extracted_exam_activities_count: extractedExamActivities,
    pdf_binaries_stored: 0,
    lessons_count: LESSONS.length,
    questions_count: ALL_QUESTIONS.length,
    core_questions_count: CORE_QUESTIONS.length,
    flashcards_count: INITIAL_FLASHCARDS.length,
    import_jobs_count: INITIAL_IMPORT_JOBS.length,
    source_policy:
      `All ${SCERT_CLASS1_TEXTBOOKS.length} Kerala SCERT Class 1 textbooks (${extractedUnits} units, ${SCERT_FLAT_CHAPTERS.length} chapters) and ${SCERT_CLASS1_QUESTION_PAPERS.length} Term-I model question papers (${extractedExamActivities} activities) are converted into chapter-wise structured JSON with 0 PDF binaries stored.`,
  };
}

export function getBoards() {
  return EDUCATION_BOARDS;
}

export function getSubjects() {
  return SUBJECTS;
}

export function getFlashcards(filters: { subjectId?: string; chapterId?: string } = {}) {
  return INITIAL_FLASHCARDS.filter((f) => {
    if (filters.subjectId && f.subjectId !== filters.subjectId) return false;
    if (filters.chapterId && f.chapterId !== filters.chapterId) return false;
    return true;
  });
}

export function getImportJobs() {
  return INITIAL_IMPORT_JOBS;
}

export function filterChapters(filters: {
  grade?: number;
  subjectId?: string;
  search?: string;
} = {}): ChapterRecord[] {
  const q = (filters.search || '').trim().toLowerCase();
  return CHAPTERS.filter((ch) => {
    if (filters.grade && ch.grade !== filters.grade) return false;
    if (filters.subjectId && ch.subjectId !== filters.subjectId) return false;
    if (q) {
      const hay = [
        ch.title,
        ch.overview,
        ch.realLifeExample || '',
        ...ch.learningObjectives,
        ...ch.keyVocabulary.map((v) => `${v.term} ${v.meaning} ${v.malayalam || ''} ${v.hindi || ''}`),
        ...ch.topics.map((t) => `${t.title} ${t.summary}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function filterSyllabus(filters: {
  grade?: number;
  board?: string;
  subjectId?: string;
  search?: string;
} = {}): SyllabusIndexEntry[] {
  const q = (filters.search || '').trim().toLowerCase();
  const boardQ = (filters.board || '').trim().toLowerCase();
  return PRIMARY_SYLLABUS_DIRECTORY.filter((item) => {
    if (filters.grade && item.grade !== filters.grade) return false;
    if (boardQ && !item.board.toLowerCase().includes(boardQ)) return false;
    if (filters.subjectId && item.subjectId !== filters.subjectId) return false;
    if (q) {
      const hay = `${item.title} ${item.bookTitle} ${item.unit || ''} ${item.theme} ${item.keyOutcome} ${item.subject}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function filterScertMaterials(filters: {
  category?: string;
  subject?: string;
  subjectId?: string;
  search?: string;
} = {}): ScertResourceItem[] {
  const q = (filters.search || '').trim().toLowerCase();
  const cat = (filters.category || '').trim().toLowerCase();
  const subj = (filters.subject || '').trim().toLowerCase();
  return SCERT_CLASS1_RESOURCES.filter((item) => {
    if (cat && cat !== 'all' && item.category !== cat) return false;
    if (subj && subj !== 'all' && item.subject.toLowerCase() !== subj) return false;
    if (filters.subjectId && item.subjectId !== filters.subjectId) return false;
    if (q) {
      const hay = `${item.title} ${item.bookOrExam} ${item.subject} ${item.medium} ${item.summary} ${(item.units || []).join(' ')} ${item.filename}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function filterExtractedTextbooks(filters: {
  subject?: string;
  subjectId?: string;
  resourceId?: string;
  search?: string;
} = {}): ExtractedTextbookBook[] {
  const q = (filters.search || '').trim().toLowerCase();
  const subj = (filters.subject || '').trim().toLowerCase();
  return SCERT_CLASS1_TEXTBOOKS.filter((book) => {
    if (filters.resourceId && book.resourceId !== filters.resourceId) return false;
    if (subj && subj !== 'all' && book.subject.toLowerCase() !== subj) return false;
    if (filters.subjectId && book.subjectId !== filters.subjectId) return false;
    if (q) {
      const hay = [
        book.bookTitle,
        book.subject,
        book.medium,
        ...book.units.flatMap((u) => [
          u.unitTitle,
          u.theme,
          ...u.chapters.map((c) => `${c.title} ${c.summary} ${c.coreConcepts.join(' ')} ${c.keyVocabulary.map((v) => v.term).join(' ')}`),
        ]),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function filterExtractedChapters(filters: {
  subject?: string;
  subjectId?: string;
  resourceId?: string;
  search?: string;
} = {}): FlatExtractedChapterEntry[] {
  const q = (filters.search || '').trim().toLowerCase();
  const subj = (filters.subject || '').trim().toLowerCase();
  return SCERT_FLAT_CHAPTERS.filter((item) => {
    if (filters.resourceId && item.bookResourceId !== filters.resourceId) return false;
    if (subj && subj !== 'all' && item.subject.toLowerCase() !== subj) return false;
    if (filters.subjectId && item.subjectId !== filters.subjectId) return false;
    if (q) {
      const hay = [
        item.bookTitle,
        item.unitTitle,
        item.chapter.title,
        item.chapter.summary,
        ...item.chapter.coreConcepts,
        ...item.chapter.activities,
        ...item.chapter.keyVocabulary.map((v) => `${v.term} ${v.meaning} ${v.malayalam || ''}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function getExtractedChapterById(chapterId: string): FlatExtractedChapterEntry | null {
  return SCERT_FLAT_CHAPTERS.find((item) => item.chapter.id === chapterId) || null;
}

export function filterQuestionPapers(filters: {
  subject?: string;
  subjectId?: string;
  resourceId?: string;
  search?: string;
} = {}): ExtractedQuestionPaper[] {
  const q = (filters.search || '').trim().toLowerCase();
  const subj = (filters.subject || '').trim().toLowerCase();
  return SCERT_CLASS1_QUESTION_PAPERS.filter((qp) => {
    if (filters.resourceId && qp.resourceId !== filters.resourceId) return false;
    if (subj && subj !== 'all' && qp.subject.toLowerCase() !== subj) return false;
    if (filters.subjectId && qp.subjectId !== filters.subjectId) return false;
    if (q) {
      const hay = [
        qp.examTitle,
        qp.subject,
        ...qp.sections.flatMap((s) => [s.title, s.instructions, ...s.questions.map((qq) => qq.prompt)]),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export interface ChapterCatalogItem {
  id: string;
  grade: number;
  subjectId: string;
  subject: string;
  number: number;
  title: string;
  durationMinutes: number;
  topicsCount: number;
  vocabCount: number;
  lessonsCount: number;
  questionsCount: number;
  flashcardsCount: number;
  workedExamplesCount: number;
  syllabusLinksCount: number;
  referenceUrlsCount: number;
  estimatedPackKb: number;
  pdfStored: false;
}

export interface ChapterWisePack {
  chapter: ChapterRecord & { subjectName: string };
  syllabus_alignment: SyllabusIndexEntry[];
  lessons: StructuredLesson[];
  flashcards: typeof INITIAL_FLASHCARDS;
  questions: Array<
    QuestionRecord | Omit<QuestionRecord, 'correctOptionId' | 'correctText' | 'correctFraction' | 'correctSequence'>
  >;
  reference_urls: Array<{ title: string; category: 'textbook' | 'question_paper'; url: string }>;
  pdf_stored: false;
  payload_bytes: number;
  payload_kb: number;
}

export function getChapterWiseCatalog(filters: { grade?: number; subjectId?: string } = {}): ChapterCatalogItem[] {
  return CHAPTERS.filter((ch) => {
    if (filters.grade && ch.grade !== filters.grade) return false;
    if (filters.subjectId && ch.subjectId !== filters.subjectId) return false;
    return true;
  })
    .sort((a, b) => a.grade - b.grade || a.subjectId.localeCompare(b.subjectId) || a.number - b.number)
    .map((ch) => {
      const subject = SUBJECTS.find((s) => s.id === ch.subjectId)?.name || ch.subjectId;
      const lessonsCount = LESSONS.filter((l) => l.chapterId === ch.id).length;
      const questionsCount = ALL_QUESTIONS.filter((q) => q.chapterId === ch.id).length;
      const flashcardsCount = INITIAL_FLASHCARDS.filter((f) => f.chapterId === ch.id).length;
      const workedExamplesCount = (ch.workedExamples || []).length;
      const syllabusLinksCount = PRIMARY_SYLLABUS_DIRECTORY.filter((s) => s.linkedChapterId === ch.id).length;
      const referenceUrlsCount = SCERT_CLASS1_RESOURCES.filter((r) => r.linkedChapterId === ch.id).length;
      const packSize = Buffer.byteLength(
        JSON.stringify({
          ch,
          syllabus: PRIMARY_SYLLABUS_DIRECTORY.filter((s) => s.linkedChapterId === ch.id),
          lessonsCount,
          questionsCount,
          flashcardsCount,
          workedExamplesCount,
        }),
        'utf8',
      );
      return {
        id: ch.id,
        grade: ch.grade,
        subjectId: ch.subjectId,
        subject,
        number: ch.number,
        title: ch.title,
        durationMinutes: ch.durationMinutes,
        topicsCount: ch.topics.length,
        vocabCount: ch.keyVocabulary.length,
        lessonsCount,
        questionsCount,
        flashcardsCount,
        workedExamplesCount,
        syllabusLinksCount,
        referenceUrlsCount,
        estimatedPackKb: Number((packSize / 1024).toFixed(1)),
        pdfStored: false,
      };
    });
}

export function getChapterWisePack(
  chapterId: string,
  options: { includeAnswers?: boolean } = {},
): ChapterWisePack | null {
  const ch = CHAPTERS.find((c) => c.id === chapterId);
  if (!ch) return null;

  const subjectName = SUBJECTS.find((s) => s.id === ch.subjectId)?.name || ch.subjectId;
  const syllabus_alignment = PRIMARY_SYLLABUS_DIRECTORY.filter((s) => s.linkedChapterId === ch.id);
  const lessons = LESSONS.filter((l) => l.chapterId === ch.id);
  const flashcards = INITIAL_FLASHCARDS.filter((f) => f.chapterId === ch.id);
  const questions = filterQuestions({
    chapterId: ch.id,
    limit: 100,
    includeAnswers: options.includeAnswers,
  });
  const reference_urls = SCERT_CLASS1_RESOURCES.filter((r) => r.linkedChapterId === ch.id).map((r) => ({
    title: r.title,
    category: r.category,
    url: r.url,
  }));

  const basePack = {
    chapter: { ...ch, subjectName },
    syllabus_alignment,
    lessons,
    flashcards,
    questions,
    reference_urls,
    pdf_stored: false as const,
  };
  const payload_bytes = Buffer.byteLength(JSON.stringify(basePack), 'utf8');

  return {
    ...basePack,
    payload_bytes,
    payload_kb: Number((payload_bytes / 1024).toFixed(1)),
  };
}

export function filterLessons(filters: {
  grade?: number;
  chapterId?: string;
  lessonId?: string;
} = {}): StructuredLesson[] {
  return LESSONS.filter((l) => {
    if (filters.grade && l.grade !== filters.grade) return false;
    if (filters.chapterId && l.chapterId !== filters.chapterId) return false;
    if (filters.lessonId && l.lessonId !== filters.lessonId) return false;
    return true;
  });
}

export function filterQuestions(filters: {
  grade?: number;
  subjectId?: string;
  chapterId?: string;
  difficulty?: string;
  limit?: number;
  includeAnswers?: boolean;
} = {}): Array<QuestionRecord | Omit<QuestionRecord, 'correctOptionId' | 'correctText' | 'correctFraction' | 'correctSequence'>> {
  const matched = ALL_QUESTIONS.filter((q) => {
    if (filters.grade && q.grade !== filters.grade) return false;
    if (filters.subjectId && q.subjectId !== filters.subjectId) return false;
    if (filters.chapterId && q.chapterId !== filters.chapterId) return false;
    if (filters.difficulty && q.difficulty !== filters.difficulty) return false;
    return true;
  });
  const limit = Math.min(Math.max(filters.limit || 50, 1), 200);
  const sliced = matched.slice(0, limit);
  if (filters.includeAnswers) return sliced;
  return sliced.map((q) => {
    const {
      correctOptionId: _co,
      correctText: _ct,
      correctFraction: _cf,
      correctSequence: _cs,
      ...publicFields
    } = q;
    return publicFields;
  });
}

export function gradeQuestionById(questionId: string, answer: string) {
  const question = ALL_QUESTIONS.find((q) => q.id === questionId);
  if (!question) return null;
  const isCorrect = evaluateQuestionResponse(question, answer);
  return {
    questionId: question.id,
    isCorrect,
    awardedMarks: isCorrect ? question.marks : 0,
    maxMarks: question.marks,
    explanation: question.explanation,
    hint: question.hint,
    commonMistake: question.commonMistake,
    conceptTag: question.conceptTag,
  };
}

export function searchKnowledgeBase(
  query: string,
  filters: { grade?: number; subjectId?: string; limit?: number } = {},
): SearchHit[] {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];

  const hits: SearchHit[] = [];

  for (const ch of CHAPTERS) {
    if (filters.grade && ch.grade !== filters.grade) continue;
    if (filters.subjectId && ch.subjectId !== filters.subjectId) continue;

    const titleScore = scoreMatch(ch.title, tokens, 3.0);
    const bodyText = [
      ch.overview,
      ch.realLifeExample || '',
      ...ch.learningObjectives,
      ...ch.keyVocabulary.map((v) => `${v.term} ${v.meaning} ${v.malayalam || ''} ${v.hindi || ''}`),
      ...ch.commonMistakes,
      ...ch.topics.map((t) => `${t.title} ${t.summary}`),
    ].join(' ');
    const score = titleScore + scoreMatch(bodyText, tokens, 1.0);
    if (score > 0) {
      hits.push({
        id: ch.id,
        kind: 'chapter',
        title: ch.title,
        grade: ch.grade,
        subject: SUBJECTS.find((s) => s.id === ch.subjectId)?.name || ch.subjectId,
        snippet: ch.overview.slice(0, 220),
        linkedChapterId: ch.id,
        linkedLessonId: ch.topics.find((t) => t.lessonId)?.lessonId,
        score,
        provenance: ch.sourceLabel || CURRICULUM_EDITION_NOTICE,
      });
    }
  }

  for (const item of SCERT_FLAT_CHAPTERS) {
    if (filters.grade && item.grade !== filters.grade) continue;
    if (filters.subjectId && item.subjectId !== filters.subjectId) continue;
    const titleScore = scoreMatch(
      `${item.chapter.title} ${item.unitTitle} ${item.bookTitle}`,
      tokens,
      3.2,
    );
    const bodyText = [
      item.chapter.summary,
      ...item.chapter.learningOutcomes,
      ...item.chapter.coreConcepts,
      ...item.chapter.activities,
      ...item.chapter.keyVocabulary.map((v) => `${v.term} ${v.meaning} ${v.malayalam || ''} ${v.hindi || ''}`),
    ].join(' ');
    const score = titleScore + scoreMatch(bodyText, tokens, 1.3);
    if (score > 0) {
      hits.push({
        id: item.chapter.id,
        kind: 'textbook_chapter',
        title: `${item.bookTitle}: ${item.chapter.title} (pp. ${item.chapter.pageRange})`,
        grade: item.grade,
        subject: item.subject,
        board: 'Kerala State SCERT',
        snippet: `Unit ${item.unitNumber} (${item.unitTitle}) — ${item.chapter.summary}`.slice(0, 230),
        url: item.sourceUrl,
        linkedChapterId: item.linkedChapterId,
        linkedLessonId: item.linkedLessonId,
        score,
        provenance: `Converted chapter-wise data from ${item.bookTitle}`,
      });
    }
  }

  for (const qp of SCERT_CLASS1_QUESTION_PAPERS) {
    if (filters.grade && qp.grade !== filters.grade) continue;
    if (filters.subjectId && qp.subjectId !== filters.subjectId) continue;
    const titleScore = scoreMatch(`${qp.examTitle} ${qp.subject}`, tokens, 2.8);
    const bodyScore = scoreMatch(
      qp.sections.map((s) => `${s.title} ${s.instructions} ${s.questions.map((qq) => qq.prompt).join(' ')}`).join(' '),
      tokens,
      1.1,
    );
    const score = titleScore + bodyScore;
    if (score > 0) {
      hits.push({
        id: qp.resourceId,
        kind: 'question_paper',
        title: qp.examTitle,
        grade: qp.grade,
        subject: qp.subject,
        board: 'Kerala State SCERT',
        snippet: `${qp.sections.length} assessment sections (${qp.sections.map((s) => s.title).slice(0, 4).join(', ')})`,
        url: qp.sourceUrl,
        linkedChapterId: qp.linkedChapterId,
        score,
        provenance: 'Converted Term-I Summative Assessment Paper',
      });
    }
  }

  for (const r of SCERT_CLASS1_RESOURCES) {
    if (filters.grade && r.grade !== filters.grade) continue;
    if (filters.subjectId && r.subjectId !== filters.subjectId) continue;
    const titleScore = scoreMatch(`${r.title} ${r.bookOrExam}`, tokens, 3.0);
    const bodyScore = scoreMatch(`${r.subject} ${r.summary} ${(r.units || []).join(' ')}`, tokens, 1.2);
    const score = titleScore + bodyScore;
    if (score > 0) {
      hits.push({
        id: r.id,
        kind: 'scert_pdf',
        title: r.title,
        grade: r.grade,
        subject: r.subject,
        board: 'Kerala State SCERT',
        snippet: r.summary,
        url: r.url,
        linkedChapterId: r.linkedChapterId,
        linkedLessonId: r.linkedLessonId,
        score,
        provenance: SCERT_SOURCE_NOTICE,
      });
    }
  }

  for (const s of PRIMARY_SYLLABUS_DIRECTORY) {
    if (filters.grade && s.grade !== filters.grade) continue;
    if (filters.subjectId && s.subjectId !== filters.subjectId) continue;
    const titleScore = scoreMatch(`${s.title} ${s.bookTitle}`, tokens, 2.5);
    const bodyScore = scoreMatch(`${s.unit || ''} ${s.theme} ${s.keyOutcome} ${s.subject}`, tokens, 1.0);
    const score = titleScore + bodyScore;
    if (score > 0) {
      hits.push({
        id: s.id,
        kind: 'syllabus',
        title: `${s.bookTitle}: ${s.title}`,
        grade: s.grade,
        subject: s.subject,
        board: s.board,
        snippet: `${s.theme} — ${s.keyOutcome}`,
        linkedChapterId: s.linkedChapterId,
        linkedLessonId: s.linkedLessonId,
        score,
        provenance: PRIMARY_SYLLABUS_NOTICE,
      });
    }
  }

  for (const l of LESSONS) {
    if (filters.grade && l.grade !== filters.grade) continue;
    if (filters.subjectId && l.subjectId !== filters.subjectId) continue;
    const text = [
      l.chapter,
      l.topic,
      ...l.learningObjectives,
      ...l.blocks.map((b) => `${b.title} ${b.displayText}`),
    ].join(' ');
    const score = scoreMatch(`${l.chapter} ${l.topic}`, tokens, 2.2) + scoreMatch(text, tokens, 0.8);
    if (score > 0) {
      hits.push({
        id: l.lessonId,
        kind: 'lesson',
        title: `${l.chapter} — ${l.topic}`,
        grade: l.grade,
        subject: l.subject,
        snippet: l.blocks[0]?.displayText || l.learningObjectives.join(' · '),
        linkedChapterId: l.chapterId,
        linkedLessonId: l.lessonId,
        score,
        provenance: CURRICULUM_EDITION_NOTICE,
      });
    }
  }

  for (const f of INITIAL_FLASHCARDS) {
    if (filters.subjectId && f.subjectId !== filters.subjectId) continue;
    const score = scoreMatch(`${f.front} ${f.back} ${f.malayalam || ''}`, tokens, 1.0);
    if (score > 0) {
      hits.push({
        id: f.id,
        kind: 'flashcard',
        title: f.front,
        subject: f.subject,
        snippet: f.back,
        linkedChapterId: f.chapterId,
        score: score * 0.8,
        provenance: CURRICULUM_EDITION_NOTICE,
      });
    }
  }

  const limit = Math.min(Math.max(filters.limit || 12, 1), 40);
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}

export function retrieveTutorGrounding(input: {
  board?: string;
  grade: number;
  subject: string;
  chapter: string;
  topic: string;
  question: string;
}): TutorGroundingResult {
  const subjectMatch = SUBJECTS.find(
    (s) =>
      s.name.toLowerCase() === input.subject.toLowerCase() ||
      s.id.toLowerCase() === input.subject.toLowerCase(),
  );
  const subjectId = subjectMatch?.id;

  // 1. Direct chapter match first
  const exactChapter = CHAPTERS.find(
    (c) =>
      c.grade === input.grade &&
      (c.title.toLowerCase() === input.chapter.toLowerCase() ||
        c.title.toLowerCase().includes(input.chapter.toLowerCase())),
  );

  const combinedQuery = `${input.chapter} ${input.topic} ${input.question}`;
  const searchHits = searchKnowledgeBase(combinedQuery, {
    grade: input.grade,
    subjectId,
    limit: 6,
  });

  // Fallback cross-grade search if grade-filtered yields no hits
  const hits =
    searchHits.length > 0
      ? searchHits
      : searchKnowledgeBase(combinedQuery, { subjectId, limit: 4 });

  const matchedChapterIds: string[] = [];
  if (exactChapter) matchedChapterIds.push(exactChapter.id);
  for (const h of hits) {
    if (h.linkedChapterId && !matchedChapterIds.includes(h.linkedChapterId)) {
      matchedChapterIds.push(h.linkedChapterId);
    }
  }

  const matchedChapters = matchedChapterIds
    .slice(0, 2)
    .map((id) => CHAPTERS.find((c) => c.id === id))
    .filter((c): c is ChapterRecord => Boolean(c));

  const matchedScert = SCERT_CLASS1_RESOURCES.filter(
    (r) =>
      (input.grade === 1 && subjectId && r.subjectId === subjectId) ||
      (r.linkedChapterId && matchedChapterIds.includes(r.linkedChapterId)),
  ).slice(0, 3);

  const matchedSyllabus = PRIMARY_SYLLABUS_DIRECTORY.filter(
    (s) =>
      (s.linkedChapterId && matchedChapterIds.includes(s.linkedChapterId)) ||
      (s.grade === input.grade && subjectId && s.subjectId === subjectId),
  ).slice(0, 3);

  const matchedExtractedChapters =
    input.grade === 1
      ? filterExtractedChapters({
          subjectId,
          search: `${input.chapter} ${input.topic} ${input.question}`.trim(),
        }).slice(0, 3)
      : [];

  const matchedByChapterFallback =
    matchedExtractedChapters.length > 0
      ? matchedExtractedChapters
      : input.grade === 1
        ? SCERT_FLAT_CHAPTERS.filter(
            (item) => matchedChapterIds.includes(item.linkedChapterId) || (subjectId && item.subjectId === subjectId),
          ).slice(0, 3)
        : [];

  if (
    matchedChapters.length === 0 &&
    matchedScert.length === 0 &&
    matchedSyllabus.length === 0 &&
    matchedByChapterFallback.length === 0 &&
    hits.length === 0
  ) {
    return {
      groundingStatus: 'original_general_explanation',
      promptContext: '',
      sourceReferences: [],
      matchedChapterIds: [],
      matchedScertUrls: [],
    };
  }

  const sections: string[] = [
    'INFUSED CURRICULUM & CONVERTED TEXTBOOK KNOWLEDGE BASE (Use these verified concepts, activities, page ranges, multilingual terms, and references accurately):',
  ];
  const refs: string[] = [];

  for (const ch of matchedChapters) {
    sections.push(
      `[Chapter: Class ${ch.grade} ${ch.title}] Overview: ${ch.overview}`,
    );
    if (ch.learningObjectives.length > 0) {
      sections.push(`Objectives: ${ch.learningObjectives.slice(0, 3).join('; ')}`);
    }
    if (ch.keyVocabulary.length > 0) {
      sections.push(
        `Vocabulary: ${ch.keyVocabulary
          .slice(0, 5)
          .map(
            (v) =>
              `${v.term}${v.malayalam ? ` (ML: ${v.malayalam})` : ''}${v.hindi ? ` (HI: ${v.hindi})` : ''}: ${v.meaning}`,
          )
          .join(' | ')}`,
      );
    }
    if (ch.formulas.length > 0) {
      sections.push(`Key Rules/Formulas: ${ch.formulas.map((f) => `${f.label}: ${f.latex}`).join(' | ')}`);
    }
    if (ch.commonMistakes.length > 0) {
      sections.push(`Common Mistakes to Gently Guard Against: ${ch.commonMistakes.slice(0, 2).join('; ')}`);
    }
    if (ch.realLifeExample) {
      sections.push(`Relatable Example: ${ch.realLifeExample}`);
    }
    if (ch.workedExamples && ch.workedExamples.length > 0) {
      sections.push(
        `Worked Example: ${ch.workedExamples[0].problem} -> Answer: ${ch.workedExamples[0].answer}`,
      );
    }
    refs.push(`EduNova Curriculum: Class ${ch.grade} — ${ch.title}`);
  }

  for (const item of matchedByChapterFallback) {
    sections.push(
      `[Converted Textbook Chapter: ${item.bookTitle} · Unit ${item.unitNumber}: ${item.unitTitle} · Ch ${item.chapter.chapterNumber}: ${item.chapter.title} (pp. ${item.chapter.pageRange})] ${item.chapter.summary}`,
    );
    if (item.chapter.learningOutcomes.length > 0) {
      sections.push(`Outcomes: ${item.chapter.learningOutcomes.slice(0, 3).join('; ')}`);
    }
    if (item.chapter.activities.length > 0) {
      sections.push(`Textbook Activities: ${item.chapter.activities.slice(0, 2).join(' | ')}`);
    }
    if (item.chapter.keyVocabulary.length > 0) {
      sections.push(
        `Textbook Vocabulary: ${item.chapter.keyVocabulary
          .slice(0, 4)
          .map((v) => `${v.term}${v.malayalam ? ` (${v.malayalam})` : ''}: ${v.meaning}`)
          .join(' | ')}`,
      );
    }
    refs.push(`${item.bookTitle} — ${item.chapter.title} (pp. ${item.chapter.pageRange})`);
  }

  for (const syl of matchedSyllabus) {
    sections.push(
      `[Syllabus Index: ${syl.board} · ${syl.bookTitle}] ${syl.title} — ${syl.theme} (Outcome: ${syl.keyOutcome})`,
    );
    refs.push(`${syl.board} (${syl.bookTitle}): ${syl.title}`);
  }

  const matchedScertUrls: string[] = [];
  for (const pdf of matchedScert) {
    sections.push(
      `[Kerala SCERT Source Reference] ${pdf.title} (${pdf.category}): ${pdf.summary}${pdf.units ? ` Units: ${pdf.units.join(', ')}.` : ''} URL: ${pdf.url}`,
    );
    refs.push(`Kerala SCERT Samagra: ${pdf.title} — ${pdf.url}`);
    matchedScertUrls.push(pdf.url);
  }

  return {
    groundingStatus: 'grounded_in_curriculum_index',
    promptContext: sections.join('\n'),
    sourceReferences: Array.from(new Set(refs)).slice(0, 6),
    matchedChapterIds,
    matchedScertUrls,
  };
}
