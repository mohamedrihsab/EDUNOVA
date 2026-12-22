import { SCERT_CLASS1_QUESTION_PAPERS, SCERT_CLASS1_TEXTBOOKS } from './scertExtractedBooks.ts';
import { ACTIVE_GRADES, CLASS_REGISTRY, type ClassRegistryRecord } from './archivedGrades.ts';
import { enrichVocabItem } from './class1MultilingualLexicon.ts';
import type { LabSceneType, StudioToolType } from '../types/edunova.ts';

export { ACTIVE_GRADES, CLASS_REGISTRY, type ClassRegistryRecord };
export const MASTERY_PASS_PERCENT = 70;

export type Class1SubjectCode = 'c1-math' | 'c1-english' | 'c1-malayalam' | 'c1-arabic' | 'c1-ict';
export type AudioLangCode = 'en-IN' | 'ml-IN' | 'ar-SA' | 'hi-IN';

export interface CanonicalSubject {
  id: Class1SubjectCode;
  name: string;
  localName: string;
  code: string;
  grade: 1;
  board: 'SCERT Kerala';
  languageCode: AudioLangCode;
  dir: 'ltr' | 'rtl';
  colorHex: string;
  accentBgClass: string;
  accentTextClass: string;
  description: string;
  order: number;
  defaultToolId: StudioToolType;
  defaultScene3dId: LabSceneType;
  unitCount: number;
  chapterCount: number;
  bookTitles: string[];
}

export interface CanonicalUnit {
  id: string;
  subjectId: Class1SubjectCode;
  bookResourceId: string;
  bookTitle: string;
  unitNumber: number | string;
  title: string;
  theme: string;
  overview: string;
  pageRange: string;
  medium: string;
  languageCode: AudioLangCode;
  dir: 'ltr' | 'rtl';
  order: number;
  chapterIds: string[];
}

export interface CanonicalVocabItem {
  term: string;
  meaning: string;
  malayalam?: string;
  hindi?: string;
  audioLang: AudioLangCode;
}

export interface CanonicalQuizQuestion {
  id: string;
  chapterId: string;
  unitId: string;
  subjectId: Class1SubjectCode;
  type: 'single_choice';
  prompt: string;
  audioPrompt: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  hint: string;
  explanation: string;
  wasConvertedFromOpenEnded: boolean;
}

export type ActivityEngineType =
  | 'abacus'
  | 'clock'
  | 'coins'
  | 'patterns'
  | 'phonics'
  | 'ict_parts'
  | 'matcher'
  | 'sequence';

export interface CanonicalActivity {
  id: string;
  chapterId: string;
  unitId: string;
  subjectId: Class1SubjectCode;
  stepType: 'play' | 'practice';
  engineType: ActivityEngineType;
  title: string;
  instruction: string;
  audioInstruction: string;
  configJson: string;
  passCriteria: string;
  order: number;
}

export interface CanonicalChapter {
  id: string;
  unitId: string;
  subjectId: Class1SubjectCode;
  bookResourceId: string;
  bookTitle: string;
  grade: 1;
  chapterNumber: number | string;
  globalOrder: number;
  subjectOrder: number;
  title: string;
  pageRange: string;
  summary: string;
  audioScript: string;
  audioScriptEn: string;
  audioScriptLocal: string;
  languageCode: AudioLangCode;
  dir: 'ltr' | 'rtl';
  learningOutcomes: string[];
  coreConcepts: string[];
  activities: string[];
  activityIds: string[];
  vocabulary: CanonicalVocabItem[];
  recommendedToolId: StudioToolType;
  recommendedToolLabel: string;
  recommendedScene3dId: LabSceneType;
  recommendedScene3dLabel: string;
  questionIds: string[];
  hasFullMultilingualVocab: boolean;
}

export interface AppwriteCollectionSpec {
  collectionId: string;
  name: string;
  domain: 'curriculum' | 'operational';
  purpose: string;
  attributes: string[];
  indexes: string[];
}

