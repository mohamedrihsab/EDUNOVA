import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import type { AudioLangCode } from '../../data/class1Canonical';
import type { PrimaryStoryChapter } from '../../data/class4Starter';
import { getSubjectWorldImage } from '../../data/storybookAssets';
import { audioGuide, type AudioGuideState } from '../../services/audioGuideService';
import { soundEffects } from '../../services/soundEffectsService';
import { KidAudioStrip, type KidAudioLanguageOption } from './KidAudioStrip';
import { PipMascot } from './PipMascot';

interface PrimaryStoryPlayerProps {
  chapter: PrimaryStoryChapter;
  onBack: () => void;
  onComplete: (chapter: PrimaryStoryChapter, scorePercent: number) => void;
}

type StepKey = 'story' | 'words' | 'quiz';

/**
 * Simple, joyful 3-step Storybook Player for Class 2, 3 & 4 chapters:
 * 1) Story (big picture + live text + 3-control KidAudioStrip)
 * 2) Words (chunky tap-to-hear word cards)
 * 3) Quiz (1 giant card at a time + chimes + Pip cheer!)
 */
export const PrimaryStoryPlayer: React.FC<PrimaryStoryPlayerProps> = ({
  chapter,
  onBack,
  onComplete,
}) => {
  const [step, setStep] = useState<StepKey>('story');
  const [lang, setLang] = useState<AudioLangCode>(chapter.languageCode);
  const [audioState, setAudioState] = useState<AudioGuideState>(() => audioGuide.getState());
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => audioGuide.subscribe(setAudioState), []);

  useEffect(() => {
    return () => {
      audioGuide.stop(`primary-story-${chapter.id}`);
    };
  }, [chapter.id]);

  const langOptions: KidAudioLanguageOption[] = chapter.secondaryText && chapter.secondaryLang
    ? [
        { code: chapter.languageCode, label: chapter.languageCode === 'en-IN' ? 'English' : 'Main' },
        { code: chapter.secondaryLang, label: chapter.secondaryLabel || 'Other' },
      ]
    : [];

  const isSecondaryActive = Boolean(
    chapter.secondaryText && chapter.secondaryLang && lang === chapter.secondaryLang,
  );
  const activeText = isSecondaryActive && chapter.secondaryText ? chapter.secondaryText : chapter.storyText;
  const activeDir: 'ltr' | 'rtl' = isSecondaryActive && chapter.secondaryLang === 'ar-SA' ? 'rtl' : chapter.dir;
  const worldImg = getSubjectWorldImage(chapter.subjectId + ' ' + chapter.subjectLabel);

  const storyAudioId = `primary-story-${chapter.id}`;
  const isStorySpeaking = audioState.activeId === storyAudioId && audioState.speaking;

  const sentences = activeText
    .match(/[^.!?।॥؟؛]+(?:[.!?।॥؟؛]+|$)/g)
    ?.map((s) => s.trim())
    .filter(Boolean) || [activeText];

  const handleStep = (next: StepKey) => {
    soundEffects.playFlip();
    audioGuide.stop(storyAudioId);
    setStep(next);
  };

  const handleSpeakWord = (term: string, wordLang: AudioLangCode, wordDir: 'ltr' | 'rtl') => {
    soundEffects.playTap();
    audioGuide.unlock();
    audioGuide.speak(term, wordLang, { id: `word-${chapter.id}-${term}`, dir: wordDir, unmute: true });
  };

  const currentQuestion = chapter.questions[qIdx] || chapter.questions[0];

  const handlePickOption = (idx: number) => {
    if (!currentQuestion || picked !== null) return;
    setPicked(idx);
    const isRight = idx === currentQuestion.correctIndex;
    if (isRight) {
      soundEffects.playCorrect();
      setCorrectCount((c) => c + 1);
      audioGuide.speak('Yay! Great job!', 'en-IN', { id: 'quiz-cheer', unmute: true });
    } else {
      soundEffects.playTryAgain();
      audioGuide.speak(currentQuestion.hint || 'Nice try! Let us look again.', 'en-IN', {
        id: 'quiz-hint',
        unmute: true,
      });
    }
  };

  const handleNextQuestion = () => {
    soundEffects.playFlip();
    if (qIdx + 1 < chapter.questions.length) {
      setQIdx((i) => i + 1);
      setPicked(null);
    } else {
      const finalScore = chapter.questions.length > 0
        ? Math.round((correctCount / chapter.questions.length) * 100)
        : 100;
      soundEffects.playFanfare();
      setFinished(true);
      onComplete(chapter, finalScore);
    }
  };

  const steps: { id: StepKey; label: string; icon: typeof BookOpen }[] = [
    { id: 'story', label: '1. Story', icon: BookOpen },
    { id: 'words', label: '2. Words', icon: Sparkles },
    { id: 'quiz', label: '3. Quiz', icon: HelpCircle },
  ];

  return (
    <div className="space-y-5 animate-fade-up max-w-4xl mx-auto">
      {/* Simple Top Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            soundEffects.playTap();
            audioGuide.stop(storyAudioId);
            onBack();
          }}
          className="kid-press inline-flex items-center gap-2 min-h-[50px] px-5 rounded-2xl bg-white dark:bg-[#1A233A] border-2 border-[#E8E2D5] dark:border-slate-700 font-display font-semibold text-base text-slate-800 dark:text-slate-100 shadow-[0_3px_0_#E5DEC9] dark:shadow-[0_3px_0_#0B1120] cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
          Back
        </button>

        {/* Big 3-Step Switcher */}
        <div className="flex items-center gap-2" role="tablist" aria-label="Story steps">
          {steps.map((s) => {
            const Icon = s.icon;
            const active = step === s.id;
            return (
              <button
                key={s.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => handleStep(s.id)}
                className={`kid-press inline-flex items-center gap-1.5 min-h-[48px] px-4 rounded-2xl font-display font-bold text-sm sm:text-base cursor-pointer border-2 ${
                  active
                    ? 'bg-amber-400 border-amber-500 text-amber-950 shadow-[0_3px_0_#D97706]'
                    : 'bg-white dark:bg-[#1A233A] border-[#E8E2D5] dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 1: STORY */}
      {step === 'story' && (
        <div className="kid-card overflow-hidden">
          <div className="relative h-48 sm:h-60 w-full overflow-hidden bg-sky-100 dark:bg-slate-800">
            <img
              src={worldImg}
              alt={chapter.title}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-5 right-5">
              <div className="font-display text-xs font-bold uppercase tracking-wider text-amber-300">
                Class {chapter.grade} · {chapter.subjectLabel}
              </div>
              <h1
                dir={chapter.dir}
                className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight drop-shadow-sm"
              >
                {chapter.title}
              </h1>
            </div>
          </div>

          <div className="p-5 sm:p-7 space-y-6">
            {/* THE 3-CONTROL AUDIO BAR */}
            <KidAudioStrip
              id={storyAudioId}
              text={activeText}
              dir={activeDir}
              activeLang={lang}
              languages={langOptions}
              onLanguageChange={setLang}
              listenLabel="Read Story"
            />

            {/* Large Easy-to-Read Highlighted Story */}
            <div
              dir={activeDir}
              className="rounded-3xl bg-[#FFF9EC] dark:bg-slate-900/70 border-2 border-amber-200/80 dark:border-slate-700 p-5 sm:p-6 space-y-3"
            >
              {sentences.map((sentence, idx) => {
                const isActive = isStorySpeaking && audioState.activeSentenceIndex === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      soundEffects.playTap();
                      audioGuide.speak(sentence, lang, { id: storyAudioId, dir: activeDir, unmute: true });
                    }}
                    className={`block w-full text-left font-display text-lg sm:text-xl leading-relaxed rounded-2xl px-3 py-2 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-amber-200/90 dark:bg-amber-500/30 text-slate-950 dark:text-white font-semibold'
                        : 'text-slate-800 dark:text-slate-100 hover:bg-amber-100/60 dark:hover:bg-slate-800'
                    }`}
                  >
                    {sentence}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <PipMascot
                size="sm"
                speaking={isStorySpeaking}
                message="Tap any sentence to hear just that line!"
              />
              <button
                type="button"
                onClick={() => handleStep('words')}
                className="kid-press inline-flex items-center gap-2 min-h-[56px] px-7 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-display font-bold text-lg shadow-[0_4px_0_#059669] cursor-pointer"
              >
                Next: Words
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: WORDS */}
      {step === 'words' && (
        <div className="kid-card p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Tap a Word to Hear It!
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-0.5">
                Practice each fun word before the quiz.
              </p>
            </div>
            <PipMascot size="sm" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {chapter.words.map((word) => (
              <button
                key={word.term}
                type="button"
                onClick={() => handleSpeakWord(`${word.term}. ${word.meaning}`, word.lang, word.dir)}
                className="kid-press text-left rounded-3xl p-5 bg-sky-50/70 dark:bg-sky-950/30 border-2 border-sky-200 dark:border-sky-800 shadow-[0_4px_0_#BAE6FD] dark:shadow-[0_4px_0_#0C4A6E] flex items-start justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0 space-y-1">
                  <div
                    dir={word.dir}
                    className="font-display text-2xl font-bold text-sky-950 dark:text-sky-100"
                  >
                    {word.term}
                  </div>
                  <p className="text-sm sm:text-base font-medium text-slate-700 dark:text-slate-200">
                    {word.meaning}
                  </p>
                  {word.example && (
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      “{word.example}”
                    </p>
                  )}
                </div>
                <span className="h-12 w-12 rounded-2xl bg-sky-500 text-white flex items-center justify-center shrink-0">
                  <Volume2 className="h-6 w-6" />
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleStep('story')}
              className="kid-press inline-flex items-center gap-2 min-h-[52px] px-5 rounded-2xl bg-white dark:bg-slate-800 border-2 border-[#E8E2D5] dark:border-slate-700 font-display font-semibold text-base cursor-pointer"
            >
              <ArrowLeft className="h-5 w-5" /> Story
            </button>
            <button
              type="button"
              onClick={() => {
                setQIdx(0);
                setPicked(null);
                setCorrectCount(0);
                setFinished(false);
                handleStep('quiz');
              }}
              className="kid-press inline-flex items-center gap-2 min-h-[56px] px-7 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-display font-bold text-lg shadow-[0_4px_0_#D97706] cursor-pointer"
            >
              Play Quiz!
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: QUIZ */}
      {step === 'quiz' && (
        <div className="kid-card p-5 sm:p-8 space-y-6">
          {finished ? (
            <div className="py-6 text-center space-y-5">
              <div className="mx-auto flex items-center justify-center gap-2">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className="h-14 w-14 fill-amber-400 text-amber-500 animate-bounce"
                    style={{ animationDelay: `${s * 120}ms`, animationDuration: '1.6s' }}
                  />
                ))}
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                You Did It!
              </h2>
              <p className="font-display text-lg text-slate-700 dark:text-slate-200 tabular-nums">
                You got {correctCount} out of {chapter.questions.length} right and earned golden stars!
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEffects.playTap();
                    onBack();
                  }}
                  className="kid-press min-h-[56px] px-8 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-display font-bold text-lg shadow-[0_4px_0_#0284C7] cursor-pointer"
                >
                  Pick Next Story
                </button>
              </div>
            </div>
          ) : currentQuestion ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-sm font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300 tabular-nums">
                  Question {qIdx + 1} of {chapter.questions.length}
                </span>
                <KidAudioStrip
                  id={`quiz-q-${chapter.id}-${qIdx}`}
                  text={currentQuestion.question}
                  activeLang="en-IN"
                  listenLabel="Hear Question"
                  compact
                />
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-snug">
                {currentQuestion.question}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {currentQuestion.options.map((opt, idx) => {
                  const isChosen = picked === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  const reveal = picked !== null;

                  let btnClass =
                    'bg-white dark:bg-[#1E2942] border-[#E8E2D5] dark:border-slate-700 text-slate-900 dark:text-white shadow-[0_4px_0_#E5DEC9] dark:shadow-[0_4px_0_#0B1120] hover:border-sky-400';
                  if (reveal && isCorrect) {
                    btnClass =
                      'bg-emerald-100 dark:bg-emerald-950/70 border-emerald-500 text-emerald-950 dark:text-emerald-100 shadow-[0_4px_0_#10B981]';
                  } else if (reveal && isChosen && !isCorrect) {
                    btnClass =
                      'bg-rose-100 dark:bg-rose-950/70 border-rose-400 text-rose-950 dark:text-rose-100 shadow-[0_4px_0_#F43F5E]';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={reveal}
                      onClick={() => handlePickOption(idx)}
                      className={`kid-press min-h-[68px] p-4 rounded-2xl border-2 text-left font-display text-lg font-bold flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${btnClass}`}
                    >
                      <span className="min-w-0 break-words">{opt}</span>
                      {reveal && isCorrect && (
                        <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {picked !== null && (
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <PipMascot
                    size="sm"
                    message={
                      picked === currentQuestion.correctIndex
                        ? 'Awesome! You earned a sparkle!'
                        : currentQuestion.hint
                    }
                  />
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="kid-press inline-flex items-center gap-2 min-h-[56px] px-7 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-display font-bold text-lg shadow-[0_4px_0_#0284C7] cursor-pointer"
                  >
                    {qIdx + 1 < chapter.questions.length ? 'Next Question' : 'See My Stars!'}
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};
