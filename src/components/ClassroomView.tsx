import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Send,
  Maximize2,
  Minimize2,
  CheckCircle2,
  Box,
  BookOpen,
  ClipboardCheck,
  AlertCircle,
  Sparkles,
  Star,
  ArrowRight,
  Layers,
  Lightbulb,
} from 'lucide-react';
import { LESSONS } from '../data/lessons';
import { CHAPTERS, CURRICULUM_EDITION_NOTICE, SCERT_FLAT_CHAPTERS } from '../data/curriculum';
import { askAiTutor, fetchChapterPack, type ChapterPackPreview } from '../services/apiClient';
import { normalizeForSpeech, selectPreferredIndianFemaleVoice } from '../utils/speechNormalizer';
import { getChapterLearningFlow } from '../utils/learningFlow';
import { ChapterVisualDiagram } from './ChapterVisualDiagram';
import { InteractiveBlackboard } from './InteractiveBlackboard';
import { TeacherAvatar } from './TeacherAvatar';
import { FractionBuilder } from './FractionBuilder';
import { PlayAndLearnPad } from './PlayAndLearnPad';
import type {
  AssessmentAttempt,
  BoardStyle,
  LabSceneType,
  StructuredLesson,
  TutorApiResponse,
} from '../types/edunova';

interface ClassroomViewProps {
  activeLessonId: string;
  onSelectLesson: (lessonId: string) => void;
  boardStyle: BoardStyle;
  onChangeBoardStyle: (style: BoardStyle) => void;
  speechRate: number;
  onChangeSpeechRate: (rate: number) => void;
  preferredLanguage: 'en-IN' | 'ml-IN' | 'hi-IN' | 'en-ml';
  onChangeLanguage: (lang: 'en-IN' | 'ml-IN' | 'hi-IN' | 'en-ml') => void;
  aiChatEnabled: boolean;
  voiceEnabled: boolean;
  reducedMotion: boolean;
  completedLessons: string[];
  completedPlayChapters?: string[];
  exploredChapters?: string[];
  attempts?: AssessmentAttempt[];
  onCompleteLesson: (lessonId: string) => void;
  onCompletePlayChapter?: (chapterId: string) => void;
  onExploreChapter?: (chapterId: string) => void;
  onOpenAssessment: (chapterId: string) => void;
  onOpenLab: (sceneId: LabSceneType) => void;
  onAddNote: (title: string, content: string, chapterId: string, chapterTitle: string, subject: string) => void;
  grade: number;
  board: string;
  canSwitchGrade?: boolean;
}

const QUICK_PROMPTS: { label: string; mode: string; text: string }[] = [
  { label: 'Explain simply', mode: 'simple', text: 'Can you explain this in simpler words with an everyday Indian example?' },
  { label: 'Another example', mode: 'example', text: 'Please give me another clear worked example.' },
  { label: 'In Malayalam', mode: 'malayalam', text: 'Please explain this concept simply in Malayalam.' },
  { label: 'Why does it work?', mode: 'why', text: 'Why does this rule work mathematically or scientifically?' },
  { label: 'Give me a hint', mode: 'hint', text: 'Give me a helpful hint to remember this.' },
  { label: 'Summarize', mode: 'summary', text: 'Summarize the key points for quick revision.' },
];

const CLASS1_QUICK_PROMPTS: { label: string; mode: string; text: string }[] = [
  { label: 'Tell a story', mode: 'simple', text: 'Explain this with a very short, fun story for a Class 1 child!' },
  { label: 'In Malayalam', mode: 'malayalam', text: 'Please tell this very simply in Malayalam for a Class 1 child.' },
  { label: 'In Hindi', mode: 'hindi', text: 'Please explain this very simply in Hindi for a Class 1 child.' },
  { label: 'Mini game', mode: 'example', text: 'Ask me one easy playful riddle or mini game question about this lesson.' },
  { label: 'Help slowly', mode: 'hint', text: 'Help me remember this step by step using very easy words.' },
  { label: 'Quick recap', mode: 'summary', text: 'Give me 3 tiny points to remember from this Class 1 lesson.' },
];