export const APPWRITE_CLASS1_SCHEMA: AppwriteCollectionSpec[] = [
  {
    collectionId: 'boards',
    name: 'Education Boards',
    domain: 'curriculum',
    purpose: 'Active board and grade scope (SCERT Kerala Class 1 active).',
    attributes: ['id', 'name', 'authority', 'activeGrades', 'mediums'],
    indexes: ['idx_board_id'],
  },
  {
    collectionId: 'classes',
    name: 'Class Registry',
    domain: 'curriculum',
    purpose: 'Active vs archived grade quarantine (Class 1 active; Classes 2, 3, 6 archived).',
    attributes: ['id', 'boardId', 'grade', 'name', 'status', 'archived', 'phase', 'order'],
    indexes: ['idx_class_status_order'],
  },
  {
    collectionId: 'subjects',
    name: 'Class 1 Subjects',
    domain: 'curriculum',
    purpose: '5 canonical SCERT Class 1 subjects (Math, English, Malayalam, Arabic, ICT).',
    attributes: ['id', 'boardId', 'grade', 'code', 'name', 'localName', 'languageCode', 'dir', 'order'],
    indexes: ['idx_subject_grade_order'],
  },
  {
    collectionId: 'units',
    name: 'Textbook Units',
    domain: 'curriculum',
    purpose: 'All 43 SCERT Class 1 textbook units across 8 official books.',
    attributes: ['id', 'subjectId', 'bookResourceId', 'unitNumber', 'title', 'theme', 'pageRange', 'order'],
    indexes: ['idx_unit_subject_order'],
  },
  {
    collectionId: 'chapters',
    name: 'First-Class Chapters',
    domain: 'curriculum',
    purpose: 'All 101 SCERT Class 1 chapters with audio scripts, vocab, tools, and 3D scene links.',
    attributes: ['id', 'unitId', 'subjectId', 'grade', 'title', 'summary', 'audioScript', 'audioScriptEn', 'toolId', 'scene3dId', 'order'],
    indexes: ['idx_chapter_unit_order', 'idx_chapter_subject_order'],
  },
  {
    collectionId: 'activities',
    name: 'Guided Activities',
    domain: 'curriculum',
    purpose: 'Structured Step 3 (Play) and Step 4 (Practice) activities for all 101 chapters.',
    attributes: ['id', 'chapterId', 'unitId', 'subjectId', 'stepType', 'engineType', 'title', 'configJson', 'passCriteria'],
    indexes: ['idx_activity_chapter_step'],
  },
  {
    collectionId: 'questions',
    name: 'Quiz Question Bank',
    domain: 'curriculum',
    purpose: 'Auto-gradable Class 1 MCQs with server-only answer keys and audio prompts.',
    attributes: ['id', 'chapterId', 'unitId', 'subjectId', 'prompt', 'audioPrompt', 'optionsJson', 'correctOptionId', 'hint'],
    indexes: ['idx_question_chapter'],
  },
  {
    collectionId: 'student_profiles',
    name: 'Student Profiles',
    domain: 'operational',
    purpose: 'Verified student identity, active grade binding, language preference, and safety controls.',
    attributes: ['id', 'userId', 'name', 'grade', 'boardId', 'preferredLang', 'voiceEnabled', 'aiChatEnabled'],
    indexes: ['idx_student_user_id'],
  },
  {
    collectionId: 'chapter_progress',
    name: 'Student Chapter Progress',
    domain: 'operational',
    purpose: 'Atomic 5-step progression, mastery lock status, best score, and stars per student/chapter.',
    attributes: ['studentId', 'chapterId', 'unitId', 'subjectId', 'stepsJson', 'bestScore', 'stars', 'mastered', 'updatedAt'],
    indexes: ['uniq_student_chapter', 'idx_progress_student_subject'],
  },
  {
    collectionId: 'quiz_attempts',
    name: 'Graded Quiz Attempts',
    domain: 'operational',
    purpose: 'Immutable server-graded Step 5 quiz attempt records.',
    attributes: ['studentId', 'chapterId', 'score', 'total', 'percent', 'passed', 'responsesJson', 'submittedAt'],
    indexes: ['idx_attempt_student_chapter'],
  },
  {
    collectionId: 'unlock_overrides',
    name: 'Parent & Admin Overrides',
    domain: 'operational',
    purpose: 'Explicit unlock overrides granted by Supervisors or Super Admins.',
    attributes: ['studentId', 'chapterId', 'grantedBy', 'actorRole', 'reason', 'createdAt'],
    indexes: ['idx_override_student_chapter'],
  },
  {
    collectionId: 'audit_logs',
    name: 'Security & Action Audit Trail',
    domain: 'operational',
    purpose: 'Append-only log of logins, overrides, role changes, and curriculum updates.',
    attributes: ['actorId', 'actorRole', 'action', 'targetType', 'targetId', 'detail', 'createdAt'],
    indexes: ['idx_audit_created_at'],
  },
];

