import { z } from 'zod';

export type UserRole = 'student' | 'supervisor' | 'super_admin';

export type RouteView =
  | 'home'
  | 'subjects'
  | 'classroom'
  | 'playground'
  | 'engines'
  | 'lab3d'
  | 'assessments'
  | 'revision'
  | 'notes'
  | 'progress'
  | 'achievements'
  | 'settings'
  | 'supervisor_overview'
  | 'supervisor_planner'
  | 'supervisor_reports'
  | 'admin_overview'
  | 'admin_curriculum'
  | 'admin_imports'
  | 'admin_teachers'
  | 'admin_questions'
  | 'admin_ai_config';

export type ThemePreset = 'indigo' | 'ocean' | 'forest' | 'space' | 'amber' | 'minimal';
export type BoardStyle = 'chalk' | 'grid' | 'white' | 'ruled';
export type TeacherAnimState =
  | 'idle'
  | 'greeting'
  | 'explaining'
  | 'writing'
  | 'pointing'
  | 'listening'
  | 'thinking'
  | 'encouraging'
  | 'correcting'
  | 'celebrating'
  | 'asking';

export type MasteryLevel =
  | 'Not started'
  | 'Exploring'
  | 'Developing'
  | 'Practicing'
  | 'Proficient'
  | 'Mastered'
  | 'Revision recommended';

export interface EducationBoard {
  id: string;
  name: string;
  authority: string;
  description: string;
  academicYear: string;
  mediums: string[];
}

export interface SubjectRecord {
  id: string;
  name: string;
  code: string;
  color: string;
  description: string;
  chaptersCount: number;
  grade: number;
  bannerUrl?: string;
}

export interface TopicRecord {
  id: string;
  title: string;
  summary: string;
  durationMinutes: number;
  concepts: string[];
  lessonId?: string;
}

export type LabSceneType =
  | 'solar'
  | 'earth_day_night'
  | 'water_cycle'
  | 'geometry'
  | 'circuit'
  | 'plant'
  | 'fractions3d'
  | 'abacus3d'
  | 'clock3d'
  | 'placevalue3d'
  | 'states_of_matter'
  | 'magnet_poles'
  | 'cell3d'
  | 'landforms3d'
  | 'globe_lat_lon'
  | 'computer_3d'
  | 'prism_light';

export type StudioToolType =
  | 'units'
  | 'play'
  | 'numbers'
  | 'fractions'
  | 'decimals'
  | 'area'
  | 'clock'
  | 'money'
  | 'patterns'
  | 'angles'
  | 'phonics'
  | 'ict'
  | 'nature'
  | 'map'
  | 'compass'
  | 'grammar';

export interface WorkedExampleRecord {
  id: string;
  title: string;
  problem: string;
  steps: string[];
  answer: string;
  conceptTag?: string;
}

export interface ChapterRecord {
  id: string;
  subjectId: string;
  grade: number;
  number: number;
  title: string;
  overview: string;
  durationMinutes: number;
  learningObjectives: string[];
  prerequisites: string[];
  keyVocabulary: { term: string; meaning: string; malayalam?: string; hindi?: string }[];
  commonMistakes: string[];
  formulas: { label: string; latex: string }[];
  workedExamples?: WorkedExampleRecord[];
  topics: TopicRecord[];
  scene3dId?: LabSceneType;
  studioToolId?: StudioToolType;
  hasFractionBuilder?: boolean;
  realLifeExample?: string;
  bannerUrl?: string;
  sourceLabel: string;
  verificationStatus: 'scert_converted' | 'verified' | 'reviewed';
}

export const BlackboardCommandSchema = z.object({
  id: z.string(),
  startMs: z.number().nonnegative(),
  durationMs: z.number().positive(),
  action: z.enum([
    'write_text',
    'write_latex',
    'draw_fraction_bar',
    'draw_fraction_circle',
    'draw_water_cycle',
    'draw_arrow',
    'draw_rectangle_area',
    'draw_decimal_grid',
    'draw_compass',
    'draw_plant_diagram',
    'draw_circuit_diagram',
    'draw_planet_orbits',
    'highlight',
    'underline',
    'clear',
    'show_hint',
  ]),
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  text: z.string().optional(),
  latex: z.string().optional(),
  color: z.string().optional(),
  fontSize: z.number().optional(),
  parts: z.number().int().min(1).max(100).optional(),
  highlighted: z.number().int().min(0).max(100).optional(),
  label: z.string().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
  toX: z.number().optional(),
  toY: z.number().optional(),
  teacherGesture: z.enum(['write', 'point', 'explain', 'encourage', 'ask']).optional(),
});

