import React, { useState } from 'react';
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
  FileText,
  ExternalLink,
  X,
} from 'lucide-react';
import {
  ASSETS,
  CHAPTERS,
  DEMO_CONTENT_NOTICE,
  INITIAL_BADGES,
  PRIMARY_SYLLABUS_DIRECTORY,
  PRIMARY_SYLLABUS_NOTICE,
  SCERT_CLASS1_RESOURCES,
  SCERT_SOURCE_NOTICE,
  SUBJECTS,
  type ScertResourceItem,
} from '../data/curriculum';
import { MathDisplay } from './MathDisplay';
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
  attempts: AssessmentAttempt[];
  mastery: ConceptMasteryRecord[];
  planTasks: LearningPlanTask[];
  onToggleTask: (taskId: string) => void;
  onNavigate: (
    view: RouteView,
    payload?: { chapterId?: string; lessonId?: string; sceneId?: LabSceneType; toolId?: StudioToolType },
  ) => void;
}

export const StudentHomeView: React.FC<StudentHomeProps> = ({
  student,
  completedLessons,
  attempts,
  mastery,
  planTasks,
  onToggleTask,
  onNavigate,
}) => {
  const stuTasks = planTasks.filter((t) => t.studentId === student.id);
  const weakConcepts = mastery.filter((m) => m.level === 'Revision recommended' || m.scorePercent < 70).slice(0, 3);
  const avgAccuracy =
    mastery.length > 0 ? Math.round(mastery.reduce((a, b) => a + b.scorePercent, 0) / mastery.length) : 0;

  // Dynamic Continue Learning card matching active student's grade
  const gradeChapters = CHAPTERS.filter((c) => c.grade === student.grade);
  const heroChapter =
    gradeChapters.find((c) => {
      const lId = c.topics[0]?.lessonId;
      return lId && !completedLessons.includes(lId);
    }) ||
    gradeChapters[0] ||
    CHAPTERS[0];
  const heroLessonId = heroChapter.topics[0]?.lessonId || 'lesson-math-fractions-001';
  const heroSubjName = SUBJECTS.find((s) => s.id === heroChapter.subjectId)?.name || 'Mathematics';
  const heroDone = completedLessons.includes(heroLessonId);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Greeting Row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Class {student.grade} · {student.board} · {student.medium}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mt-1">
            Good morning, {student.preferredName}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Continue exploring step by step — Classes 1, 2, 3 & 6 study materials are ready across all 6 subjects.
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
            <div className="text-xs text-slate-500 dark:text-slate-400">Mastery avg</div>
            <div className="text-xl font-bold font-mono-num text-emerald-600 dark:text-emerald-400">
              {avgAccuracy}%
            </div>
          </div>
        </div>
      </div>

      {/* Continue Learning Hero Split (2-column items-stretch) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-2.5">
            <div className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              Continue Learning · Class {heroChapter.grade} · {heroSubjName} · Chapter {heroChapter.number}
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {heroChapter.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {heroChapter.overview}
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5 max-w-md">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">Lesson progress</span>
                <span className="font-mono-num font-semibold text-slate-900 dark:text-white">
                  {heroDone ? '100%' : '40%'}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                  style={{ width: heroDone ? '100%' : '40%' }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('classroom', { lessonId: heroLessonId })}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
              >
                <Play className="h-4 w-4" />
                {heroDone ? 'Review AI Class' : 'Start AI Classroom'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('playground', { toolId: heroChapter.studioToolId || 'fractions' })}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Interactive Studio
              </button>
              <button
                type="button"
                onClick={() => onNavigate('assessments', { chapterId: heroChapter.id })}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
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

      {/* Quick Class 1–3 & Interactive Studio Launcher */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Class 1–3 Syllabus', sub: 'Complete chapter index', action: () => onNavigate('subjects') },
          { label: 'Decimals & Shop', sub: '₹ money & 10×10 grid', action: () => onNavigate('playground', { toolId: 'decimals' }) },
          { label: 'Area & Compass', sub: 'Garden & direction lab', action: () => onNavigate('playground', { toolId: 'area' }) },
          { label: '3D Plant & Blocks', sub: '7 interactive 3D scenes', action: () => onNavigate('lab3d', { sceneId: 'plant' }) },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={item.action}
            className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4 hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors cursor-pointer"
          >
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{item.label}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{item.sub}</div>
          </button>
        ))}
      </div>

      {/* Subjects Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            My Subjects
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('subjects')}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            Browse all chapters
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SUBJECTS.map((sub) => {
            const subMastery = mastery.filter((m) => m.subjectId === sub.id);
            const pct = subMastery.length
              ? Math.round(subMastery.reduce((a, b) => a + b.scorePercent, 0) / subMastery.length)
              : sub.id === 'malayalam'
                ? 65
                : sub.id === 'hindi'
                  ? 70
                  : 0;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => onNavigate('subjects')}
                className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors cursor-pointer space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono-num font-medium text-slate-500 dark:text-slate-400">
                    {sub.code} · Class {sub.grade}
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
                    {sub.description}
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
            {stuTasks.map((t) => (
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
                  onClick={() =>
                    t.type === 'assessment'
                      ? onNavigate('assessments', { chapterId: t.chapterId })
                      : t.type === 'lab'
                        ? onNavigate('lab3d', { sceneId: 'water_cycle' })
                        : t.type === 'revision'
                          ? onNavigate('revision')
                          : onNavigate('classroom', { lessonId: 'lesson-math-fractions-001' })
                  }
                  className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline shrink-0 cursor-pointer"
                >
                  Open
                </button>
              </div>
            ))}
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
              onClick={() => onNavigate('lab3d', { sceneId: 'water_cycle' })}
              className="group relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 text-left aspect-[16/9] cursor-pointer"
            >
              <img src={ASSETS.waterCycleBanner} alt="Water cycle over Kerala Western Ghats" referrerPolicy="no-referrer" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent p-3.5 flex flex-col justify-end text-white">
                <span className="inline-flex items-center gap-1 text-[11px] text-cyan-200">
                  <Box className="h-3 w-3" /> 3D Lab
                </span>
                <span className="text-sm font-semibold">The Water Cycle</span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('lab3d', { sceneId: 'solar' })}
              className="group relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 text-left aspect-[16/9] cursor-pointer"
            >
              <img src={ASSETS.solarSystemBanner} alt="Solar system planets orbiting Sun" referrerPolicy="no-referrer" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent p-3.5 flex flex-col justify-end text-white">
                <span className="inline-flex items-center gap-1 text-[11px] text-amber-200">
                  <Box className="h-3 w-3" /> 3D Lab
                </span>
                <span className="text-sm font-semibold">Solar System</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Quiet demo disclosure */}
      <div className="text-[11px] text-slate-500 dark:text-slate-400">
        {DEMO_CONTENT_NOTICE} · {attempts.length} recorded attempt{attempts.length === 1 ? '' : 's'} in current preview workspace.
      </div>
    </div>
  );
};