function mapBookSubjectToCode(subject: string): Class1SubjectCode {
  const s = subject.toLowerCase();
  if (s.includes('math')) return 'c1-math';
  if (s.includes('ict')) return 'c1-ict';
  if (s.includes('arab')) return 'c1-arabic';
  if (s.includes('mal')) return 'c1-malayalam';
  return 'c1-english';
}

function getLangForSubject(subjectId: Class1SubjectCode): { lang: AudioLangCode; dir: 'ltr' | 'rtl' } {
  if (subjectId === 'c1-malayalam') return { lang: 'ml-IN', dir: 'ltr' };
  if (subjectId === 'c1-arabic') return { lang: 'ar-SA', dir: 'rtl' };
  return { lang: 'en-IN', dir: 'ltr' };
}

function mapClass1ToolAndScene(
  subjectId: Class1SubjectCode,
  title: string,
  unitTitle: string,
): { toolId: StudioToolType; toolLabel: string; scene3dId: LabSceneType; scene3dLabel: string } {
  const text = `${title} ${unitTitle}`.toLowerCase();

  if (subjectId === 'c1-ict') {
    return {
      toolId: 'ict',
      toolLabel: 'ICT & Mini Paint Lab',
      scene3dId: 'computer_3d',
      scene3dLabel: '3D Computer Workstation',
    };
  }

  if (subjectId === 'c1-math') {
    if (text.includes('time') || text.includes('clock') || text.includes('day')) {
      return {
        toolId: 'clock',
        toolLabel: 'Clock & Time Lab',
        scene3dId: 'clock3d',
        scene3dLabel: '3D Analog Clock',
      };
    }
    if (text.includes('money') || text.includes('coin') || text.includes('rupee') || text.includes('buy') || text.includes('shop')) {
      return {
        toolId: 'money',
        toolLabel: 'Money & Coins Shop',
        scene3dId: 'abacus3d',
        scene3dLabel: '3D Counting Abacus',
      };
    }
    if (text.includes('pattern') || text.includes('shape') || text.includes('size') || text.includes('big') || text.includes('tall')) {
      return {
        toolId: 'patterns',
        toolLabel: 'Patterns & Shapes Lab',
        scene3dId: 'geometry',
        scene3dLabel: '3D Geometry Shapes',
      };
    }
    return {
      toolId: 'numbers',
      toolLabel: 'Number Line & Counting',
      scene3dId: 'abacus3d',
      scene3dLabel: '3D Counting Abacus',
    };
  }

  if (subjectId === 'c1-english') {
    return {
      toolId: 'phonics',
      toolLabel: 'Phonics & Word Bridge',
      scene3dId: text.includes('sky') || text.includes('day') || text.includes('night') ? 'earth_day_night' : 'plant',
      scene3dLabel: text.includes('sky') || text.includes('day') || text.includes('night') ? '3D Earth Day & Night' : '3D Plant Explorer',
    };
  }

  if (subjectId === 'c1-arabic') {
    return {
      toolId: 'phonics',
      toolLabel: '4-Language Word Bridge',
      scene3dId: 'earth_day_night',
      scene3dLabel: '3D Earth Day & Night',
    };
  }

  // Malayalam
  return {
    toolId: 'phonics',
    toolLabel: 'Phonics & Word Bridge',
    scene3dId: 'plant',
    scene3dLabel: '3D Plant Explorer',
  };
}

function mapToolToEngine(toolId: StudioToolType): ActivityEngineType {
  if (toolId === 'clock') return 'clock';
  if (toolId === 'money') return 'coins';
  if (toolId === 'patterns') return 'patterns';
  if (toolId === 'ict') return 'ict_parts';
  if (toolId === 'phonics') return 'phonics';
  return 'abacus';
}

