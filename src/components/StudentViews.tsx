import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Play,
  ClipboardCheck,
  Box,
  CheckCircle2,
  Circle,
  Bookmark,
  Plus,
  Trash2,
  Award,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Sun,
  Moon,
  Search,
  SlidersHorizontal,
  BookMarked,
  BookOpen,
  Check,
  FileText,
  ExternalLink,
  HelpCircle,
  Layers,
  Printer,
  Gamepad2,
  Lightbulb,
  Calculator,
  Atom,
  Languages,
  Brain,
} from 'lucide-react';
import type { EngineTab } from './EnginesLabView';
import { VoicePickerGuide } from './VoicePickerGuide';
import {
  ASSETS,
  CHAPTERS,
  CURRICULUM_EDITION_NOTICE,
  INITIAL_BADGES,
  PRIMARY_SYLLABUS_DIRECTORY,
  PRIMARY_SYLLABUS_NOTICE,
  SCERT_CLASS1_QUESTION_PAPERS,
  SCERT_CLASS1_TEXTBOOKS,
  SCERT_FLAT_CHAPTERS,
  SCERT_SOURCE_NOTICE,
  SUBJECTS,
  type ExtractedBookChapter,
  type ExtractedBookUnit,
  type ExtractedTextbookBook,
} from '../data/curriculum';
import { LESSONS } from '../data/lessons';
import { getChapterLearningFlow, getHeroChapterForStudent } from '../utils/learningFlow';
import { safeHttpUrl } from '../utils/urlSafety';
import { ChapterVisualDiagram } from './ChapterVisualDiagram';
import { MathDisplay } from './MathDisplay';
import {
  UnitInteractiveLab,
  normalizeChapterUnit,
  normalizeScertUnit,
} from './UnitInteractiveLab';
import type {
  AssessmentAttempt,
  ConceptMasteryRecord,
  LabSceneType,
  LearningPlanTask,
  PersistedEduNovaState,
  RouteView,
  StudentNote,
  StudentProfile,
  StudioToolType,
  ThemePreset,
} from '../types/edunova';

interface StudentHomeProps {
  student: StudentProfile;
  completedLessons: string[];
  completedPlayChapters?: string[];
  exploredChapters?: string[];
  flashcardsReviewed?: number;
  attempts: AssessmentAttempt[];
  mastery: ConceptMasteryRecord[];
  planTasks: LearningPlanTask[];
  onToggleTask: (taskId: string) => void;
  onNavigate: (
    view: RouteView,
    payload?: {
      chapterId?: string;
      lessonId?: string;
      sceneId?: LabSceneType;
      toolId?: StudioToolType;
      engineTab?: EngineTab;
    },
  ) => void;
}

