import React, { useEffect, useMemo, useState } from 'react';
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
  Download,
  Plus,
  ShieldCheck,
  CheckCircle2,
  Circle,
  UserPlus,
  Trash2,
} from 'lucide-react';
import { CHAPTERS, SUBJECTS } from '../data/curriculum';
import type {
  AssessmentAttempt,
  ConceptMasteryRecord,
  LearningPlanTask,
  StudentProfile,
} from '../types/edunova';
import { Class1AdminPanel } from './class1/Class1AdminPanel';

interface SupervisorDashboardProps {
  students: StudentProfile[];
  activeStudentId: string;
  onSelectStudent: (id: string) => void;
  mastery: ConceptMasteryRecord[];
  attempts: AssessmentAttempt[];
  planTasks: LearningPlanTask[];
  studyData: { day: string; math: number; science: number; languages: number; social: number }[];
  onAddTask: (task: Omit<LearningPlanTask, 'id' | 'completed'>) => void;
  onToggleTask?: (taskId: string) => void;
  onDeleteTask?: (taskId: string) => void;
  onUpdateStudentSafety: (studentId: string, patch: Partial<StudentProfile>) => void;
  onAddStudent?: (profile: Omit<StudentProfile, 'id' | 'avatarUrl' | 'points'>) => void;
}

