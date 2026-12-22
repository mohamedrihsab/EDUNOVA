import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  Gamepad2,
  HelpCircle,
  Lock,
  Sparkles,
  Star,
  ClipboardCheck,
  Volume2,
  RotateCcw,
} from 'lucide-react';
import {
  MASTERY_PASS_PERCENT,
  getClass1ChapterById,
  getClass1SubjectById,
  getClass1UnitById,
  getNextChapterInSubject,
  type CanonicalChapter,
} from '../../data/class1Canonical';
import type { ChapterProgressRecord } from '../../../api/_lib/class1ProgressStore';
import {
  fetchClass1Quiz,
  markClass1StepDone,
  submitClass1QuizAttempt,
  type Class1QuizQuestionDTO,
  type QuizSubmitResult,
} from '../../services/class1Api';
import { audioGuide } from '../../services/audioGuideService';
import { AudioGuideBar } from '../AudioGuideBar';
import {
  ClockTimeStudio,
  IctDigitalLabStudio,
  MoneyCoinsStudio,
  PatternsSymmetryStudio,
  PhonicsWordStudio,
} from '../ExtraInteractiveStudios';
import type { LabSceneType } from '../../types/edunova';

interface Class1ChapterPlayerProps {
  chapterId: string;
  studentId: string;
  initialProgress?: ChapterProgressRecord;
  isStaff?: boolean;
  stepLocksEnabled?: boolean;
  unitLocksEnabled?: boolean;
  masteryPassPercent?: number;
  onProgressUpdated: (record: ChapterProgressRecord) => void;
  onOpen3DScene: (sceneId: LabSceneType) => void;
  onBackToTrail: () => void;
  onOpenChapter: (nextChapterId: string) => void;
}

type StepNum = 1 | 2 | 3 | 4 | 5;

const STEP_META: { num: StepNum; label: string; short: string; icon: typeof BookOpen }[] = [
  { num: 1, label: '1. Listen & Learn', short: 'Listen', icon: BookOpen },
  { num: 2, label: '2. Explore Visual / 3D', short: 'Explore', icon: Box },
  { num: 3, label: '3. Play & Interact', short: 'Play', icon: Gamepad2 },
  { num: 4, label: '4. Practice', short: 'Practice', icon: ClipboardCheck },
  { num: 5, label: '5. Master Quiz', short: 'Quiz', icon: Star },
];

