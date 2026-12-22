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
import { Download, Plus, ShieldCheck, CheckCircle2, Circle, UserPlus } from 'lucide-react';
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
  onUpdateStudentSafety: (studentId: string, patch: Partial<StudentProfile>) => void;
  onAddStudent?: (profile: Omit<StudentProfile, 'id' | 'avatarUrl' | 'points'>) => void;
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
  onUpdateStudentSafety,
  onAddStudent,
}) => {
  const student = students.find((s) => s.id === activeStudentId) || students[0];
  const stuAttempts = attempts.filter((a) => a.studentId === student.id);
  const stuTasks = planTasks.filter((t) => t.studentId === student.id);
  const weakAreas = mastery.filter((m) => m.scorePercent < 75);
  const totalMinutes = studyData.reduce((acc, d) => acc + d.math + d.science + d.languages + d.social, 0);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskChapterId, setNewTaskChapterId] = useState('c1-math-numbers');
  const [newTaskType, setNewTaskType] = useState<LearningPlanTask['type']>('practice');
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStuName, setNewStuName] = useState('');
  const [newStuGrade, setNewStuGrade] = useState(1);
  const [newStuBoard, setNewStuBoard] = useState('NCERT / CBSE');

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
      dueDate: '2026-12-23',
      durationMinutes: 15,
      type: newTaskType,
    });
    setNewTaskTitle('');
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
      medium: 'English Medium',
      dailyGoalMinutes: newStuGrade <= 2 ? 25 : 40,
      voiceEnabled: true,
      aiChatEnabled: true,
      breakReminderMinutes: 20,
    });
    setNewStuName('');
    setShowAddStudent(false);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Parent & Supervisor Portal</div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            {student.name} — Learning Overview
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Class {student.grade} · {student.board} · Actionable insights derived from recorded assessment & practice evidence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select assigned student"
            value={student.id}
            onChange={(e) => onSelectStudent(e.target.value)}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] cursor-pointer"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} (Class {s.grade})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowAddStudent((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Add Child
          </button>

          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-indigo-600 text-white cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV Report
          </button>
        </div>
      </div>

      {showAddStudent && onAddStudent && (
        <form onSubmit={handleCreateStudent} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4 flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={newStuName}
            onChange={(e) => setNewStuName(e.target.value)}
            placeholder="Child full name..."
            className="flex-1 min-w-[180px] px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
          />
          <select value={newStuGrade} onChange={(e) => setNewStuGrade(Number(e.target.value))} className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <option value={1}>Class 1</option>
            <option value={2}>Class 2</option>
            <option value={3}>Class 3</option>
            <option value={6}>Class 6</option>
          </select>
          <select value={newStuBoard} onChange={(e) => setNewStuBoard(e.target.value)} className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <option value="NCERT / CBSE">NCERT / CBSE</option>
            <option value="Kerala State SCERT">Kerala State SCERT</option>
          </select>
          <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white cursor-pointer">
            Create Profile
          </button>
        </form>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Weekly study time</div>
          <div className="text-2xl font-bold font-mono-num text-slate-900 dark:text-white mt-1">{totalMinutes}m</div>
          <div className="text-[11px] text-slate-500 mt-1">7-day study log</div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Assessments completed</div>
          <div className="text-2xl font-bold font-mono-num text-indigo-600 dark:text-indigo-400 mt-1">{stuAttempts.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Avg {stuAttempts.length ? Math.round(stuAttempts.reduce((a, b) => a + b.percentage, 0) / stuAttempts.length) : 0}%
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Concepts needing review</div>
          <div className="text-2xl font-bold font-mono-num text-amber-600 dark:text-amber-400 mt-1">{weakAreas.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">Below 75% accuracy</div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Assigned tasks done</div>
          <div className="text-2xl font-bold font-mono-num text-emerald-600 dark:text-emerald-400 mt-1">
            {stuTasks.filter((t) => t.completed).length}/{stuTasks.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Daily goal {student.dailyGoalMinutes}m</div>
        </div>
      </div>

      {/* Study Chart & Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Subject-wise Weekly Study Duration (minutes)</h2>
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
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Evidence-Based Recommendations</h2>
          <div className="space-y-3 text-xs leading-relaxed">
            {weakAreas.length > 0 ? (
              weakAreas.map((m) => (
                <div key={m.conceptTag} className="rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900 px-3.5 py-2.5 text-slate-800 dark:text-slate-200">
                  <strong>{m.label} ({m.scorePercent}%):</strong> {m.recommendation}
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
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Assign Study Task or Homework</h2>
          <form onSubmit={handleAssign} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Task title (e.g., Practice 5 Fraction problems)"
              className="flex-1 min-w-[200px] px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            />
            <select value={newTaskChapterId} onChange={(e) => setNewTaskChapterId(e.target.value)} className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 max-w-[260px]">
              {CHAPTERS.map((c) => (
                <option key={c.id} value={c.id}>
                  Class {c.grade} · {c.title}
                </option>
              ))}
            </select>
            <select value={newTaskType} onChange={(e) => setNewTaskType(e.target.value as LearningPlanTask['type'])} className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
              <option value="lesson">Lesson</option>
              <option value="practice">Practice</option>
              <option value="assessment">Assessment</option>
              <option value="revision">Revision</option>
            </select>
            <button type="submit" className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white cursor-pointer">
              <Plus className="h-3.5 w-3.5" /> Assign
            </button>
          </form>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {stuTasks.map((t) => (
              <div key={t.id} className="py-2.5 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2">
                  {t.completed ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Circle className="h-3.5 w-3.5 text-slate-400" />}
                  {t.title}
                </span>
                <span className="text-slate-500">{t.type} · {t.dueDate}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Child Safety & Access Controls
          </div>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-medium text-slate-900 dark:text-slate-100">Live AI Tutor Chat</div>
                <div className="text-slate-500">Allow {student.preferredName} to ask academic questions in classroom.</div>
              </div>
              <button
                type="button"
                onClick={() => onUpdateStudentSafety(student.id, { aiChatEnabled: !student.aiChatEnabled })}
                className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${student.aiChatEnabled ? 'bg-emerald-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}
              >
                {student.aiChatEnabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <div className="font-medium text-slate-900 dark:text-slate-100">Voice & Microphone Access</div>
                <div className="text-slate-500">Microphone remains off by default until child clicks it.</div>
              </div>
              <button
                type="button"
                onClick={() => onUpdateStudentSafety(student.id, { voiceEnabled: !student.voiceEnabled })}
                className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${student.voiceEnabled ? 'bg-emerald-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}
              >
                {student.voiceEnabled ? 'Enabled' : 'Disabled'}
              </button>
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
              <tr><td colSpan={5} className="px-4 py-4 text-slate-500">No attempts recorded yet for {student.name}.</td></tr>
            ) : (
              stuAttempts.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3 font-mono-num">{a.submittedAt}</td>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{a.chapterTitle}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{a.subjectName}</td>
                  <td className="px-4 py-3 text-right font-mono-num">{a.score}/{a.totalMarks}</td>
                  <td className={`px-4 py-3 text-right font-mono-num font-semibold ${a.percentage >= 75 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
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