export type BlackboardCommand = z.infer<typeof BlackboardCommandSchema>;

export const LessonBlockSchema = z.object({
  id: z.string(),
  type: z.enum([
    'teacher_introduction',
    'concept_explanation',
    'blackboard_animation',
    'worked_example',
    'interactive_activity',
    'knowledge_check',
    'summary',
  ]),
  title: z.string(),
  spokenText: z.string(),
  malayalamText: z.string().optional(),
  hindiText: z.string().optional(),
  displayText: z.string(),
  durationMs: z.number().positive(),
  teacherState: z.enum([
    'idle',
    'greeting',
    'explaining',
    'writing',
    'pointing',
    'listening',
    'thinking',
    'encouraging',
    'correcting',
    'celebrating',
    'asking',
  ]),
  commands: z.array(BlackboardCommandSchema).default([]),
  activityType: z.enum(['fraction_builder', 'water_cycle_order', 'day_night_toggle']).optional(),
  targetFraction: z.object({ numerator: z.number(), denominator: z.number() }).optional(),
  checkQuestionId: z.string().optional(),
});

export type LessonBlock = z.infer<typeof LessonBlockSchema>;

export interface StructuredLesson {
  schemaVersion: '1.0';
  lessonId: string;
  chapterId: string;
  subjectId: string;
  grade: number;
  subject: string;
  chapter: string;
  topic: string;
  sourceType: 'scert_converted' | 'curated_curriculum';
  curriculumStatus: 'verified' | 'scert_converted';
  estimatedDurationMinutes: number;
  learningObjectives: string[];
  blocks: LessonBlock[];
  dir?: 'ltr' | 'rtl';
  languageCode?: 'en-IN' | 'ml-IN' | 'ar-SA' | 'hi-IN';
  unitTitle?: string;
  pageRange?: string;
  recommendedScene3dId?: LabSceneType;
  recommendedScene3dLabel?: string;
  canonicalChapterId?: string;
}

export type QuestionType =
  | 'single_choice'
  | 'numerical'
  | 'fraction'
  | 'short_answer'
  | 'fill_blank'
  | 'sequence';

export interface QuestionOption {
  id: string;
  text: string;
}

export interface QuestionRecord {
  id: string;
  sourceType: 'scert_extracted' | 'original_generated' | 'original_authored';
  verificationStatus: 'verified' | 'reviewed' | 'draft_ai_generated';
  grade: number;
  subjectId: string;
  subject: string;
  chapterId: string;
  chapter: string;
  topic: string;
  questionType: QuestionType;
  difficulty: 'foundation' | 'easy' | 'medium' | 'hard' | 'challenge';
  cognitiveLevel: 'remember' | 'understand' | 'apply' | 'analyze' | 'evaluate' | 'create';
  marks: number;
  question: string;
  options?: QuestionOption[];
  correctOptionId?: string;
  correctText?: string;
  correctFraction?: { numerator: number; denominator: number };
  sequenceItems?: string[];
  correctSequence?: string[];
  explanation: string;
  hint: string;
  commonMistake: string;
  conceptTag: string;
}

export interface AssessmentAttempt {
  id: string;
  studentId: string;
  chapterId: string;
  chapterTitle: string;
  subjectName: string;
  submittedAt: string;
  score: number;
  totalMarks: number;
  percentage: number;
  durationSeconds: number;
  responses: Record<string, string>;
  results: {
    questionId: string;
    isCorrect: boolean;
    awarded: number;
    marks: number;
    conceptTag: string;
  }[];
}

export interface FlashcardRecord {
  id: string;
  subjectId: string;
  subject: string;
  chapterId: string;
  front: string;
  back: string;
  malayalam?: string;
  intervalDays: number;
  ease: number;
  nextReviewDate: string;
  reviewsCount: number;
}

export interface StudentNote {
  id: string;
  chapterId: string;
  chapterTitle: string;
  subject: string;
  title: string;
  content: string;
  updatedAt: string;
  bookmarked: boolean;
}

export interface LearningPlanTask {
  id: string;
  studentId: string;
  title: string;
  subject: string;
  chapterId: string;
  dueDate: string;
  durationMinutes: number;
  type: 'lesson' | 'practice' | 'assessment' | 'revision' | 'lab';
  completed: boolean;
}

