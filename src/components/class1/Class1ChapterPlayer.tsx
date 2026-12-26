import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Box,
  CheckCircle2,
  Gamepad2,
  GraduationCap,
  HelpCircle,
  Lock,
  Sparkles,
  Star,
  ClipboardCheck,
  Volume2,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import {
  MASTERY_PASS_PERCENT,
  getClass1ChapterById,
  getClass1SubjectById,
  getClass1UnitById,
  getNextChapterInSubject,
  type AudioLangCode,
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
import { audioGuide, inferSpeechLang, type AudioGuideState } from '../../services/audioGuideService';
import { AudioGuideBar, type AudioLangOption } from '../AudioGuideBar';
import { SentenceHighlightReader } from '../SentenceHighlightReader';
import { getChapterVisualBlueprint } from '../../data/class1Visuals';
import {
  ChapterSceneIllustration,
  VocabPictureEmblem,
} from './ChapterSceneIllustration';
import { Class1ActivityDeck } from './Class1ActivityDeck';
import { GuidedDrawingCanvas } from './GuidedDrawingCanvas';
import { Class1ParentGuideCard } from './Class1ParentGuideCard';
import { Class1TeacherDrawer } from './Class1TeacherDrawer';
import {
  recordGamePlayed,
  recordQuizPerfected,
  recordSceneExplored,
  saveArtworkToGallery,
  type StickerDef,
} from '../../services/class1RewardsStore';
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
  onOpenStickerBook?: () => void;
  onOpenInClassroom?: (chapterId: string) => void;
}

type StepNum = 1 | 2 | 3 | 4 | 5;