interface SubjectsViewProps {
  onNavigate: (
    view: RouteView,
    payload?: { chapterId?: string; lessonId?: string; sceneId?: LabSceneType; toolId?: StudioToolType },
  ) => void;
}

export const SubjectsView: React.FC<SubjectsViewProps> = ({ onNavigate }) => {
  const [libraryMode, setLibraryMode] = useState<'chapters' | 'syllabus' | 'scert'>('scert');
  const [selectedGrade, setSelectedGrade] = useState<'all' | 1 | 2 | 3 | 6>('all');
  const [selectedBoard, setSelectedBoard] = useState<'all' | 'NCERT / CBSE' | 'Kerala State SCERT'>('all');
  const [selectedSubjectId, setSelectedSubjectId] = useState('all');
  const [scertCategory, setScertCategory] = useState<'all' | 'textbook' | 'question_paper'>('all');
  const [scertSubject, setScertSubject] = useState<string>('all');
  const [previewPdf, setPreviewPdf] = useState<ScertResourceItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedChapterId, setExpandedChapterId] = useState<string>('c1-math-numbers');

  const q = searchQuery.trim().toLowerCase();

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

  const scertItems = SCERT_CLASS1_RESOURCES.filter((r) => {
    const matchCat = scertCategory === 'all' || r.category === scertCategory;
    const matchSub = scertSubject === 'all' || r.subject === scertSubject;
    const matchSearch =
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.bookOrExam.toLowerCase().includes(q) ||
      r.subject.toLowerCase().includes(q) ||
      r.summary.toLowerCase().includes(q);
    return matchCat && matchSub && matchSearch;
  });

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Subjects, Study Materials & Class 1–3 Syllabus
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-3xl">
            {CHAPTERS.length} interactive chapters · {PRIMARY_SYLLABUS_DIRECTORY.length} indexed Class 1–3 syllabus entries · {SCERT_CLASS1_RESOURCES.length} official Kerala SCERT Class 1 PDFs (KITE Samagra).
          </p>
        </div>

        <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 shrink-0 text-xs font-medium">
          <button
            type="button"
            onClick={() => setLibraryMode('scert')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg cursor-pointer ${
              libraryMode === 'scert' ? 'bg-white dark:bg-[#151C30] text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            Class 1 SCERT PDFs ({SCERT_CLASS1_RESOURCES.length})
          </button>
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
            Syllabus Index ({syllabusEntries.length})
          </button>
        </div>
      </div>

      {/* Filters Row (for Chapters & Syllabus Index) */}
      {libraryMode !== 'scert' && (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5 text-xs">
            {(['all', 1, 2, 3, 6] as const).map((g) => (
              <button
                key={String(g)}
                type="button"
                onClick={() => {
                  setSelectedGrade(g);
                  const first = CHAPTERS.find((c) => (g === 'all' || c.grade === g) && (selectedSubjectId === 'all' || c.subjectId === selectedSubjectId));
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

          <div className="relative flex-1 min-w-[200px] max-w-xs">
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
              return (
                <div key={ch.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedChapterId(isOpen ? '' : ch.id)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Class {ch.grade} · {subjName} · Chapter {ch.number} · {ch.durationMinutes} min · {ch.topics.length} topic{ch.topics.length > 1 ? 's' : ''}
                      </div>
                      <div className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                        {ch.title}
                      </div>
                    </div>
                    {isOpen ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-5">
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{ch.overview}</p>

                      {ch.realLifeExample && (
                        <div className="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900 px-4 py-2.5 text-xs text-emerald-900 dark:text-emerald-200">
                          <strong>Everyday Example:</strong> {ch.realLifeExample}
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
                          onClick={() => onNavigate('classroom', { lessonId: ch.topics[0]?.lessonId || 'lesson-math-fractions-001' })}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                        >
                          <Play className="h-3.5 w-3.5" />
                          Attend AI Class
                        </button>
                        {(ch.studioToolId || ch.hasFractionBuilder) && (
                          <button
                            type="button"
                            onClick={() => onNavigate('playground', { toolId: ch.studioToolId || 'fractions' })}
                            className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            Open Interactive Studio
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
                          Chapter Assessment
                        </button>
                      </div>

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
      )}

      {libraryMode === 'scert' && (
        <div className="space-y-4">
          {/* Official SCERT filter bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap gap-1.5">
              {([
                { id: 'all', label: `All (${SCERT_CLASS1_RESOURCES.length})` },
                { id: 'textbook', label: 'Textbooks (8)' },
                { id: 'question_paper', label: 'Question Papers (4)' },
              ] as const).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setScertCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg font-medium border cursor-pointer ${
                    scertCategory === cat.id
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 bg-white dark:bg-[#151C30]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
              {['all', 'Mathematics', 'English', 'ICT', 'Malayalam', 'Arabic'].map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setScertSubject(sub)}
                  className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
                    scertSubject === sub
                      ? 'bg-white dark:bg-[#151C30] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {sub === 'all' ? 'All Subjects' : sub}
                </button>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400">{SCERT_SOURCE_NOTICE}</p>

          {/* Inline PDF Preview Panel */}
          {previewPdf && (
            <div className="rounded-xl border border-indigo-300 dark:border-indigo-800 bg-white dark:bg-[#151C30] overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{previewPdf.title}</div>
                  <div className="text-[11px] text-slate-500">
                    If the PDF viewer appears blank due to browser embedding policies, click Open Official PDF.
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={previewPdf.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open Official PDF
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewPdf(null)}
                    aria-label="Close PDF preview"
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <iframe
                title={previewPdf.title}
                src={previewPdf.url}
                className="w-full h-[540px] bg-slate-100 dark:bg-slate-900"
              />
            </div>
          )}

          {/* Resource Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scertItems.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      Class 1 · {item.subject} · {item.category === 'question_paper' ? 'Question Paper' : 'Textbook'}
                    </span>
                    <span className="text-slate-500">{item.medium}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{item.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.summary}</p>
                  {item.units && item.units.length > 0 && (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Units: {item.units.join(' · ')}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open PDF
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewPdf(item)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Preview Here
                  </button>
                  {item.linkedLessonId && (
                    <button
                      type="button"
                      onClick={() => onNavigate('classroom', { lessonId: item.linkedLessonId })}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      <Play className="h-3 w-3" />
                      AI Class
                    </button>
                  )}
                  {item.linkedChapterId && (
                    <button
                      type="button"
                      onClick={() => onNavigate('assessments', { chapterId: item.linkedChapterId })}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      <ClipboardCheck className="h-3 w-3" />
                      Quiz
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="text-[11px] text-slate-500 dark:text-slate-400">{PRIMARY_SYLLABUS_NOTICE}</div>
        </div>
      )}
    </div>
  );
};

interface NotesViewProps {
  notes: StudentNote[];
  onAddNote: (title: string, content: string, chapterId: string, chapterTitle: string, subject: string) => void;
  onToggleBookmark: (noteId: string) => void;
  onDeleteNote: (noteId: string) => void;
}

export const NotesView: React.FC<NotesViewProps> = ({ notes, onAddNote, onToggleBookmark, onDeleteNote }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [chapterId, setChapterId] = useState('math-fractions');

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
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">My Notebook & Bookmarks</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Personal study reminders saved locally for quick offline revision.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Add Study Note</h2>
          <select value={chapterId} onChange={(e) => setChapterId(e.target.value)} className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            {CHAPTERS.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Note heading..." className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900" />
          <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={4} placeholder="Write key ideas in your own words..." className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900" />
          <button type="submit" className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer">
            <Plus className="h-3.5 w-3.5" /> Save Note
          </button>
        </form>

        <div className="lg:col-span-8 space-y-3">
          {notes.map((n) => (
            <div key={n.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{n.subject} · {n.chapterTitle} · {n.updatedAt}</div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{n.title}</h3>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => onToggleBookmark(n.id)} aria-label="Toggle bookmark" className={`p-1.5 rounded-md cursor-pointer ${n.bookmarked ? 'text-amber-500' : 'text-slate-400 hover:text-slate-700'}`}>
                    <Bookmark className="h-4 w-4" fill={n.bookmarked ? 'currentColor' : 'none'} />
                  </button>
                  <button type="button" onClick={() => onDeleteNote(n.id)} aria-label="Delete note" className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 cursor-pointer">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">{n.content}</p>
            </div>
          ))}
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
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Weekly Study Minutes (Demo History)</h2>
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
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] overflow-x-auto">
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
                <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{m.label}</td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{m.subject}</td>
                <td className="px-4 py-3 text-right font-mono-num">{m.attempts}</td>
                <td className="px-4 py-3 text-right font-mono-num font-semibold">{m.scorePercent}%</td>
                <td className={`px-4 py-3 font-medium ${m.level === 'Mastered' || m.level === 'Proficient' ? 'text-emerald-700 dark:text-emerald-400' : m.level === 'Revision recommended' ? 'text-amber-700 dark:text-amber-400' : 'text-indigo-700 dark:text-indigo-400'}`}>
                  {m.level}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="text-xs text-slate-500">Total recorded assessment attempts: {attempts.length}</div>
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
  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Achievements & Milestones</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Positive rewards celebrating curiosity, understanding, and steady effort — never rankings or penalties.</p>
        </div>
        <div className="text-sm font-semibold font-mono-num text-indigo-600 dark:text-indigo-400">
          {earnedCount} / {badges.length} unlocked
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {badges.map((b) => (
          <div key={b.id} className={`rounded-xl border p-5 space-y-2 ${b.earned ? 'border-indigo-200 dark:border-indigo-900 bg-white dark:bg-[#151C30]' : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 opacity-75'}`}>
            <div className="flex items-center justify-between">
              <Award className={`h-5 w-5 ${b.earned ? 'text-amber-500' : 'text-slate-400'}`} />
              <span className="text-[11px] text-slate-500">{b.earned ? `Earned · ${b.earnedAt}` : 'Locked'}</span>
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{b.title}</div>
            <p className="text-xs text-slate-600 dark:text-slate-400">{b.description}</p>
            <div className="text-[11px] text-indigo-600 dark:text-indigo-400 pt-1">{b.requirement}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface SettingsViewProps {
  settings: PersistedEduNovaState['settings'];
  onUpdateSettings: (patch: Partial<PersistedEduNovaState['settings']>) => void;
  onResetDemo: () => void;
}

const THEMES: { id: ThemePreset; label: string; color: string }[] = [
  { id: 'indigo', label: 'Cosmic Indigo', color: '#635BFF' },
  { id: 'ocean', label: 'Ocean Explorer', color: '#0284C7' },
  { id: 'forest', label: 'Forest Adventure', color: '#059669' },
  { id: 'space', label: 'Space Academy', color: '#4F46E5' },
  { id: 'amber', label: 'Warm Scholar', color: '#D97706' },
  { id: 'minimal', label: 'Minimal Slate', color: '#1E293B' },
];

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onUpdateSettings, onResetDemo }) => (
  <div className="space-y-5 max-w-3xl animate-fade-up">
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Learning Preferences & Accessibility</h1>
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
          onClick={() => onUpdateSettings({ darkMode: !settings.darkMode })}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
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
              onClick={() => onUpdateSettings({ theme: t.id })}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-xs font-medium cursor-pointer ${
                settings.theme === t.id
                  ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: t.color }} />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Reduced Motion</div>
          <div className="text-xs text-slate-500">Disable breathing and transition animations for distraction-free focus.</div>
        </div>
        <button
          type="button"
          onClick={() => onUpdateSettings({ reducedMotion: !settings.reducedMotion })}
          className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${settings.reducedMotion ? 'bg-indigo-600 text-white' : 'border border-slate-200 dark:border-slate-700'}`}
        >
          {settings.reducedMotion ? 'On' : 'Off'}
        </button>
      </div>

      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Reset Local Demo Data</div>
          <div className="text-xs text-slate-500">Restore sample progress, notes, and attempts to initial demo defaults.</div>
        </div>
        <button
          type="button"
          onClick={onResetDemo}
          className="px-4 py-2 text-xs font-medium rounded-lg border border-rose-200 text-rose-700 dark:border-rose-900 dark:text-rose-300 cursor-pointer hover:bg-rose-50 dark:hover:bg-rose-950/40"
        >
          Reset Demo
        </button>
      </div>
    </div>
  </div>
);
