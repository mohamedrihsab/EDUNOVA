import React, { useEffect, useMemo, useState } from 'react';
import { CHAPTERS, SUBJECTS } from '../data/curriculum';
import { ALL_QUESTIONS, evaluateQuestionResponse } from '../data/questions';
import type { AssessmentAttempt, QuestionRecord } from '../types/edunova';
import {
  CheckCircle2,
  XCircle,
  Flag,
  Clock,
  Printer,
  HelpCircle,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  Lightbulb,
} from 'lucide-react';

interface AssessmentViewProps {
  initialChapterId?: string;
  studentGrade?: number;
  canSwitchGrade?: boolean;
  customQuestions: QuestionRecord[];
  studentId: string;
  attempts: AssessmentAttempt[];
  onSubmitAttempt: (attempt: AssessmentAttempt, questionMeta: QuestionRecord[]) => void;
}

export const AssessmentView: React.FC<AssessmentViewProps> = ({
  initialChapterId,
  studentGrade = 6,
  canSwitchGrade = false,
  customQuestions,
  studentId,
  attempts,
  onSubmitAttempt,
}) => {
  const [showOtherClasses, setShowOtherClasses] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState<'all' | 1 | 2 | 3 | 6>(studentGrade as 1 | 2 | 3 | 6);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [selectedChapterId, setSelectedChapterId] = useState(
    initialChapterId || CHAPTERS.find((c) => c.grade === studentGrade)?.id || 'math-fractions',
  );
  const [mode, setMode] = useState<'setup' | 'active' | 'result'>('setup');
  const [practiceInstant, setPracticeInstant] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState(false);
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [startedAt, setStartedAt] = useState<number>(Date.now());
  const [lastAttempt, setLastAttempt] = useState<AssessmentAttempt | null>(null);

  const [questionLimit, setQuestionLimit] = useState<'6' | '10' | 'all'>('10');

  useEffect(() => {
    setSelectedGrade(studentGrade as 1 | 2 | 3 | 6);
    setShowOtherClasses(false);
    setMode('setup');
    const candidate = initialChapterId
      ? CHAPTERS.find((c) => c.id === initialChapterId && c.grade === studentGrade)
      : undefined;
    const firstForGrade = candidate || CHAPTERS.find((c) => c.grade === studentGrade);
    if (firstForGrade) setSelectedChapterId(firstForGrade.id);
  }, [studentGrade, initialChapterId]);

  const chapter = CHAPTERS.find((c) => c.id === selectedChapterId) || CHAPTERS[0];
  const visibleChapters = CHAPTERS.filter((c) => {
    const matchGrade = canSwitchGrade && showOtherClasses
      ? selectedGrade === 'all' || c.grade === selectedGrade
      : c.grade === studentGrade;
    const matchSub = selectedSubjectId === 'all' || c.subjectId === selectedSubjectId;
    return matchGrade && matchSub;
  });

  const chapterBankCount = useMemo(() => {
    const bank = [...ALL_QUESTIONS, ...customQuestions];
    return bank.filter((q) => q.chapterId === selectedChapterId).length;
  }, [selectedChapterId, customQuestions]);

  const quizQuestions = useMemo(() => {
    const bank = [...ALL_QUESTIONS, ...customQuestions];
    const forChapter = bank.filter((q) => q.chapterId === selectedChapterId);
    const source = forChapter.length > 0 ? forChapter : bank.slice(0, 5);
    if (questionLimit === 'all') return source;
    return source.slice(0, questionLimit === '10' ? 10 : 6);
  }, [selectedChapterId, customQuestions, questionLimit]);

  const startQuiz = () => {
    const initSeq: Record<string, string> = {};
    quizQuestions.forEach((q) => {
      if (q.questionType === 'sequence' && q.sequenceItems) {
        initSeq[q.id] = q.sequenceItems.join('|');
      }
    });
    setResponses(initSeq);
    setFlagged({});
    setCheckedIds({});
    setCurrentIdx(0);
    setShowHint(false);
    setStartedAt(Date.now());
    setMode('active');
  };

  const moveSequenceItem = (qId: string, items: string[], idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const temp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = temp;
    setResponses((r) => ({ ...r, [qId]: copy.join('|') }));
  };

  const handleSubmit = () => {
    const durationSeconds = Math.max(5, Math.round((Date.now() - startedAt) / 1000));
    let score = 0;
    let totalMarks = 0;
    const results = quizQuestions.map((q) => {
      totalMarks += q.marks;
      const isCorrect = evaluateQuestionResponse(q, responses[q.id] || '');
      const awarded = isCorrect ? q.marks : 0;
      score += awarded;
      return { questionId: q.id, isCorrect, awarded, marks: q.marks, conceptTag: q.conceptTag };
    });

    const subjectName = SUBJECTS.find((s) => s.id === chapter.subjectId)?.name || 'General';
    const attempt: AssessmentAttempt = {
      id: `att-${Date.now()}`,
      studentId,
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      subjectName,
      submittedAt: new Date().toISOString().slice(0, 10),
      score,
      totalMarks,
      percentage: totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0,
      durationSeconds,
      responses,
      results,
    };

    setLastAttempt(attempt);
    onSubmitAttempt(attempt, quizQuestions);
    setMode('result');
  };

  const activeQ = quizQuestions[currentIdx] || quizQuestions[0];
  const studentHistory = attempts.filter((a) => a.studentId === studentId);
  const currentSeqItems =
    activeQ?.questionType === 'sequence'
      ? (responses[activeQ.id] || activeQ.sequenceItems?.join('|') || '').split('|').filter(Boolean)
      : [];

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Intelligent Assessment Engine
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {ALL_QUESTIONS.length + customQuestions.length} total questions across {CHAPTERS.length} chapters · Includes extracted SCERT Class 1 textbook questions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <Printer className="h-3.5 w-3.5" />
          Print Paper
        </button>
      </div>

      {mode === 'setup' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Choose Subject & Chapter
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Every subject — including Malayalam and Hindi — has chapter quizzes ready to practice.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={practiceInstant}
                  onChange={(e) => setPracticeInstant(e.target.checked)}
                  className="accent-indigo-600"
                />
                Instant feedback mode
              </label>
            </div>

            {/* Grade filter strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              {canSwitchGrade && showOtherClasses ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['all', 1, 2, 3, 6] as const).map((g) => (
                    <button
                      key={String(g)}
                      type="button"
                      onClick={() => setSelectedGrade(g)}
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
                <span className="font-semibold text-indigo-700 dark:text-indigo-300">
                  Class {studentGrade} Chapters ({visibleChapters.length})
                </span>
              )}
              {canSwitchGrade && (
                <label className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showOtherClasses}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setShowOtherClasses(checked);
                      setSelectedGrade(checked ? 'all' : (studentGrade as 1 | 2 | 3 | 6));
                    }}
                    className="accent-indigo-600"
                  />
                  Show other classes
                </label>
              )}
            </div>

            {/* Subject filter strip */}
            <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 w-fit text-xs">
              <button
                type="button"
                onClick={() => setSelectedSubjectId('all')}
                className={`px-3 py-1.5 rounded-md font-medium cursor-pointer ${
                  selectedSubjectId === 'all' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                All ({visibleChapters.length})
              </button>
              {SUBJECTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSubjectId(s.id)}
                  className={`px-3 py-1.5 rounded-md font-medium cursor-pointer ${
                    selectedSubjectId === s.id ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
              {visibleChapters.length === 0 ? (
                <div className="sm:col-span-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-2">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No chapters match this subject filter for Class {studentGrade}.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedSubjectId('all')}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    Show all subjects
                  </button>
                </div>
              ) : (
                visibleChapters.map((c) => {
                  const count = [...ALL_QUESTIONS, ...customQuestions].filter((q) => q.chapterId === c.id).length;
                  const active = c.id === selectedChapterId;
                  const subjName = SUBJECTS.find((s) => s.id === c.subjectId)?.name || '';
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedChapterId(c.id)}
                      className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 dark:border-indigo-500'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        Class {c.grade} · {subjName} · Ch {c.number} · {count} Qs
                      </div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                        {c.title}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {chapter.workedExamples && chapter.workedExamples.length > 0 && (
              <div className="rounded-xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 p-3.5 text-xs space-y-1">
                <div className="inline-flex items-center gap-1.5 font-bold text-slate-900 dark:text-slate-100">
                  <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                  Quick Worked Example · {chapter.workedExamples[0].title}
                </div>
                <div className="text-slate-700 dark:text-slate-300">
                  {chapter.workedExamples[0].problem} &rarr;{' '}
                  <strong className="text-emerald-700 dark:text-emerald-300">
                    {chapter.workedExamples[0].answer}
                  </strong>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                <span>
                  Selected: <strong className="text-slate-900 dark:text-slate-100">{chapter.title}</strong> · {quizQuestions.length} of {chapterBankCount || quizQuestions.length} questions ·{' '}
                  {quizQuestions.reduce((acc, q) => acc + q.marks, 0)} marks
                </span>
                <select
                  aria-label="Quiz length"
                  value={questionLimit}
                  onChange={(e) => setQuestionLimit(e.target.value as '6' | '10' | 'all')}
                  className="px-2.5 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                >
                  <option value="6">Quick (6 Qs)</option>
                  <option value="10">Standard (10 Qs)</option>
                  <option value="all">All ({chapterBankCount} Qs)</option>
                </select>
              </div>
              <button
                type="button"
                onClick={startQuiz}
                className="btn-tactile px-5 py-2.5 text-sm font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
              >
                Start Assessment
              </button>
            </div>
          </div>

          {/* Past Attempts */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Recent Attempts
            </h3>
            {studentHistory.length === 0 ? (
              <p className="text-xs text-slate-500">No attempts yet. Start your first chapter test!</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {studentHistory.slice(0, 8).map((a) => (
                  <div key={a.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-medium text-slate-900 dark:text-slate-100">{a.chapterTitle}</div>
                      <div className="text-slate-500">{a.submittedAt} · {a.durationSeconds}s</div>
                    </div>
                    <div className="text-right font-mono-num">
                      <div className="font-bold text-slate-900 dark:text-white">{a.score}/{a.totalMarks}</div>
                      <div className={a.percentage >= 75 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
                        {a.percentage}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {mode === 'active' && activeQ && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-6 space-y-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="tabular-nums">
                  Question {currentIdx + 1} of {quizQuestions.length} · {activeQ.difficulty} · {activeQ.marks} mark{activeQ.marks > 1 ? 's' : ''} · {activeQ.questionType.replace('_', ' ')}
                </span>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 font-mono-num">
                    <Clock className="h-3.5 w-3.5" />
                    {practiceInstant ? 'Instant Feedback' : 'Test Mode'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMode('setup')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" /> Change Chapter
                  </button>
                </div>
              </div>
              <div
                role="progressbar"
                aria-label="Assessment progress"
                aria-valuenow={quizQuestions.filter((q) => Boolean(responses[q.id]?.trim())).length}
                aria-valuemin={0}
                aria-valuemax={quizQuestions.length}
                className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
              >
                <div
                  className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                  style={{
                    width: `${quizQuestions.length ? Math.round((quizQuestions.filter((q) => Boolean(responses[q.id]?.trim())).length / quizQuestions.length) * 100) : 0}%`,
                  }}
                />
              </div>
            </div>

            <h2 dir="auto" className="text-lg font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
              {activeQ.question}
            </h2>

            {activeQ.questionType === 'single_choice' && activeQ.options ? (
              <div className="space-y-2.5">
                {activeQ.options.map((opt) => {
                  const selected = responses[activeQ.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setResponses((r) => ({ ...r, [activeQ.id]: opt.id }))}
                      className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl border text-sm cursor-pointer transition-colors ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-950 dark:bg-indigo-950/60 dark:text-indigo-100 dark:border-indigo-500'
                          : 'border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="w-6 h-6 rounded-md border border-slate-300 dark:border-slate-600 flex items-center justify-center text-xs font-semibold uppercase shrink-0">
                        {opt.id}
                      </span>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            ) : activeQ.questionType === 'sequence' ? (
              <div className="space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Use the Up and Down buttons to arrange items in the correct order (top = first):
                </p>
                {currentSeqItems.map((item, idx) => (
                  <div
                    key={item}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-sm"
                  >
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      <span className="font-mono-num text-indigo-600 dark:text-indigo-400 mr-2">{idx + 1}.</span>
                      {item}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSequenceItem(activeQ.id, currentSeqItems, idx, -1)}
                        className="p-1.5 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30 cursor-pointer"
                        aria-label={`Move ${item} up`}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === currentSeqItems.length - 1}
                        onClick={() => moveSequenceItem(activeQ.id, currentSeqItems, idx, 1)}
                        className="p-1.5 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30 cursor-pointer"
                        aria-label={`Move ${item} down`}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : activeQ.questionType === 'short_answer' ? (
              <textarea
                rows={3}
                value={responses[activeQ.id] || ''}
                onChange={(e) => setResponses((r) => ({ ...r, [activeQ.id]: e.target.value }))}
                placeholder="Write a clear explanation in 1–2 sentences..."
                className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            ) : (
              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  {activeQ.questionType === 'fraction'
                    ? 'Enter your fraction answer (example: 5/8):'
                    : activeQ.questionType === 'numerical'
                      ? 'Enter the numerical value:'
                      : 'Enter your answer:'}
                </label>
                <input
                  type="text"
                  value={responses[activeQ.id] || ''}
                  onChange={(e) => setResponses((r) => ({ ...r, [activeQ.id]: e.target.value }))}
                  placeholder={activeQ.questionType === 'fraction' ? 'e.g. 5/8' : 'Type answer here...'}
                  className="w-full max-w-sm px-4 py-2.5 text-sm font-mono-num rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}

            {showHint && (
              <div className="rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200">
                Hint: {activeQ.hint}
              </div>
            )}

            {practiceInstant && checkedIds[activeQ.id] && (
              <div
                className={`rounded-lg px-4 py-3 text-xs border leading-relaxed ${
                  evaluateQuestionResponse(activeQ, responses[activeQ.id] || '')
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200'
                    : 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-200'
                }`}
              >
                <strong>
                  {evaluateQuestionResponse(activeQ, responses[activeQ.id] || '') ? 'Correct! ' : 'Not quite yet. '}
                </strong>
                {activeQ.explanation}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  {showHint ? 'Hide Hint' : 'Need a Hint?'}
                </button>
                {practiceInstant && (
                  <button
                    type="button"
                    onClick={() => setCheckedIds((c) => ({ ...c, [activeQ.id]: true }))}
                    className="px-3 py-2 text-xs font-semibold rounded-lg border border-indigo-300 text-indigo-700 dark:text-indigo-300 cursor-pointer"
                  >
                    Check Answer
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setFlagged((f) => ({ ...f, [activeQ.id]: !f[activeQ.id] }))}
                  className={`inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                    flagged[activeQ.id]
                      ? 'border-amber-500 bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  {flagged[activeQ.id] ? 'Flagged' : 'Mark for Review'}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => { setCurrentIdx((i) => i - 1); setShowHint(false); }}
                  className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                {currentIdx < quizQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => { setCurrentIdx((i) => i + 1); setShowHint(false); }}
                    className="btn-tactile px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-indigo-600 text-white cursor-pointer"
                  >
                    Next Question
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="btn-tactile px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                  >
                    Submit Assessment
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Question Navigator */}
          <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Question Navigator
            </h3>
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
              {quizQuestions.map((q, i) => {
                const answered = Boolean(responses[q.id]?.trim());
                const isFlag = Boolean(flagged[q.id]);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => { setCurrentIdx(i); setShowHint(false); }}
                    className={`h-11 sm:h-10 rounded-lg text-xs font-semibold font-mono-num border cursor-pointer ${
                      i === currentIdx
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : isFlag
                          ? 'border-amber-500 bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200'
                          : answered
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={handleSubmit}
              className="w-full py-2.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
            >
              Finish & Grade Now
            </button>
          </div>
        </div>
      )}

      {mode === 'result' && lastAttempt && (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lastAttempt.chapterTitle} · Graded automatically
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                You scored{' '}
                <span className="font-mono-num text-indigo-600 dark:text-indigo-400">
                  {lastAttempt.score} / {lastAttempt.totalMarks}
                </span>{' '}
                ({lastAttempt.percentage}%)
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Student mastery and supervisor reports have been updated with this attempt.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={startQuiz}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retry Assessment
              </button>
              <button
                type="button"
                onClick={() => setMode('setup')}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
              >
                Choose Another Chapter
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {quizQuestions.map((q, idx) => {
              const r = lastAttempt.results[idx];
              const userAns = lastAttempt.responses[q.id] || '(blank)';
              const expectedLabel =
                q.questionType === 'single_choice'
                  ? q.options?.find((o) => o.id === q.correctOptionId)?.text || q.correctOptionId
                  : q.questionType === 'sequence'
                    ? q.correctSequence?.join(' → ')
                    : q.correctText;
              const userLabel =
                q.questionType === 'single_choice'
                  ? q.options?.find((o) => o.id === userAns)?.text || userAns
                  : q.questionType === 'sequence'
                    ? userAns.split('|').join(' → ')
                    : userAns;

              return (
                <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {idx + 1}. {q.question}
                    </div>
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${r?.isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                      {r?.isCorrect ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                      {r?.isCorrect ? 'Correct' : 'Review'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    Your answer: <strong>{userLabel}</strong> · Correct answer: <strong className="text-emerald-700 dark:text-emerald-400">{expectedLabel}</strong>
                  </div>
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <strong>Explanation:</strong> {q.explanation}
                    <div className="text-slate-500 dark:text-slate-400 mt-1">
                      Common mistake to avoid: {q.commonMistake}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
