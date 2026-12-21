import React, { useMemo, useState } from 'react';
import { CHAPTERS } from '../data/curriculum';
import { ALL_QUESTIONS, evaluateQuestionResponse } from '../data/questions';
import type { AssessmentAttempt, QuestionRecord } from '../types/edunova';
import { CheckCircle2, XCircle, Flag, Clock, Printer, HelpCircle, RotateCcw } from 'lucide-react';

interface AssessmentViewProps {
  initialChapterId?: string;
  customQuestions: QuestionRecord[];
  studentId: string;
  attempts: AssessmentAttempt[];
  onSubmitAttempt: (attempt: AssessmentAttempt, questionMeta: QuestionRecord[]) => void;
}

export const AssessmentView: React.FC<AssessmentViewProps> = ({
  initialChapterId = 'math-fractions',
  customQuestions,
  studentId,
  attempts,
  onSubmitAttempt,
}) => {
  const [selectedChapterId, setSelectedChapterId] = useState(initialChapterId);
  const [mode, setMode] = useState<'setup' | 'active' | 'result'>('setup');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState(false);
  const [startedAt, setStartedAt] = useState<number>(Date.now());
  const [lastAttempt, setLastAttempt] = useState<AssessmentAttempt | null>(null);

  const chapter = CHAPTERS.find((c) => c.id === selectedChapterId) || CHAPTERS[0];

  const quizQuestions = useMemo(() => {
    const bank = [...ALL_QUESTIONS, ...customQuestions];
    const forChapter = bank.filter((q) => q.chapterId === selectedChapterId);
    if (forChapter.length >= 5) return forChapter.slice(0, 5);
    return forChapter.length > 0 ? forChapter : bank.slice(0, 5);
  }, [selectedChapterId, customQuestions]);

  const startQuiz = () => {
    setResponses({});
    setFlagged({});
    setCurrentIdx(0);
    setShowHint(false);
    setStartedAt(Date.now());
    setMode('active');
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

    const attempt: AssessmentAttempt = {
      id: `att-${Date.now()}`,
      studentId,
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      subjectName: chapter.subjectId === 'math' ? 'Mathematics' : chapter.subjectId === 'science' ? 'Science' : chapter.subjectId === 'english' ? 'English' : 'Social Science',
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

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Intelligent Assessment Engine
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Exact fraction and numerical evaluation · Detailed explanations · Automatic mastery updates.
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
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Select Chapter Assessment
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Start with Understanding Fractions for the complete 5-question core assessment.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CHAPTERS.slice(0, 8).map((c) => {
                const count = [...ALL_QUESTIONS, ...customQuestions].filter((q) => q.chapterId === c.id).length;
                const active = c.id === selectedChapterId;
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
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Chapter {c.number} · {Math.min(5, Math.max(1, count))} questions
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                      {c.title}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs text-slate-600 dark:text-slate-400">
                Selected: <strong className="text-slate-900 dark:text-slate-100">{chapter.title}</strong> · {quizQuestions.length} questions ·{' '}
                {quizQuestions.reduce((acc, q) => acc + q.marks, 0)} marks
              </div>
              <button
                type="button"
                onClick={startQuiz}
                className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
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
                {studentHistory.slice(0, 6).map((a) => (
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
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>
                Question {currentIdx + 1} of {quizQuestions.length} · {activeQ.difficulty} · {activeQ.marks} mark{activeQ.marks > 1 ? 's' : ''}
              </span>
              <span className="inline-flex items-center gap-1 font-mono-num">
                <Clock className="h-3.5 w-3.5" />
                Untimed practice mode
              </span>
            </div>

            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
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

            <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  {showHint ? 'Hide Hint' : 'Need a Hint?'}
                </button>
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
                  onClick={() => {
                    setCurrentIdx((i) => i - 1);
                    setShowHint(false);
                  }}
                  className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                {currentIdx < quizQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentIdx((i) => i + 1);
                      setShowHint(false);
                    }}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-indigo-600 text-white cursor-pointer"
                  >
                    Next Question
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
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
            <div className="grid grid-cols-5 gap-2">
              {quizQuestions.map((q, i) => {
                const answered = Boolean(responses[q.id]?.trim());
                const isFlag = Boolean(flagged[q.id]);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setCurrentIdx(i);
                      setShowHint(false);
                    }}
                    className={`h-10 rounded-lg text-xs font-semibold font-mono-num border cursor-pointer ${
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
                  : q.correctText;
              const userLabel =
                q.questionType === 'single_choice'
                  ? q.options?.find((o) => o.id === userAns)?.text || userAns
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