export const StudentHomeView: React.FC<StudentHomeProps> = ({
  student,
  completedLessons,
  completedPlayChapters = [],
  exploredChapters = [],
  flashcardsReviewed = 0,
  attempts,
  mastery,
  planTasks,
  onToggleTask,
  onNavigate,
}) => {
  const gradeChapters = CHAPTERS.filter((c) => c.grade === student.grade);
  const gradeChapterIds = new Set(gradeChapters.map((c) => c.id));
  const studentAttempts = attempts.filter((a) => a.studentId === student.id);
  const gradeMastery = mastery.filter((m) => gradeChapterIds.has(m.chapterId));
  const stuTasks = planTasks.filter((t) => t.studentId === student.id);
  const weakConcepts = (gradeMastery.length > 0 ? gradeMastery : mastery)
    .filter((m) => m.level === 'Revision recommended' || m.scorePercent < 70)
    .slice(0, 3);
  const avgAccuracy =
    gradeMastery.length > 0
      ? Math.round(gradeMastery.reduce((a, b) => a + b.scorePercent, 0) / gradeMastery.length)
      : mastery.length > 0
        ? Math.round(mastery.reduce((a, b) => a + b.scorePercent, 0) / mastery.length)
        : 0;

  // Dynamic 5-step guided Continue Learning hero card matching active student's grade
  const heroChapter = getHeroChapterForStudent(
    student,
    exploredChapters,
    completedLessons,
    completedPlayChapters,
    studentAttempts,
  );
  const heroFlow = getChapterLearningFlow(heroChapter, {
    exploredChapters,
    completedLessons,
    completedPlayChapters,
    attempts: studentAttempts,
    reviewedCardsCount: flashcardsReviewed,
  });
  const heroLessonId = heroFlow.primaryLessonId || LESSONS.find((l) => l.grade === student.grade)?.lessonId || LESSONS[0].lessonId;
  const heroSubjName = SUBJECTS.find((s) => s.id === heroChapter.subjectId)?.name || 'Mathematics';
  const heroNext = heroFlow.nextStep;

  const hour = new Date().getHours();
  const timeGreeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Greeting Row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Class {student.grade} · {student.board} · {student.medium}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mt-1 text-balance">
            {timeGreeting}, {student.preferredName}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Pick up your next step below or choose a subject to explore.
          </p>
        </div>

        <div className="flex items-center gap-6 text-right">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Learning points</div>
            <div className="text-xl font-bold font-mono-num text-indigo-600 dark:text-indigo-400">
              {student.points.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Class {student.grade} mastery</div>
            <div className="text-xl font-bold font-mono-num text-emerald-600 dark:text-emerald-400">
              {avgAccuracy}%
            </div>
          </div>
        </div>
      </div>

      {/* Continue Learning Hero Split (2-column items-stretch with 5-Step Guided Flow) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-2.5">
            <div className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              Class {heroChapter.grade} Learning Path · {heroSubjName} · Chapter {heroChapter.number}
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {heroChapter.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {heroChapter.overview}
            </p>
          </div>

          <div className="space-y-4">
            {/* 5-Step Learning Flow Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">
                  Chapter Flow ({heroFlow.completedCount}/{heroFlow.totalSteps} steps complete)
                </span>
                <span className="font-mono-num font-semibold text-slate-900 dark:text-white">
                  {heroFlow.percent}%
                </span>
              </div>
              <div className="flex flex-nowrap overflow-x-auto sm:grid sm:grid-cols-5 gap-1.5 pb-1 sm:pb-0">
                {heroFlow.steps.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() =>
                      onNavigate(st.targetView, {
                        chapterId: heroChapter.id,
                        lessonId: heroLessonId,
                        toolId: st.id === 'play' ? 'play' : heroChapter.studioToolId,
                      })
                    }
                    className={`shrink-0 sm:shrink min-h-[38px] sm:min-h-0 px-3 sm:px-2 py-1.5 rounded-lg border text-[11px] font-medium text-center cursor-pointer transition-colors whitespace-nowrap sm:truncate ${
                      st.done
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                        : st.id === heroNext.id
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200 font-semibold'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-400'
                    }`}
                  >
                    {st.done ? '✓ ' : ''}{st.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  onNavigate(heroNext.targetView, {
                    chapterId: heroChapter.id,
                    lessonId: heroLessonId,
                    toolId: heroNext.id === 'play' ? 'play' : heroChapter.studioToolId,
                  })
                }
                className="btn-tactile inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
              >
                <Play className="h-4 w-4" />
                Continue Step {heroNext.number}: {heroNext.label}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('assessments', { chapterId: heroChapter.id })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ClipboardCheck className="h-4 w-4" />
                Take Quiz
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] bg-slate-100 dark:bg-slate-900">
          <img
            src={ASSETS.fractionsBanner}
            alt="Colorful ceramic and translucent acrylic fraction bars on a study desk"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Subjects Grid (Scoped strictly to student's class chapters) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            My Class {student.grade} Subjects
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('subjects')}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            Browse Class {student.grade} chapters
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SUBJECTS.filter((sub) => gradeChapters.some((c) => c.subjectId === sub.id)).map((sub) => {
            const subChapters = gradeChapters.filter((c) => c.subjectId === sub.id);
            const subMastery = gradeMastery.filter((m) => m.subjectId === sub.id);
            const subPlayDone = subChapters.filter((c) => completedPlayChapters.includes(c.id)).length;
            const subLessonDone = subChapters.filter((c) =>
              c.topics.some((t) => t.lessonId && completedLessons.includes(t.lessonId)),
            ).length;
            const pct = subMastery.length
              ? Math.round(subMastery.reduce((a, b) => a + b.scorePercent, 0) / subMastery.length)
              : subChapters.length > 0
                ? Math.round(((subPlayDone + subLessonDone) / (subChapters.length * 2)) * 100)
                : 0;
            const firstChapter = subChapters[0];
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => onNavigate('subjects', { chapterId: firstChapter?.id })}
                className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors cursor-pointer space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono-num font-medium text-slate-500 dark:text-slate-400">
                    Class {student.grade} · {subChapters.length} ch
                  </span>
                  <span className="text-sm font-bold font-mono-num text-slate-900 dark:text-slate-100">
                    {pct}%
                  </span>
                </div>
                <div>
                  <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {sub.name}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                    {firstChapter ? firstChapter.title : sub.description}
                  </p>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: sub.color }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Learning Engines Launcher */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Learning Engines
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('engines', { engineTab: 'solver' })}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            Open all 8 engines
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              tab: 'solver' as EngineTab,
              title: 'Math Solver',
              subtitle: 'Fractions, LCM, equations & geometry steps',
              icon: Calculator,
              accent: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50',
            },
            {
              tab: 'science' as EngineTab,
              title: 'Science & Units',
              subtitle: 'Converters, physics formulas & elements',
              icon: Atom,
              accent: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/50',
            },
            {
              tab: 'script' as EngineTab,
              title: 'മലയാളം Script',
              subtitle: 'Type Manglish to Malayalam with audio',
              icon: Languages,
              accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50',
            },
            {
              tab: 'sm2' as EngineTab,
              title: 'SM-2 Memory',
              subtitle: 'Spaced repetition & 14-day retention curve',
              icon: Brain,
              accent: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => onNavigate('engines', { engineTab: item.tab })}
                className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4 hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors cursor-pointer flex items-start gap-3"
              >
                <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${item.accent}`}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {item.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lower Row: Today's Plan + Recommended Revision + 3D Lab Spotlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Today's Plan */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Today&apos;s Learning Plan
            </h2>
            <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
              {stuTasks.filter((t) => t.completed).length}/{stuTasks.length} completed
            </span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {stuTasks.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No tasks assigned yet. Continue your next chapter step above.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('subjects')}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Browse Class {student.grade} chapters
                </button>
              </div>
            ) : (
              stuTasks.map((t) => (
                <div key={t.id} className="py-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleTask(t.id)}
                    className="flex items-center gap-3 text-left cursor-pointer"
                  >
                    {t.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Circle className="h-4 w-4 text-slate-400 shrink-0" />
                    )}
                    <div>
                      <div className={`text-sm font-medium ${t.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-slate-100'}`}>
                        {t.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {t.subject} · {t.durationMinutes} min · {t.type}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const matchedLessonId =
                        LESSONS.find((l) => l.chapterId === t.chapterId)?.lessonId || heroLessonId;
                      if (t.type === 'assessment') {
                        onNavigate('assessments', { chapterId: t.chapterId });
                      } else if (t.type === 'lab') {
                        onNavigate('lab3d', { sceneId: student.grade === 1 ? 'plant' : 'water_cycle' });
                      } else if (t.type === 'practice') {
                        onNavigate('playground', { toolId: 'play', chapterId: t.chapterId });
                      } else if (t.type === 'revision') {
                        onNavigate('revision');
                      } else {
                        onNavigate('classroom', { lessonId: matchedLessonId });
                      }
                    }}
                    className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline shrink-0 cursor-pointer"
                  >
                    Open
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recommended Revision & 3D Lab Shortcuts */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Recommended Revision
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {weakConcepts.length > 0 ? (
                weakConcepts.map((m) => (
                  <div key={m.conceptTag} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{m.label}</div>
                      <div className="text-slate-500 dark:text-slate-400 mt-0.5">{m.recommendation}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('revision')}
                      className="text-indigo-600 dark:text-indigo-400 font-medium shrink-0 cursor-pointer hover:underline"
                    >
                      Revise
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 py-2">Great work! Keep revisiting flashcards to maintain long-term retention.</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('lab3d', { sceneId: student.grade === 1 ? 'plant' : 'water_cycle' })}
              className="group relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 text-left aspect-[16/9] cursor-pointer"
            >
              <img src={ASSETS.waterCycleBanner} alt="Water cycle over Kerala Western Ghats" referrerPolicy="no-referrer" className="w-full h-full object-cover hover-zoom" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent p-3.5 flex flex-col justify-end text-white">
                <span className="inline-flex items-center gap-1 text-[11px] text-cyan-200">
                  <Box className="h-3 w-3" /> 3D Lab
                </span>
                <span className="text-sm font-semibold">{student.grade === 1 ? 'Plant & Nature 3D' : 'The Water Cycle'}</span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('lab3d', { sceneId: student.grade === 1 ? 'earth_day_night' : 'solar' })}
              className="group relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 text-left aspect-[16/9] cursor-pointer"
            >
              <img src={ASSETS.solarSystemBanner} alt="Solar system planets orbiting Sun" referrerPolicy="no-referrer" className="w-full h-full object-cover hover-zoom" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent p-3.5 flex flex-col justify-end text-white">
                <span className="inline-flex items-center gap-1 text-[11px] text-amber-200">
                  <Box className="h-3 w-3" /> 3D Lab
                </span>
                <span className="text-sm font-semibold">{student.grade === 1 ? 'Day & Night Earth' : 'Solar System'}</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Curriculum Edition Notice */}
      <div className="text-[11px] text-slate-500 dark:text-slate-400">
        {CURRICULUM_EDITION_NOTICE} · {studentAttempts.length} recorded attempt{studentAttempts.length === 1 ? '' : 's'} for {student.preferredName}.
      </div>
    </div>
  );
};