const STEP_META: { num: StepNum; label: string; short: string; icon: typeof BookOpen }[] = [
  { num: 1, label: '1. Listen & Learn', short: 'Listen', icon: BookOpen },
  { num: 2, label: '2. Explore Visual / 3D', short: 'Explore', icon: Box },
  { num: 3, label: '3. Play & Interact', short: 'Play', icon: Gamepad2 },
  { num: 4, label: '4. Practice', short: 'Practice', icon: ClipboardCheck },
  { num: 5, label: '5. Master Quiz', short: 'Quiz', icon: Star },
];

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
  onOpenStickerBook,
  onOpenInClassroom,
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

  // Step 1 vocab flipper & story language (default to Indian English for every chapter)
  const [vocabIdx, setVocabIdx] = useState(0);
  const [storyLang, setStoryLang] = useState<AudioLangCode>('en-IN');
  const [audioState, setAudioState] = useState<AudioGuideState>(() => audioGuide.getState());
  // Step 3 play tracker & Step 4 drawing tracker
  const [playedGames, setPlayedGames] = useState<string[]>([]);
  const [drawingStrokes, setDrawingStrokes] = useState(0);
  const [gallerySavedMsg, setGallerySavedMsg] = useState<string | null>(null);
  const [unlockedToast, setUnlockedToast] = useState<StickerDef | null>(null);
  // Step 4 checklist
  const [checkedPractice, setCheckedPractice] = useState<Record<number, boolean>>({});
  // Step 5 quiz
  const [quizQuestions, setQuizQuestions] = useState<Class1QuizQuestionDTO[]>([]);
  const [quizLoading, setQuizLoading] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [shownHints, setShownHints] = useState<Record<string, boolean>>({});
  const [quizFocusMode, setQuizFocusMode] = useState(true);
  const [quizFocusIdx, setQuizFocusIdx] = useState(0);
  const [quizResult, setQuizResult] = useState<QuizSubmitResult | null>(null);
  const [quizStartMs, setQuizStartMs] = useState(Date.now());
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [retryQuizTick, setRetryQuizTick] = useState(0);
  const [teacherDrawerOpen, setTeacherDrawerOpen] = useState(false);

  useEffect(() => audioGuide.subscribe(setAudioState), []);

  useEffect(() => {
    if (initialProgress) setProgress(initialProgress);
  }, [initialProgress]);

  useEffect(() => {
    setActiveStep(1);
    setVocabIdx(0);
    setStoryLang('en-IN');
    setPlayedGames([]);
    setDrawingStrokes(0);
    setGallerySavedMsg(null);
    setCheckedPractice({});
    setAnswers({});
    setQuizFocusIdx(0);
    setQuizResult(null);
    setErrorMsg(null);
    setTeacherDrawerOpen(false);
    recordSceneExplored(studentId);
  }, [chapterId, chapter?.languageCode, studentId]);

  const showUnlockedSticker = (list: StickerDef[]) => {
    if (list.length === 0) return;
    const first = list[0];
    setUnlockedToast(first);
    audioGuide.speak(`New sticker unlocked! ${first.title}!`, 'en-IN');
    setTimeout(() => setUnlockedToast((cur) => (cur?.id === first.id ? null : cur)), 4500);
  };

  useEffect(() => {
    if (activeStep !== 5 || !chapter) return;
    let alive = true;
    setQuizLoading(true);
    setErrorMsg(null);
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
  }, [activeStep, chapter, studentId, isStaff, retryQuizTick]);

  const visualBlueprint = useMemo(
    () => (chapter ? getChapterVisualBlueprint(chapter) : null),
    [chapter],
  );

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
      const rewardRes = recordQuizPerfected(studentId, res.attempt.percent, res.record.mastered ? 1 : 0);
      showUnlockedSticker(rewardRes.newlyUnlocked);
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
  const hasBilingualStory =
    chapter.languageCode !== 'en-IN' &&
    Boolean(chapter.audioScriptLocal) &&
    Boolean(chapter.audioScriptEn) &&
    chapter.audioScriptLocal.trim() !== chapter.audioScriptEn.trim();
  const storyLangOptions: AudioLangOption[] = hasBilingualStory
    ? [
        {
          code: 'en-IN',
          label: 'EN',
          text: chapter.audioScriptEn,
          dir: 'ltr',
        },
        {
          code: chapter.languageCode,
          label: chapter.languageCode === 'ar-SA' ? 'AR' : chapter.languageCode === 'ml-IN' ? 'ML' : 'Local',
          text: chapter.audioScriptLocal,
          dir: chapter.dir,
        },
      ]
    : [];
  const effectiveStoryLang: AudioLangCode = hasBilingualStory ? storyLang : chapter.languageCode;
  const effectiveStoryDir: 'ltr' | 'rtl' = effectiveStoryLang === 'ar-SA' ? 'rtl' : 'ltr';
  const effectiveStoryText =
    effectiveStoryLang === 'en-IN'
      ? chapter.audioScriptEn || chapter.audioScript
      : chapter.audioScriptLocal || chapter.audioScript;
  const answeredCount = quizQuestions.filter((q) => Boolean(answers[q.id])).length;
  const allAnswered = quizQuestions.length > 0 && answeredCount === quizQuestions.length;
  const displayedQuestions =
    quizFocusMode && !quizResult && quizQuestions.length > 0
      ? [quizQuestions[Math.min(quizFocusIdx, quizQuestions.length - 1)]]
      : quizQuestions;

  return (
    <div className="space-y-5 animate-fade-up max-w-5xl mx-auto">
      {/* Sticker Unlocked Celebration Toast */}
      {unlockedToast && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border-2 border-amber-400 bg-amber-50 dark:bg-amber-950/60 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm animate-modal-pop"
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white text-lg font-extrabold shrink-0"
              style={{ backgroundColor: unlockedToast.color }}
            >
              {unlockedToast.icon}
            </div>
            <div>
              <div className="text-xs font-extrabold text-amber-900 dark:text-amber-200">
                New Sticker Unlocked: {unlockedToast.title}!
              </div>
              <div className="text-[11px] text-amber-800/80 dark:text-amber-300/80">
                {unlockedToast.subtitle}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onOpenStickerBook && (
              <button
                type="button"
                onClick={() => {
                  setUnlockedToast(null);
                  onOpenStickerBook();
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
              >
                Open Sticker Book
              </button>
            )}
            <button
              type="button"
              onClick={() => setUnlockedToast(null)}
              className="px-2 py-1 text-xs font-semibold text-amber-800 dark:text-amber-200 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
      {/* Header Breadcrumb & Back */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0 flex-1">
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

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setTeacherDrawerOpen(true)}
            className="btn-tactile inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            <GraduationCap className="h-4 w-4 shrink-0" />
            Ask Teacher
          </button>
          <div className="flex items-center gap-1">
            {[1, 2, 3].map((idx) => (
              <Star
                key={idx}
                className={`h-5 w-5 ${
                  idx <= progress.stars
                    ? 'text-amber-500 fill-amber-400'
                    : 'text-slate-300 dark:text-slate-700'
                }`}
              />
            ))}
          </div>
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
                st.num === 5 ? 'col-span-2 sm:col-span-1' : ''
              } ${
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
        <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm text-amber-900 dark:text-amber-200">
          <span>{errorMsg}</span>
          {activeStep === 5 && (
            <button
              type="button"
              onClick={() => setRetryQuizTick((t) => t + 1)}
              className="btn-tactile px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Retry Quiz Load
            </button>
          )}
        </div>
      )}

      {/* ═══ STEP 1: LISTEN & LEARN ═══ */}
      {activeStep === 1 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 sm:p-7 space-y-6">
          {visualBlueprint && (
            <ChapterSceneIllustration
              blueprint={visualBlueprint}
              title={chapter.title}
              lang={chapter.languageCode}
              dir={chapter.dir}
            />
          )}

          <AudioGuideBar
            id={`c1-story-${chapter.id}`}
            text={effectiveStoryText}
            lang={effectiveStoryLang}
            dir={effectiveStoryDir}
            label="Listen to Chapter Story"
            autoSpeak
            langOptions={storyLangOptions}
            onLangChange={(code) => setStoryLang(code)}
          />

          <SentenceHighlightReader
            audioId={`c1-story-${chapter.id}`}
            text={effectiveStoryText}
            lang={effectiveStoryLang}
            dir={effectiveStoryDir}
            heading="What We Are Learning Today"
          />

          {chapter.coreConcepts.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Key Ideas (Tap any word to hear it)
              </div>
              <div className="flex flex-wrap gap-2">
                {chapter.coreConcepts.map((c, idx) => {
                  const conceptId = `c1-concept-${chapter.id}-${idx}`;
                  const isPlayingConcept =
                    audioState.speaking && !audioState.paused && audioState.activeId === conceptId;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        const conceptLang = inferSpeechLang(c, chapter.languageCode);
                        audioGuide.unlock();
                        audioGuide.speak(c, conceptLang, {
                          id: conceptId,
                          dir: conceptLang === 'ar-SA' ? 'rtl' : 'ltr',
                          unmute: true,
                        });
                      }}
                      className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl border text-sm font-medium cursor-pointer transition-colors ${
                        isPlayingConcept
                          ? 'border-sky-600 bg-sky-600 text-white'
                          : 'border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-indigo-900/50'
                      }`}
                    >
                      <Volume2 className={`h-3.5 w-3.5 ${isPlayingConcept ? 'text-white' : 'text-indigo-600'}`} />
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeVocab && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-mono-num">
                  Picture Word Card {vocabIdx + 1} of {chapter.vocabulary.length}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = (vocabIdx - 1 + chapter.vocabulary.length) % chapter.vocabulary.length;
                      setVocabIdx(nextIdx);
                      const v = chapter.vocabulary[nextIdx];
                      if (v) {
                        const vText = `${v.term}. ${v.meaning}`;
                        const vLang = inferSpeechLang(vText, chapter.languageCode);
                        audioGuide.speak(vText, vLang, { id: `c1-vocab-${chapter.id}-${nextIdx}`, dir: vLang === 'ar-SA' ? 'rtl' : 'ltr', autoTriggered: true });
                      }
                    }}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] cursor-pointer font-semibold"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = (vocabIdx + 1) % chapter.vocabulary.length;
                      setVocabIdx(nextIdx);
                      const v = chapter.vocabulary[nextIdx];
                      if (v) {
                        const vText = `${v.term}. ${v.meaning}`;
                        const vLang = inferSpeechLang(vText, chapter.languageCode);
                        audioGuide.speak(vText, vLang, { id: `c1-vocab-${chapter.id}-${nextIdx}`, dir: vLang === 'ar-SA' ? 'rtl' : 'ltr', autoTriggered: true });
                      }
                    }}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] cursor-pointer font-semibold"
                  >
                    Next Word
                  </button>
                </div>
              </div>

              <div
                className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                  audioState.speaking && audioState.activeId === `c1-vocab-${chapter.id}-${vocabIdx}`
                    ? 'border-sky-500 bg-sky-50/80 dark:bg-sky-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30]'
                }`}
              >
                <div dir={chapter.dir} className="flex items-start gap-3.5 min-w-0 flex-1">
                  <VocabPictureEmblem term={activeVocab.term} index={vocabIdx} />
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className={`text-2xl font-bold text-slate-900 dark:text-white ${chapter.dir === 'rtl' ? 'font-["Noto_Naskh_Arabic",serif]' : ''}`}>
                      {activeVocab.term}
                    </div>
                    <div className="text-sm text-slate-600 dark:text-slate-300">{activeVocab.meaning}</div>
                  {(activeVocab.malayalam || activeVocab.hindi) && (
                    <div dir="ltr" className="flex flex-wrap items-center gap-2 pt-1">
                      {activeVocab.malayalam && (
                        <button
                          type="button"
                          onClick={() => {
                            if (audioState.muted) audioGuide.setMuted(false);
                            audioGuide.speak(activeVocab.malayalam!, 'ml-IN', {
                              id: `c1-vocab-ml-${chapter.id}-${vocabIdx}`,
                            });
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/40 text-xs font-medium text-sky-900 dark:text-sky-200 cursor-pointer font-['Noto_Sans_Malayalam',sans-serif]"
                        >
                          <Volume2 className="h-3 w-3 text-sky-600" />
                          <span>ML: {activeVocab.malayalam}</span>
                        </button>
                      )}
                      {activeVocab.hindi && (
                        <button
                          type="button"
                          onClick={() => {
                            if (audioState.muted) audioGuide.setMuted(false);
                            audioGuide.speak(activeVocab.hindi!, 'hi-IN', {
                              id: `c1-vocab-hi-${chapter.id}-${vocabIdx}`,
                            });
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-orange-200 dark:border-orange-800 bg-orange-50/70 dark:bg-orange-950/40 text-xs font-medium text-orange-900 dark:text-orange-200 cursor-pointer font-['Noto_Sans_Devanagari',sans-serif]"
                        >
                          <Volume2 className="h-3 w-3 text-orange-600" />
                          <span>HI: {activeVocab.hindi}</span>
                        </button>
                      )}
                    </div>
                  )}
                  </div>
                </div>
                <AudioGuideBar
                  id={`c1-vocab-${chapter.id}-${vocabIdx}`}
                  text={`${activeVocab.term}. ${activeVocab.meaning}`}
                  lang={inferSpeechLang(`${activeVocab.term}. ${activeVocab.meaning}`, chapter.languageCode)}
                  dir={chapter.dir}
                  compact
                />
              </div>

              {chapter.vocabulary.length > 1 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {chapter.vocabulary.slice(0, 12).map((v, i) => (
                    <button
                      key={`${v.term}-${i}`}
                      type="button"
                      onClick={() => {
                        setVocabIdx(i);
                        const termLang = inferSpeechLang(v.term, chapter.languageCode);
                        audioGuide.unlock();
                        audioGuide.speak(v.term, termLang, {
                          id: `c1-vocab-${chapter.id}-${i}`,
                          dir: termLang === 'ar-SA' ? 'rtl' : 'ltr',
                          unmute: true,
                        });
                      }}
                      className={`min-h-[32px] px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                        i === vocabIdx
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                      }`}
                    >
                      {v.term}
                    </button>
                  ))}
                </div>
              )}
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
            id={`c1-step2-${chapter.id}`}
            text={`Let us explore ${chapter.title} visually. Tap any picture in the drawing below, or open the ${chapter.recommendedScene3dLabel} to turn and inspect the 3D model.`}
            lang="en-IN"
            label="Listen to Visual Guide"
            autoSpeak
          />

          {visualBlueprint && (
            <ChapterSceneIllustration
              blueprint={visualBlueprint}
              title={chapter.title}
              lang={chapter.languageCode}
              dir={chapter.dir}
            />
          )}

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
            id={`c1-step3-${chapter.id}`}
            text={`Time to play! Try all ${visualBlueprint?.recommendedMiniGames.length || 5} interactive games below for ${chapter.title}. You can also open the All 36 Games Arcade!`}
            lang="en-IN"
            label="Listen to Game Instructions"
            autoSpeak
          />

          {visualBlueprint && (
            <Class1ActivityDeck
              chapter={chapter}
              blueprint={visualBlueprint}
              onActivityCompleted={(gid) => {
                setPlayedGames((prev) => (prev.includes(gid) ? prev : [...prev, gid]));
                const res = recordGamePlayed(studentId, gid, progress.mastered ? 1 : 0);
                showUnlockedSticker(res.newlyUnlocked);
              }}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {playedGames.length > 0
                ? `Awesome! You played ${playedGames.length} interactive game${playedGames.length === 1 ? '' : 's'}!`
                : 'Try any game above, then tap Next Step to draw and practice.'}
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
            id={`c1-step4-${chapter.id}`}
            text={visualBlueprint?.drawingPrompt || `Trace, colour, and draw below, then check off each practice task!`}
            lang={inferSpeechLang(visualBlueprint?.drawingPrompt || 'Trace, colour, and draw below', chapter.languageCode)}
            dir={inferSpeechLang(visualBlueprint?.drawingPrompt || 'Trace', chapter.languageCode) === 'ar-SA' ? 'rtl' : 'ltr'}
            label="Listen to Drawing & Practice Guide"
            autoSpeak
          />

          {visualBlueprint && (
            <GuidedDrawingCanvas
              chapterTitle={chapter.title}
              traceText={visualBlueprint.traceText}
              drawingPrompt={visualBlueprint.drawingPrompt}
              coloringTemplate={visualBlueprint.coloringTemplate}
              dir={chapter.dir}
              onArtworkProgress={(n) => setDrawingStrokes(n)}
              onSaveToGallery={(dataUrl) => {
                const res = saveArtworkToGallery(studentId, chapter.id, chapter.title, dataUrl);
                setGallerySavedMsg('Saved to your Art Wall! Open Sticker Book to admire it anytime.');
                showUnlockedSticker(res.newlyUnlocked);
              }}
            />
          )}

          {gallerySavedMsg && (
            <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
              <span>{gallerySavedMsg}</span>
              {onOpenStickerBook && (
                <button
                  type="button"
                  onClick={onOpenStickerBook}
                  className="underline font-bold cursor-pointer"
                >
                  View Art Wall
                </button>
              )}
            </div>
          )}

          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 pt-1">
            <span>Practice Checklist</span>
            {drawingStrokes > 0 && (
              <span className="text-emerald-700 dark:text-emerald-400">Drawing ready on canvas</span>
            )}
          </div>

          <div className="space-y-2.5">
            {(chapter.activities.length > 0
              ? chapter.activities
              : [`Say three words from ${chapter.title} aloud.`, `Show your parent what you drew above.`]
            ).map((act, idx) => {
              const done = Boolean(checkedPractice[idx]);
              return (
                <div
                  key={idx}
                  className={`rounded-xl border p-4 flex flex-wrap sm:flex-nowrap items-start sm:items-center justify-between gap-3 ${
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
                  <AudioGuideBar
                    id={`c1-practice-${chapter.id}-${idx}`}
                    text={act}
                    lang={inferSpeechLang(act, chapter.languageCode)}
                    dir={inferSpeechLang(act, chapter.languageCode) === 'ar-SA' ? 'rtl' : 'ltr'}
                    compact
                  />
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
          {visualBlueprint && (
            <ChapterSceneIllustration
              blueprint={visualBlueprint}
              title={chapter.title}
              lang={chapter.languageCode}
              dir={chapter.dir}
              compact
            />
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Step 5 — Mastery Quiz ({unitLocksEnabled ? `Score ${masteryPassPercent}% to Unlock Next Chapter` : `Target ${masteryPassPercent}% to Earn Mastery Stars`})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tap Listen beside any question or answer to hear it aloud. Graded securely on the server.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {!quizResult && quizQuestions.length > 1 && (
                <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setQuizFocusMode(true)}
                    className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                      quizFocusMode ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    One at a Time
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuizFocusMode(false)}
                    className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                      !quizFocusMode ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Show All
                  </button>
                </div>
              )}
              {quizResult && (
                <button
                  type="button"
                  onClick={() => {
                    setQuizResult(null);
                    setAnswers({});
                    setQuizFocusIdx(0);
                    setQuizStartMs(Date.now());
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Try Again
                </button>
              )}
            </div>
          </div>

          {/* Live Quiz Progress Bar */}
          {!quizLoading && quizQuestions.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span className="font-mono-num">
                  {quizFocusMode && !quizResult
                    ? `Question ${Math.min(quizFocusIdx + 1, quizQuestions.length)} of ${quizQuestions.length}`
                    : `${answeredCount} of ${quizQuestions.length} answered`}
                </span>
                <span className="font-mono-num text-indigo-600 dark:text-indigo-400">
                  {Math.round((answeredCount / quizQuestions.length) * 100)}% complete
                </span>
              </div>
              <div
                role="progressbar"
                aria-label="Quiz completion progress"
                aria-valuenow={answeredCount}
                aria-valuemin={0}
                aria-valuemax={quizQuestions.length}
                className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
              >
                <div
                  className="h-full bg-indigo-600 transition-all duration-300 rounded-full"
                  style={{ width: `${Math.round((answeredCount / quizQuestions.length) * 100)}%` }}
                />
              </div>
            </div>
          )}

          {quizLoading ? (
            <div className="py-10 text-center text-sm text-slate-500">Loading quiz questions...</div>
          ) : (
            <div className="space-y-4">
              {displayedQuestions.map((q) => {
                const idx = quizQuestions.findIndex((item) => item.id === q.id);
                const picked = answers[q.id];
                const bd = quizResult?.breakdown.find((b) => b.questionId === q.id);
                const qAudioId = `c1-quiz-${q.id}`;
                const isReadingQuestion =
                  audioState.speaking && !audioState.paused && audioState.activeId === qAudioId;
                return (
                  <div
                    key={q.id}
                    className={`rounded-xl border p-4 sm:p-5 space-y-3 transition-colors ${
                      bd
                        ? bd.isCorrect
                          ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20'
                          : 'border-amber-500 bg-amber-50/40 dark:bg-amber-950/20'
                        : isReadingQuestion
                          ? 'border-sky-500 bg-sky-50/60 dark:bg-sky-950/30'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white text-xs font-extrabold font-mono-num flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div dir={chapter.dir} className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                          {q.prompt}
                        </div>
                      </div>
                      <AudioGuideBar
                        id={qAudioId}
                        text={q.audioPrompt}
                        lang={inferSpeechLang(q.audioPrompt, chapter.languageCode)}
                        dir={inferSpeechLang(q.audioPrompt, chapter.languageCode) === 'ar-SA' ? 'rtl' : 'ltr'}
                        compact
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {q.options.map((opt) => {
                        const isSel = picked === opt.id;
                        const isCorrectOpt = bd && opt.id === bd.correctOptionId;
                        const optAudioId = `c1-quiz-opt-${q.id}-${opt.id}`;
                        const isReadingOpt =
                          audioState.speaking && !audioState.paused && audioState.activeId === optAudioId;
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
                        } else if (isReadingOpt) {
                          cls = 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-100 font-semibold';
                        }

                        return (
                          <div key={opt.id} className="flex items-stretch gap-1.5 min-w-0">
                            <button
                              type="button"
                              disabled={Boolean(quizResult)}
                              onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                              dir={chapter.dir}
                              className={`flex-1 min-w-0 min-h-[48px] text-start px-3.5 sm:px-4 py-2.5 rounded-xl border text-sm transition-colors cursor-pointer disabled:cursor-default break-words ${cls}`}
                            >
                              {opt.text}
                            </button>
                            <button
                              type="button"
                              aria-label={`Listen to option ${opt.text}`}
                              onClick={() => {
                                const optLang = inferSpeechLang(opt.text, chapter.languageCode);
                                audioGuide.unlock();
                                audioGuide.speak(opt.text, optLang, {
                                  id: optAudioId,
                                  dir: optLang === 'ar-SA' ? 'rtl' : 'ltr',
                                  unmute: true,
                                });
                              }}
                              className={`min-h-[48px] w-11 rounded-xl border flex items-center justify-center cursor-pointer shrink-0 transition-colors ${
                                isReadingOpt
                                  ? 'border-sky-600 bg-sky-600 text-white'
                                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/40'
                              }`}
                            >
                              <Volume2 className="h-4 w-4" />
                            </button>
                          </div>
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              {quizFocusMode && quizQuestions.length > 1 ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={quizFocusIdx === 0}
                    onClick={() => setQuizFocusIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold cursor-pointer disabled:opacity-40"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Prev
                  </button>
                  <button
                    type="button"
                    disabled={quizFocusIdx >= quizQuestions.length - 1}
                    onClick={() => setQuizFocusIdx((i) => Math.min(quizQuestions.length - 1, i + 1))}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200 text-xs font-bold cursor-pointer disabled:opacity-40"
                  >
                    Next <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div />
              )}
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
              className={`rounded-2xl border-2 p-6 flex flex-wrap items-center justify-between gap-4 ${
                quizResult.attempt.passed
                  ? 'border-emerald-500 bg-gradient-to-r from-emerald-50 via-amber-50 to-sky-50 dark:from-emerald-950/50 dark:via-slate-900 dark:to-indigo-950/40'
                  : 'border-amber-500 bg-amber-50 dark:bg-amber-950/40'
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`h-14 w-14 rounded-2xl flex items-center justify-center text-white shadow-sm shrink-0 ${
                    quizResult.attempt.passed ? 'bg-amber-500' : 'bg-amber-600'
                  }`}
                >
                  <Trophy className="h-8 w-8" />
                </div>
                <div className="space-y-1">
                  <div className="text-xl font-extrabold text-slate-900 dark:text-white font-mono-num">
                    {quizResult.attempt.passed ? 'Mastery Trophy Earned! ' : 'Nice Effort! '}
                    {quizResult.attempt.score}/{quizResult.attempt.total} ({quizResult.attempt.percent}%)
                  </div>
                  <div className="text-sm text-slate-700 dark:text-slate-200 flex flex-wrap items-center gap-2">
                    {quizResult.attempt.passed ? (
                      <>
                        <span>You earned {quizResult.attempt.starsAwarded} star(s)!</span>
                        <span className="inline-flex items-center gap-0.5">
                          {[1, 2, 3].map((idx) => (
                            <Star
                              key={idx}
                              className={`h-4 w-4 ${
                                idx <= quizResult.attempt.starsAwarded
                                  ? 'fill-amber-400 text-amber-500'
                                  : 'text-slate-300'
                              }`}
                            />
                          ))}
                        </span>
                      </>
                    ) : unitLocksEnabled
                      ? `Keep going! Reach ${masteryPassPercent}% to unlock the next chapter.`
                      : `Keep going! Reach ${masteryPassPercent}% to earn your Mastery Trophy.`}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {onOpenStickerBook && (
                  <button
                    type="button"
                    onClick={onOpenStickerBook}
                    className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl border border-amber-400 bg-white dark:bg-slate-900 text-amber-800 dark:text-amber-300 text-sm font-bold cursor-pointer"
                  >
                    <Award className="h-4 w-4" />
                    Open Sticker Book
                  </button>
                )}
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
            </div>
          )}
        </div>
      )}

      {/* Parent & Teacher Companion Guide */}
      {visualBlueprint && (
        <Class1ParentGuideCard chapter={chapter} blueprint={visualBlueprint} />
      )}

      {/* In-Chapter Ask Ms. Ananya Drawer */}
      <Class1TeacherDrawer
        open={teacherDrawerOpen}
        onClose={() => setTeacherDrawerOpen(false)}
        chapter={chapter}
        subject={subject}
        unitTitle={`Unit ${unit.unitNumber}: ${unit.title}`}
        onOpenInClassroom={onOpenInClassroom}
      />
    </div>
  );
};