export interface StudentProfile {
  id: string;
  name: string;
  preferredName: string;
  grade: number;
  board: string;
  medium: string;
  avatarUrl: string;
  points: number;
  dailyGoalMinutes: number;
  voiceEnabled: boolean;
  aiChatEnabled: boolean;
  breakReminderMinutes: number;
}

export interface ConceptMasteryRecord {
  conceptTag: string;
  label: string;
  subjectId: string;
  subject: string;
  chapterId: string;
  attempts: number;
  correct: number;
  scorePercent: number;
  level: MasteryLevel;
  lastPracticed: string;
  recommendation: string;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  category: string;
  earned: boolean;
  earnedAt?: string;
  requirement: string;
}

export interface ImportJobRecord {
  id: string;
  filename: string;
  board: string;
  grade: number;
  subject: string;
  sourceUrl: string;
  licenseNote: string;
  status:
    | 'Uploaded'
    | 'Validated'
    | 'Extracted'
    | 'Structured'
    | 'Awaiting Review'
    | 'Approved'
    | 'Published';
  confidence: number;
  pagesCount: number;
  detectedChapters: string[];
  extractedSample: string;
  checksum: string;
  updatedAt: string;
}

export interface TutorApiResponse {
  response_type: string;
  title: string;
  spoken_text: string;
  display_text: string;
  explanation_steps: string[];
  board_note?: string;
  suggested_next_action: string;
  follow_up_question?: string;
  language: string;
  grade_level: number;
  grounding_status: string;
  source_references: string[];
  model?: string;
  source_mode?: 'free_ai_live' | 'gemini_live' | 'textbook_offline';
  model_label?: string;
  fallback_reason?: string;
  live_available?: boolean;
  matched_chapter_id?: string;
}

export interface CurriculumStats {
  boards_count: number;
  subjects_count: number;
  chapters_count: number;
  chapters_by_grade: Record<string, number>;
  syllabus_entries_count: number;
  syllabus_by_board: Record<string, number>;
  scert_pdfs_count: number;
  scert_textbooks_count: number;
  scert_question_papers_count: number;
  extracted_textbook_units_count?: number;
  extracted_textbook_chapters_count?: number;
  extracted_exam_activities_count?: number;
  pdf_binaries_stored?: number;
  lessons_count: number;
  questions_count: number;
  core_questions_count: number;
  flashcards_count: number;
  import_jobs_count: number;
  source_policy: string;
}

export interface HealthReadyStatus {
  status: string;
  runtime: string;
  rust_backend_connected: boolean;
  rust_source_included: boolean;
  database_mode: string;
  ai_provider: 'free_ai_teacher' | 'gemini_live' | 'unconfigured';
  gemini_model: string;
  tts_mode: string;
  curriculum_stats?: CurriculumStats;
}

export interface AuthSessionUser {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  studentId?: string;
  grade?: number;
  board?: string;
  medium?: string;
  provider: 'appwrite' | 'server_auth';
  signedInAt: string;
}

export interface PersistedEduNovaState {
  activeRole: UserRole;
  activeStudentId: string;
  authUser?: AuthSessionUser | null;
  students: StudentProfile[];
  completedLessons: Record<string, string[]>; // studentId -> lessonId[]
  completedPlayChapters?: Record<string, string[]>; // studentId -> chapterId[]
  exploredChapters: Record<string, string[]>;
  attempts: AssessmentAttempt[];
  mastery: Record<string, ConceptMasteryRecord[]>;
  flashcards: FlashcardRecord[];
  notes: StudentNote[];
  planTasks: LearningPlanTask[];
  studyMinutesByDay: Record<string, { day: string; math: number; science: number; languages: number; social: number }[]>;
  importJobs: ImportJobRecord[];
  customQuestions: QuestionRecord[];
  settings: {
    darkMode: boolean;
    theme: ThemePreset;
    boardStyle: BoardStyle;
    speechRate: number;
    selectedVoiceUri: string;
    preferredLanguage: 'en-IN' | 'ml-IN' | 'hi-IN' | 'en-ml';
    reducedMotion: boolean;
    fontSize: 'normal' | 'large';
  };
  exploredLabScenes?: string[];
  solvedStudioChallenges?: string[];
  flashcardsReviewed?: number;
  activeBoardId?: string;
  auditLog: { id: string; actor: string; action: string; target: string; timestamp: string }[];
}
