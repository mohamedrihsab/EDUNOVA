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
  RefreshCw,
  Search,
} from 'lucide-react';
import { LESSONS } from '../data/lessons';
import { CHAPTERS, CURRICULUM_EDITION_NOTICE, SCERT_FLAT_CHAPTERS } from '../data/curriculum';
import { askAiTutor, fetchChapterPack, type ChapterPackPreview } from '../services/apiClient';
import { audioGuide, type AudioGuideState } from '../services/audioGuideService';
import { getChapterLearningFlow } from '../utils/learningFlow';
import { ChapterVisualDiagram } from './ChapterVisualDiagram';
import { InteractiveBlackboard } from './InteractiveBlackboard';
import { TeacherAvatar } from './TeacherAvatar';
import { FractionBuilder } from './FractionBuilder';
import { PlayAndLearnPad } from './PlayAndLearnPad';
import { VoicePickerGuide } from './VoicePickerGuide';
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
  arabic: 'bg-teal-500',
  ict: 'bg-violet-500',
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
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [chapterQuery, setChapterQuery] = useState('');
  const allowAllGrades = canSwitchGrade && showAllGrades;

  const gradeLessons = useMemo(
    () => LESSONS.filter((l) => l.grade === grade),
    [grade],
  );

  const baseLessons = useMemo(
    () => (allowAllGrades ? LESSONS : gradeLessons.length > 0 ? gradeLessons : LESSONS),
    [allowAllGrades, gradeLessons],
  );

  const subjectTabs = useMemo(() => {
    const counts = new Map<string, { id: string; label: string; count: number }>();
    for (const l of baseLessons) {
      const existing = counts.get(l.subjectId);
      if (existing) existing.count += 1;
      else counts.set(l.subjectId, { id: l.subjectId, label: l.subject, count: 1 });
    }
    return Array.from(counts.values());
  }, [baseLessons]);

  const visibleLessons = useMemo(() => {
    const q = chapterQuery.trim().toLowerCase();
    return baseLessons.filter((l) => {
      if (subjectFilter !== 'all' && l.subjectId !== subjectFilter) return false;
      if (!q) return true;
      return (
        l.chapter.toLowerCase().includes(q) ||
        l.subject.toLowerCase().includes(q) ||
        l.topic.toLowerCase().includes(q) ||
        (l.unitTitle || '').toLowerCase().includes(q)
      );
    });
  }, [baseLessons, subjectFilter, chapterQuery]);

  const lesson: StructuredLesson = useMemo(
    () => LESSONS.find((l) => l.lessonId === activeLessonId) || visibleLessons[0] || gradeLessons[0] || LESSONS[0],
    [activeLessonId, visibleLessons, gradeLessons],
  );

  useEffect(() => {
    setSubjectFilter('all');
    setChapterQuery('');
  }, [grade, showAllGrades]);

  useEffect(() => {
    if (!showAllGrades && lesson.grade !== grade && gradeLessons.length > 0) {
      onSelectLesson(gradeLessons[0].lessonId);
    }
  }, [grade, lesson.grade, gradeLessons, showAllGrades, onSelectLesson]);

  const [blockIndex, setBlockIndex] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState<boolean>(
    () => voiceEnabled && !audioGuide.getState().muted,
  );
  const [audioState, setAudioState] = useState<AudioGuideState>(() => audioGuide.getState());
  const [teacherSide, setTeacherSide] = useState<'right' | 'left'>('right');
  const [fullscreenBoard, setFullscreenBoard] = useState(false);
  const [teacherVoiceName, setTeacherVoiceName] = useState<string | null>(null);
  const [questionInput, setQuestionInput] = useState('');
  const [asking, setAsking] = useState(false);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [tutorHistory, setTutorHistory] = useState<{ role: 'student' | 'teacher'; text: string; data?: TutorApiResponse }[]>([]);
  const [lastQuestionMeta, setLastQuestionMeta] = useState<{ text: string; mode: string } | null>(null);
  const [boardNote, setBoardNote] = useState<string | undefined>(undefined);
  const [listeningMic, setListeningMic] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [chapterPack, setChapterPack] = useState<ChapterPackPreview | null>(null);
  const [voiceGuideOpen, setVoiceGuideOpen] = useState(false);
  const lastSpokenBlockRef = useRef<string>('');
  const classroomAudioId = 'classroom-teacher';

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
    () => baseLessons.filter((l) => completedLessons.includes(l.lessonId)).length,
    [baseLessons, completedLessons],
  );
  const nextShelfLesson = useMemo(() => {
    const pool = visibleLessons.length > 0 ? visibleLessons : baseLessons;
    const idx = pool.findIndex((l) => l.lessonId === lesson.lessonId);
    if (idx === -1) return pool[0] || null;
    return pool[(idx + 1) % pool.length] || null;
  }, [visibleLessons, baseLessons, lesson.lessonId]);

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
    setLastQuestionMeta(null);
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

  // Subscribe to centralized audioGuide state & voice detection for active language
  const speechLang = preferredLanguage === 'ml-IN' ? 'ml-IN' : preferredLanguage === 'hi-IN' ? 'hi-IN' : 'en-IN';
  useEffect(() => {
    const sync = (next: AudioGuideState) => {
      setAudioState(next);
      const info = audioGuide.getVoiceSupport(speechLang);
      setTeacherVoiceName(info.voiceName);
    };
    sync(audioGuide.getState());
    return audioGuide.subscribe(sync);
  }, [speechLang]);

  const voiceSupport = useMemo(
    () => audioGuide.getVoiceSupport(speechLang),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [speechLang, audioState.availableVoiceCount],
  );

  const isClassroomOwner = audioState.activeId === classroomAudioId;
  const isClassroomSpeaking = isClassroomOwner && audioState.speaking && !audioState.paused;
  const isClassroomPaused = isClassroomOwner && audioState.speaking && audioState.paused;
  const effectiveSoundOn = soundOn && voiceEnabled && !audioState.muted;

  const getCaptionForBlock = useCallback(
    (block: StructuredLesson['blocks'][number], langOverride?: 'en-IN' | 'ml-IN' | 'hi-IN' | 'en-ml') => {
      const lang = langOverride ?? preferredLanguage;
      if (lang === 'ml-IN' && block.malayalamText) return block.malayalamText;
      if (lang === 'hi-IN' && block.hindiText) return block.hindiText;
      return block.spokenText;
    },
    [preferredLanguage],
  );

  const speakText = useCallback(
    (raw: string, opts?: { unmute?: boolean; lang?: 'en-IN' | 'ml-IN' | 'hi-IN'; rate?: number }) => {
      if (!voiceEnabled) return;
      if (!opts?.unmute && (!soundOn || audioGuide.getState().muted)) return;
      const targetLang = opts?.lang ?? speechLang;
      audioGuide.unlock();
      audioGuide.speak(raw, targetLang, {
        id: classroomAudioId,
        rate: opts?.rate ?? speechRate,
        unmute: opts?.unmute,
      });
    },
    [soundOn, voiceEnabled, speechLang, speechRate],
  );

  const speakSlideNow = useCallback(
    (
      block: StructuredLesson['blocks'][number],
      opts?: {
        langOverride?: 'en-IN' | 'ml-IN' | 'hi-IN' | 'en-ml';
        rateOverride?: number;
        unmute?: boolean;
      },
    ) => {
      if (!voiceEnabled) return;
      const lang = opts?.langOverride ?? preferredLanguage;
      const targetSpeechLang = lang === 'ml-IN' ? 'ml-IN' : lang === 'hi-IN' ? 'hi-IN' : 'en-IN';
      const text = getCaptionForBlock(block, lang);
      lastSpokenBlockRef.current = `${lesson.lessonId}:${block.id}:${lang}`;
      if (opts?.unmute) {
        audioGuide.setMuted(false);
        setSoundOn(true);
      }
      audioGuide.unlock();
      audioGuide.speak(text, targetSpeechLang, {
        id: classroomAudioId,
        rate: opts?.rateOverride ?? speechRate,
        unmute: opts?.unmute,
      });
    },
    [voiceEnabled, preferredLanguage, getCaptionForBlock, lesson.lessonId, speechRate],
  );

  // Stop classroom speech only when leaving Classroom or supervisor disables voice
  useEffect(() => {
    if (!voiceEnabled) {
      audioGuide.stop(classroomAudioId);
    }
  }, [voiceEnabled]);

  useEffect(() => {
    return () => {
      audioGuide.stop(classroomAudioId);
    };
  }, []);

  // Attempt auto-narration on slide entry when unmuted & no prior autoplay block error
  useEffect(() => {
    const key = `${lesson.lessonId}:${currentBlock.id}:${preferredLanguage}`;
    if (
      effectiveSoundOn &&
      isPlaying &&
      !audioState.audioError &&
      lastSpokenBlockRef.current !== key
    ) {
      lastSpokenBlockRef.current = key;
      const text = getCaptionForBlock(currentBlock);
      speakText(text);
    }
  }, [
    lesson.lessonId,
    currentBlock,
    preferredLanguage,
    effectiveSoundOn,
    isPlaying,
    audioState.audioError,
    getCaptionForBlock,
    speakText,
  ]);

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
    const nextIdx = Math.max(0, blockIndex - 1);
    const targetBlock = lesson.blocks[nextIdx] || lesson.blocks[0];
    setBlockIndex(nextIdx);
    setElapsedMs(0);
    setBoardNote(undefined);
    if (effectiveSoundOn && targetBlock) {
      speakSlideNow(targetBlock);
    } else {
      lastSpokenBlockRef.current = '';
    }
  };

  const goNext = () => {
    if (blockIndex < lesson.blocks.length - 1) {
      const nextIdx = blockIndex + 1;
      const targetBlock = lesson.blocks[nextIdx] || lesson.blocks[0];
      setBlockIndex(nextIdx);
      setElapsedMs(0);
      setBoardNote(undefined);
      if (effectiveSoundOn && targetBlock) {
        speakSlideNow(targetBlock);
      } else {
        lastSpokenBlockRef.current = '';
      }
    } else {
      onCompleteLesson(lesson.lessonId);
      setSavedNotice('Lesson marked complete! Ready for the chapter assessment.');
      window.setTimeout(() => setSavedNotice(null), 4000);
    }
  };

  const handleReplay = () => {
    setElapsedMs(0);
    setIsPlaying(true);
    if (voiceEnabled) {
      speakSlideNow(currentBlock, { unmute: true });
    }
  };

  const handleTogglePlay = () => {
    audioGuide.unlock();
    if (isPlaying) {
      setIsPlaying(false);
      if (isClassroomSpeaking) audioGuide.pause();
      return;
    }
    if (elapsedMs >= currentBlock.durationMs) {
      setElapsedMs(0);
    }
    setIsPlaying(true);
    if (soundOn && voiceEnabled) {
      if (isClassroomPaused && audioState.activeText === activeCaption.replace(/\s+/g, ' ').trim()) {
        audioGuide.resume();
      } else {
        speakSlideNow(currentBlock, { unmute: true });
      }
    }
  };

  const handleToggleSound = () => {
    if (!voiceEnabled) return;
    if (!effectiveSoundOn || !isClassroomSpeaking) {
      speakSlideNow(currentBlock, { unmute: true });
      return;
    }
    setSoundOn(false);
    audioGuide.stop(classroomAudioId);
  };

  const handleTestVoice = () => {
    if (!voiceEnabled) return;
    audioGuide.setMuted(false);
    setSoundOn(true);
    audioGuide.unlock();
    const sample =
      speechLang === 'ml-IN'
        ? 'നമസ്കാരം! ഞാൻ അനന്യ ടീച്ചറാണ്. ഇപ്പോൾ ശബ്ദം വ്യക്തമായി കേൾക്കാം.'
        : speechLang === 'hi-IN'
          ? 'नमस्ते! मैं अनन्या टीचर हूँ। अब मेरी आवाज़ साफ सुनाई दे रही है।'
          : 'Hello! I am Ms. Ananya. You can hear my Indian English teacher voice clearly now.';
    audioGuide.speak(sample, speechLang, {
      id: classroomAudioId,
      rate: speechRate,
      unmute: true,
    });
  };

  const handleAsk = async (questionText: string, mode = 'explain', forceLive = false) => {
    const q = questionText.trim();
    if (!q || !aiChatEnabled) return;
    setAsking(true);
    setTutorError(null);
    setIsPlaying(false); // Pause lesson while teacher answers!
    setLastQuestionMeta({ text: q, mode });
    if (!forceLive) {
      setTutorHistory((prev) => [...prev, { role: 'student', text: q }]);
      setQuestionInput('');
    }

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
      chapterId: lesson.chapterId,
      forceLive,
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
    const replyLang: 'en-IN' | 'ml-IN' | 'hi-IN' =
      /[\u0D00-\u0D7F]/.test(res.data.spoken_text)
        ? 'ml-IN'
        : /[\u0900-\u097F]/.test(res.data.spoken_text)
          ? 'hi-IN'
          : mode === 'malayalam'
            ? 'ml-IN'
            : mode === 'hindi'
              ? 'hi-IN'
              : speechLang;
    speakText(res.data.spoken_text, { lang: replyLang });
  };

  const latestTeacherData = useMemo(() => {
    for (let i = tutorHistory.length - 1; i >= 0; i -= 1) {
      const entry = tutorHistory[i];
      if (entry.role === 'teacher' && entry.data) return entry.data;
    }
    return undefined;
  }, [tutorHistory]);

  const activeTeacherModeLabel = latestTeacherData
    ? latestTeacherData.source_mode === 'textbook_offline'
      ? 'Textbook Teacher · Free Offline'
      : latestTeacherData.source_mode === 'free_ai_live'
        ? latestTeacherData.model_label || 'Free AI Teacher · Live'
        : 'AI Teacher · Live'
    : 'Free AI Teacher · EN / മലയാളം';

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
        <div className="min-w-0 flex-1">
          <div dir={lesson.dir || 'ltr'} className="text-xs text-slate-500 dark:text-slate-400">
            {lesson.subject} · {lesson.chapter}{lesson.pageRange ? ` · pp. ${lesson.pageRange}` : ''} · Topic: {lesson.topic}
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
            {currentBlock.title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {CURRICULUM_EDITION_NOTICE}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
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
            className="w-full sm:w-auto sm:max-w-[290px] min-w-0 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-800 dark:text-slate-200 cursor-pointer"
          >
            {(visibleLessons.some((l) => l.lessonId === lesson.lessonId) ? visibleLessons : [lesson, ...visibleLessons]).map((l) => (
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
              {showAllGrades
                ? `All AI Classroom Lessons (${baseLessons.length})`
                : `Class ${grade} AI Classroom (${baseLessons.length} Lessons)`}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
            {shelfCompletedCount} / {baseLessons.length} Completed
          </div>
        </div>

        {baseLessons.length > 12 && (
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-1.5 overflow-x-auto max-w-full min-w-0 pb-0.5">
              <button
                type="button"
                onClick={() => setSubjectFilter('all')}
                className={`shrink-0 min-h-[32px] px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer ${
                  subjectFilter === 'all'
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                }`}
              >
                All ({baseLessons.length})
              </button>
              {subjectTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSubjectFilter(tab.id)}
                  className={`shrink-0 min-h-[32px] px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer ${
                    subjectFilter === tab.id
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-56 shrink-0">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label="Search Class 1 chapters in AI Classroom"
                value={chapterQuery}
                onChange={(e) => setChapterQuery(e.target.value)}
                placeholder="Search chapter..."
                className="w-full min-h-[34px] pl-8 pr-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        )}

        <div className="flex gap-2 overflow-x-auto pb-1">
          {visibleLessons.length === 0 ? (
            <div className="text-xs text-slate-500 dark:text-slate-400 py-3">
              No chapters matched &ldquo;{chapterQuery}&rdquo;. Try clearing your search.
            </div>
          ) : (
            visibleLessons.map((item) => {
              const active = item.lessonId === lesson.lessonId;
              const done = completedLessons.includes(item.lessonId);
              const dot = SUBJECT_DOT[item.subjectId] || 'bg-indigo-500';
              return (
                <button
                  key={item.lessonId}
                  type="button"
                  aria-current={active ? 'true' : undefined}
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
                  <div dir={item.dir || 'ltr'} className="text-xs font-semibold mt-0.5 truncate">
                    {item.chapter}
                  </div>
                  <div className={`text-[10px] mt-0.5 tabular-nums ${active ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'}`}>
                    {item.blocks.length} slides · {item.estimatedDurationMinutes}m
                  </div>
                </button>
              );
            })
          )}
        </div>

        {chapterFlow && (
          <div className="flex flex-nowrap overflow-x-auto sm:grid sm:grid-cols-5 gap-1.5 pt-1 pb-1 sm:pb-0">
            {chapterFlow.steps.map((st) => (
              <div
                key={st.id}
                className={`shrink-0 sm:shrink px-2.5 sm:px-2 py-1.5 sm:py-1 rounded-md border text-[11px] sm:text-[10px] font-medium text-center whitespace-nowrap sm:truncate ${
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
            dir={lesson.dir}
          />

          {/* Synchronized Subtitle Bar */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] px-5 py-3.5">
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
              <span>Synchronized subtitles · {preferredLanguage}</span>
              <span className="font-mono-num tabular-nums">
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
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={blockIndex === 0}
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Previous</span>
                  <span className="sm:hidden">Prev</span>
                </button>
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Replay
                </button>
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="btn-tactile inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer whitespace-nowrap"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  {blockIndex === lesson.blocks.length - 1 ? (
                    <>
                      <span className="hidden sm:inline">Complete Lesson</span>
                      <span className="sm:hidden">Complete</span>
                    </>
                  ) : (
                    'Next'
                  )}
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleSound}
                  disabled={!voiceEnabled}
                  aria-pressed={effectiveSoundOn}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg border cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0 ${
                    effectiveSoundOn && isClassroomSpeaking
                      ? 'border-sky-600 bg-sky-600 text-white'
                      : effectiveSoundOn
                        ? 'border-cyan-500 bg-cyan-50 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-200'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {effectiveSoundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  {isClassroomSpeaking
                    ? 'Stop Voice'
                    : effectiveSoundOn
                      ? 'Read Aloud Now'
                      : 'Unmute & Read'}
                </button>

                <select
                  aria-label="Narration speed"
                  value={speechRate}
                  onChange={(e) => {
                    const nextRate = Number(e.target.value);
                    onChangeSpeechRate(nextRate);
                    audioGuide.setRate(nextRate);
                    if (effectiveSoundOn) {
                      speakSlideNow(currentBlock, { rateOverride: nextRate });
                    }
                  }}
                  className="px-2 py-2 min-h-[40px] text-xs font-mono-num rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                >
                  <option value={0.8}>0.8x</option>
                  <option value={0.92}>0.9x</option>
                  <option value={1.0}>1.0x</option>
                  <option value={1.2}>1.2x</option>
                </select>

                <select
                  aria-label="Subtitle and tutor language"
                  value={preferredLanguage}
                  onChange={(e) => {
                    const nextLang = e.target.value as 'en-IN' | 'ml-IN' | 'hi-IN' | 'en-ml';
                    onChangeLanguage(nextLang);
                    if (effectiveSoundOn) {
                      speakSlideNow(currentBlock, { langOverride: nextLang });
                    }
                  }}
                  className="px-2.5 py-2 min-h-[40px] text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                >
                  <option value="en-IN">English (IN)</option>
                  <option value="en-ml">English + മലയാളം</option>
                  <option value="ml-IN">മലയാളം</option>
                  <option value="hi-IN">हिन्दी</option>
                </select>
              </div>
            </div>

            {/* Honest Teacher Voice Status Strip */}
            <div
              className={`rounded-lg border px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs ${
                !voiceEnabled
                  ? 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300'
                  : audioState.muted
                    ? 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
                    : audioState.audioError || audioState.fallbackMode === 'visual_timer'
                      ? 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
                      : !voiceSupport.hasNativeVoice
                        ? 'border-sky-200 dark:border-sky-900 bg-sky-50/70 dark:bg-sky-950/30 text-sky-900 dark:text-sky-200'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 text-slate-600 dark:text-slate-300'
              }`}
            >
              <div className="flex items-start gap-2 min-w-0 flex-1">
                {!voiceEnabled || audioState.muted ? (
                  <VolumeX className="h-4 w-4 shrink-0 mt-0.5" />
                ) : audioState.audioError || audioState.fallbackMode === 'visual_timer' ? (
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                ) : (
                  <Volume2 className="h-4 w-4 shrink-0 mt-0.5 text-sky-600 dark:text-sky-400" />
                )}
                <span className="leading-snug">
                  {!voiceEnabled
                    ? 'Teacher voice is turned off in Settings by your supervisor.'
                    : audioState.muted
                      ? 'Global audio is muted. Tap Unmute & Read to hear Ms. Ananya.'
                      : audioState.audioError
                        ? audioState.audioError
                        : audioState.fallbackMode === 'visual_timer' && audioState.availableVoiceCount === 0
                          ? 'No speech voices are detected on this device yet. Showing visual subtitles.'
                          : isClassroomSpeaking && audioState.speechStarted
                            ? `Speaking aloud · ${audioState.voiceName || `System ${speechLang} voice`}`
                            : !voiceSupport.hasNativeVoice
                              ? `No native ${speechLang} voice installed on this device — browser may use a default voice.`
                              : `Voice ready · ${voiceSupport.voiceName || speechLang}`}
                </span>
              </div>
              {voiceEnabled && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setVoiceGuideOpen(true)}
                    className="px-2.5 py-1 min-h-[32px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151C30] text-[11px] font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Voice Guide
                  </button>
                  <button
                    type="button"
                    onClick={handleTestVoice}
                    className="px-2.5 py-1 min-h-[32px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151C30] text-[11px] font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Test Voice
                  </button>
                </div>
              )}
            </div>

            <VoicePickerGuide
              open={voiceGuideOpen}
              initialLang={speechLang}
              onClose={() => setVoiceGuideOpen(false)}
            />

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
            {lesson.recommendedScene3dId && (
              <button
                type="button"
                onClick={() => onOpenLab(lesson.recommendedScene3dId!)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-800 dark:text-slate-200 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Box className="h-3.5 w-3.5" />
                Open {lesson.recommendedScene3dLabel || '3D Lab'}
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
              isSpeaking={isClassroomSpeaking}
              languageLabel={preferredLanguage === 'ml-IN' ? 'മലയാളം' : preferredLanguage === 'hi-IN' ? 'हिन्दी' : 'en-IN'}
              teacherVoiceName={teacherVoiceName || ''}
              reducedMotion={reducedMotion}
            />

            {/* Ask Your Teacher Panel */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Ask Ms. Ananya
                </h3>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {latestTeacherData?.source_mode === 'textbook_offline' ? (
                    <BookOpen className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
                  )}
                  <span className="whitespace-nowrap">{activeTeacherModeLabel}</span>
                </span>
              </div>

              {aiChatEnabled && latestTeacherData?.source_mode === 'textbook_offline' && (
                <div className="rounded-lg bg-amber-50/80 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200 flex items-start justify-between gap-2">
                  <div className="flex items-start gap-1.5 min-w-0">
                    <BookOpen className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-700 dark:text-amber-300" />
                    <span className="leading-snug">
                      {latestTeacherData.fallback_reason ||
                        'Using free built-in SCERT Textbook Teacher while live Gemini Flash is unavailable.'}
                    </span>
                  </div>
                  {lastQuestionMeta && (
                    <button
                      type="button"
                      disabled={asking}
                      onClick={() => handleAsk(lastQuestionMeta.text, lastQuestionMeta.mode, true)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-amber-900 dark:text-amber-200 font-semibold text-[10px] hover:bg-amber-100 dark:hover:bg-amber-900/50 cursor-pointer shrink-0 disabled:opacity-50"
                    >
                      <RefreshCw className={`h-3 w-3 ${asking ? 'animate-spin' : ''}`} />
                      Retry Live
                    </button>
                  )}
                </div>
              )}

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
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="font-semibold text-[11px] text-slate-500 dark:text-slate-400 min-w-0 truncate">
                              {item.role === 'student' ? 'You' : item.data?.title || 'Ms. Ananya'}
                            </span>
                            {item.role === 'teacher' && (
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                                  {item.data?.source_mode === 'textbook_offline'
                                    ? 'Free Offline'
                                    : item.data?.source_mode === 'free_ai_live'
                                      ? 'Free AI'
                                      : item.data?.source_mode === 'gemini_live'
                                        ? 'Live AI'
                                        : ''}
                                </span>
                                {voiceEnabled && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const txt = item.data?.spoken_text || item.text;
                                      const lang: 'en-IN' | 'ml-IN' | 'hi-IN' =
                                        /[\u0D00-\u0D7F]/.test(txt)
                                          ? 'ml-IN'
                                          : /[\u0900-\u097F]/.test(txt)
                                            ? 'hi-IN'
                                            : item.data?.language === 'ml-IN'
                                              ? 'ml-IN'
                                              : item.data?.language === 'hi-IN'
                                                ? 'hi-IN'
                                                : speechLang;
                                      speakText(txt, { unmute: true, lang });
                                    }}
                                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-indigo-200 dark:border-indigo-800 text-[10px] font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 cursor-pointer shrink-0"
                                  >
                                    <Volume2 className="h-3 w-3" />
                                    Listen
                                  </button>
                                )}
                              </div>
                            )}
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
                    <div className="rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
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
                      if (effectiveSoundOn) {
                        speakSlideNow(blk);
                      } else {
                        lastSpokenBlockRef.current = '';
                      }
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
