import {
  ASSETS,
  INITIAL_FLASHCARDS,
  INITIAL_IMPORT_JOBS,
  PRIMARY_NOTES,
} from '../data/curriculum';
import type {
  ConceptMasteryRecord,
  HealthReadyStatus,
  MasteryLevel,
  PersistedEduNovaState,
  TutorApiResponse,
} from '../types/edunova';
import { authedApiFetch, getAuthHeaders } from './authService';

const STORAGE_KEY = 'edunova_ai_demo_state_v1';

export function computeMasteryLevel(scorePercent: number, attempts: number): MasteryLevel {
  if (attempts === 0) return 'Not started';
  if (attempts < 2) return scorePercent >= 70 ? 'Exploring' : 'Developing';
  if (scorePercent >= 90 && attempts >= 4) return 'Mastered';
  if (scorePercent >= 75) return 'Proficient';
  if (scorePercent >= 55) return 'Practicing';
  return 'Revision recommended';
}

export function createInitialState(): PersistedEduNovaState {
  return {
    activeRole: 'student',
    activeStudentId: 'stu-aarav',
    students: [
      {
        id: 'stu-aarav',
        name: 'Aarav Nair',
        preferredName: 'Aarav',
        grade: 6,
        board: 'Kerala State SCERT',
        medium: 'English Medium',
        avatarUrl: ASSETS.studentAarav,
        points: 1250,
        dailyGoalMinutes: 45,
        voiceEnabled: true,
        aiChatEnabled: true,
        breakReminderMinutes: 25,
      },
      {
        id: 'stu-diya',
        name: 'Diya Menon',
        preferredName: 'Diya',
        grade: 6,
        board: 'NCERT / CBSE',
        medium: 'English Medium',
        avatarUrl: '',
        points: 980,
        dailyGoalMinutes: 40,
        voiceEnabled: true,
        aiChatEnabled: true,
        breakReminderMinutes: 25,
      },
      {
        id: 'stu-anvi',
        name: 'Anvi Krishnan',
        preferredName: 'Anvi',
        grade: 1,
        board: 'NCERT / CBSE',
        medium: 'English Medium',
        avatarUrl: '',
        points: 340,
        dailyGoalMinutes: 25,
        voiceEnabled: true,
        aiChatEnabled: true,
        breakReminderMinutes: 15,
      },
      {
        id: 'stu-reyaan',
        name: 'Reyaan Mathew',
        preferredName: 'Reyaan',
        grade: 2,
        board: 'Kerala State SCERT',
        medium: 'English Medium',
        avatarUrl: '',
        points: 460,
        dailyGoalMinutes: 30,
        voiceEnabled: true,
        aiChatEnabled: true,
        breakReminderMinutes: 20,
      },
      {
        id: 'stu-maya',
        name: 'Maya Pillai',
        preferredName: 'Maya',
        grade: 3,
        board: 'NCERT / CBSE',
        medium: 'English Medium',
        avatarUrl: '',
        points: 620,
        dailyGoalMinutes: 35,
        voiceEnabled: true,
        aiChatEnabled: true,
        breakReminderMinutes: 20,
      },
      {
        id: 'stu-nila',
        name: 'Nila Nair',
        preferredName: 'Nila',
        grade: 0,
        board: 'Early Years Play (No Syllabus)',
        medium: 'English & Malayalam',
        avatarUrl: '',
        points: 120,
        dailyGoalMinutes: 15,
        voiceEnabled: true,
        aiChatEnabled: false,
        breakReminderMinutes: 10,
      },
      {
        id: 'stu-kiran',
        name: 'Kiran Nair',
        preferredName: 'Kiran',
        grade: 4,
        board: 'Kerala State SCERT',
        medium: 'English Medium',
        avatarUrl: '',
        points: 710,
        dailyGoalMinutes: 30,
        voiceEnabled: true,
        aiChatEnabled: true,
        breakReminderMinutes: 20,
      },
    ],
    authUser: null,
    completedLessons: {
      'stu-aarav': ['lesson-sci-solar-001'],
      'stu-diya': ['lesson-sci-water-001'],
      'stu-anvi': ['lesson-c1-math-numbers-001'],
      'stu-reyaan': ['lesson-c2-math-placevalue-001'],
      'stu-maya': ['lesson-c3-math-hundreds-001'],
    },
    completedPlayChapters: {
      'stu-aarav': ['sci-water-cycle'],
      'stu-diya': ['sci-water-cycle'],
      'stu-anvi': ['c1-math-numbers'],
      'stu-reyaan': ['c2-math-placevalue'],
      'stu-maya': ['c3-math-hundreds'],
    },
    exploredChapters: {
      'stu-aarav': ['math-fractions', 'sci-water-cycle', 'sci-solar'],
      'stu-diya': ['sci-water-cycle', 'eng-nouns'],
      'stu-anvi': ['c1-math-numbers', 'c1-eng-family'],
      'stu-reyaan': ['c2-math-placevalue', 'c2-eng-stories'],
      'stu-maya': ['c3-math-hundreds', 'c3-sci-wondrous'],
    },
    attempts: [
      {
        id: 'att-seed-1',
        studentId: 'stu-aarav',
        chapterId: 'sci-water-cycle',
        chapterTitle: 'The Water Cycle',
        subjectName: 'Science',
        submittedAt: '2026-12-19',
        score: 3,
        totalMarks: 3,
        percentage: 100,
        durationSeconds: 92,
        responses: { 'q-wc-1': 'b', 'q-wc-2': 'b' },
        results: [
          { questionId: 'q-wc-1', isCorrect: true, awarded: 1, marks: 1, conceptTag: 'water-cycle' },
          { questionId: 'q-wc-2', isCorrect: true, awarded: 2, marks: 2, conceptTag: 'water-cycle' },
        ],
      },
    ],
    mastery: {
      'stu-aarav': [
        { conceptTag: 'equivalence', label: 'Equivalent Fractions', subjectId: 'math', subject: 'Mathematics', chapterId: 'math-fractions', attempts: 3, correct: 2, scorePercent: 67, level: 'Practicing', lastPracticed: '2026-12-20', recommendation: 'Try the Fraction Builder with denominators 6 and 8.' },
        { conceptTag: 'fraction-addition', label: 'Fraction Addition', subjectId: 'math', subject: 'Mathematics', chapterId: 'math-fractions', attempts: 2, correct: 1, scorePercent: 50, level: 'Revision recommended', lastPracticed: '2026-12-19', recommendation: 'Review adding numerators while keeping equal denominators.' },
        { conceptTag: 'water-cycle', label: 'Water Cycle Stages', subjectId: 'science', subject: 'Science', chapterId: 'sci-water-cycle', attempts: 4, correct: 4, scorePercent: 100, level: 'Mastered', lastPracticed: '2026-12-19', recommendation: 'Scheduled for a calm 7-day spaced revision check.' },
        { conceptTag: 'solar-system', label: 'Day & Night Rotation', subjectId: 'science', subject: 'Science', chapterId: 'sci-solar', attempts: 2, correct: 2, scorePercent: 100, level: 'Proficient', lastPracticed: '2026-12-18', recommendation: 'Explore the 3D Solar System Lab to compare orbits.' },
        { conceptTag: 'nouns', label: 'Common Nouns', subjectId: 'english', subject: 'English', chapterId: 'eng-nouns', attempts: 2, correct: 2, scorePercent: 100, level: 'Proficient', lastPracticed: '2026-12-17', recommendation: 'Practice replacing repeated names with pronouns.' },
        { conceptTag: 'directions', label: 'Map Directions', subjectId: 'social', subject: 'Social Science', chapterId: 'soc-maps', attempts: 2, correct: 1, scorePercent: 50, level: 'Revision recommended', lastPracticed: '2026-12-16', recommendation: 'Revisit compass orientation on north-up maps.' },
        { conceptTag: 'mal-grammar', label: 'നാമവും സർവ്വനാമവും', subjectId: 'malayalam', subject: 'Malayalam', chapterId: 'mal-nama', attempts: 2, correct: 2, scorePercent: 85, level: 'Proficient', lastPracticed: '2026-12-19', recommendation: 'Continue reading Malayalam synonyms and opposites.' },
        { conceptTag: 'hin-grammar', label: 'संज्ञा और सर्वनाम', subjectId: 'hindi', subject: 'Hindi', chapterId: 'hin-sangya', attempts: 2, correct: 2, scorePercent: 80, level: 'Proficient', lastPracticed: '2026-12-18', recommendation: 'Practice Hindi synonyms and opposites next.' },
      ],
      'stu-diya': [
        { conceptTag: 'water-cycle', label: 'Water Cycle Stages', subjectId: 'science', subject: 'Science', chapterId: 'sci-water-cycle', attempts: 3, correct: 3, scorePercent: 100, level: 'Proficient', lastPracticed: '2026-12-19', recommendation: 'Ready for an application question on monsoon clouds.' },
        { conceptTag: 'nouns', label: 'Common Nouns', subjectId: 'english', subject: 'English', chapterId: 'eng-nouns', attempts: 2, correct: 2, scorePercent: 100, level: 'Proficient', lastPracticed: '2026-12-18', recommendation: 'Move on to Reading and Understanding.' },
      ],
      'stu-anvi': [
        { conceptTag: 'c1-making-10', label: 'Friends of 10', subjectId: 'math', subject: 'Mathematics', chapterId: 'c1-math-numbers', attempts: 3, correct: 3, scorePercent: 100, level: 'Proficient', lastPracticed: '2026-12-20', recommendation: 'Play the Mango Ten-Frame & Number Line game!' },
        { conceptTag: 'c1-phonics', label: 'CVC Phonics', subjectId: 'english', subject: 'English', chapterId: 'c1-eng-family', attempts: 2, correct: 2, scorePercent: 88, level: 'Proficient', lastPracticed: '2026-12-19', recommendation: 'Try the Sound Blender activity.' },
      ],
      'stu-reyaan': [
        { conceptTag: 'c2-tens-ones', label: 'Tens and Ones', subjectId: 'math', subject: 'Mathematics', chapterId: 'c2-math-placevalue', attempts: 3, correct: 3, scorePercent: 92, level: 'Proficient', lastPracticed: '2026-12-20', recommendation: 'Explore 3D Shapes & Shadows next.' },
        { conceptTag: 'c2-verbs', label: 'Action Words', subjectId: 'english', subject: 'English', chapterId: 'c2-eng-stories', attempts: 2, correct: 1, scorePercent: 60, level: 'Practicing', lastPracticed: '2026-12-19', recommendation: 'Practice spotting verbs in My Bicycle.' },
      ],
      'stu-maya': [
        { conceptTag: 'c3-hundreds', label: '3-Digit Place Value', subjectId: 'math', subject: 'Mathematics', chapterId: 'c3-math-hundreds', attempts: 3, correct: 3, scorePercent: 94, level: 'Proficient', lastPracticed: '2026-12-20', recommendation: 'Continue to Fair Share (1/2 and 1/4).' },
        { conceptTag: 'c3-plants', label: 'Herbs, Shrubs & Trees', subjectId: 'science', subject: 'Science', chapterId: 'c3-sci-wondrous', attempts: 2, correct: 2, scorePercent: 90, level: 'Proficient', lastPracticed: '2026-12-19', recommendation: 'Inspect the 3D Plant Anatomy scene.' },
      ],
    },
    flashcards: INITIAL_FLASHCARDS,
    notes: [
      {
        id: 'note-1',
        chapterId: 'math-fractions',
        chapterTitle: 'Understanding Fractions',
        subject: 'Mathematics',
        title: 'Quick rule for equivalent fractions',
        content: 'Multiply or divide BOTH the numerator (top) and denominator (bottom) by the same non-zero number. Example: 3/4 = 6/8 because 3×2=6 and 4×2=8.',
        updatedAt: '2026-12-20',
        bookmarked: true,
      },
      {
        id: 'note-2',
        chapterId: 'sci-water-cycle',
        chapterTitle: 'The Water Cycle',
        subject: 'Science',
        title: 'Four main stages',
        content: '1. Evaporation (liquid to vapour)\n2. Condensation (vapour to cloud droplets)\n3. Precipitation (rain/snow)\n4. Collection (rivers & ocean)',
        updatedAt: '2026-12-19',
        bookmarked: false,
      },
      ...PRIMARY_NOTES,
    ],
    planTasks: [
      { id: 'task-1', studentId: 'stu-aarav', title: 'Attend Equivalent Fractions AI Class', subject: 'Mathematics', chapterId: 'math-fractions', dueDate: '2026-12-21', durationMinutes: 15, type: 'lesson', completed: false },
      { id: 'task-2', studentId: 'stu-aarav', title: 'Complete 5-Question Fractions Assessment', subject: 'Mathematics', chapterId: 'math-fractions', dueDate: '2026-12-21', durationMinutes: 10, type: 'assessment', completed: false },
      { id: 'task-3', studentId: 'stu-aarav', title: 'Inspect 3D Water Cycle Lab', subject: 'Science', chapterId: 'sci-water-cycle', dueDate: '2026-12-22', durationMinutes: 12, type: 'lab', completed: true },
      { id: 'task-4', studentId: 'stu-aarav', title: 'Revise 3 Due Flashcards', subject: 'English', chapterId: 'eng-nouns', dueDate: '2026-12-21', durationMinutes: 8, type: 'revision', completed: false },
      { id: 'task-5', studentId: 'stu-diya', title: 'Review Water Cycle Notes', subject: 'Science', chapterId: 'sci-water-cycle', dueDate: '2026-12-21', durationMinutes: 15, type: 'revision', completed: false },
      { id: 'task-6', studentId: 'stu-diya', title: 'Practice Decimal Grids & Money', subject: 'Mathematics', chapterId: 'math-decimals', dueDate: '2026-12-21', durationMinutes: 15, type: 'lesson', completed: false },
      { id: 'task-anvi-1', studentId: 'stu-anvi', title: 'Play Mango Ten-Frame Counter', subject: 'Mathematics', chapterId: 'c1-math-numbers', dueDate: '2026-12-21', durationMinutes: 10, type: 'lesson', completed: true },
      { id: 'task-anvi-2', studentId: 'stu-anvi', title: 'Practice CVC Phonics Blending', subject: 'English', chapterId: 'c1-eng-family', dueDate: '2026-12-21', durationMinutes: 12, type: 'assessment', completed: false },
      { id: 'task-anvi-3', studentId: 'stu-anvi', title: 'Explore Five Senses & Body Care', subject: 'Science', chapterId: 'c1-sci-surroundings', dueDate: '2026-12-22', durationMinutes: 10, type: 'revision', completed: false },
      { id: 'task-reyaan-1', studentId: 'stu-reyaan', title: '3D Shapes & Shadows Discovery', subject: 'Mathematics', chapterId: 'c2-math-shapes-groups', dueDate: '2026-12-21', durationMinutes: 12, type: 'lesson', completed: false },
      { id: 'task-reyaan-2', studentId: 'stu-reyaan', title: 'Spot Action Words in My Bicycle', subject: 'English', chapterId: 'c2-eng-stories', dueDate: '2026-12-21', durationMinutes: 12, type: 'assessment', completed: false },
      { id: 'task-maya-1', studentId: 'stu-maya', title: 'Master Fair Share (1/2 and 1/4)', subject: 'Mathematics', chapterId: 'c3-math-fairshare', dueDate: '2026-12-21', durationMinutes: 15, type: 'lesson', completed: false },
      { id: 'task-maya-2', studentId: 'stu-maya', title: 'Inspect 3D Plant Anatomy Scene', subject: 'Science', chapterId: 'c3-sci-wondrous', dueDate: '2026-12-21', durationMinutes: 10, type: 'lab', completed: false },
    ],
    studyMinutesByDay: {
      'stu-aarav': [
        { day: 'Mon', math: 20, science: 15, languages: 10, social: 0 },
        { day: 'Tue', math: 15, science: 20, languages: 5, social: 10 },
        { day: 'Wed', math: 25, science: 10, languages: 10, social: 0 },
        { day: 'Thu', math: 18, science: 18, languages: 8, social: 5 },
        { day: 'Fri', math: 30, science: 12, languages: 5, social: 5 },
        { day: 'Sat', math: 22, science: 24, languages: 10, social: 8 },
        { day: 'Sun', math: 14, science: 10, languages: 6, social: 0 },
      ],
      'stu-diya': [
        { day: 'Mon', math: 15, science: 18, languages: 12, social: 5 },
        { day: 'Tue', math: 20, science: 10, languages: 15, social: 5 },
        { day: 'Wed', math: 12, science: 22, languages: 8, social: 10 },
        { day: 'Thu', math: 25, science: 12, languages: 10, social: 0 },
        { day: 'Fri', math: 18, science: 16, languages: 12, social: 8 },
        { day: 'Sat', math: 20, science: 20, languages: 8, social: 8 },
        { day: 'Sun', math: 10, science: 8, languages: 6, social: 0 },
      ],
      'stu-anvi': [
        { day: 'Mon', math: 10, science: 8, languages: 10, social: 0 },
        { day: 'Tue', math: 12, science: 5, languages: 10, social: 5 },
        { day: 'Wed', math: 10, science: 10, languages: 8, social: 0 },
        { day: 'Thu', math: 15, science: 6, languages: 10, social: 4 },
        { day: 'Fri', math: 12, science: 10, languages: 8, social: 4 },
        { day: 'Sat', math: 10, science: 10, languages: 10, social: 5 },
        { day: 'Sun', math: 8, science: 5, languages: 6, social: 0 },
      ],
      'stu-reyaan': [
        { day: 'Mon', math: 12, science: 10, languages: 10, social: 0 },
        { day: 'Tue', math: 15, science: 10, languages: 12, social: 5 },
        { day: 'Wed', math: 14, science: 12, languages: 10, social: 5 },
        { day: 'Thu', math: 16, science: 10, languages: 12, social: 0 },
        { day: 'Fri', math: 15, science: 12, languages: 10, social: 5 },
        { day: 'Sat', math: 14, science: 14, languages: 10, social: 5 },
        { day: 'Sun', math: 10, science: 6, languages: 8, social: 0 },
      ],
      'stu-maya': [
        { day: 'Mon', math: 15, science: 12, languages: 10, social: 5 },
        { day: 'Tue', math: 18, science: 14, languages: 10, social: 5 },
        { day: 'Wed', math: 16, science: 12, languages: 12, social: 6 },
        { day: 'Thu', math: 20, science: 15, languages: 10, social: 0 },
        { day: 'Fri', math: 18, science: 12, languages: 14, social: 6 },
        { day: 'Sat', math: 20, science: 15, languages: 10, social: 6 },
        { day: 'Sun', math: 12, science: 8, languages: 8, social: 0 },
      ],
    },
    importJobs: INITIAL_IMPORT_JOBS,
    customQuestions: [],
    settings: {
      darkMode: false,
      theme: 'indigo',
      boardStyle: 'chalk',
      speechRate: 0.92,
      selectedVoiceUri: '',
      preferredLanguage: 'en-IN',
      reducedMotion: false,
      fontSize: 'normal',
    },
    exploredLabScenes: ['solar'],
    solvedStudioChallenges: [],
    flashcardsReviewed: 0,
    auditLog: [
      { id: 'log-1', actor: 'System', action: 'Loaded chapter-wise Kerala SCERT & NCERT curriculum dataset (Classes 1, 2, 3 & 6)', target: 'Curriculum Store', timestamp: '2026-12-21 00:45' },
      { id: 'log-2', actor: 'Supervisor', action: 'Assigned Understanding Fractions chapter', target: 'Aarav Nair', timestamp: '2026-12-20 11:30' },
    ],
  };
}