const CountingBeadPad: React.FC<{ onInteract: () => void }> = ({ onInteract }) => {
  const [count, setCount] = useState(5);
  return (
    <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-white dark:bg-[#151C30] p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Interactive Counting Beads (1 to 20)
        </div>
        <span className="font-mono-num text-lg font-bold text-indigo-600 dark:text-indigo-400">
          {count} beads
        </span>
      </div>
      <div className="flex flex-wrap gap-2 min-h-[48px]">
        {Array.from({ length: count }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => audioGuide.speak(String(i + 1), 'en-IN')}
            className={`w-11 h-11 rounded-xl font-bold text-white text-sm cursor-pointer transition-transform active:scale-95 ${
              i < 10 ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-sky-600 hover:bg-sky-700'
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            const next = Math.max(1, count - 1);
            setCount(next);
            audioGuide.speak(String(next), 'en-IN');
            onInteract();
          }}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-sm cursor-pointer"
        >
          − Take 1
        </button>
        <button
          type="button"
          onClick={() => {
            const next = Math.min(20, count + 1);
            setCount(next);
            audioGuide.speak(String(next), 'en-IN');
            onInteract();
          }}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold text-sm cursor-pointer"
        >
          + Add 1
        </button>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {Math.floor(count / 10)} ten(s) and {count % 10} one(s)
        </span>
      </div>
    </div>
  );
};

export const Class1ChapterPlayer: React.FC<Class1ChapterPlayerProps> = ({
  chapterId,
  studentId,
  initialProgress,
  isStaff = false,
  stepLocksEnabled = false,
  unitLocksEnabled = false,
  masteryPassPercent = MASTERY_PASS_PERCENT,
  onProgressUpdated,
  onOpen3DScene,
  onBackToTrail,
  onOpenChapter,
}) => {
  const chapter = getClass1ChapterById(chapterId) as CanonicalChapter | undefined;
  const subject = chapter ? getClass1SubjectById(chapter.subjectId) : undefined;
  const unit = chapter ? getClass1UnitById(chapter.unitId) : undefined;
  const nextChapter = chapter ? getNextChapterInSubject(chapter.id) : undefined;

  const [progress, setProgress] = useState<ChapterProgressRecord>(
    initialProgress || {
      studentId,
      chapterId,
      unitId: chapter?.unitId || '',
      subjectId: chapter?.subjectId || '',
      steps: { 1: false, 2: false, 3: false, 4: false, 5: false },
      bestScorePercent: 0,
      attemptsCount: 0,
      stars: 0,
      mastered: false,
      unlocked: true,
      overrideActive: false,
      updatedAt: new Date().toISOString(),
    },
  );

  const [activeStep, setActiveStep] = useState<StepNum>(1);
  const [savingStep, setSavingStep] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Step 1 vocab flipper
  const [vocabIdx, setVocabIdx] = useState(0);
  // Step 3 play tracker
  const [playInteracted, setPlayInteracted] = useState(false);
  // Step 4 checklist
  const [checkedPractice, setCheckedPractice] = useState<Record<number, boolean>>({});
  // Step 5 quiz
  const [quizQuestions, setQuizQuestions] = useState<Class1QuizQuestionDTO[]>([]);
  const [quizLoading, setQuizLoading] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [shownHints, setShownHints] = useState<Record<string, boolean>>({});
  const [quizResult, setQuizResult] = useState<QuizSubmitResult | null>(null);
  const [quizStartMs, setQuizStartMs] = useState(Date.now());
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  useEffect(() => {
    if (initialProgress) setProgress(initialProgress);
  }, [initialProgress]);

  useEffect(() => {
    setActiveStep(1);
    setVocabIdx(0);
    setPlayInteracted(false);
    setCheckedPractice({});
    setAnswers({});
    setQuizResult(null);
    setErrorMsg(null);
  }, [chapterId]);

  useEffect(() => {
    if (activeStep !== 5 || !chapter) return;
    let alive = true;
    setQuizLoading(true);
    setQuizStartMs(Date.now());
    fetchClass1Quiz(chapter.id, isStaff ? studentId : undefined)
      .then((qs) => {
        if (alive) setQuizQuestions(qs);
      })
      .catch((err) => {
        if (alive) setErrorMsg(err instanceof Error ? err.message : 'Unable to load quiz.');
      })
      .finally(() => {
        if (alive) setQuizLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [activeStep, chapter, studentId, isStaff]);

  const matchPairs = useMemo(() => (chapter?.vocabulary || []).slice(0, 4), [chapter]);
  const [matchLeft, setMatchLeft] = useState<number | null>(null);
  const [matchedSet, setMatchedSet] = useState<Record<number, boolean>>({});

  if (!chapter || !subject || !unit) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-8 text-center space-y-3">
        <div className="text-base font-bold text-slate-900 dark:text-slate-100">Chapter not found</div>
        <button
          type="button"
          onClick={onBackToTrail}
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold cursor-pointer"
        >
          Back to Class 1 Trail
        </button>
      </div>
    );
  }

  const isStepUnlocked = (n: StepNum): boolean => {
    if (isStaff || !stepLocksEnabled || n === 1) return true;
    return Boolean(progress.steps[(n - 1) as 1 | 2 | 3 | 4]);
  };

  const handleCompleteAndAdvance = async (step: 1 | 2 | 3 | 4) => {
    setErrorMsg(null);
    setSavingStep(true);
    try {
      const updated = await markClass1StepDone(chapter.id, step, isStaff ? studentId : undefined);
      setProgress(updated);
      onProgressUpdated(updated);
      const next = (step + 1) as StepNum;
      setActiveStep(next);
      audioGuide.speak(`Great job! Now let us start Step ${next}.`, 'en-IN');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save step.');
    } finally {
      setSavingStep(false);
    }
  };

  const handleSubmitQuiz = async () => {
    setErrorMsg(null);
    setSubmittingQuiz(true);
    try {
      const durationSec = Math.round((Date.now() - quizStartMs) / 1000);
      const res = await submitClass1QuizAttempt(chapter.id, answers, durationSec, isStaff ? studentId : undefined);
      setQuizResult(res);
      setProgress(res.record);
      onProgressUpdated(res.record);
      if (res.attempt.passed) {
        audioGuide.speak(
          `Hurray! You scored ${res.attempt.percent} percent and earned ${res.attempt.starsAwarded} stars! Next chapter is unlocked.`,
          'en-IN',
        );
      } else {
        audioGuide.speak(
          `Good try! You scored ${res.attempt.percent} percent. Listen to the hints and try again to earn ${masteryPassPercent} percent.`,
          'en-IN',
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not grade quiz.');
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const activeVocab = chapter.vocabulary[vocabIdx % Math.max(1, chapter.vocabulary.length)];
  const allAnswered =
    quizQuestions.length > 0 && quizQuestions.every((q) => Boolean(answers[q.id]));

  return (
    <div className="space-y-5 animate-fade-up max-w-5xl mx-auto">
      {/* Header Breadcrumb & Back */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <button
            type="button"
            onClick={onBackToTrail}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {subject.name} Trail
          </button>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Class 1 · {subject.name} · Unit {unit.unitNumber}: {unit.title} · pp. {chapter.pageRange}
          </div>
          <h1
            dir={chapter.dir}
            className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 leading-tight"
          >
            {chapter.title}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {[1, 2, 3].map((idx) => (
            <Star
              key={idx}
              className={`h-6 w-6 ${
                idx <= progress.stars
                  ? 'text-amber-500 fill-amber-400'
                  : 'text-slate-300 dark:text-slate-700'
              }`}
            />
          ))}
          {progress.mastered && (
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              Mastered
            </span>
          )}
        </div>
      </div>

      {/* Strict 5-Step Guided Progress Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {STEP_META.map((st) => {
          const Icon = st.icon;
          const done = progress.steps[st.num];
          const unlocked = isStepUnlocked(st.num);
          const active = activeStep === st.num;

          return (
            <button
              key={st.num}
              type="button"
              disabled={!unlocked}
              onClick={() => setActiveStep(st.num)}
              className={`min-h-[54px] px-3 py-2.5 rounded-xl border text-left transition-colors flex items-center gap-2.5 ${
                active
                  ? 'bg-indigo-600 border-indigo-600 text-white cursor-pointer'
                  : done
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 cursor-pointer'
                    : unlocked
                      ? 'bg-white dark:bg-[#151C30] border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-indigo-400 cursor-pointer'
                      : 'bg-slate-100 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed'
              }`}
            >
              {done ? (
                <CheckCircle2 className={`h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-emerald-600'}`} />
              ) : !unlocked ? (
                <Lock className="h-4 w-4 shrink-0" />
              ) : (
                <Icon className="h-4 w-4 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-[11px] font-semibold truncate">{st.short}</div>
                <div className={`text-[10px] truncate ${active ? 'text-indigo-100' : 'opacity-75'}`}>
                  {done ? 'Done' : !unlocked ? 'Locked' : active ? 'Current' : 'Open'}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
          {errorMsg}
        </div>
      )}

      {/* ═══ STEP 1: LISTEN & LEARN ═══ */}
      {activeStep === 1 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 sm:p-7 space-y-6">
          <AudioGuideBar
            text={chapter.audioScript}
            lang={chapter.languageCode}
            dir={chapter.dir}
            label="Listen to Chapter Story"
          />

          <div dir={chapter.dir} className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              What We Are Learning Today
            </h2>
            <p className="text-base sm:text-lg text-slate-700 dark:text-slate-200 leading-relaxed">
              {chapter.summary}
            </p>
          </div>

          {chapter.coreConcepts.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Key Ideas (Tap any word to hear it)
              </div>
              <div className="flex flex-wrap gap-2">
                {chapter.coreConcepts.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => audioGuide.speak(c, chapter.languageCode)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40 text-sm font-medium text-indigo-900 dark:text-indigo-200 cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900/50"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-indigo-600" />
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeVocab && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>Picture Word Card {vocabIdx + 1} of {chapter.vocabulary.length}</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setVocabIdx((i) => (i - 1 + chapter.vocabulary.length) % chapter.vocabulary.length)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] cursor-pointer"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => setVocabIdx((i) => (i + 1) % chapter.vocabulary.length)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] cursor-pointer"
                  >
                    Next Word
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div dir={chapter.dir} className="space-y-1">
                  <div className="text-2xl font-bold text-slate-900 dark:text-white">{activeVocab.term}</div>
                  <div className="text-sm text-slate-600 dark:text-slate-300">{activeVocab.meaning}</div>
                  {(activeVocab.malayalam || activeVocab.hindi) && (
                    <div className="text-xs text-sky-700 dark:text-sky-400">
                      {[activeVocab.malayalam, activeVocab.hindi].filter(Boolean).join(' · ')}
                    </div>
                  )}
                </div>
                <AudioGuideBar
                  text={`${activeVocab.term}. ${activeVocab.meaning}`}
                  lang={chapter.languageCode}
                  compact
                />
              </div>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="button"
              disabled={savingStep}
              onClick={() => handleCompleteAndAdvance(1)}
              className="inline-flex items-center gap-2 min-h-[48px] px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              {savingStep ? 'Saving...' : 'Done Listening — Next Step'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ═══ STEP 2: EXPLORE VISUAL / 3D ═══ */}
      {activeStep === 2 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 sm:p-7 space-y-6">
          <AudioGuideBar
            text={`Let us explore ${chapter.title} visually. Open the ${chapter.recommendedScene3dLabel} to turn and inspect the 3D model, then read the learning goals below.`}
            lang="en-IN"
            label="Listen to Visual Guide"
          />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
            <div className="md:col-span-7 rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/30 p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                  Class 1 Matched 3D Visual Model
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  {chapter.recommendedScene3dLabel}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Drag to spin the 3D object, zoom in gently, and discover how {chapter.title} looks in real life.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpen3DScene(chapter.recommendedScene3dId)}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold cursor-pointer w-fit"
              >
                <Box className="h-4 w-4" />
                Open {chapter.recommendedScene3dLabel}
              </button>
            </div>

            <div className="md:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-5 space-y-3">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                What You Will Notice
              </div>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {(chapter.learningOutcomes.length > 0
                  ? chapter.learningOutcomes.slice(0, 4)
                  : ['Explore every part gently', 'Say each new word aloud']
                ).map((o, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              disabled={savingStep}
              onClick={() => handleCompleteAndAdvance(2)}
              className="inline-flex items-center gap-2 min-h-[48px] px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              {savingStep ? 'Saving...' : 'Explored — Go to Play & Interact'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ═══ STEP 3: PLAY & INTERACT ═══ */}
      {activeStep === 3 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 sm:p-7 space-y-5">
          <AudioGuideBar
            text={`Time to play! Use the ${chapter.recommendedToolLabel} below to practice ${chapter.title} with your hands.`}
            lang="en-IN"
            label="Listen to Game Instructions"
          />

          {chapter.recommendedToolId === 'clock' && (
            <ClockTimeStudio onSolve={() => setPlayInteracted(true)} />
          )}
          {chapter.recommendedToolId === 'money' && (
            <MoneyCoinsStudio onSolve={() => setPlayInteracted(true)} />
          )}
          {chapter.recommendedToolId === 'patterns' && (
            <PatternsSymmetryStudio onSolve={() => setPlayInteracted(true)} />
          )}
          {chapter.recommendedToolId === 'ict' && (
            <IctDigitalLabStudio onSolve={() => setPlayInteracted(true)} />
          )}
          {chapter.recommendedToolId === 'phonics' && (
            <PhonicsWordStudio onSolve={() => setPlayInteracted(true)} />
          )}
          {chapter.recommendedToolId === 'numbers' && (
            <CountingBeadPad onInteract={() => setPlayInteracted(true)} />
          )}

          {/* Extra tap-to-match mini game from unit vocab */}
          {matchPairs.length >= 2 && (
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-indigo-800 dark:text-indigo-200">
                <span>Bonus Word Match Game</span>
                <span>{Object.keys(matchedSet).length}/{matchPairs.length} matched</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="space-y-2">
                  {matchPairs.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={Boolean(matchedSet[idx])}
                      onClick={() => {
                        setMatchLeft(idx);
                        audioGuide.speak(p.term, chapter.languageCode);
                      }}
                      className={`w-full min-h-[44px] text-left px-3 py-2 rounded-xl border font-semibold cursor-pointer ${
                        matchedSet[idx]
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : matchLeft === idx
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'bg-white dark:bg-[#151C30] border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {matchedSet[idx] ? 'Matched: ' : ''}{p.term}
                    </button>
                  ))}
                </div>
                <div className="space-y-2">
                  {matchPairs.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={Boolean(matchedSet[idx])}
                      onClick={() => {
                        if (matchLeft === idx) {
                          setMatchedSet((m) => ({ ...m, [idx]: true }));
                          setMatchLeft(null);
                          setPlayInteracted(true);
                          audioGuide.speak('Correct match!', 'en-IN');
                        } else if (matchLeft !== null) {
                          audioGuide.speak('Try another one.', 'en-IN');
                        }
                      }}
                      className={`w-full min-h-[44px] text-left px-3 py-2 rounded-xl border cursor-pointer ${
                        matchedSet[idx]
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'bg-white dark:bg-[#151C30] border-slate-200 dark:border-slate-700 hover:border-sky-500'
                      }`}
                    >
                      {p.meaning}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="text-xs text-slate-500">
              {playInteracted ? 'Nice playing! Ready for Practice.' : 'Try at least one interactive action above, then continue.'}
            </span>
            <button
              type="button"
              disabled={savingStep}
              onClick={() => handleCompleteAndAdvance(3)}
              className="inline-flex items-center gap-2 min-h-[48px] px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              {savingStep ? 'Saving...' : 'Finished Playing — Next Step'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ═══ STEP 4: PRACTICE WORKSHEET ═══ */}
      {activeStep === 4 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 sm:p-7 space-y-5">
          <AudioGuideBar
            text={`Tap each practice activity as you finish it with your parent or teacher. Then unlock the Master Quiz!`}
            lang="en-IN"
            label="Listen to Practice Checklist"
          />

          <div className="space-y-2.5">
            {(chapter.activities.length > 0
              ? chapter.activities
              : [`Say three words from ${chapter.title} aloud.`, `Show your parent what you learned in the activity.`]
            ).map((act, idx) => {
              const done = Boolean(checkedPractice[idx]);
              return (
                <div
                  key={idx}
                  className={`rounded-xl border p-4 flex items-center justify-between gap-3 ${
                    done
                      ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40'
                  }`}
                >
                  <label className="flex items-start gap-3 cursor-pointer flex-1 min-w-0">
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={(e) => setCheckedPractice((prev) => ({ ...prev, [idx]: e.target.checked }))}
                      className="mt-1 h-5 w-5 accent-emerald-600 shrink-0"
                    />
                    <span className="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-snug">
                      {act}
                    </span>
                  </label>
                  <AudioGuideBar text={act} lang={chapter.languageCode} compact />
                </div>
              );
            })}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              disabled={savingStep}
              onClick={() => handleCompleteAndAdvance(4)}
              className="inline-flex items-center gap-2 min-h-[48px] px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              {savingStep ? 'Saving...' : 'Unlock Step 5 Master Quiz'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ═══ STEP 5: SERVER-GRADED MASTER QUIZ ═══ */}
      {activeStep === 5 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Step 5 — Mastery Quiz ({unitLocksEnabled ? `Score ${masteryPassPercent}% to Unlock Next Chapter` : `Target ${masteryPassPercent}% to Earn Mastery Stars`})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tap Listen beside any question to hear it aloud. Graded securely on the server.
              </p>
            </div>
            {quizResult && (
              <button
                type="button"
                onClick={() => {
                  setQuizResult(null);
                  setAnswers({});
                  setQuizStartMs(Date.now());
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Try Again
              </button>
            )}
          </div>

          {quizLoading ? (
            <div className="py-10 text-center text-sm text-slate-500">Loading quiz questions...</div>
          ) : (
            <div className="space-y-4">
              {quizQuestions.map((q, idx) => {
                const picked = answers[q.id];
                const bd = quizResult?.breakdown.find((b) => b.questionId === q.id);
                return (
                  <div
                    key={q.id}
                    className={`rounded-xl border p-4 sm:p-5 space-y-3 ${
                      bd
                        ? bd.isCorrect
                          ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20'
                          : 'border-amber-500 bg-amber-50/40 dark:bg-amber-950/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                        {idx + 1}. {q.prompt}
                      </div>
                      <AudioGuideBar text={q.audioPrompt} lang={chapter.languageCode} compact />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {q.options.map((opt) => {
                        const isSel = picked === opt.id;
                        const isCorrectOpt = bd && opt.id === bd.correctOptionId;
                        let cls =
                          'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-800 dark:text-slate-200 hover:border-indigo-400';
                        if (isCorrectOpt) {
                          cls =
                            'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-bold';
                        } else if (bd && isSel && !bd.isCorrect) {
                          cls =
                            'border-amber-500 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200';
                        } else if (isSel) {
                          cls = 'border-indigo-600 bg-indigo-600 text-white font-semibold';
                        }

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={Boolean(quizResult)}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                            className={`min-h-[48px] text-left px-4 py-2.5 rounded-xl border text-sm transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                          >
                            {opt.text}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setShownHints((h) => ({ ...h, [q.id]: !h[q.id] }))}
                        className="inline-flex items-center gap-1 text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        <HelpCircle className="h-3.5 w-3.5" />
                        {shownHints[q.id] ? 'Hide Hint' : 'Show Hint'}
                      </button>
                      {bd && (
                        <span className={bd.isCorrect ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-amber-700 dark:text-amber-400 font-semibold'}>
                          {bd.explanation}
                        </span>
                      )}
                    </div>
                    {shownHints[q.id] && (
                      <div className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-[#151C30] rounded-lg px-3 py-2 border border-slate-200 dark:border-slate-700">
                        Hint: {q.hint}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {!quizResult ? (
            <div className="flex justify-end">
              <button
                type="button"
                disabled={!allAnswered || submittingQuiz}
                onClick={handleSubmitQuiz}
                className="inline-flex items-center gap-2 min-h-[48px] px-7 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                {submittingQuiz ? 'Checking Answers...' : 'Submit My Quiz'}
              </button>
            </div>
          ) : (
            <div
              className={`rounded-2xl border p-5 flex flex-wrap items-center justify-between gap-4 ${
                quizResult.attempt.passed
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                  : 'border-amber-500 bg-amber-50 dark:bg-amber-950/40'
              }`}
            >
              <div className="space-y-1">
                <div className="text-lg font-bold text-slate-900 dark:text-white">
                  Score: {quizResult.attempt.score}/{quizResult.attempt.total} ({quizResult.attempt.percent}%)
                </div>
                <div className="text-sm text-slate-700 dark:text-slate-200">
                  {quizResult.attempt.passed
                    ? `Mastered! You earned ${quizResult.attempt.starsAwarded} star(s).`
                    : unitLocksEnabled
                      ? `Keep going! Reach ${masteryPassPercent}% to unlock the next chapter.`
                      : `Keep going! Reach ${masteryPassPercent}% to earn your Mastery badge.`}
                </div>
              </div>
              {quizResult.attempt.passed && nextChapter && (
                <button
                  type="button"
                  onClick={() => onOpenChapter(nextChapter.id)}
                  className="inline-flex items-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer"
                >
                  Next: {nextChapter.title}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