const SUBJECT_DOT: Record<string, string> = {
  math: 'bg-indigo-500',
  english: 'bg-emerald-500',
  science: 'bg-cyan-500',
  social: 'bg-amber-500',
  malayalam: 'bg-sky-500',
  hindi: 'bg-orange-500',
};

export const ClassroomView: React.FC<ClassroomViewProps> = ({
  activeLessonId,
  onSelectLesson,
  boardStyle,
  onChangeBoardStyle,
  speechRate,
  onChangeSpeechRate,
  preferredLanguage,
  onChangeLanguage,
  aiChatEnabled,
  voiceEnabled,
  reducedMotion,
  completedLessons,
  completedPlayChapters = [],
  exploredChapters = [],
  attempts = [],
  onCompleteLesson,
  onCompletePlayChapter,
  onExploreChapter,
  onOpenAssessment,
  onOpenLab,
  onAddNote,
  grade,
  board,
  canSwitchGrade = false,
}) => {
  const [showAllGrades, setShowAllGrades] = useState(false);
  const allowAllGrades = canSwitchGrade && showAllGrades;

  const gradeLessons = useMemo(
    () => LESSONS.filter((l) => l.grade === grade),
    [grade],
  );

  const visibleLessons = useMemo(
    () => (allowAllGrades ? LESSONS : gradeLessons.length > 0 ? gradeLessons : LESSONS),
    [allowAllGrades, gradeLessons],
  );

  const lesson: StructuredLesson = useMemo(
    () => LESSONS.find((l) => l.lessonId === activeLessonId) || gradeLessons[0] || LESSONS[0],
    [activeLessonId, gradeLessons],
  );

  useEffect(() => {
    if (!showAllGrades && lesson.grade !== grade && gradeLessons.length > 0) {
      onSelectLesson(gradeLessons[0].lessonId);
    }
  }, [grade, lesson.grade, gradeLessons, showAllGrades, onSelectLesson]);

  const [blockIndex, setBlockIndex] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState(false); // user opt-in for voice synthesis
  const [teacherSide, setTeacherSide] = useState<'right' | 'left'>('right');
  const [fullscreenBoard, setFullscreenBoard] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [questionInput, setQuestionInput] = useState('');
  const [asking, setAsking] = useState(false);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [tutorHistory, setTutorHistory] = useState<{ role: 'student' | 'teacher'; text: string; data?: TutorApiResponse }[]>([]);
  const [boardNote, setBoardNote] = useState<string | undefined>(undefined);
  const [listeningMic, setListeningMic] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [chapterPack, setChapterPack] = useState<ChapterPackPreview | null>(null);
  const lastSpokenBlockRef = useRef<string>('');

  const currentBlock = lesson.blocks[blockIndex] || lesson.blocks[0];
  const isCompleted = completedLessons.includes(lesson.lessonId);
  const isClass1 = lesson.grade === 1;

  const activeChapterObj = useMemo(
    () => CHAPTERS.find((c) => c.id === lesson.chapterId),
    [lesson.chapterId],
  );

  const chapterFlow = useMemo(() => {
    if (!activeChapterObj) return null;
    return getChapterLearningFlow(activeChapterObj, {
      exploredChapters,
      completedLessons,
      completedPlayChapters,
      attempts,
    });
  }, [activeChapterObj, exploredChapters, completedLessons, completedPlayChapters, attempts]);

  const shelfCompletedCount = useMemo(
    () => visibleLessons.filter((l) => completedLessons.includes(l.lessonId)).length,
    [visibleLessons, completedLessons],
  );
  const nextShelfLesson = useMemo(() => {
    const idx = visibleLessons.findIndex((l) => l.lessonId === lesson.lessonId);
    if (idx === -1) return visibleLessons[0] || null;
    return visibleLessons[(idx + 1) % visibleLessons.length] || null;
  }, [visibleLessons, lesson.lessonId]);

  const activePrompts = lesson.grade <= 2 ? CLASS1_QUICK_PROMPTS : QUICK_PROMPTS;
  const matchedConvertedChapters = useMemo(() => {
    if (!isClass1) return [];
    return SCERT_FLAT_CHAPTERS.filter(
      (item) => item.linkedChapterId === lesson.chapterId || item.linkedLessonId === lesson.lessonId,
    );
  }, [isClass1, lesson.chapterId, lesson.lessonId]);

  // Reset timeline when switching lessons & mark chapter explored
  useEffect(() => {
    setBlockIndex(0);
    setElapsedMs(0);
    setIsPlaying(true);
    setBoardNote(undefined);
    setTutorHistory([]);
    setTutorError(null);
    lastSpokenBlockRef.current = '';
    onExploreChapter?.(lesson.chapterId);
  }, [lesson.lessonId, lesson.chapterId, onExploreChapter]);

  // Fetch lightweight chapter-wise pack (objectives + trilingual vocab, zero PDFs)
  useEffect(() => {
    let cancelled = false;
    setChapterPack(null);
    fetchChapterPack(lesson.chapterId).then((pack) => {
      if (!cancelled && pack) setChapterPack(pack);
    });
    return () => {
      cancelled = true;
    };
  }, [lesson.chapterId]);

  // Load browser speech synthesis voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
  }, []);

  const activeVoice = useMemo(
    () => selectPreferredIndianFemaleVoice(voices, preferredLanguage === 'ml-IN' ? 'ml-IN' : preferredLanguage === 'hi-IN' ? 'hi-IN' : 'en-IN'),
    [voices, preferredLanguage],
  );

  const speakText = useCallback(
    (raw: string) => {
      if (!soundOn || !voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const normalized = normalizeForSpeech(raw);
        const utter = new SpeechSynthesisUtterance(normalized);
        utter.lang = preferredLanguage === 'ml-IN' ? 'ml-IN' : preferredLanguage === 'hi-IN' ? 'hi-IN' : 'en-IN';
        utter.rate = speechRate;
        if (activeVoice) utter.voice = activeVoice;
        window.speechSynthesis.speak(utter);
      } catch {
        // fail gracefully to subtitle-only mode
      }
    },
    [soundOn, voiceEnabled, preferredLanguage, speechRate, activeVoice],
  );

  // Stop speech on unmount or mute
  useEffect(() => {
    if (!soundOn && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [soundOn]);

  // Speak when entering a new block if sound enabled
  useEffect(() => {
    const key = `${lesson.lessonId}:${currentBlock.id}:${preferredLanguage}`;
    if (soundOn && isPlaying && lastSpokenBlockRef.current !== key) {
      lastSpokenBlockRef.current = key;
      const text =
        preferredLanguage === 'ml-IN' && currentBlock.malayalamText
          ? currentBlock.malayalamText
          : preferredLanguage === 'hi-IN' && currentBlock.hindiText
            ? currentBlock.hindiText
            : currentBlock.spokenText;
      speakText(text);
    }
  }, [lesson.lessonId, currentBlock, preferredLanguage, soundOn, isPlaying, speakText]);

  // Synchronized Timeline Clock
  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = now - last;
      last = now;
      setElapsedMs((prev) => {
        const next = prev + dt;
        if (next >= currentBlock.durationMs) {
          return currentBlock.durationMs;
        }
        return next;
      });
    }, 60);
    return () => window.clearInterval(timer);
  }, [isPlaying, currentBlock.durationMs, blockIndex]);

  const activeCaption =
    preferredLanguage === 'ml-IN' && currentBlock.malayalamText
      ? currentBlock.malayalamText
      : preferredLanguage === 'hi-IN' && currentBlock.hindiText
        ? currentBlock.hindiText
        : currentBlock.spokenText;

  const progressPct = Math.min(100, Math.round((elapsedMs / Math.max(1, currentBlock.durationMs)) * 100));

  const goPrev = () => {
    setBlockIndex((i) => Math.max(0, i - 1));
    setElapsedMs(0);
    setBoardNote(undefined);
    lastSpokenBlockRef.current = '';
  };

  const goNext = () => {
    if (blockIndex < lesson.blocks.length - 1) {
      setBlockIndex((i) => i + 1);
      setElapsedMs(0);
      setBoardNote(undefined);
      lastSpokenBlockRef.current = '';
    } else {
      onCompleteLesson(lesson.lessonId);
      setSavedNotice('Lesson marked complete! Ready for the chapter assessment.');
      window.setTimeout(() => setSavedNotice(null), 4000);
    }
  };

  const handleReplay = () => {
    setElapsedMs(0);
    setIsPlaying(true);
    lastSpokenBlockRef.current = '';
  };

  const handleAsk = async (questionText: string, mode = 'explain') => {
    const q = questionText.trim();
    if (!q || !aiChatEnabled) return;
    setAsking(true);
    setTutorError(null);
    setIsPlaying(false); // Pause lesson while teacher answers!
    setTutorHistory((prev) => [...prev, { role: 'student', text: q }]);
    setQuestionInput('');

    const res = await askAiTutor({
      question: q,
      context: {
        board,
        grade: lesson.grade,
        subject: lesson.subject,
        chapter: lesson.chapter,
        topic: lesson.topic,
        currentSlideText: currentBlock.displayText,
      },
      language: preferredLanguage,
      mode,
      history: tutorHistory.slice(-4).map((m) => ({ role: m.role, text: m.text })),
    });

    setAsking(false);
    if (!res.ok) {
      setTutorError(res.error);
      return;
    }

    setTutorHistory((prev) => [...prev, { role: 'teacher', text: res.data.display_text, data: res.data }]);
    if (res.data.board_note) setBoardNote(res.data.board_note);
    speakText(res.data.spoken_text);
  };

  const toggleMic = () => {
    const SpeechRec = (window as unknown as { SpeechRecognition?: new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void; start: () => void } }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void; start: () => void } }).webkitSpeechRecognition;

    if (!SpeechRec || !voiceEnabled) {
      setTutorError('Voice input is not supported in this browser. Type your question instead.');
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = preferredLanguage === 'ml-IN' ? 'ml-IN' : preferredLanguage === 'hi-IN' ? 'hi-IN' : 'en-IN';
      setListeningMic(true);
      rec.onresult = (e) => {
        const transcript = e.results?.[0]?.[0]?.transcript || '';
        if (transcript) setQuestionInput(transcript);
      };
      rec.onerror = () => setListeningMic(false);
      rec.onend = () => setListeningMic(false);
      rec.start();
    } catch {
      setListeningMic(false);
    }
  };

  const teacherState = asking
    ? 'thinking'
    : listeningMic
      ? 'listening'
      : tutorHistory.length > 0 && !isPlaying
        ? 'encouraging'
        : currentBlock.teacherState;

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Top Lesson Header & Selector */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {lesson.subject} · {lesson.chapter} · Topic: {lesson.topic}
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
            {currentBlock.title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {CURRICULUM_EDITION_NOTICE}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canSwitchGrade && (
            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer mr-1">
              <input
                type="checkbox"
                checked={showAllGrades}
                onChange={(e) => setShowAllGrades(e.target.checked)}
                className="accent-indigo-600"
              />
              All classes
            </label>
          )}
          <select
            aria-label="Select interactive lesson"
            value={lesson.lessonId}
            onChange={(e) => onSelectLesson(e.target.value)}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-800 dark:text-slate-200 cursor-pointer"
          >
            {visibleLessons.map((l) => (
              <option key={l.lessonId} value={l.lessonId}>
                Class {l.grade} · {l.subject} — {l.chapter}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setTeacherSide((s) => (s === 'right' ? 'left' : 'right'))}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Teacher {teacherSide === 'right' ? 'Left' : 'Right'}
          </button>

          <button
            type="button"
            onClick={() => setFullscreenBoard((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            {fullscreenBoard ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            {fullscreenBoard ? 'Show Teacher' : 'Focus Board'}
          </button>
        </div>
      </div>

      {/* Guided Class Lesson Shelf (Scoped to active student's Class) */}
      <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-900/70 bg-gradient-to-r from-indigo-50/80 via-white to-amber-50/60 dark:from-indigo-950/40 dark:via-[#151C30] dark:to-amber-950/20 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {showAllGrades ? `All AI Classroom Lessons (${visibleLessons.length})` : `Class ${grade} AI Classroom (${visibleLessons.length} Lessons)`}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
            {shelfCompletedCount} / {visibleLessons.length} Completed
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {visibleLessons.map((item) => {
            const active = item.lessonId === lesson.lessonId;
            const done = completedLessons.includes(item.lessonId);
            const dot = SUBJECT_DOT[item.subjectId] || 'bg-indigo-500';
            return (
              <button
                key={item.lessonId}
                type="button"
                onClick={() => onSelectLesson(item.lessonId)}
                className={`shrink-0 text-left px-3 py-2 rounded-xl border transition-all cursor-pointer max-w-[205px] ${
                  active
                    ? 'border-indigo-500 bg-indigo-600 text-white shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-slate-800 dark:text-slate-200 hover:border-indigo-400'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide opacity-90">
                    <span className={`h-2 w-2 rounded-full ${active ? 'bg-amber-300' : dot}`} />
                    {item.subject}
                  </span>
                  {done && (
                    <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-amber-300' : 'text-emerald-500'}`} />
                  )}
                </div>
                <div className="text-xs font-semibold mt-0.5 truncate">{item.chapter}</div>
                <div className={`text-[10px] mt-0.5 ${active ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'}`}>
                  {item.blocks.length} slides · {item.estimatedDurationMinutes}m
                </div>
              </button>
            );
          })}
        </div>

        {chapterFlow && (
          <div className="grid grid-cols-5 gap-1.5 pt-1">
            {chapterFlow.steps.map((st) => (
              <div
                key={st.id}
                className={`px-2 py-1 rounded-md border text-[10px] font-medium text-center truncate ${
                  st.done
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                    : st.id === 'lesson'
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200 font-semibold'
                      : 'border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400'
                }`}
              >
                {st.done ? '✓ ' : ''}{st.shortLabel}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Split Classroom Grid */}
      <div className={`grid gap-5 items-start ${fullscreenBoard ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'}`}>
        {/* Blackboard Stage */}
        <div className={`${fullscreenBoard ? '' : teacherSide === 'right' ? 'lg:col-span-8 lg:order-1' : 'lg:col-span-8 lg:order-2'} space-y-4`}>
          <InteractiveBlackboard
            commands={currentBlock.commands}
            elapsedMs={elapsedMs}
            boardStyle={boardStyle}
            onChangeBoardStyle={onChangeBoardStyle}
            extraNote={boardNote}
          />

          {/* Synchronized Subtitle Bar */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] px-5 py-3.5">
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
              <span>Synchronized subtitles · {preferredLanguage}</span>
              <span className="font-mono-num">
                Slide {blockIndex + 1} of {lesson.blocks.length} · {progressPct}%
              </span>
            </div>
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-800 dark:text-slate-100">
              &ldquo;{activeCaption}&rdquo;
            </p>
          </div>

          {/* Playback & Language Control Strip */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] px-4 py-3 space-y-3">
            {/* Scrubber */}
            <input
              type="range"
              aria-label="Lesson slide timeline scrubber"
              min={0}
              max={currentBlock.durationMs}
              value={elapsedMs}
              onChange={(e) => setElapsedMs(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer h-1.5"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={blockIndex === 0}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Replay
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {blockIndex === lesson.blocks.length - 1 ? 'Complete Lesson' : 'Next'}
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSoundOn((s) => !s)}
                  disabled={!voiceEnabled}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer disabled:opacity-40 ${
                    soundOn
                      ? 'border-cyan-500 bg-cyan-50 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-200'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  {soundOn ? 'Narration On' : 'Read Aloud'}
                </button>

                <select
                  aria-label="Narration speed"
                  value={speechRate}
                  onChange={(e) => onChangeSpeechRate(Number(e.target.value))}
                  className="px-2 py-2 text-xs font-mono-num rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                >
                  <option value={0.8}>0.8x</option>
                  <option value={0.92}>0.9x</option>
                  <option value={1.0}>1.0x</option>
                  <option value={1.2}>1.2x</option>
                </select>

                <select
                  aria-label="Subtitle and tutor language"
                  value={preferredLanguage}
                  onChange={(e) => onChangeLanguage(e.target.value as 'en-IN' | 'ml-IN' | 'hi-IN' | 'en-ml')}
                  className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                >
                  <option value="en-IN">English (IN)</option>
                  <option value="en-ml">English + മലയാളം</option>
                  <option value="ml-IN">മലയാളം</option>
                  <option value="hi-IN">हिन्दी</option>
                </select>
              </div>
            </div>

            {savedNotice && (
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-300 pt-1">
                <CheckCircle2 className="h-4 w-4" />
                {savedNotice}
              </div>
            )}
          </div>

          {/* Inline Action Shortcuts */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenAssessment(lesson.chapterId)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
            >
              <ClipboardCheck className="h-3.5 w-3.5" />
              Take Chapter Assessment
            </button>
            {lesson.chapterId === 'sci-water-cycle' && (
              <button
                type="button"
                onClick={() => onOpenLab('water_cycle')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-800 dark:text-slate-200 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Box className="h-3.5 w-3.5" />
                Open 3D Water Cycle
              </button>
            )}
            {lesson.chapterId === 'sci-solar' && (
              <button
                type="button"
                onClick={() => onOpenLab('earth_day_night')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-800 dark:text-slate-200 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Box className="h-3.5 w-3.5" />
                Open 3D Day & Night
              </button>
            )}
            {lesson.chapterId === 'sci-plants' && (
              <button
                type="button"
                onClick={() => onOpenLab('plant')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-800 dark:text-slate-200 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Box className="h-3.5 w-3.5" />
                Open 3D Plant Lab
              </button>
            )}
            {lesson.chapterId === 'sci-circuits' && (
              <button
                type="button"
                onClick={() => onOpenLab('circuit')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-800 dark:text-slate-200 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Box className="h-3.5 w-3.5" />
                Open 3D Circuit Lab
              </button>
            )}
            {lesson.chapterId === 'math-geometry' && (
              <button
                type="button"
                onClick={() => onOpenLab('geometry')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-800 dark:text-slate-200 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Box className="h-3.5 w-3.5" />
                Open 3D Geometry
              </button>
            )}
            {lesson.chapterId === 'math-fractions' && (
              <button
                type="button"
                onClick={() => onOpenLab('fractions3d')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-800 dark:text-slate-200 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Box className="h-3.5 w-3.5" />
                Open 3D Fraction Blocks
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onAddNote(
                  `${lesson.chapter}: ${currentBlock.title}`,
                  currentBlock.displayText,
                  lesson.chapterId,
                  lesson.chapter,
                  lesson.subject,
                );
                setSavedNotice('Saved key takeaway to your personal notebook.');
                window.setTimeout(() => setSavedNotice(null), 3500);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-800 dark:text-slate-200 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Save to Notes
            </button>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 ml-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Lesson completed
              </span>
            )}
          </div>

          {/* Visual Concept Diagram + Solved Worked Examples */}
          {activeChapterObj && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4 space-y-4">
              <ChapterVisualDiagram chapter={activeChapterObj} onSpeak={speakText} />

              {activeChapterObj.workedExamples && activeChapterObj.workedExamples.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                    <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                    Step-by-Step Worked Examples
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeChapterObj.workedExamples.map((ex) => (
                      <div
                        key={ex.id}
                        className="rounded-lg border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 p-3 text-xs space-y-1.5"
                      >
                        <div className="font-semibold text-slate-900 dark:text-slate-100">{ex.title}</div>
                        <div className="text-slate-700 dark:text-slate-300">{ex.problem}</div>
                        <ol className="list-decimal list-inside space-y-0.5 text-slate-600 dark:text-slate-400">
                          {ex.steps.map((s, idx) => (
                            <li key={idx}>{s}</li>
                          ))}
                        </ol>
                        <div className="font-semibold text-emerald-700 dark:text-emerald-300">Answer: {ex.answer}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Embedded Hands-On Play & Learn Activity Pad (ALL Classes & Chapters) */}
          <PlayAndLearnPad
            chapterId={lesson.chapterId}
            onSpeak={speakText}
            onComplete={() => {
              onCompletePlayChapter?.(lesson.chapterId);
              onCompleteLesson(lesson.lessonId);
              setSavedNotice('Play & Learn milestone completed! Progress and points saved.');
              window.setTimeout(() => setSavedNotice(null), 4000);
            }}
          />

          {/* Completion Banner with Next Lesson & Quiz */}
          {isCompleted && (
            <div className="rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/40 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center shrink-0">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
                </div>
                <div>
                  <div className="text-sm font-bold text-emerald-900 dark:text-emerald-100">
                    Awesome job! You completed {lesson.chapter}
                  </div>
                  <div className="text-xs text-emerald-800/80 dark:text-emerald-300">
                    Take the chapter quiz or continue to the next Class {lesson.grade} lesson.
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenAssessment(lesson.chapterId)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Take Chapter Quiz
                </button>
                {nextShelfLesson && nextShelfLesson.lessonId !== lesson.lessonId && (
                  <button
                    type="button"
                    onClick={() => onSelectLesson(nextShelfLesson.lessonId)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                  >
                    Next Lesson
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Embedded Fraction Builder for Fractions chapter */}
          {lesson.chapterId === 'math-fractions' && (
            <FractionBuilder
              initialTarget={currentBlock.targetFraction || { numerator: 1, denominator: 2 }}
              onCompleteSuccess={() => onCompleteLesson(lesson.lessonId)}
            />
          )}

          {/* Live Lightweight Chapter-Wise Pack Card (Zero PDFs) */}
          {chapterPack && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                  <Layers className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  Chapter Word Bank &amp; Objectives
                </div>
                <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                  {chapterPack.payload_kb} KB pack · 0 PDF stored
                </span>
              </div>

              {chapterPack.chapter.learningObjectives.length > 0 && (
                <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-300 space-y-1">
                  {chapterPack.chapter.learningObjectives.map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                </ul>
              )}

              {chapterPack.chapter.keyVocabulary.length > 0 && (
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 pt-1">
                  {chapterPack.chapter.keyVocabulary.map((vocab) => (
                    <div
                      key={vocab.term}
                      className="rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900/50 p-2.5"
                    >
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100">{vocab.term}</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{vocab.meaning}</div>
                      {(vocab.malayalam || vocab.hindi) && (
                        <div className="text-[11px] text-indigo-700 dark:text-indigo-300 mt-1">
                          {[vocab.malayalam, vocab.hindi].filter(Boolean).join(' · ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Converted SCERT Class 1 Textbook Chapters Linked to this Lesson */}
          {matchedConvertedChapters.length > 0 && (
            <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-900/60 bg-white dark:bg-[#151C30] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100">
                  <BookOpen className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  Converted SCERT Textbook Chapters ({matchedConvertedChapters.length})
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Full chapter-wise data · No PDF download needed
                </span>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2 max-h-64 overflow-y-auto pr-1">
                {matchedConvertedChapters.map((entry) => (
                  <div
                    key={entry.chapter.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                      <span>{entry.bookTitle} · Unit {entry.unitNumber}</span>
                      <span className="font-mono-num text-slate-500">pp. {entry.chapter.pageRange}</span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      Ch {entry.chapter.chapterNumber}: {entry.chapter.title}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                      {entry.chapter.summary}
                    </p>
                    {entry.chapter.activities[0] && (
                      <div className="text-[11px] text-emerald-700 dark:text-emerald-300 pt-0.5 line-clamp-1">
                        Activity: {entry.chapter.activities[0]}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right/Left Virtual Teacher + Live AI Doubt Column */}
        {!fullscreenBoard && (
          <div className={`${teacherSide === 'right' ? 'lg:col-span-4 lg:order-2' : 'lg:col-span-4 lg:order-1'} space-y-4`}>
            <TeacherAvatar
              state={teacherState}
              isSpeaking={soundOn && isPlaying}
              languageLabel={preferredLanguage === 'ml-IN' ? 'മലയാളം' : preferredLanguage === 'hi-IN' ? 'हिन्दी' : 'en-IN'}
              teacherVoiceName={activeVoice?.name || 'Browser voice fallback'}
              reducedMotion={reducedMotion}
            />

            {/* Ask Your Teacher Panel */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Ask Ms. Ananya
                </h3>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Live AI Tutor
                </span>
              </div>

              {!aiChatEnabled ? (
                <div className="text-xs text-slate-500 dark:text-slate-400 py-2">
                  AI question chat is currently turned off by your supervisor in Settings.
                </div>
              ) : (
                <>
                  {/* Quick interrupt buttons */}
                  <div className="flex flex-wrap gap-1.5">
                    {activePrompts.map((qp) => (
                      <button
                        key={qp.label}
                        type="button"
                        disabled={asking}
                        onClick={() => handleAsk(qp.text, qp.mode)}
                        className="px-2.5 py-1 text-[11px] font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-indigo-50 hover:border-indigo-300 dark:hover:bg-indigo-950/50 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {qp.label}
                      </button>
                    ))}
                  </div>

                  {/* Conversation log */}
                  {tutorHistory.length > 0 && (
                    <div className="max-h-56 overflow-y-auto space-y-2.5 pr-1 border-t border-slate-100 dark:border-slate-800 pt-3">
                      {tutorHistory.map((item, i) => (
                        <div
                          key={i}
                          className={`rounded-lg px-3 py-2 text-xs leading-relaxed ${
                            item.role === 'student'
                              ? 'bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 ml-4'
                              : 'bg-indigo-50/80 dark:bg-indigo-950/40 text-slate-800 dark:text-slate-100 border border-indigo-100 dark:border-indigo-900/60 mr-2'
                          }`}
                        >
                          <div className="font-semibold mb-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {item.role === 'student' ? 'You' : item.data?.title || 'Ms. Ananya'}
                          </div>
                          <p>{item.text}</p>
                          {item.data?.explanation_steps && item.data.explanation_steps.length > 0 && (
                            <ul className="list-disc list-inside mt-1.5 space-y-0.5 text-slate-700 dark:text-slate-300">
                              {item.data.explanation_steps.map((step, sIdx) => (
                                <li key={sIdx}>{step}</li>
                              ))}
                            </ul>
                          )}
                          {item.data?.follow_up_question && (
                            <div className="mt-1.5 italic text-indigo-700 dark:text-indigo-300">
                              {item.data.follow_up_question}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {tutorError && (
                    <div className="flex items-start gap-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{tutorError}</span>
                    </div>
                  )}

                  {/* Input form */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleAsk(questionInput);
                    }}
                    className="flex items-center gap-1.5"
                  >
                    <button
                      type="button"
                      onClick={toggleMic}
                      disabled={!voiceEnabled}
                      aria-label={listeningMic ? 'Stop microphone' : 'Ask using microphone'}
                      className={`p-2 rounded-lg border shrink-0 cursor-pointer disabled:opacity-40 ${
                        listeningMic
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {listeningMic ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    </button>
                    <input
                      type="text"
                      value={questionInput}
                      onChange={(e) => setQuestionInput(e.target.value)}
                      placeholder="Ask a doubt about this topic..."
                      className="flex-1 min-w-0 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="submit"
                      disabled={asking || !questionInput.trim()}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 cursor-pointer shrink-0"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {asking ? '...' : 'Ask'}
                    </button>
                  </form>
                </>
              )}
            </div>

            {/* Slide Outline Navigator */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4 space-y-2">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Lesson Steps
              </div>
              <div className="space-y-1">
                {lesson.blocks.map((blk, idx) => (
                  <button
                    key={blk.id}
                    type="button"
                    onClick={() => {
                      setBlockIndex(idx);
                      setElapsedMs(0);
                      setBoardNote(undefined);
                      lastSpokenBlockRef.current = '';
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                      idx === blockIndex
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    {blk.title}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
