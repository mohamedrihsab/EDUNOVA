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
} from 'lucide-react';
import {
  ASSETS,
  CHAPTERS,
  DEMO_CONTENT_NOTICE,
  INITIAL_BADGES,
  SUBJECTS,
} from '../data/curriculum';
import { MathDisplay } from './MathDisplay';
import type {
  AssessmentAttempt,
  ConceptMasteryRecord,
  LearningPlanTask,
  PersistedEduNovaState,
  RouteView,
  StudentNote,
  StudentProfile,
  ThemePreset,
} from '../types/edunova';

interface StudentHomeProps {
  student: StudentProfile;
  completedLessons: string[];
  attempts: AssessmentAttempt[];
  mastery: ConceptMasteryRecord[];
  planTasks: LearningPlanTask[];
  onToggleTask: (taskId: string) => void;
  onNavigate: (view: RouteView, payload?: { chapterId?: string; lessonId?: string; sceneId?: 'solar' | 'earth_day_night' | 'water_cycle' | 'geometry' | 'circuit' }) => void;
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
            Continue exploring step by step — understanding always comes before memorizing.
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
              Continue Learning · Mathematics · Chapter 1
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              Understanding Fractions
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              Join Ms. Ananya at the interactive blackboard to visualize why 1/2, 2/4, and 3/6 represent the exact same amount, then test your understanding in the Fraction Builder and 5-question quiz.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5 max-w-md">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">Chapter progress</span>
                <span className="font-mono-num font-semibold text-slate-900 dark:text-white">
                  {completedLessons.includes('lesson-math-fractions-001') ? '100%' : '65%'}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                  style={{ width: completedLessons.includes('lesson-math-fractions-001') ? '100%' : '65%' }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('classroom', { lessonId: 'lesson-math-fractions-001' })}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
              >
                <Play className="h-4 w-4" />
                Resume AI Classroom
              </button>
              <button
                type="button"
                onClick={() => onNavigate('playground')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Fraction Builder
              </button>
              <button
                type="button"
                onClick={() => onNavigate('assessments', { chapterId: 'math-fractions' })}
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
  onNavigate: (view: RouteView, payload?: { chapterId?: string; lessonId?: string; sceneId?: 'solar' | 'earth_day_night' | 'water_cycle' | 'geometry' | 'circuit' }) => void;
}

export const SubjectsView: React.FC<SubjectsViewProps> = ({ onNavigate }) => {
  const [selectedSubjectId, setSelectedSubjectId] = useState('math');
  const [expandedChapterId, setExpandedChapterId] = useState<string>('math-fractions');

  const chapters = CHAPTERS.filter((c) => c.subjectId === selectedSubjectId);

  return (
    <div className="space-y-5 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Subjects & Chapter Library
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Structured database-driven chapter hierarchy · {DEMO_CONTENT_NOTICE}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 w-fit">
        {SUBJECTS.slice(0, 4).map((sub) => (
          <button
            key={sub.id}
            type="button"
            onClick={() => {
              setSelectedSubjectId(sub.id);
              const first = CHAPTERS.find((c) => c.subjectId === sub.id);
              if (first) setExpandedChapterId(first.id);
            }}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg cursor-pointer ${
              selectedSubjectId === sub.id
                ? 'bg-white dark:bg-[#151C30] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {sub.name}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {chapters.map((ch) => {
          const isOpen = expandedChapterId === ch.id;
          return (
            <div key={ch.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedChapterId(isOpen ? '' : ch.id)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Chapter {ch.number} · {ch.durationMinutes} min · {ch.topics.length} topic{ch.topics.length > 1 ? 's' : ''}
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

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                    <div className="space-y-2">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">Learning Objectives</div>
                      <ul className="list-disc list-inside space-y-1 text-slate-600 dark:text-slate-300">
                        {ch.learningObjectives.map((obj, i) => <li key={i}>{obj}</li>)}
                      </ul>
                    </div>
                    <div className="space-y-2">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">Key Vocabulary (with Malayalam)</div>
                      <div className="space-y-1.5">
                        {ch.keyVocabulary.map((v) => (
                          <div key={v.term} className="text-slate-600 dark:text-slate-300">
                            <strong className="text-slate-900 dark:text-slate-100">{v.term}:</strong> {v.meaning}{' '}
                            {v.malayalam && <span className="text-cyan-700 dark:text-cyan-400">({v.malayalam})</span>}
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

                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('classroom', { lessonId: ch.topics[0]?.lessonId || 'lesson-math-fractions-001' })}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Attend AI Class
                    </button>
                    {ch.hasFractionBuilder && (
                      <button
                        type="button"
                        onClick={() => onNavigate('playground')}
                        className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Fraction Builder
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
                </div>
              )}
            </div>
          );
        })}
      </div>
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

export const AchievementsView: React.FC<{ hasHighScore: boolean }> = ({ hasHighScore }) => {
  const badges = INITIAL_BADGES.map((b) => (b.id === 'b-quiz' && hasHighScore ? { ...b, earned: true, earnedAt: 'Today' } : b));
  return (
    <div className="space-y-5 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Achievements & Milestones</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Positive rewards celebrating curiosity, understanding, and steady effort — never rankings or penalties.</p>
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