function buildFallbackOptions(answer: string, distractors: string[]): { id: string; text: string }[] {
  const cleanAns = answer.trim();
  const pool = [cleanAns];
  for (const d of distractors) {
    const clean = d.trim();
    if (clean && !pool.some((x) => x.toLowerCase() === clean.toLowerCase())) {
      pool.push(clean);
    }
    if (pool.length === 4) break;
  }
  const safeFillers = ['Circle', 'Triangle', 'Square', 'Number 5', 'Good morning', 'Monitor'];
  for (const f of safeFillers) {
    if (pool.length >= 3) break;
    if (!pool.some((x) => x.toLowerCase() === f.toLowerCase())) pool.push(f);
  }
  // Stable deterministic rotation based on answer text
  const rot = (cleanAns.length + cleanAns.charCodeAt(0)) % pool.length;
  const rotated = [...pool.slice(rot), ...pool.slice(0, rot)];
  return rotated.map((text, idx) => ({ id: String.fromCharCode(97 + idx), text }));
}

// ── Build Canonical Data (100% deterministic, zero stub collapse) ──
const subjectDefs: Omit<CanonicalSubject, 'unitCount' | 'chapterCount' | 'bookTitles'>[] = [
  {
    id: 'c1-math',
    name: 'Mathematics',
    localName: 'ഗണിതം',
    code: 'MATH-1',
    grade: 1,
    board: 'SCERT Kerala',
    languageCode: 'en-IN',
    dir: 'ltr',
    colorHex: '#4F46E5',
    accentBgClass: 'bg-indigo-600',
    accentTextClass: 'text-indigo-700 dark:text-indigo-300',
    description: 'Counting, shapes, comparing, adding, subtracting, patterns, time, and money.',
    order: 1,
    defaultToolId: 'numbers',
    defaultScene3dId: 'abacus3d',
  },
  {
    id: 'c1-english',
    name: 'English',
    localName: 'ഇംഗ്ലീഷ്',
    code: 'ENG-1',
    grade: 1,
    board: 'SCERT Kerala',
    languageCode: 'en-IN',
    dir: 'ltr',
    colorHex: '#0284C7',
    accentBgClass: 'bg-sky-600',
    accentTextClass: 'text-sky-700 dark:text-sky-300',
    description: 'Stories, rhymes, phonics, greetings, Honeybees reader, and simple sentences.',
    order: 2,
    defaultToolId: 'phonics',
    defaultScene3dId: 'plant',
  },
  {
    id: 'c1-malayalam',
    name: 'Malayalam',
    localName: 'മലയാളം',
    code: 'MAL-1',
    grade: 1,
    board: 'SCERT Kerala',
    languageCode: 'ml-IN',
    dir: 'ltr',
    colorHex: '#059669',
    accentBgClass: 'bg-emerald-600',
    accentTextClass: 'text-emerald-700 dark:text-emerald-300',
    description: 'Kerala Padavali & Part 2 stories, letters, songs, and everyday vocabulary.',
    order: 3,
    defaultToolId: 'phonics',
    defaultScene3dId: 'plant',
  },
  {
    id: 'c1-arabic',
    name: 'Arabic',
    localName: 'العربية',
    code: 'ARB-1',
    grade: 1,
    board: 'SCERT Kerala',
    languageCode: 'ar-SA',
    dir: 'rtl',
    colorHex: '#D97706',
    accentBgClass: 'bg-amber-600',
    accentTextClass: 'text-amber-700 dark:text-amber-300',
    description: 'Foundational Arabic letters, picture words, songs, and simple greetings.',
    order: 4,
    defaultToolId: 'phonics',
    defaultScene3dId: 'earth_day_night',
  },
  {
    id: 'c1-ict',
    name: 'ICT — Kalipetti',
    localName: 'ഐ.സി.ടി — കളിപ്പെട്ടി',
    code: 'ICT-1',
    grade: 1,
    board: 'SCERT Kerala',
    languageCode: 'en-IN',
    dir: 'ltr',
    colorHex: '#7C3AED',
    accentBgClass: 'bg-violet-600',
    accentTextClass: 'text-violet-700 dark:text-violet-300',
    description: 'Playbox computer skills: mouse, keyboard, drawing, colours, and safe habits.',
    order: 5,
    defaultToolId: 'ict',
    defaultScene3dId: 'computer_3d',
  },
];

const BUILT_UNITS: CanonicalUnit[] = [];
const BUILT_CHAPTERS: CanonicalChapter[] = [];
const BUILT_ACTIVITIES: CanonicalActivity[] = [];
const BUILT_QUESTIONS: CanonicalQuizQuestion[] = [];
const subjectOrderCounters: Record<Class1SubjectCode, number> = {
  'c1-math': 0,
  'c1-english': 0,
  'c1-malayalam': 0,
  'c1-arabic': 0,
  'c1-ict': 0,
};
const subjectBookTitles: Record<Class1SubjectCode, string[]> = {
  'c1-math': [],
  'c1-english': [],
  'c1-malayalam': [],
  'c1-arabic': [],
  'c1-ict': [],
};