export function loadState(): PersistedEduNovaState {
  try {
    const base = createInitialState();
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<PersistedEduNovaState>;
    // Ensure newly imported flashcards and import jobs appear even if older localStorage exists
    const existingCardIds = new Set((parsed.flashcards || []).map((c) => c.id));
    const mergedFlashcards = [
      ...(parsed.flashcards || []),
      ...INITIAL_FLASHCARDS.filter((c) => !existingCardIds.has(c.id)),
    ];
    const existingJobIds = new Set((parsed.importJobs || []).map((j) => j.id));
    const mergedJobs = [
      ...(parsed.importJobs || []),
      ...INITIAL_IMPORT_JOBS.filter((j) => !existingJobIds.has(j.id)),
    ];
    const normalizedStudentsBase = (parsed.students || base.students).map((s) => ({
      ...s,
      grade: s.id === 'stu-diya' && s.grade === 7 ? 6 : s.grade,
      board: s.board.replace(/\s*\(Demo Profile\)/gi, ''),
    }));
    const existingStudentIds = new Set(normalizedStudentsBase.map((s) => s.id));
    const normalizedStudents = [
      ...normalizedStudentsBase,
      ...base.students.filter((s) => !existingStudentIds.has(s.id)),
    ];
    const existingTaskIds = new Set((parsed.planTasks || []).map((t) => t.id));
    const mergedTasks = [
      ...(parsed.planTasks || []),
      ...base.planTasks.filter((t) => !existingTaskIds.has(t.id)),
    ];
    const normalizedAudit = (parsed.auditLog || base.auditLog).map((entry) => ({
      ...entry,
      target: entry.target === 'Demo Adapter' ? 'Curriculum Store' : entry.target,
    }));
    return {
      ...base,
      ...parsed,
      // Never trust role or auth session persisted in localStorage
      activeRole: 'student',
      authUser: null,
      students: normalizedStudents,
      auditLog: normalizedAudit,
      completedLessons: { ...base.completedLessons, ...(parsed.completedLessons || {}) },
      completedPlayChapters: { ...(base.completedPlayChapters || {}), ...(parsed.completedPlayChapters || {}) },
      exploredChapters: { ...base.exploredChapters, ...(parsed.exploredChapters || {}) },
      mastery: { ...base.mastery, ...(parsed.mastery || {}) },
      planTasks: mergedTasks,
      studyMinutesByDay: { ...base.studyMinutesByDay, ...(parsed.studyMinutesByDay || {}) },
      flashcards: mergedFlashcards,
      importJobs: mergedJobs,
      exploredLabScenes: parsed.exploredLabScenes || base.exploredLabScenes,
      solvedStudioChallenges: parsed.solvedStudioChallenges || base.solvedStudioChallenges,
      flashcardsReviewed: parsed.flashcardsReviewed ?? base.flashcardsReviewed,
      settings: { ...base.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(state: PersistedEduNovaState): void {
  try {
    // Strip authUser and activeRole before writing to localStorage so client storage cannot grant privileges
    const safeSnapshot: PersistedEduNovaState = {
      ...state,
      activeRole: 'student',
      authUser: null,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safeSnapshot));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function updateConceptMasteryList(
  existing: ConceptMasteryRecord[],
  updates: { conceptTag: string; subjectId: string; subject: string; chapterId: string; isCorrect: boolean }[],
): ConceptMasteryRecord[] {
  const next = [...existing];
  const today = new Date().toISOString().slice(0, 10);

  for (const u of updates) {
    const idx = next.findIndex((m) => m.conceptTag === u.conceptTag);
    if (idx === -1) {
      const pct = u.isCorrect ? 100 : 0;
      next.push({
        conceptTag: u.conceptTag,
        label: u.conceptTag.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        subjectId: u.subjectId,
        subject: u.subject,
        chapterId: u.chapterId,
        attempts: 1,
        correct: u.isCorrect ? 1 : 0,
        scorePercent: pct,
        level: computeMasteryLevel(pct, 1),
        lastPracticed: today,
        recommendation: u.isCorrect
          ? 'Keep practicing to confirm mastery across difficulty levels.'
          : 'Revisit the animated blackboard explanation and try one hint-guided example.',
      });
    } else {
      const cur = next[idx];
      const attempts = cur.attempts + 1;
      const correct = cur.correct + (u.isCorrect ? 1 : 0);
      const scorePercent = Math.round((correct / attempts) * 100);
      next[idx] = {
        ...cur,
        attempts,
        correct,
        scorePercent,
        level: computeMasteryLevel(scorePercent, attempts),
        lastPracticed: today,
        recommendation:
          scorePercent >= 80
            ? 'Strong understanding! Schedule a revision review in 7 days.'
            : 'Spend 5 minutes with the interactive lab or ask Ms. Ananya for another everyday example.',
      };
    }
  }
  return next;
}

// Strictly separated API client calling server-side Express proxy (same contract as Rust Axum backend)
export async function fetchHealthReady(): Promise<HealthReadyStatus> {
  try {
    const res = await fetch('/api/v1/health/ready', {
      headers: { ...getAuthHeaders() },
    });
    if (!res.ok) throw new Error('Health check unavailable');
    return (await res.json()) as HealthReadyStatus;
  } catch {
    return {
      status: 'degraded',
      runtime: 'client_only_fallback',
      rust_backend_connected: false,
      rust_source_included: true,
      database_mode: 'appwrite_sdk_local_sync',
      ai_provider: 'unconfigured',
      gemini_model: 'gemini-helium',
      tts_mode: 'browser_speech_synthesis_fallback',
    };
  }
}

export async function askAiTutor(payload: {
  question: string;
  chapterId?: string;
  forceLive?: boolean;
  context: {
    board: string;
    grade: number;
    subject: string;
    chapter: string;
    topic: string;
    currentSlideText?: string;
  };
  language: 'en-IN' | 'ml-IN' | 'hi-IN' | 'en-ml';
  mode: string;
  history?: { role: 'student' | 'teacher'; text: string }[];
}): Promise<{ ok: true; data: TutorApiResponse } | { ok: false; error: string; code?: string }> {
  try {
    const res = await authedApiFetch('/api/v1/ai/tutor', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const text = await res.text();
    let json: Record<string, unknown> = {};
    try {
      json = text ? (JSON.parse(text) as Record<string, unknown>) : {};
    } catch {
      return {
        ok: false,
        error: `Tutor service returned HTTP ${res.status}: ${text.replace(/\s+/g, ' ').trim().slice(0, 140)}`,
        code: 'NON_JSON_RESPONSE',
      };
    }
    if (!res.ok) {
      return {
        ok: false,
        error: (typeof json.error === 'string' && json.error) || `Tutor service returned HTTP ${res.status}`,
        code: typeof json.code === 'string' ? json.code : undefined,
      };
    }
    return { ok: true, data: json as unknown as TutorApiResponse };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to reach tutor API endpoint',
      code: 'NETWORK_ERROR',
    };
  }
}

export async function generateAiPracticeQuestions(payload: {
  subject: string;
  chapter: string;
  topic: string;
  grade: number;
  difficulty: 'foundation' | 'easy' | 'medium' | 'hard';
  count: number;
}): Promise<{ ok: true; questions: Array<{ question: string; options: { id: string; text: string }[]; correctOptionId: string; explanation: string; hint: string }> } | { ok: false; error: string }> {
  try {
    const res = await authedApiFetch('/api/v1/ai/generate-questions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) return { ok: false, error: json.error || `HTTP ${res.status}` };
    return { ok: true, questions: json.questions || [] };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}

export interface BackendSearchHit {
  id: string;
  kind: 'chapter' | 'syllabus' | 'scert_pdf' | 'lesson' | 'flashcard' | 'textbook_chapter' | 'question_paper';
  title: string;
  grade?: number;
  subject?: string;
  board?: string;
  snippet: string;
  url?: string;
  score: number;
}

export async function searchBackendCurriculum(query: string, grade?: number): Promise<{
  ok: boolean;
  results: BackendSearchHit[];
  error?: string;
}> {
  try {
    const res = await authedApiFetch('/api/v1/curriculum', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'search',
        query,
        ...(grade ? { grade } : {}),
        limit: 8,
      }),
    });
    const json = await res.json();
    if (!res.ok) return { ok: false, results: [], error: json.error || `HTTP ${res.status}` };
    return { ok: true, results: json.results || [] };
  } catch (err) {
    return { ok: false, results: [], error: err instanceof Error ? err.message : 'Network error' };
  }
}

export async function syncCurriculumToAppwrite(): Promise<{
  ok: boolean;
  configured: boolean;
  message: string;
}> {
  try {
    const res = await authedApiFetch('/api/v1/curriculum', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ action: 'sync_appwrite' }),
    });
    const json = await res.json();
    if (!res.ok) {
      return {
        ok: false,
        configured: Boolean(json.configured),
        message: json.error || `Sync returned HTTP ${res.status}`,
      };
    }
    return {
      ok: true,
      configured: true,
      message: `Seeded ${json.chapters_seeded}/${json.chapters_total} lightweight chapter packs and ${json.syllabus_entries_seeded}/${json.syllabus_entries_total} syllabus entries into Appwrite DB "${json.databaseId}" (0 PDF files uploaded).`,
    };
  } catch (err) {
    return {
      ok: false,
      configured: false,
      message: err instanceof Error ? err.message : 'Unable to reach curriculum sync API',
    };
  }
}

export interface ChapterCatalogEntry {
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
  syllabusLinksCount: number;
  estimatedPackKb: number;
  pdfStored: false;
}

export interface ChapterPackPreview {
  chapter: {
    id: string;
    grade: number;
    subjectName: string;
    title: string;
    overview: string;
    learningObjectives: string[];
    keyVocabulary: { term: string; meaning: string; malayalam?: string; hindi?: string }[];
    topics: { id: string; title: string; summary: string }[];
    commonMistakes: string[];
    realLifeExample?: string;
  };
  lessons: { lessonId: string; topic: string }[];
  flashcards: { id: string; front: string; back: string }[];
  questions: { id: string; question: string; difficulty: string }[];
  syllabus_alignment: { id: string; board: string; bookTitle: string; title: string }[];
  reference_urls: { title: string; category: string; url: string }[];
  pdf_stored: false;
  payload_bytes: number;
  payload_kb: number;
}

export async function fetchChapterCatalog(grade?: number): Promise<{
  ok: boolean;
  totalKb: number;
  chapters: ChapterCatalogEntry[];
}> {
  try {
    const q = grade ? `?resource=chapter-catalog&grade=${grade}` : '?resource=chapter-catalog';
    const res = await authedApiFetch(`/api/v1/curriculum${q}`);
    if (!res.ok) return { ok: false, totalKb: 0, chapters: [] };
    const json = await res.json();
    return {
      ok: true,
      totalKb: Number(json.total_estimated_kb || 0),
      chapters: json.chapters || [],
    };
  } catch {
    return { ok: false, totalKb: 0, chapters: [] };
  }
}

export async function fetchChapterPack(chapterId: string): Promise<ChapterPackPreview | null> {
  try {
    const res = await authedApiFetch(`/api/v1/curriculum?resource=chapter-pack&chapterId=${encodeURIComponent(chapterId)}`);
    if (!res.ok) return null;
    return (await res.json()) as ChapterPackPreview;
  } catch {
    return null;
  }
}