function getDefaultDueDate(daysAhead = 7): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const SupervisorDashboard: React.FC<SupervisorDashboardProps> = ({
  students,
  activeStudentId,
  onSelectStudent,
  mastery,
  attempts,
  planTasks,
  studyData,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onUpdateStudentSafety,
  onAddStudent,
}) => {
  const student = students.find((s) => s.id === activeStudentId) || students[0];
  const stuAttempts = attempts.filter((a) => a.studentId === student.id);
  const stuTasks = planTasks.filter((t) => t.studentId === student.id);
  const weakAreas = mastery.filter((m) => m.scorePercent < 75);
  const totalMinutes = studyData.reduce((acc, d) => acc + d.math + d.science + d.languages + d.social, 0);

  const gradeChapters = useMemo(
    () => CHAPTERS.filter((c) => c.grade === student.grade),
    [student.grade],
  );
  const otherChapters = useMemo(
    () => CHAPTERS.filter((c) => c.grade !== student.grade),
    [student.grade],
  );

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskChapterId, setNewTaskChapterId] = useState(
    () => CHAPTERS.find((c) => c.grade === student.grade)?.id || CHAPTERS[0].id,
  );
  const [newTaskDueDate, setNewTaskDueDate] = useState(() => getDefaultDueDate(7));
  const [newTaskDuration, setNewTaskDuration] = useState<number>(15);
  const [newTaskType, setNewTaskType] = useState<LearningPlanTask['type']>('practice');
  const [taskFilter, setTaskFilter] = useState<'all' | 'open' | 'done'>('all');
  const [confirmDeleteTaskId, setConfirmDeleteTaskId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStuName, setNewStuName] = useState('');
  const [newStuGrade, setNewStuGrade] = useState(1);
  const [newStuBoard, setNewStuBoard] = useState('Kerala State SCERT');
  const [newStuMedium, setNewStuMedium] = useState('English Medium');

  useEffect(() => {
    const match = CHAPTERS.find((c) => c.grade === student.grade);
    if (match) {
      setNewTaskChapterId((prev) => {
        const current = CHAPTERS.find((c) => c.id === prev);
        return current && current.grade === student.grade ? prev : match.id;
      });
    }
  }, [student.grade]);

  useEffect(() => {
    if (!feedback) return;
    const id = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(id);
  }, [feedback]);

  const filteredTasks = useMemo(() => {
    if (taskFilter === 'open') return stuTasks.filter((t) => !t.completed);
    if (taskFilter === 'done') return stuTasks.filter((t) => t.completed);
    return stuTasks;
  }, [stuTasks, taskFilter]);

  const exportCsv = () => {
    const rows = [
      ['Student', student.name, 'Grade', String(student.grade), 'Board', student.board],
      [],
      ['Concept', 'Subject', 'Attempts', 'Correct', 'Score %', 'Mastery Stage'],
      ...mastery.map((m) => [m.label, m.subject, String(m.attempts), String(m.correct), String(m.scorePercent), m.level]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `edunova_report_${student.preferredName.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback(`Exported CSV progress report for ${student.name}.`);
  };

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const ch = CHAPTERS.find((c) => c.id === newTaskChapterId) || CHAPTERS[0];
    const subjName = SUBJECTS.find((s) => s.id === ch.subjectId)?.name || 'General';
    onAddTask({
      studentId: student.id,
      title: newTaskTitle.trim(),
      subject: subjName,
      chapterId: ch.id,
      dueDate: newTaskDueDate || getDefaultDueDate(7),
      durationMinutes: newTaskDuration,
      type: newTaskType,
    });
    setFeedback(`Assigned "${newTaskTitle.trim()}" to ${student.preferredName}.`);
    setNewTaskTitle('');
    setNewTaskDueDate(getDefaultDueDate(7));
  };

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStuName.trim() || !onAddStudent) return;
    const trimmed = newStuName.trim();
    onAddStudent({
      name: trimmed,
      preferredName: trimmed.split(' ')[0],
      grade: newStuGrade,
      board: newStuBoard,
      medium: newStuMedium,
      dailyGoalMinutes: newStuGrade <= 2 ? 25 : 40,
      voiceEnabled: true,
      aiChatEnabled: true,
      breakReminderMinutes: 20,
    });
    setFeedback(`Created profile for ${trimmed} (Class ${newStuGrade}).`);
    setNewStuName('');
    setShowAddStudent(false);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Parent &amp; Supervisor Portal</div>
          <h1 dir="auto" className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            {student.name} — Learning Overview
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Class {student.grade} · {student.board} · {student.medium} · Actionable insights from recorded attempts and practice.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select assigned student"
            value={student.id}
            onChange={(e) => onSelectStudent(e.target.value)}
            className="px-3 py-2 min-h-[38px] text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] cursor-pointer"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} (Class {s.grade})
              </option>
            ))}
          </select>

          {onAddStudent && (
            <button
              type="button"
              aria-expanded={showAddStudent}
              onClick={() => setShowAddStudent((v) => !v)}
              className="btn-tactile inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <UserPlus className="h-3.5 w-3.5" />
              {showAddStudent ? 'Close' : 'Add Child'}
            </button>
          )}

          <button
            type="button"
            onClick={exportCsv}
            className="btn-tactile inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-semibold rounded-lg bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-500 text-white cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV Report
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 text-xs font-medium text-emerald-900 dark:text-emerald-200"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            {feedback}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {showAddStudent && onAddStudent && (
        <form
          onSubmit={handleCreateStudent}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3"
        >
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Add Child Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
            <div className="space-y-1">
              <label htmlFor="sup-child-name" className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                Child full name
              </label>
              <input
                id="sup-child-name"
                type="text"
                dir="auto"
                value={newStuName}
                onChange={(e) => setNewStuName(e.target.value)}
                placeholder="e.g., Amina Nair"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="sup-child-grade" className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                Class
              </label>
              <select
                id="sup-child-grade"
                value={newStuGrade}
                onChange={(e) => setNewStuGrade(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              >
                <option value={0}>KG (Kindergarten)</option>
                <option value={1}>Class 1</option>
                <option value={2}>Class 2</option>
                <option value={3}>Class 3</option>
                <option value={4}>Class 4</option>
                <option value={6}>Class 6</option>
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="sup-child-board" className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                Board
              </label>
              <select
                id="sup-child-board"
                value={newStuBoard}
                onChange={(e) => setNewStuBoard(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              >
                <option value="Kerala State SCERT">Kerala State SCERT</option>
                <option value="NCERT / CBSE">NCERT / CBSE</option>
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="sup-child-medium" className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                Medium
              </label>
              <select
                id="sup-child-medium"
                value={newStuMedium}
                onChange={(e) => setNewStuMedium(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              >
                <option value="English Medium">English Medium</option>
                <option value="Malayalam Medium">Malayalam Medium</option>
                <option value="Hindi Medium">Hindi Medium</option>
              </select>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setShowAddStudent(false);
                setNewStuName('');
              }}
              className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!newStuName.trim()}
              className="btn-tactile px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white cursor-pointer"
            >
              Create Profile
            </button>
          </div>
        </form>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Weekly study time</div>
          <div className="text-2xl font-bold font-mono-num tabular-nums text-slate-900 dark:text-white mt-1">{totalMinutes}m</div>
          <div className="text-[11px] text-slate-500 mt-1">7-day study log</div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Assessments completed</div>
          <div className="text-2xl font-bold font-mono-num tabular-nums text-indigo-600 dark:text-indigo-400 mt-1">{stuAttempts.length}</div>
          <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
            Avg {stuAttempts.length ? Math.round(stuAttempts.reduce((a, b) => a + b.percentage, 0) / stuAttempts.length) : 0}%
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Concepts needing review</div>
          <div className="text-2xl font-bold font-mono-num tabular-nums text-amber-600 dark:text-amber-400 mt-1">{weakAreas.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">Below 75% accuracy</div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Assigned tasks done</div>
          <div className="text-2xl font-bold font-mono-num tabular-nums text-emerald-600 dark:text-emerald-400 mt-1">
            {stuTasks.filter((t) => t.completed).length}/{stuTasks.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1 tabular-nums">Daily goal {student.dailyGoalMinutes}m</div>
        </div>
      </div>

      {/* Study Chart & Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Subject-wise Weekly Study Duration (minutes)</h2>
          {studyData.length === 0 ? (
            <div className="h-56 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 text-center px-4">
              No weekly study minutes recorded for {student.preferredName} yet.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="math" stackId="a" fill="#635BFF" name="Math" />
                  <Bar dataKey="science" stackId="a" fill="#06B6D4" name="Science" />
                  <Bar dataKey="languages" stackId="a" fill="#10B981" name="Languages" />
                  <Bar dataKey="social" stackId="a" fill="#F59E0B" name="Social" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Evidence-Based Recommendations</h2>
          <div className="space-y-3 text-xs leading-relaxed">
            {weakAreas.length > 0 ? (
              weakAreas.map((m) => (
                <div
                  key={m.conceptTag}
                  dir="auto"
                  className="rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900 px-3.5 py-2.5 text-slate-800 dark:text-slate-200 break-words"
                >
                  <strong className="tabular-nums">{m.label} ({m.scorePercent}%):</strong> {m.recommendation}
                </div>
              ))
            ) : (
              <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 px-3.5 py-2.5 text-emerald-900 dark:text-emerald-200">
                All tracked concepts are progressing well. Schedule a calm spaced-repetition review next week.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Assign Homework & Safety Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Assign Study Task or Homework</h2>
            {stuTasks.length > 0 && (
              <div className="flex items-center gap-1 text-[11px]" role="group" aria-label="Filter assigned tasks">
                {(['all', 'open', 'done'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={taskFilter === f}
                    onClick={() => setTaskFilter(f)}
                    className={`px-2.5 py-1 rounded-md border font-medium capitalize cursor-pointer ${
                      taskFilter === f
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleAssign} className="space-y-2.5">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                aria-label="Task title"
                dir="auto"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Task title (e.g., Practice 5 Fraction problems)"
                className="w-full sm:w-auto sm:flex-1 min-w-0 sm:min-w-[180px] px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
              <button
                type="submit"
                disabled={!newTaskTitle.trim()}
                className="btn-tactile inline-flex items-center gap-1 px-4 py-2 min-h-[36px] text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Assign
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                aria-label="Chapter for assigned task"
                value={newTaskChapterId}
                onChange={(e) => setNewTaskChapterId(e.target.value)}
                className="w-full sm:w-auto sm:flex-1 min-w-0 sm:min-w-[180px] px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 max-w-full sm:max-w-[280px]"
              >
                {gradeChapters.length > 0 && (
                  <optgroup label={`Class ${student.grade} (${student.preferredName})`}>
                    {gradeChapters.map((c) => (
                      <option key={c.id} value={c.id}>
                        Class {c.grade} · {c.title}
                      </option>
                    ))}
                  </optgroup>
                )}
                {otherChapters.length > 0 && (
                  <optgroup label="Other Classes">
                    {otherChapters.map((c) => (
                      <option key={c.id} value={c.id}>
                        Class {c.grade} · {c.title}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
              <input
                type="date"
                aria-label="Task due date"
                value={newTaskDueDate}
                onChange={(e) => setNewTaskDueDate(e.target.value)}
                className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num tabular-nums"
              />
              <select
                aria-label="Task type"
                value={newTaskType}
                onChange={(e) => setNewTaskType(e.target.value as LearningPlanTask['type'])}
                className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              >
                <option value="lesson">Lesson</option>
                <option value="practice">Practice</option>
                <option value="assessment">Assessment</option>
                <option value="revision">Revision</option>
              </select>
              <select
                aria-label="Estimated duration"
                value={newTaskDuration}
                onChange={(e) => setNewTaskDuration(Number(e.target.value))}
                className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num tabular-nums"
              >
                <option value={10}>10 min</option>
                <option value={15}>15 min</option>
                <option value={20}>20 min</option>
                <option value={30}>30 min</option>
              </select>
            </div>
          </form>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredTasks.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                {stuTasks.length === 0
                  ? `No tasks assigned to ${student.preferredName} yet. Add one above.`
                  : 'No tasks match this filter.'}
              </div>
            ) : (
              filteredTasks.map((t) => (
                <div key={t.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    disabled={!onToggleTask}
                    onClick={() => onToggleTask?.(t.id)}
                    aria-label={t.completed ? `Mark "${t.title}" incomplete` : `Mark "${t.title}" complete`}
                    className={`inline-flex items-center gap-2 text-left min-w-0 flex-1 ${onToggleTask ? 'cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400' : ''}`}
                  >
                    {t.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Circle className="h-4 w-4 text-slate-400 shrink-0" />
                    )}
                    <span dir="auto" className={`break-words ${t.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-200'}`}>
                      {t.title}
                    </span>
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-slate-500 tabular-nums whitespace-nowrap">
                      {t.type} · {t.durationMinutes}m · {t.dueDate}
                    </span>
                    {onDeleteTask && (
                      confirmDeleteTaskId === t.id ? (
                        <span className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteTask(t.id);
                              setConfirmDeleteTaskId(null);
                              setFeedback(`Removed task "${t.title}".`);
                            }}
                            className="px-2 py-0.5 text-[11px] font-semibold rounded bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                          >
                            Remove
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteTaskId(null)}
                            className="px-2 py-0.5 text-[11px] rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteTaskId(t.id)}
                          aria-label={`Remove task "${t.title}"`}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Child Safety &amp; Access Controls
          </div>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-medium text-slate-900 dark:text-slate-100">AI Teacher &amp; Textbook Q&amp;A</div>
                <div className="text-slate-500">Allow {student.preferredName} to ask academic questions in classroom.</div>
              </div>
              <button
                type="button"
                aria-pressed={student.aiChatEnabled}
                onClick={() => onUpdateStudentSafety(student.id, { aiChatEnabled: !student.aiChatEnabled })}
                className={`btn-tactile px-3 py-1.5 min-h-[36px] rounded-lg font-semibold cursor-pointer shrink-0 ${
                  student.aiChatEnabled ? 'bg-emerald-600 text-white' : 'border border-slate-300 dark:border-slate-700'
                }`}
              >
                {student.aiChatEnabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <div className="font-medium text-slate-900 dark:text-slate-100">Voice &amp; Microphone Access</div>
                <div className="text-slate-500">Microphone remains off by default until child clicks it.</div>
              </div>
              <button
                type="button"
                aria-pressed={student.voiceEnabled}
                onClick={() => onUpdateStudentSafety(student.id, { voiceEnabled: !student.voiceEnabled })}
                className={`btn-tactile px-3 py-1.5 min-h-[36px] rounded-lg font-semibold cursor-pointer shrink-0 ${
                  student.voiceEnabled ? 'bg-emerald-600 text-white' : 'border border-slate-300 dark:border-slate-700'
                }`}
              >
                {student.voiceEnabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label htmlFor="sup-daily-goal" className="min-w-0">
                <div className="font-medium text-slate-900 dark:text-slate-100">Daily Study Goal</div>
                <div className="text-slate-500">Recommended calm daily target.</div>
              </label>
              <select
                id="sup-daily-goal"
                value={student.dailyGoalMinutes}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  onUpdateStudentSafety(student.id, { dailyGoalMinutes: val });
                  setFeedback(`Updated daily goal for ${student.preferredName} to ${val} min.`);
                }}
                className="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num tabular-nums font-medium shrink-0"
              >
                {[15, 20, 25, 30, 40, 45, 60].map((m) => (
                  <option key={m} value={m}>{m} min</option>
                ))}
              </select>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label htmlFor="sup-break-reminder" className="min-w-0">
                <div className="font-medium text-slate-900 dark:text-slate-100">Eye-Break Reminder</div>
                <div className="text-slate-500">Pause gently for a short stretch.</div>
              </label>
              <select
                id="sup-break-reminder"
                value={student.breakReminderMinutes}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  onUpdateStudentSafety(student.id, { breakReminderMinutes: val });
                  setFeedback(`Updated break reminder for ${student.preferredName} to every ${val} min.`);
                }}
                className="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num tabular-nums font-medium shrink-0"
              >
                {[15, 20, 25, 30, 45].map((m) => (
                  <option key={m} value={m}>Every {m}m</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Assessment Results History Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] overflow-x-auto">
        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 text-sm font-semibold text-slate-900 dark:text-slate-100">
          Assessment History
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500">
            <tr>
              <th className="px-4 py-2.5">Date</th>
              <th className="px-4 py-2.5">Chapter</th>
              <th className="px-4 py-2.5">Subject</th>
              <th className="px-4 py-2.5 text-right">Score</th>
              <th className="px-4 py-2.5 text-right">Percentage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {stuAttempts.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                  No attempts recorded yet for {student.name}.
                </td>
              </tr>
            ) : (
              stuAttempts.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3 font-mono-num tabular-nums whitespace-nowrap">{a.submittedAt}</td>
                  <td dir="auto" className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{a.chapterTitle}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">{a.subjectName}</td>
                  <td className="px-4 py-3 text-right font-mono-num tabular-nums">{a.score}/{a.totalMarks}</td>
                  <td className={`px-4 py-3 text-right font-mono-num tabular-nums font-semibold ${a.percentage >= 75 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                    {a.percentage}%
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Enterprise Class 1 Mastery Matrix, Unlock Overrides & QC Console */}
      {student.grade === 1 && (
        <section className="space-y-2 pt-2">
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            SCERT Class 1 Mastery &amp; Override Console
          </div>
          <Class1AdminPanel
            studentId={student.id}
            studentName={student.name}
            isSuperAdmin={false}
          />
        </section>
      )}
    </div>
  );
};