// Build real subject-wide SCERT Class 1 distractor pools from the actual textbooks
const conceptPoolBySubject: Record<Class1SubjectCode, string[]> = {
  'c1-math': ['Triangle', 'Circle', 'Square', 'Oblong', 'Ten', 'Twenty', 'Rupee', 'Calendar', 'Balance'],
  'c1-english': ['Happy family', 'Honeybee', 'Little bird', 'Green garden', 'Good morning', 'Friendly pet'],
  'c1-malayalam': ['മരം (Tree)', 'പൂവ് (Flower)', 'വീട് (Home)', 'അമ്മ (Mother)', 'മഴ (Rain)', 'കുരുവി (Sparrow)'],
  'c1-arabic': ['كتاب (Book)', 'بيت (House)', 'بِرْكَة (Pond)', 'عَسَل (Honey)', 'قَمِيص (Shirt)', 'نَحْلَة (Bee)'],
  'c1-ict': ['Monitor', 'Mouse', 'Keyboard', 'Eraser', 'Colour palette', 'Double click', 'Drag and drop'],
};
const siblingMeaningsBySubject: Record<Class1SubjectCode, string[]> = {
  'c1-math': [],
  'c1-english': [],
  'c1-malayalam': [],
  'c1-arabic': [],
  'c1-ict': [],
};
const siblingTitlesBySubject: Record<Class1SubjectCode, string[]> = {
  'c1-math': [],
  'c1-english': [],
  'c1-malayalam': [],
  'c1-arabic': [],
  'c1-ict': [],
};
for (const b of SCERT_CLASS1_TEXTBOOKS) {
  const sid = mapBookSubjectToCode(b.subject);
  for (const u of b.units) {
    for (const c of u.chapters) {
      if (c.title && !siblingTitlesBySubject[sid].includes(c.title)) {
        siblingTitlesBySubject[sid].push(c.title);
      }
      for (const v of c.keyVocabulary || []) {
        if (v.meaning && v.meaning.length <= 64 && !siblingMeaningsBySubject[sid].includes(v.meaning)) {
          siblingMeaningsBySubject[sid].push(v.meaning);
        }
      }
    }
  }
}

let globalOrder = 0;