interface SubjectsViewProps {
  student?: StudentProfile;
  canSwitchGrade?: boolean;
  completedLessons?: string[];
  completedPlayChapters?: string[];
  exploredChapters?: string[];
  attempts?: AssessmentAttempt[];
  onExploreChapter?: (chapterId: string) => void;
  onNavigate: (
    view: RouteView,
    payload?: { chapterId?: string; lessonId?: string; sceneId?: LabSceneType; toolId?: StudioToolType },
  ) => void;
}

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  student,
  canSwitchGrade = false,
  completedLessons = [],
  completedPlayChapters = [],
  exploredChapters = [],
  attempts = [],
  onExploreChapter,
  onNavigate,
}) => {
  const studentGrade = (student?.grade as 1 | 2 | 3 | 6) || 6;
  const [libraryMode, setLibraryMode] = useState<'textbooks' | 'papers' | 'chapters' | 'syllabus'>(
    studentGrade === 1 ? 'textbooks' : 'chapters',
  );
  const [selectedGrade, setSelectedGrade] = useState<'all' | 1 | 2 | 3 | 6>(studentGrade);
  const [showOtherClasses, setShowOtherClasses] = useState(false);
  const [selectedBoard, setSelectedBoard] = useState<'all' | 'NCERT / CBSE' | 'Kerala State SCERT'>('all');
  const [selectedSubjectId, setSelectedSubjectId] = useState('all');
  const [textbookSubject, setTextbookSubject] = useState<string>('all');
  const [selectedBookId, setSelectedBookId] = useState<string>(
    SCERT_CLASS1_TEXTBOOKS[0]?.resourceId || '',
  );
  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    SCERT_CLASS1_TEXTBOOKS[0]?.units[0]?.chapters[0]?.id || '',
  );
  const [paperSubject, setPaperSubject] = useState<string>('all');
  const [selectedPaperId, setSelectedPaperId] = useState<string>(
    SCERT_CLASS1_QUESTION_PAPERS[0]?.resourceId || '',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedChapterId, setExpandedChapterId] = useState<string>(
    CHAPTERS.find((c) => c.grade === studentGrade)?.id || 'c1-math-numbers',
  );

  useEffect(() => {
    setSelectedGrade(studentGrade);
    setShowOtherClasses(false);
    setLibraryMode((prev) => {
      if (studentGrade !== 1 && (prev === 'textbooks' || prev === 'papers')) return 'chapters';
      if (studentGrade === 1 && prev === 'chapters') return 'textbooks';
      return prev;
    });
    const first = CHAPTERS.find((c) => c.grade === studentGrade);
    if (first) setExpandedChapterId(first.id);
  }, [student?.id, studentGrade]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [paperSelections, setPaperSelections] = useState<Record<string, string>>({});
  const [revealedPaperAnswers, setRevealedPaperAnswers] = useState<Record<string, boolean>>({});

  const q = searchQuery.trim().toLowerCase();

  const matchingBooks = SCERT_CLASS1_TEXTBOOKS.filter((book) => {
    const matchSub = textbookSubject === 'all' || book.subject === textbookSubject;
    if (!matchSub) return false;
    if (!q) return true;
    return (
      book.bookTitle.toLowerCase().includes(q) ||
      book.subject.toLowerCase().includes(q) ||
      book.units.some(
        (u) =>
          u.unitTitle.toLowerCase().includes(q) ||
          u.theme.toLowerCase().includes(q) ||
          u.chapters.some(
            (ch) =>
              ch.title.toLowerCase().includes(q) ||
              ch.summary.toLowerCase().includes(q) ||
              ch.coreConcepts.some((c) => c.toLowerCase().includes(q)) ||
              ch.keyVocabulary.some((v) => v.term.toLowerCase().includes(q)),
          ),
      )
    );
  });

  const matchingFlatChapters = q
    ? SCERT_FLAT_CHAPTERS.filter((entry) => {
        const matchSub = textbookSubject === 'all' || entry.subject === textbookSubject;
        if (!matchSub) return false;
        const ch = entry.chapter;
        return (
          ch.title.toLowerCase().includes(q) ||
          entry.unitTitle.toLowerCase().includes(q) ||
          entry.bookTitle.toLowerCase().includes(q) ||
          ch.summary.toLowerCase().includes(q) ||
          ch.coreConcepts.some((c) => c.toLowerCase().includes(q)) ||
          ch.activities.some((a) => a.toLowerCase().includes(q)) ||
          ch.keyVocabulary.some(
            (v) => v.term.toLowerCase().includes(q) || v.meaning.toLowerCase().includes(q),
          )
        );
      })
    : [];

  const activeBook: ExtractedTextbookBook =
    matchingBooks.find((b) => b.resourceId === selectedBookId) ||
    matchingBooks[0] ||
    SCERT_CLASS1_TEXTBOOKS[0];

  let activeUnit: ExtractedBookUnit = activeBook.units[0];
  let activeChapter: ExtractedBookChapter | undefined;
  for (const unit of activeBook.units) {
    const found = unit.chapters.find((c) => c.id === selectedChapterId);
    if (found) {
      activeUnit = unit;
      activeChapter = found;
      break;
    }
  }
  if (!activeChapter) {
    activeUnit = activeBook.units[0];
    activeChapter = activeUnit?.chapters[0];
  }

  const matchingPapers = SCERT_CLASS1_QUESTION_PAPERS.filter((paper) => {
    const matchSub = paperSubject === 'all' || paper.subject === paperSubject;
    if (!matchSub) return false;
    if (!q) return true;
    return (
      paper.examTitle.toLowerCase().includes(q) ||
      paper.subject.toLowerCase().includes(q) ||
      paper.sections.some(
        (sec) =>
          sec.title.toLowerCase().includes(q) ||
          sec.questions.some((qp) => qp.prompt.toLowerCase().includes(q)),
      )
    );
  });

  const activePaper =
    matchingPapers.find((p) => p.resourceId === selectedPaperId) ||
    matchingPapers[0] ||
    SCERT_CLASS1_QUESTION_PAPERS[0];

  const chapters = CHAPTERS.filter((c) => {
    const matchGrade = selectedGrade === 'all' || c.grade === selectedGrade;
    const matchSub = selectedSubjectId === 'all' || c.subjectId === selectedSubjectId;
    const matchSearch =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.overview.toLowerCase().includes(q) ||
      c.keyVocabulary.some((v) => v.term.toLowerCase().includes(q));
    return matchGrade && matchSub && matchSearch;
  });

  const syllabusEntries = PRIMARY_SYLLABUS_DIRECTORY.filter((s) => {
    const matchGrade = selectedGrade === 'all' || selectedGrade === 6 || s.grade === selectedGrade;
    const matchBoard = selectedBoard === 'all' || s.board === selectedBoard;
    const matchSub = selectedSubjectId === 'all' || s.subjectId === selectedSubjectId;
    const matchSearch =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.bookTitle.toLowerCase().includes(q) ||
      s.theme.toLowerCase().includes(q);
    return matchGrade && matchBoard && matchSub && matchSearch;
  });

  const totalConvertedActivities = SCERT_CLASS1_QUESTION_PAPERS.reduce(
    (sum, p) => sum + p.sections.reduce((sSum, s) => sSum + s.questions.length, 0),
    0,
  );

  const handleSelectBook = (book: ExtractedTextbookBook) => {
    setSelectedBookId(book.resourceId);
    const firstCh = book.units[0]?.chapters[0];
    if (firstCh) setSelectedChapterId(firstCh.id);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {canSwitchGrade && showOtherClasses ? 'All Study Library (Classes 1, 2, 3 & 6)' : `Class ${studentGrade} Study Library`}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-3xl">
            {studentGrade === 1 || (canSwitchGrade && showOtherClasses)
              ? `${SCERT_CLASS1_TEXTBOOKS.length} converted SCERT Class 1 textbooks (${SCERT_FLAT_CHAPTERS.length} chapters) · ${SCERT_CLASS1_QUESTION_PAPERS.length} Term-I papers (${totalConvertedActivities} activities) · ${chapters.length} relevant chapters.`
              : `Showing ${chapters.length} Class ${studentGrade} AI study chapters, visual diagrams, worked examples, and syllabus outcomes (${student?.board || 'CBSE / SCERT'}).`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canSwitchGrade && (
            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer mr-2">
              <input
                type="checkbox"
                checked={showOtherClasses}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setShowOtherClasses(checked);
                  setSelectedGrade(checked ? 'all' : studentGrade);
                }}
                className="accent-indigo-600"
              />
              Show other classes
            </label>
          )}
          <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 shrink-0 text-xs font-medium">
            {(studentGrade === 1 || (canSwitchGrade && showOtherClasses)) && (
              <>
                <button
                  type="button"
                  onClick={() => setLibraryMode('textbooks')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg cursor-pointer ${
                    libraryMode === 'textbooks' ? 'bg-white dark:bg-[#151C30] text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  SCERT Textbooks ({SCERT_CLASS1_TEXTBOOKS.length})
                </button>
                <button
                  type="button"
                  onClick={() => setLibraryMode('papers')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg cursor-pointer ${
                    libraryMode === 'papers' ? 'bg-white dark:bg-[#151C30] text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  Exam Papers ({SCERT_CLASS1_QUESTION_PAPERS.length})
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setLibraryMode('chapters')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg cursor-pointer ${
                libraryMode === 'chapters' ? 'bg-white dark:bg-[#151C30] text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <BookMarked className="h-3.5 w-3.5" />
              Study Chapters ({chapters.length})
            </button>
            <button
              type="button"
              onClick={() => setLibraryMode('syllabus')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg cursor-pointer ${
                libraryMode === 'syllabus' ? 'bg-white dark:bg-[#151C30] text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Syllabus ({syllabusEntries.length})
            </button>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      {(libraryMode === 'textbooks' || libraryMode === 'papers') && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 text-xs">
            {(libraryMode === 'textbooks'
              ? ['all', 'Mathematics', 'English', 'ICT', 'Malayalam', 'Arabic']
              : ['all', 'Mathematics', 'Malayalam', 'English']
            ).map((sub) => {
              const activeVal = libraryMode === 'textbooks' ? textbookSubject : paperSubject;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() =>
                    libraryMode === 'textbooks' ? setTextbookSubject(sub) : setPaperSubject(sub)
                  }
                  className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
                    activeVal === sub
                      ? 'bg-white dark:bg-[#151C30] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {sub === 'all' ? 'All Subjects' : sub}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-auto sm:flex-1 min-w-0 sm:min-w-[200px] max-w-sm">
            <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                libraryMode === 'textbooks'
                  ? 'Search 101 converted chapters, concepts, vocab...'
                  : 'Search Term-I question papers and activities...'
              }
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            />
          </div>
        </div>
      )}

      {/* Filters Row (for AI Study Chapters & Syllabus Directory) */}
      {(libraryMode === 'chapters' || libraryMode === 'syllabus') && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {canSwitchGrade && showOtherClasses ? (
              <div className="flex flex-wrap gap-1.5 text-xs">
                {(['all', 1, 2, 3, 6] as const).map((g) => (
                  <button
                    key={String(g)}
                    type="button"
                    onClick={() => {
                      setSelectedGrade(g);
                      const first = CHAPTERS.find(
                        (c) =>
                          (g === 'all' || c.grade === g) &&
                          (selectedSubjectId === 'all' || c.subjectId === selectedSubjectId),
                      );
                      if (first) setExpandedChapterId(first.id);
                    }}
                    className={`px-3 py-1.5 rounded-lg font-medium border cursor-pointer ${
                      selectedGrade === g
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {g === 'all' ? 'All Classes' : `Class ${g}`}
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                Showing Class {studentGrade} content ({student?.board || 'CBSE & SCERT'})
              </div>
            )}

            <div className="relative w-full sm:w-auto sm:flex-1 min-w-0 sm:min-w-[180px] max-w-xs">
              <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chapters, books, or vocabulary..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 w-fit">
              <button
                type="button"
                onClick={() => setSelectedSubjectId('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                  selectedSubjectId === 'all' ? 'bg-white dark:bg-[#151C30] text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                All Subjects
              </button>
              {SUBJECTS.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubjectId(sub.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                    selectedSubjectId === sub.id ? 'bg-white dark:bg-[#151C30] text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {sub.name}
                </button>
              ))}
            </div>

            {libraryMode === 'syllabus' && (
              <select
                aria-label="Filter syllabus board"
                value={selectedBoard}
                onChange={(e) => setSelectedBoard(e.target.value as typeof selectedBoard)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 cursor-pointer"
              >
                <option value="all">All Boards (NCERT & SCERT)</option>
                <option value="NCERT / CBSE">NCERT / CBSE</option>
                <option value="Kerala State SCERT">Kerala State SCERT</option>
              </select>
            )}
          </div>
        </div>
      )}

      {/* MODE 1: CONVERTED TEXTBOOKS (8 Books, 43 Units, 101 Chapters) */}
      {libraryMode === 'textbooks' && (
        <div className="space-y-4">
          {/* Quick cross-book chapter search hits */}
          {q && (
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 space-y-2.5">
              <div className="text-xs font-semibold text-indigo-800 dark:text-indigo-300">
                Matching Textbook Chapters ({matchingFlatChapters.length})
              </div>
              {matchingFlatChapters.length === 0 ? (
                <div className="text-xs text-slate-500">No converted chapters match &ldquo;{searchQuery}&rdquo;.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {matchingFlatChapters.slice(0, 9).map((hit) => (
                    <button
                      key={hit.chapter.id}
                      type="button"
                      onClick={() => {
                        setSelectedBookId(hit.bookResourceId);
                        setSelectedChapterId(hit.chapter.id);
                      }}
                      className={`text-left rounded-lg border p-2.5 text-xs cursor-pointer transition-colors ${
                        activeChapter?.id === hit.chapter.id
                          ? 'border-indigo-600 bg-white dark:bg-[#151C30]'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] hover:border-indigo-400'
                      }`}
                    >
                      <div className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
                        {hit.subject} · {hit.bookTitle} · pp. {hit.chapter.pageRange}
                      </div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 line-clamp-1">
                        Ch {hit.chapter.chapterNumber}: {hit.chapter.title}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Book Selector Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {matchingBooks.map((book) => {
              const chCount = book.units.reduce((s, u) => s + u.chapters.length, 0);
              const isSelected = activeBook.resourceId === book.resourceId;
              return (
                <button
                  key={book.resourceId}
                  type="button"
                  onClick={() => handleSelectBook(book)}
                  className={`text-left rounded-xl border p-4 transition-colors cursor-pointer space-y-1.5 ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] hover:border-indigo-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      {book.subject}
                    </span>
                    <span className="text-slate-500 font-mono-num">{book.totalPages} pp.</span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100 line-clamp-2">
                    {book.bookTitle}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {book.medium} · {book.units.length} units · {chCount} chapters
                  </div>
                </button>
              );
            })}
          </div>

          {/* 2-Column Chapter Reader */}
          {activeChapter && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column: Units & Chapters Navigation */}
              <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50">
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {activeBook.bookTitle}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {activeBook.edition} · {activeBook.units.length} units
                  </div>
                </div>
                <div className="max-h-[320px] lg:max-h-[680px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {activeBook.units.map((unit) => (
                    <div key={unit.id} className="p-3 space-y-1.5">
                      <div className="px-1">
                        <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                          Unit {unit.unitNumber} · pp. {unit.pageRange}
                        </div>
                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {unit.unitTitle}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {unit.theme}
                        </div>
                      </div>
                      <div className="space-y-1 pt-1">
                        {unit.chapters.map((ch) => {
                          const isChSelected = activeChapter?.id === ch.id;
                          return (
                            <button
                              key={ch.id}
                              type="button"
                              onClick={() => setSelectedChapterId(ch.id)}
                              className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                isChSelected
                                  ? 'bg-indigo-600 text-white font-semibold'
                                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              <span className="truncate">
                                Ch {ch.chapterNumber}: {ch.title}
                              </span>
                              <span
                                className={`text-[10px] font-mono-num shrink-0 ${
                                  isChSelected ? 'text-indigo-100' : 'text-slate-400'
                                }`}
                              >
                                pp. {ch.pageRange}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Full Converted Chapter Reader */}
              <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 sm:p-6 space-y-6">
                <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      {activeBook.bookTitle} &rsaquo; Unit {activeUnit.unitNumber}: {activeUnit.unitTitle} &middot; Pages {activeChapter.pageRange}
                    </span>
                    <span className="font-medium text-emerald-700 dark:text-emerald-400">
                      {activeBook.edition}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    Chapter {activeChapter.chapterNumber}: {activeChapter.title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('classroom', { lessonId: activeBook.linkedLessonId })}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Attend AI Class
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('assessments', { chapterId: activeBook.linkedChapterId })}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-emerald-200 text-emerald-700 dark:border-emerald-800 dark:text-emerald-300 cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      Practice Chapter Quiz
                    </button>
                    {safeHttpUrl(activeBook.sourceUrl) && (
                      <a
                        href={safeHttpUrl(activeBook.sourceUrl)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Official Source
                      </a>
                    )}
                  </div>
                </div>

                {/* Chapter Summary */}
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Chapter Overview
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeChapter.summary}
                  </p>
                </div>

                {/* Core Concepts */}
                {activeChapter.coreConcepts.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Core Concepts
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeChapter.coreConcepts.map((concept) => (
                        <span
                          key={concept}
                          className="px-2.5 py-1 rounded-md border border-indigo-200 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-950/40 text-xs text-indigo-800 dark:text-indigo-200"
                        >
                          {concept}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Outcomes & Activities 2-col */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                  <div className="space-y-2">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      Learning Outcomes
                    </div>
                    <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
                      {activeChapter.learningOutcomes.map((out, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{out}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      Textbook Activities
                    </div>
                    <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
                      {activeChapter.activities.map((act, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Layers className="h-3.5 w-3.5 text-indigo-600 shrink-0 mt-0.5" />
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Key Vocabulary */}
                {activeChapter.keyVocabulary.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Key Vocabulary (English · Malayalam · Hindi)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {activeChapter.keyVocabulary.map((v) => (
                        <div
                          key={v.term}
                          className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3 text-xs space-y-1"
                        >
                          <div className="font-semibold text-slate-900 dark:text-slate-100">{v.term}</div>
                          <div className="text-slate-600 dark:text-slate-300">{v.meaning}</div>
                          {(v.malayalam || v.hindi) && (
                            <div className="text-[11px] flex flex-wrap gap-x-3 gap-y-0.5 pt-0.5">
                              {v.malayalam && (
                                <span className="text-cyan-700 dark:text-cyan-400">{v.malayalam}</span>
                              )}
                              {v.hindi && (
                                <span className="text-amber-700 dark:text-amber-400">{v.hindi}</span>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Check Yourself (Interactive Textbook Exercises) */}
                {activeChapter.sampleQuestions.length > 0 && (
                  <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Check Yourself — Chapter Exercises ({activeChapter.sampleQuestions.length})
                    </div>
                    <div className="space-y-3">
                      {activeChapter.sampleQuestions.map((sq, idx) => {
                        const qKey = `${activeChapter!.id}::${idx}`;
                        const picked = selectedAnswers[qKey];
                        const isRevealed = Boolean(revealedAnswers[qKey]);
                        const showHint = Boolean(revealedHints[qKey]);
                        const isCorrect =
                          picked && picked.trim().toLowerCase() === sq.answer.trim().toLowerCase();

                        return (
                          <div
                            key={qKey}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-slate-900/30"
                          >
                            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                              {idx + 1}. {sq.question}
                            </div>

                            {sq.options && sq.options.length > 0 && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {sq.options.map((opt) => {
                                  const isPicked = picked === opt;
                                  const optMatchesAnswer =
                                    opt.trim().toLowerCase() === sq.answer.trim().toLowerCase();
                                  let btnClass =
                                    'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-700 dark:text-slate-200 hover:border-indigo-400';
                                  if (isPicked && optMatchesAnswer) {
                                    btnClass =
                                      'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                                  } else if (isPicked && !optMatchesAnswer) {
                                    btnClass =
                                      'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200';
                                  }
                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() =>
                                        setSelectedAnswers((prev) => ({ ...prev, [qKey]: opt }))
                                      }
                                      className={`text-left px-3 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${btnClass}`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {picked && (
                              <div
                                className={`text-xs font-medium ${
                                  isCorrect
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-amber-700 dark:text-amber-400'
                                }`}
                              >
                                {isCorrect
                                  ? 'Well done! That matches the textbook answer.'
                                  : 'Try another option or open the hint below.'}
                              </div>
                            )}

                            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedHints((prev) => ({ ...prev, [qKey]: !prev[qKey] }))
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer hover:bg-white dark:hover:bg-slate-800"
                              >
                                <HelpCircle className="h-3 w-3" />
                                {showHint ? 'Hide Hint' : 'Show Hint'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedAnswers((prev) => ({ ...prev, [qKey]: !prev[qKey] }))
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 cursor-pointer hover:bg-indigo-50 dark:hover:bg-indigo-950/40"
                              >
                                {isRevealed ? 'Hide Answer' : 'Show Answer'}
                              </button>
                            </div>

                            {showHint && (
                              <div className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-[#151C30] rounded-lg px-3 py-2 border border-slate-200 dark:border-slate-800">
                                <strong>Hint:</strong> {sq.hint}
                              </div>
                            )}
                            {isRevealed && (
                              <div className="text-xs text-emerald-900 dark:text-emerald-200 bg-emerald-50/80 dark:bg-emerald-950/30 rounded-lg px-3 py-2 border border-emerald-200 dark:border-emerald-900">
                                <strong>Answer:</strong> {sq.answer}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Unit-Wise Interactive Learning Lab (available for every SCERT unit) */}
                {activeUnit && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                    <UnitInteractiveLab
                      key={activeUnit.id}
                      unit={normalizeScertUnit(activeUnit, activeBook.bookTitle, activeBook.subject, 1)}
                      compact
                      onOpenStudio={(toolId) =>
                        onNavigate('playground', { toolId, chapterId: activeBook.linkedChapterId })
                      }
                      onOpen3D={(sceneId) => onNavigate('lab3d', { sceneId })}
                    />
                  </div>
                )}

                <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-2">
                  {SCERT_SOURCE_NOTICE}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: CONVERTED TERM-I EXAM PAPERS (4 Papers, 22 Sections, 45 Activities) */}
      {libraryMode === 'papers' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {matchingPapers.map((paper) => {
              const actCount = paper.sections.reduce((s, sec) => s + sec.questions.length, 0);
              const isSelected = activePaper.resourceId === paper.resourceId;
              return (
                <button
                  key={paper.resourceId}
                  type="button"
                  onClick={() => setSelectedPaperId(paper.resourceId)}
                  className={`text-left rounded-xl border p-4 cursor-pointer transition-colors space-y-1.5 ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] hover:border-emerald-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {paper.subject}
                    </span>
                    <span className="text-slate-500">{paper.duration}</span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100 line-clamp-2">
                    {paper.examTitle}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {paper.medium} · {paper.sections.length} sections · {actCount} activities
                  </div>
                </button>
              );
            })}
          </div>

          {activePaper && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 sm:p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Class {activePaper.grade} · {activePaper.subject} · {activePaper.medium} · Duration {activePaper.duration}
                    {activePaper.totalMarks ? ` · ${activePaper.totalMarks} Marks` : ''}
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    {activePaper.examTitle}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('assessments', { chapterId: activePaper.linkedChapterId })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" />
                    Practice Related Quiz
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print Paper
                  </button>
                  {safeHttpUrl(activePaper.sourceUrl) && (
                    <a
                      href={safeHttpUrl(activePaper.sourceUrl)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Official Source
                    </a>
                  )}
                </div>
              </div>

              <div className="space-y-5">
                {activePaper.sections.map((sec, sIdx) => (
                  <div
                    key={`${activePaper.resourceId}-sec-${sIdx}`}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/40 dark:bg-slate-900/20"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {sec.title}
                        </h3>
                        <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
                          {sec.activityType}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                        {sec.instructions}
                      </p>
                    </div>

                    <div className="space-y-3">
                      {sec.questions.map((qp, qIdx) => {
                        const qpKey = `${activePaper.resourceId}::${sIdx}::${qIdx}`;
                        const chosen = paperSelections[qpKey];
                        const showSug = Boolean(revealedPaperAnswers[qpKey]);
                        return (
                          <div
                            key={qpKey}
                            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-3.5 space-y-2.5"
                          >
                            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                              <span className="font-mono-num text-indigo-600 dark:text-indigo-400 mr-1.5">
                                {qp.number}
                              </span>
                              {qp.prompt}
                            </div>

                            {qp.options && qp.options.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {qp.options.map((opt) => (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() =>
                                      setPaperSelections((prev) => ({ ...prev, [qpKey]: opt }))
                                    }
                                    className={`px-3 py-1.5 rounded-lg border text-xs cursor-pointer ${
                                      chosen === opt
                                        ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 font-semibold'
                                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                ))}
                              </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                              {qp.skillsTested ? (
                                <span className="text-slate-500 dark:text-slate-400">
                                  Skill tested: {qp.skillsTested}
                                </span>
                              ) : (
                                <span />
                              )}
                              {qp.suggestedAnswer && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setRevealedPaperAnswers((prev) => ({
                                      ...prev,
                                      [qpKey]: !prev[qpKey],
                                    }))
                                  }
                                  className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline cursor-pointer"
                                >
                                  {showSug ? 'Hide Suggested Answer' : 'Show Suggested Answer'}
                                </button>
                              )}
                            </div>

                            {showSug && qp.suggestedAnswer && (
                              <div className="text-xs text-emerald-900 dark:text-emerald-200 bg-emerald-50/80 dark:bg-emerald-950/30 rounded-lg px-3 py-2 border border-emerald-200 dark:border-emerald-900">
                                <strong>Suggested Answer:</strong> {qp.suggestedAnswer}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {libraryMode === 'chapters' && (
        <div className="space-y-3">
          {chapters.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-500">
              No chapters match your current search and filter.
            </div>
          ) : (
            chapters.map((ch) => {
              const isOpen = expandedChapterId === ch.id;
              const subjName = SUBJECTS.find((s) => s.id === ch.subjectId)?.name || 'General';
              const flow = getChapterLearningFlow(ch, {
                exploredChapters,
                completedLessons,
                completedPlayChapters,
                attempts,
              });
              const lessonId = flow.primaryLessonId || LESSONS.find((l) => l.chapterId === ch.id)?.lessonId;
              return (
                <div key={ch.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      const nextOpen = isOpen ? '' : ch.id;
                      setExpandedChapterId(nextOpen);
                      if (nextOpen) onExploreChapter?.(ch.id);
                    }}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Class {ch.grade} · {subjName} · Chapter {ch.number} · {flow.completedCount}/{flow.totalSteps} flow steps
                      </div>
                      <div className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                        {ch.title}
                      </div>
                    </div>
                    {isOpen ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-5">
                      {/* 5-Step Guided Flow Tracker */}
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 pt-1">
                        {flow.steps.map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => {
                              if (st.id === 'study') {
                                onExploreChapter?.(ch.id);
                              } else {
                                onNavigate(st.targetView, {
                                  chapterId: ch.id,
                                  lessonId,
                                  toolId: st.id === 'play' ? 'play' : ch.studioToolId,
                                });
                              }
                            }}
                            className={`px-2.5 py-2 rounded-lg border text-[11px] font-medium text-center cursor-pointer transition-colors ${
                              st.done
                                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                                : st.id === flow.nextStep.id
                                  ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200 font-semibold'
                                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-400'
                            }`}
                          >
                            {st.done ? '✓ ' : ''}{st.shortLabel}
                          </button>
                        ))}
                      </div>

                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{ch.overview}</p>

                      {/* Visual Concept Explorer */}
                      <ChapterVisualDiagram chapter={ch} />

                      {ch.realLifeExample && (
                        <div className="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900 px-4 py-2.5 text-xs text-emerald-900 dark:text-emerald-200">
                          <strong>Everyday Example:</strong> {ch.realLifeExample}
                        </div>
                      )}

                      {/* Worked Example Questions */}
                      {ch.workedExamples && ch.workedExamples.length > 0 && (
                        <div className="space-y-2.5">
                          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                            <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                            Solved Worked Examples ({ch.workedExamples.length})
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {ch.workedExamples.map((ex) => (
                              <div
                                key={ex.id}
                                className="rounded-xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 p-3.5 text-xs space-y-2"
                              >
                                <div className="font-bold text-slate-900 dark:text-slate-100">{ex.title}</div>
                                <div className="text-slate-700 dark:text-slate-300">{ex.problem}</div>
                                <ol className="list-decimal list-inside space-y-1 text-slate-600 dark:text-slate-400">
                                  {ex.steps.map((s, idx) => (
                                    <li key={idx}>{s}</li>
                                  ))}
                                </ol>
                                <div className="font-semibold text-emerald-700 dark:text-emerald-300">
                                  Answer: {ex.answer}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                        <div className="space-y-2">
                          <div className="font-semibold text-slate-900 dark:text-slate-100">Learning Objectives</div>
                          <ul className="list-disc list-inside space-y-1 text-slate-600 dark:text-slate-300">
                            {ch.learningObjectives.map((obj, i) => <li key={i}>{obj}</li>)}
                          </ul>
                          {ch.commonMistakes.length > 0 && (
                            <div className="pt-2">
                              <div className="font-semibold text-amber-800 dark:text-amber-300">Common Mistake to Watch</div>
                              <ul className="list-disc list-inside space-y-1 text-slate-600 dark:text-slate-300 mt-1">
                                {ch.commonMistakes.map((m, i) => <li key={i}>{m}</li>)}
                              </ul>
                            </div>
                          )}
                        </div>
                        <div className="space-y-2">
                          <div className="font-semibold text-slate-900 dark:text-slate-100">Key Vocabulary (English · Malayalam · Hindi)</div>
                          <div className="space-y-1.5">
                            {ch.keyVocabulary.map((v) => (
                              <div key={v.term} className="text-slate-600 dark:text-slate-300">
                                <strong className="text-slate-900 dark:text-slate-100">{v.term}:</strong> {v.meaning}{' '}
                                {v.malayalam && <span className="text-cyan-700 dark:text-cyan-400">· {v.malayalam}</span>}{' '}
                                {v.hindi && <span className="text-amber-700 dark:text-amber-400">· {v.hindi}</span>}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {ch.formulas.length > 0 && (
                        <div className="flex flex-wrap gap-6 rounded-lg bg-slate-50 dark:bg-slate-900/70 px-4 py-3 text-sm">
                          {ch.formulas.map((f) => (
                            <div key={f.label} className="space-y-1">
                              <div className="text-[11px] text-slate-500">{f.label}</div>
                              <MathDisplay latex={f.latex} className="text-slate-900 dark:text-slate-100" />
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => onNavigate('classroom', { lessonId: lessonId || 'lesson-math-fractions-001', chapterId: ch.id })}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                        >
                          <Play className="h-3.5 w-3.5" />
                          Attend AI Class
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('playground', { toolId: 'play', chapterId: ch.id })}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-600 text-white cursor-pointer"
                        >
                          <Gamepad2 className="h-3.5 w-3.5" />
                          Play &amp; Learn
                        </button>
                        {(ch.studioToolId || ch.hasFractionBuilder) && (
                          <button
                            type="button"
                            onClick={() => onNavigate('playground', { toolId: ch.studioToolId || 'fractions', chapterId: ch.id })}
                            className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            Interactive Studio
                          </button>
                        )}
                        {ch.scene3dId && (
                          <button
                            type="button"
                            onClick={() => onNavigate('lab3d', { sceneId: ch.scene3dId })}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            <Box className="h-3.5 w-3.5" />
                            Open 3D Lab
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onNavigate('assessments', { chapterId: ch.id })}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-emerald-200 text-emerald-700 dark:border-emerald-800 dark:text-emerald-300 cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                        >
                          <ClipboardCheck className="h-3.5 w-3.5" />
                          Chapter Quiz
                        </button>
                      </div>

                      {/* Unit-Wise Interactive Learning Lab for this chapter unit */}
                      <UnitInteractiveLab
                        key={`unit-${ch.id}`}
                        unit={normalizeChapterUnit(ch, subjName)}
                        compact
                        onOpenStudio={(toolId) =>
                          onNavigate('playground', { toolId, chapterId: ch.id })
                        }
                        onOpen3D={(sceneId) => onNavigate('lab3d', { sceneId })}
                      />

                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{ch.sourceLabel}</div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {libraryMode === 'syllabus' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Class</th>
                  <th className="px-4 py-3 font-medium">Book & Board</th>
                  <th className="px-4 py-3 font-medium">Ch</th>
                  <th className="px-4 py-3 font-medium">Chapter Title & Theme</th>
                  <th className="px-4 py-3 font-medium">Learning Outcome</th>
                  <th className="px-4 py-3 font-medium text-right">Study</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {syllabusEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3 font-mono-num font-semibold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                      Class {entry.grade}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-medium text-slate-900 dark:text-slate-100">{entry.bookTitle}</div>
                      <div className="text-[11px] text-slate-500">{entry.subject} · {entry.board}</div>
                    </td>
                    <td className="px-4 py-3 font-mono-num text-slate-600 dark:text-slate-400">{entry.chapterNumber}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900 dark:text-slate-100">{entry.title}</div>
                      <div className="text-[11px] text-slate-500">{entry.unit ? `${entry.unit} · ` : ''}{entry.theme}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 max-w-xs">{entry.keyOutcome}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                      {entry.linkedLessonId && (
                        <button
                          type="button"
                          onClick={() => onNavigate('classroom', { lessonId: entry.linkedLessonId })}
                          className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
                        >
                          Class
                        </button>
                      )}
                      {entry.linkedChapterId && (
                        <button
                          type="button"
                          onClick={() => onNavigate('assessments', { chapterId: entry.linkedChapterId })}
                          className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline cursor-pointer"
                        >
                          Quiz
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">{PRIMARY_SYLLABUS_NOTICE}</div>
        </div>
      )}
    </div>
  );
};

interface NotesViewProps {
  studentGrade?: number;
  canSwitchGrade?: boolean;
  notes: StudentNote[];
  onAddNote: (title: string, content: string, chapterId: string, chapterTitle: string, subject: string) => void;
  onToggleBookmark: (noteId: string) => void;
  onDeleteNote: (noteId: string) => void;
}

export const NotesView: React.FC<NotesViewProps> = ({
  studentGrade = 6,
  canSwitchGrade = false,
  notes,
  onAddNote,
  onToggleBookmark,
  onDeleteNote,
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [showAllGrades, setShowAllGrades] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const gradeChapters = CHAPTERS.filter((c) => c.grade === studentGrade);
  const allowAllGrades = canSwitchGrade && showAllGrades;
  const selectableChapters = allowAllGrades ? CHAPTERS : gradeChapters;
  const [chapterId, setChapterId] = useState(gradeChapters[0]?.id || CHAPTERS[0].id);

  useEffect(() => {
    const first = CHAPTERS.find((c) => c.grade === studentGrade);
    if (first) setChapterId(first.id);
  }, [studentGrade]);

  const gradeChapterIds = new Set(gradeChapters.map((c) => c.id));
  const gradeScopedNotes = allowAllGrades ? notes : notes.filter((n) => gradeChapterIds.has(n.chapterId));
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleNotes = gradeScopedNotes.filter((n) => {
    if (bookmarkedOnly && !n.bookmarked) return false;
    if (!normalizedQuery) return true;
    return (
      n.title.toLowerCase().includes(normalizedQuery) ||
      n.content.toLowerCase().includes(normalizedQuery) ||
      n.chapterTitle.toLowerCase().includes(normalizedQuery) ||
      n.subject.toLowerCase().includes(normalizedQuery)
    );
  });
  const hasFilters = Boolean(normalizedQuery) || bookmarkedOnly;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    const ch = CHAPTERS.find((c) => c.id === chapterId) || CHAPTERS[0];
    const sub = SUBJECTS.find((s) => s.id === ch.subjectId)?.name || 'Mathematics';
    onAddNote(title.trim(), content.trim(), ch.id, ch.title, sub);
    setTitle('');
    setContent('');
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            My Notebook &amp; Bookmarks · Class {studentGrade}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Personal Class {studentGrade} study reminders saved for quick revision.
          </p>
        </div>
        {canSwitchGrade && (
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showAllGrades}
              onChange={(e) => setShowAllGrades(e.target.checked)}
              className="accent-indigo-600"
            />
            Show all class notes
          </label>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Add Study Note</h2>
          <div className="space-y-1">
            <label htmlFor="note-chapter" className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
              Chapter
            </label>
            <select
              id="note-chapter"
              value={chapterId}
              onChange={(e) => setChapterId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            >
              {selectableChapters.map((c) => (
                <option key={c.id} value={c.id}>Class {c.grade} · {c.title}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label htmlFor="note-title" className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
              Heading
            </label>
            <input
              id="note-title"
              type="text"
              dir="auto"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note heading..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="note-content" className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
              Note
            </label>
            <textarea
              id="note-content"
              dir="auto"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              placeholder="Write key ideas in your own words..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            />
          </div>
          <button
            type="submit"
            disabled={!title.trim() || !content.trim()}
            className="btn-tactile w-full inline-flex items-center justify-center gap-1.5 py-2.5 min-h-[40px] text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Save Note
          </button>
        </form>

        <div className="lg:col-span-8 space-y-3">
          {gradeScopedNotes.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-auto sm:flex-1 min-w-0 sm:min-w-[180px]">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  aria-label="Search notes"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notes by title, chapter, or text..."
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30]"
                />
              </div>
              <button
                type="button"
                aria-pressed={bookmarkedOnly}
                onClick={() => setBookmarkedOnly((b) => !b)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                  bookmarkedOnly
                    ? 'border-amber-500 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-600 dark:text-slate-300'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" fill={bookmarkedOnly ? 'currentColor' : 'none'} />
                Bookmarked
              </button>
            </div>
          )}

          {visibleNotes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {hasFilters
                  ? 'No notes match your search or bookmark filter.'
                  : `No Class ${studentGrade} notes yet. Save a note on the left or directly from any AI Classroom slide.`}
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setBookmarkedOnly(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-indigo-600 dark:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            visibleNotes.map((n) => (
              <div key={n.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {n.subject} · {n.chapterTitle} · {n.updatedAt}
                    </div>
                    <h3 dir="auto" className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5 break-words">
                      {n.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(n.id)}
                      aria-label={n.bookmarked ? 'Remove bookmark' : 'Add bookmark'}
                      className={`p-1.5 min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-md cursor-pointer ${
                        n.bookmarked ? 'text-amber-500' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      <Bookmark className="h-4 w-4" fill={n.bookmarked ? 'currentColor' : 'none'} />
                    </button>
                    {confirmDeleteId === n.id ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteNote(n.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2 py-1 text-[11px] font-semibold rounded-md bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 text-[11px] font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(n.id)}
                        aria-label="Delete note"
                        className="p-1.5 min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-md text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
                <p dir="auto" className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed break-words">
                  {n.content}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

interface ProgressViewProps {
  mastery: ConceptMasteryRecord[];
  studyData: { day: string; math: number; science: number; languages: number; social: number }[];
  attempts: AssessmentAttempt[];
}

export const ProgressView: React.FC<ProgressViewProps> = ({ mastery, studyData, attempts }) => {
  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">My Learning Progress</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Transparent concept mastery based on recorded attempts and practice evidence.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Weekly Study Minutes (7-Day Log)</h2>
        {studyData.length === 0 ? (
          <div className="h-40 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 text-center px-4">
            No study minutes recorded yet. Complete a lesson or quiz to start tracking your week.
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={studyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="math" stackId="a" fill="#635BFF" name="Math" radius={[0, 0, 0, 0]} />
                <Bar dataKey="science" stackId="a" fill="#06B6D4" name="Science" />
                <Bar dataKey="languages" stackId="a" fill="#10B981" name="Languages" />
                <Bar dataKey="social" stackId="a" fill="#F59E0B" name="Social" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] overflow-x-auto">
        {mastery.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            No concept mastery records yet. Take a chapter assessment to see your strengths and revision suggestions.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-medium">Concept</th>
                <th className="px-4 py-3 font-medium">Subject</th>
                <th className="px-4 py-3 font-medium text-right">Attempts</th>
                <th className="px-4 py-3 font-medium text-right">Accuracy</th>
                <th className="px-4 py-3 font-medium">Mastery Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {mastery.map((m) => (
                <tr key={m.conceptTag}>
                  <td dir="auto" className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{m.label}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{m.subject}</td>
                  <td className="px-4 py-3 text-right font-mono-num tabular-nums">{m.attempts}</td>
                  <td className="px-4 py-3 text-right font-mono-num tabular-nums font-semibold">{m.scorePercent}%</td>
                  <td className={`px-4 py-3 font-medium ${m.level === 'Mastered' || m.level === 'Proficient' ? 'text-emerald-700 dark:text-emerald-400' : m.level === 'Revision recommended' ? 'text-amber-700 dark:text-amber-400' : 'text-indigo-700 dark:text-indigo-400'}`}>
                    {m.level}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="text-xs text-slate-500 tabular-nums">Total recorded assessment attempts: {attempts.length}</div>
    </div>
  );
};

interface AchievementsViewProps {
  hasHighScore: boolean;
  completedLessons: string[];
  attemptsCount: number;
  flashcardsReviewed: number;
  exploredLabScenes: string[];
  solvedStudioChallenges: string[];
  notesCount: number;
  masteredCount: number;
  points: number;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  hasHighScore,
  completedLessons,
  attemptsCount,
  flashcardsReviewed,
  exploredLabScenes,
  solvedStudioChallenges,
  notesCount,
  masteredCount,
  points,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const badges = INITIAL_BADGES.map((b) => {
    let earned = b.earned;
    if (b.id === 'b-frac') earned = earned || completedLessons.includes('lesson-math-fractions-001');
    if (b.id === 'b-water') earned = earned || completedLessons.includes('lesson-sci-water-001');
    if (b.id === 'b-solar') earned = earned || completedLessons.includes('lesson-sci-solar-001');
    if (b.id === 'b-quiz') earned = earned || hasHighScore;
    if (b.id === 'b-multi') earned = earned || attemptsCount >= 3;
    if (b.id === 'b-rev') earned = earned || flashcardsReviewed >= 5;
    if (b.id === 'b-geo') earned = earned || exploredLabScenes.length >= 3;
    if (b.id === 'b-studio') earned = earned || solvedStudioChallenges.length >= 2;
    if (b.id === 'b-notes') earned = earned || notesCount >= 4;
    if (b.id === 'b-bilingual') {
      earned = earned || completedLessons.some((id) => id.includes('mal') || id.includes('hin'));
    }
    if (b.id === 'b-mastery') earned = earned || masteredCount >= 3;
    if (b.id === 'b-points') earned = earned || points >= 1500;
    return { ...b, earned, earnedAt: earned ? b.earnedAt || 'Earned' : undefined };
  });
  const earnedCount = badges.filter((b) => b.earned).length;
  const pct = badges.length > 0 ? Math.round((earnedCount / badges.length) * 100) : 0;
  const filteredBadges = badges.filter((b) => {
    if (statusFilter === 'unlocked') return b.earned;
    if (statusFilter === 'locked') return !b.earned;
    return true;
  });

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Achievements &amp; Milestones</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Positive rewards celebrating curiosity, understanding, and steady effort — never rankings or penalties.
          </p>
        </div>
        <div className="text-sm font-semibold font-mono-num tabular-nums text-indigo-600 dark:text-indigo-400">
          {earnedCount} / {badges.length} unlocked ({pct}%)
        </div>
      </div>

      <div
        role="progressbar"
        aria-label="Achievements unlocked progress"
        aria-valuenow={earnedCount}
        aria-valuemin={0}
        aria-valuemax={badges.length}
        className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
      >
        <div
          className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5 text-xs" role="group" aria-label="Filter badges">
        {(['all', 'unlocked', 'locked'] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            aria-pressed={statusFilter === mode}
            onClick={() => setStatusFilter(mode)}
            className={`px-3 py-1.5 rounded-lg border font-medium capitalize cursor-pointer transition-colors ${
              statusFilter === mode
                ? 'bg-indigo-600 border-indigo-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-600 dark:text-slate-300 hover:border-indigo-400'
            }`}
          >
            {mode === 'all'
              ? `All (${badges.length})`
              : mode === 'unlocked'
                ? `Unlocked (${earnedCount})`
                : `Locked (${badges.length - earnedCount})`}
          </button>
        ))}
      </div>

      {filteredBadges.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-2">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {statusFilter === 'unlocked'
              ? 'No badges unlocked yet. Complete your first lesson or quiz to earn one!'
              : 'Every badge is unlocked — incredible effort!'}
          </p>
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            Show all badges
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBadges.map((b) => (
            <div key={b.id} className={`rounded-xl border p-5 space-y-2 ${b.earned ? 'border-indigo-200 dark:border-indigo-900 bg-white dark:bg-[#151C30]' : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 opacity-75'}`}>
              <div className="flex items-center justify-between">
                <Award className={`h-5 w-5 ${b.earned ? 'text-amber-500' : 'text-slate-400'}`} />
                <span className="text-[11px] text-slate-500 tabular-nums">{b.earned ? `Earned · ${b.earnedAt}` : 'Locked'}</span>
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{b.title}</div>
              <p className="text-xs text-slate-600 dark:text-slate-400">{b.description}</p>
              <div className="text-[11px] text-indigo-600 dark:text-indigo-400 pt-1">{b.requirement}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface SettingsViewProps {
  settings: PersistedEduNovaState['settings'];
  canResetWorkspace?: boolean;
  onUpdateSettings: (patch: Partial<PersistedEduNovaState['settings']>) => void;
  onResetWorkspace: () => void;
}

const THEMES: { id: ThemePreset; label: string; color: string }[] = [
  { id: 'indigo', label: 'Cosmic Indigo', color: '#635BFF' },
  { id: 'ocean', label: 'Ocean Explorer', color: '#0284C7' },
  { id: 'forest', label: 'Forest Adventure', color: '#059669' },
  { id: 'space', label: 'Space Academy', color: '#4F46E5' },
  { id: 'amber', label: 'Warm Scholar', color: '#D97706' },
  { id: 'minimal', label: 'Minimal Slate', color: '#1E293B' },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  canResetWorkspace = false,
  onUpdateSettings,
  onResetWorkspace,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [voiceGuideOpen, setVoiceGuideOpen] = useState(false);

  return (
    <div className="space-y-5 max-w-3xl animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Learning Preferences &amp; Accessibility</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Customize appearance, reading comfort, narration pace, and motion.</p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Appearance Mode</div>
            <div className="text-xs text-slate-500">Switch between crisp Light Canvas and Dark Scholar mode.</div>
          </div>
          <button
            type="button"
            aria-pressed={settings.darkMode}
            onClick={() => onUpdateSettings({ darkMode: !settings.darkMode })}
            className="btn-tactile inline-flex items-center gap-2 px-4 py-2 min-h-[38px] text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer shrink-0"
          >
            {settings.darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-600" />}
            {settings.darkMode ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Color Theme</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={settings.theme === t.id}
                onClick={() => onUpdateSettings({ theme: t.id })}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                  settings.theme === t.id
                    ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40'
                    : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: t.color }} />
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Teacher & Story Voice</div>
            <div className="text-xs text-slate-500">Pick a free installed Indian English voice or view setup steps for your device.</div>
          </div>
          <button
            type="button"
            onClick={() => setVoiceGuideOpen(true)}
            className="btn-tactile inline-flex items-center gap-2 px-4 py-2 min-h-[38px] text-xs font-semibold rounded-lg border border-sky-300 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200 cursor-pointer shrink-0"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Voice Picker &amp; Guide
          </button>
        </div>

        <VoicePickerGuide
          open={voiceGuideOpen}
          initialLang={settings.preferredLanguage === 'ml-IN' ? 'ml-IN' : settings.preferredLanguage === 'hi-IN' ? 'hi-IN' : 'en-IN'}
          onClose={() => setVoiceGuideOpen(false)}
        />

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Reduced Motion</div>
            <div className="text-xs text-slate-500">Disable breathing and transition animations for distraction-free focus.</div>
          </div>
          <button
            type="button"
            aria-pressed={settings.reducedMotion}
            onClick={() => onUpdateSettings({ reducedMotion: !settings.reducedMotion })}
            className={`btn-tactile px-4 py-2 min-h-[38px] text-xs font-semibold rounded-lg cursor-pointer shrink-0 ${
              settings.reducedMotion ? 'bg-indigo-600 text-white' : 'border border-slate-200 dark:border-slate-700'
            }`}
          >
            {settings.reducedMotion ? 'On' : 'Off'}
          </button>
        </div>

        {canResetWorkspace && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Reset Local Workspace Data</div>
              <div className="text-xs text-slate-500">Restore initial curriculum workspace state, sample progress, and notes.</div>
            </div>
            {confirmReset ? (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetWorkspace();
                  }}
                  className="btn-tactile px-4 py-2 min-h-[38px] text-xs font-semibold rounded-lg bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="btn-tactile px-4 py-2 min-h-[38px] text-xs font-medium rounded-lg border border-rose-200 text-rose-700 dark:border-rose-900 dark:text-rose-300 cursor-pointer hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                Reset Workspace
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