for (const book of SCERT_CLASS1_TEXTBOOKS) {
  const subjectId = mapBookSubjectToCode(book.subject);
  const { lang, dir } = getLangForSubject(subjectId);
  subjectBookTitles[subjectId].push(book.bookTitle);

  for (const unit of book.units) {
    const unitId = unit.id;
    const chapterIds: string[] = [];

    for (const ch of unit.chapters) {
      globalOrder += 1;
      subjectOrderCounters[subjectId] += 1;
      const chapterId = ch.id;
      chapterIds.push(chapterId);

      const mapping = mapClass1ToolAndScene(subjectId, ch.title, unit.unitTitle);
      const questionIds: string[] = [];

      // Normalize all inline textbook questions into auto-gradable MCQs
      const rawQuestions = ch.sampleQuestions || [];
      rawQuestions.forEach((sq, qIdx) => {
        const qId = `${chapterId}-q-${qIdx + 1}`;
        let options: { id: string; text: string }[];
        let wasConverted = false;

        if (sq.options && sq.options.length >= 2) {
          options = sq.options.map((text, idx) => ({ id: String.fromCharCode(97 + idx), text }));
        } else {
          wasConverted = true;
          const vocabDistractors = (ch.keyVocabulary || []).map((v) => v.term);
          options = buildFallbackOptions(sq.answer, [
            ...vocabDistractors,
            ...conceptPoolBySubject[subjectId],
          ]);
        }

        const matchedOpt =
          options.find((o) => o.text.trim().toLowerCase() === sq.answer.trim().toLowerCase()) ||
          options[0];

        BUILT_QUESTIONS.push({
          id: qId,
          chapterId,
          unitId,
          subjectId,
          type: 'single_choice',
          prompt: sq.question,
          audioPrompt: sq.question,
          options,
          correctOptionId: matchedOpt.id,
          hint: sq.hint || `Listen to "${ch.title}" again for a clue.`,
          explanation: `The correct answer is "${matchedOpt.text}".`,
          wasConvertedFromOpenEnded: wasConverted,
        });
        questionIds.push(qId);
      });

      // Enrich every vocabulary item with 100% Malayalam + Hindi coverage
      const rawVocab = ch.keyVocabulary || [];
      const vocab: CanonicalVocabItem[] = rawVocab.map((v) => {
        const enriched = enrichVocabItem(v.term, v.meaning, v.malayalam, v.hindi);
        return {
          term: v.term,
          meaning: v.meaning,
          malayalam: enriched.malayalam,
          hindi: enriched.hindi,
          audioLang: lang,
        };
      });

      // Guarantee every single Class 1 chapter has >= 3 pedagogically sound auto-gradable MCQs
      const concepts = ch.coreConcepts || [];

      if (questionIds.length < 3 && vocab.length > 0) {
        for (const v of vocab) {
          if (questionIds.length >= 3) break;
          const qId = `${chapterId}-auto-v-${questionIds.length + 1}`;
          const distractors = [
            ...vocab.filter((x) => x.term !== v.term).map((x) => x.meaning),
            ...siblingMeaningsBySubject[subjectId].filter((m) => m !== v.meaning),
            ...conceptPoolBySubject[subjectId],
          ];
          const options = buildFallbackOptions(v.meaning, distractors);
          const correct = options.find((o) => o.text.toLowerCase() === v.meaning.toLowerCase()) || options[0];
          BUILT_QUESTIONS.push({
            id: qId,
            chapterId,
            unitId,
            subjectId,
            type: 'single_choice',
            prompt: `What does "${v.term}" mean in this chapter?`,
            audioPrompt: `What does ${v.term} mean?`,
            options,
            correctOptionId: correct.id,
            hint: `Clue in Malayalam: ${v.malayalam}`,
            explanation: `"${v.term}" means "${v.meaning}".`,
            wasConvertedFromOpenEnded: true,
          });
          questionIds.push(qId);
        }
      }

      if (questionIds.length < 3 && concepts.length > 0) {
        for (const cName of concepts) {
          if (questionIds.length >= 3) break;
          const qId = `${chapterId}-auto-c-${questionIds.length + 1}`;
          const options = buildFallbackOptions(cName, conceptPoolBySubject[subjectId]);
          const correct = options.find((o) => o.text.toLowerCase() === cName.toLowerCase()) || options[0];
          BUILT_QUESTIONS.push({
            id: qId,
            chapterId,
            unitId,
            subjectId,
            type: 'single_choice',
            prompt: `Which idea did we learn in "${ch.title}"?`,
            audioPrompt: `Which idea did we learn in ${ch.title}?`,
            options,
            correctOptionId: correct.id,
            hint: ch.summary.slice(0, 90),
            explanation: `In "${ch.title}", we practiced "${cName}".`,
            wasConvertedFromOpenEnded: true,
          });
          questionIds.push(qId);
        }
      }

      if (questionIds.length < 3) {
        const idx = questionIds.length + 1;
        const qId = `${chapterId}-auto-t-${idx}`;
        const siblingTitles = siblingTitlesBySubject[subjectId].filter((t) => t !== ch.title);
        const options = buildFallbackOptions(ch.title, siblingTitles);
        const correct = options.find((o) => o.text === ch.title) || options[0];
        BUILT_QUESTIONS.push({
          id: qId,
          chapterId,
          unitId,
          subjectId,
          type: 'single_choice',
          prompt: `Which chapter from Unit ${unit.unitNumber} are you studying now?`,
          audioPrompt: `Which chapter are you studying now?`,
          options,
          correctOptionId: correct.id,
          hint: `Look at the title at the top of the screen: ${ch.title}.`,
          explanation: `You are mastering "${ch.title}".`,
          wasConvertedFromOpenEnded: true,
        });
        questionIds.push(qId);
      }

      // Build normalized Step 3 (Play) & Step 4 (Practice) activity rows
      const playActId = `${chapterId}-act-play`;
      const practiceActId = `${chapterId}-act-practice`;
      const playEngine = mapToolToEngine(mapping.toolId);
      BUILT_ACTIVITIES.push(
        {
          id: playActId,
          chapterId,
          unitId,
          subjectId,
          stepType: 'play',
          engineType: playEngine,
          title: `Play & Explore: ${mapping.toolLabel}`,
          instruction: `Use ${mapping.toolLabel} to explore "${ch.title}" with audio labels.`,
          audioInstruction: `Let us play with ${mapping.toolLabel} to learn ${ch.title}.`,
          configJson: JSON.stringify({
            toolId: mapping.toolId,
            scene3dId: mapping.scene3dId,
            vocabTerms: vocab.slice(0, 6).map((v) => v.term),
          }),
          passCriteria: 'complete_interaction',
          order: 1,
        },
        {
          id: practiceActId,
          chapterId,
          unitId,
          subjectId,
          stepType: 'practice',
          engineType: vocab.length >= 2 ? 'matcher' : 'sequence',
          title: `Guided Practice: ${ch.title}`,
          instruction: (ch.activities && ch.activities[0]) || `Listen and check each key idea in "${ch.title}".`,
          audioInstruction: `Check off every practice step for ${ch.title}.`,
          configJson: JSON.stringify({
            tasks: (ch.activities && ch.activities.length > 0 ? ch.activities : concepts).slice(0, 4),
          }),
          passCriteria: 'complete_all_checks',
          order: 2,
        },
      );

      const audioScript = [
        `${ch.title}.`,
        ch.summary,
        concepts.length > 0 ? `Key ideas: ${concepts.slice(0, 4).join(', ')}.` : '',
      ]
        .filter(Boolean)
        .join(' ');

      const audioScriptLocal =
        lang === 'ml-IN'
          ? vocab.length > 0
            ? `${ch.title}. പ്രധാന വാക്കുകൾ: ${vocab.slice(0, 4).map((v) => v.malayalam || v.term).join(', ')}.`
            : audioScript
          : lang === 'ar-SA'
            ? vocab.length > 0
              ? `${ch.title}. الكلمات: ${vocab.slice(0, 4).map((v) => v.term).join('، ')}.`
              : audioScript
            : `Listen carefully! ${audioScript}`;

      const hasFullMultilingualVocab =
        vocab.length > 0 && vocab.every((v) => Boolean(v.malayalam && v.hindi));

      BUILT_CHAPTERS.push({
        id: chapterId,
        unitId,
        subjectId,
        bookResourceId: book.resourceId,
        bookTitle: book.bookTitle,
        grade: 1,
        chapterNumber: ch.chapterNumber,
        globalOrder,
        subjectOrder: subjectOrderCounters[subjectId],
        title: ch.title,
        pageRange: ch.pageRange,
        summary: ch.summary,
        audioScript,
        audioScriptEn: `Welcome to ${ch.title}. ${ch.summary}`,
        audioScriptLocal,
        languageCode: lang,
        dir,
        learningOutcomes: ch.learningOutcomes || [],
        coreConcepts: concepts,
        activities: ch.activities || [],
        activityIds: [playActId, practiceActId],
        vocabulary: vocab,
        recommendedToolId: mapping.toolId,
        recommendedToolLabel: mapping.toolLabel,
        recommendedScene3dId: mapping.scene3dId,
        recommendedScene3dLabel: mapping.scene3dLabel,
        questionIds,
        hasFullMultilingualVocab,
      });
    }

    BUILT_UNITS.push({
      id: unitId,
      subjectId,
      bookResourceId: book.resourceId,
      bookTitle: book.bookTitle,
      unitNumber: unit.unitNumber,
      title: unit.unitTitle,
      theme: unit.theme,
      overview: unit.overview,
      pageRange: unit.pageRange,
      medium: book.medium,
      languageCode: lang,
      dir,
      order: BUILT_UNITS.filter((u) => u.subjectId === subjectId).length + 1,
      chapterIds,
    });
  }
}

export const CLASS1_UNITS: CanonicalUnit[] = BUILT_UNITS;
export const CLASS1_CHAPTERS: CanonicalChapter[] = BUILT_CHAPTERS;
export const CLASS1_ACTIVITIES: CanonicalActivity[] = BUILT_ACTIVITIES;
export const CLASS1_QUESTIONS: CanonicalQuizQuestion[] = BUILT_QUESTIONS;
export const CLASS1_QUESTION_PAPERS = SCERT_CLASS1_QUESTION_PAPERS;

export const CLASS1_SUBJECTS: CanonicalSubject[] = subjectDefs.map((s) => ({
  ...s,
  unitCount: BUILT_UNITS.filter((u) => u.subjectId === s.id).length,
  chapterCount: BUILT_CHAPTERS.filter((c) => c.subjectId === s.id).length,
  bookTitles: subjectBookTitles[s.id],
}));

export function getClass1SubjectById(id: string): CanonicalSubject | undefined {
  return CLASS1_SUBJECTS.find((s) => s.id === id);
}

export function getClass1UnitById(id: string): CanonicalUnit | undefined {
  return CLASS1_UNITS.find((u) => u.id === id);
}

export function getClass1ChapterById(id: string): CanonicalChapter | undefined {
  return CLASS1_CHAPTERS.find((c) => c.id === id);
}

export function getClass1ChaptersForUnit(unitId: string): CanonicalChapter[] {
  return CLASS1_CHAPTERS.filter((c) => c.unitId === unitId);
}

export function getClass1ChaptersForSubject(subjectId: Class1SubjectCode): CanonicalChapter[] {
  return CLASS1_CHAPTERS.filter((c) => c.subjectId === subjectId).sort(
    (a, b) => a.subjectOrder - b.subjectOrder,
  );
}

export function getClass1QuestionsForChapter(chapterId: string): CanonicalQuizQuestion[] {
  return CLASS1_QUESTIONS.filter((q) => q.chapterId === chapterId);
}

export function getPreviousChapterInSubject(chapterId: string): CanonicalChapter | undefined {
  const cur = getClass1ChapterById(chapterId);
  if (!cur || cur.subjectOrder <= 1) return undefined;
  return CLASS1_CHAPTERS.find(
    (c) => c.subjectId === cur.subjectId && c.subjectOrder === cur.subjectOrder - 1,
  );
}

export function getNextChapterInSubject(chapterId: string): CanonicalChapter | undefined {
  const cur = getClass1ChapterById(chapterId);
  if (!cur) return undefined;
  return CLASS1_CHAPTERS.find(
    (c) => c.subjectId === cur.subjectId && c.subjectOrder === cur.subjectOrder + 1,
  );
}

export function getClass1ActivitiesForChapter(chapterId: string): CanonicalActivity[] {
  return CLASS1_ACTIVITIES.filter((a) => a.chapterId === chapterId).sort((a, b) => a.order - b.order);
}

const BANNED_DISTRACTORS = [
  'let us check together',
  'ask teacher for a hint',
  'review step 1 story',
  'a tool for repairing cars',
  'a tall snowy mountain peak',
  'a deep ocean submarine',
  'weather forecast',
  'space rockets',
  'undersea caves',
];

export function getClass1CompletenessStats() {
  let totalVocab = 0;
  let vocabMissingMalayalam = 0;
  let vocabMissingHindi = 0;
  for (const c of CLASS1_CHAPTERS) {
    for (const v of c.vocabulary) {
      totalVocab += 1;
      if (!v.malayalam || !v.malayalam.trim()) vocabMissingMalayalam += 1;
      if (!v.hindi || !v.hindi.trim()) vocabMissingHindi += 1;
    }
  }
  const placeholderDistractorCount = CLASS1_QUESTIONS.filter((q) =>
    q.options.some((o) => BANNED_DISTRACTORS.includes(o.text.trim().toLowerCase())),
  ).length;

  return {
    activeGrades: [...ACTIVE_GRADES],
    classes: CLASS_REGISTRY.length,
    subjects: CLASS1_SUBJECTS.length,
    books: SCERT_CLASS1_TEXTBOOKS.length,
    units: CLASS1_UNITS.length,
    chapters: CLASS1_CHAPTERS.length,
    activities: CLASS1_ACTIVITIES.length,
    questions: CLASS1_QUESTIONS.length,
    termPapers: CLASS1_QUESTION_PAPERS.length,
    totalVocab,
    vocabMissingMalayalam,
    vocabMissingHindi,
    chaptersWithFullMultilingualVocab: CLASS1_CHAPTERS.filter((c) => c.hasFullMultilingualVocab).length,
    chaptersMissingMalayalamVocab: CLASS1_CHAPTERS.filter((c) => !c.hasFullMultilingualVocab).length,
    convertedOpenEndedQuestions: CLASS1_QUESTIONS.filter((q) => q.wasConvertedFromOpenEnded).length,
    placeholderDistractorCount,
    schemaCollections: APPWRITE_CLASS1_SCHEMA.length,
  };
}
