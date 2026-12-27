import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  GraduationCap,
  RefreshCw,
  Send,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type { CanonicalChapter, CanonicalSubject } from '../../data/class1Canonical';
import { askAiTutor } from '../../services/apiClient';
import { audioGuide } from '../../services/audioGuideService';
import type { TutorApiResponse } from '../../types/edunova';

interface Class1TeacherDrawerProps {
  open: boolean;
  onClose: () => void;
  chapter: CanonicalChapter;
  subject: CanonicalSubject;
  unitTitle?: string;
  onOpenInClassroom?: (chapterId: string) => void;
}

interface ChatEntry {
  role: 'student' | 'teacher';
  text: string;
  data?: TutorApiResponse;
}

const QUICK_PROMPTS: { label: string; mode: string; text: string }[] = [
  { label: 'Tell a story', mode: 'simple', text: 'Explain this with a very short, fun story for a Class 1 child!' },
  { label: 'In Malayalam', mode: 'malayalam', text: 'Please tell this very simply in Malayalam for a Class 1 child.' },
  { label: 'In Hindi', mode: 'hindi', text: 'Please explain this very simply in Hindi for a Class 1 child.' },
  { label: 'Mini game', mode: 'example', text: 'Ask me one easy playful riddle or mini game question about this lesson.' },
  { label: 'Help slowly', mode: 'hint', text: 'Help me remember this step by step using very easy words.' },
  { label: 'Quick recap', mode: 'summary', text: 'Give me 3 tiny points to remember from this Class 1 lesson.' },
];

function inferReplySpeechLang(text: string, modeOrLang?: string): 'en-IN' | 'ml-IN' | 'hi-IN' {
  if (/[\u0D00-\u0D7F]/.test(text)) return 'ml-IN';
  if (/[\u0900-\u097F]/.test(text)) return 'hi-IN';
  if (modeOrLang === 'malayalam' || modeOrLang === 'ml-IN') return 'ml-IN';
  if (modeOrLang === 'hindi' || modeOrLang === 'hi-IN') return 'hi-IN';
  return 'en-IN';
}

export const Class1TeacherDrawer: React.FC<Class1TeacherDrawerProps> = ({
  open,
  onClose,
  chapter,
  subject,
  unitTitle,
  onOpenInClassroom,
}) => {
  const [questionInput, setQuestionInput] = useState('');
  const [asking, setAsking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [history, setHistory] = useState<ChatEntry[]>([]);
  const [lastQuestionMeta, setLastQuestionMeta] = useState<{ text: string; mode: string } | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const audioId = `c1-chapter-teacher-${chapter.id}`;

  useEffect(() => {
    setHistory([]);
    setLastQuestionMeta(null);
    setErrorMsg(null);
    setQuestionInput('');
  }, [chapter.id]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      audioGuide.stop(audioId);
    }
  }, [open, audioId]);

  useEffect(() => {
    if (history.length > 0) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [history.length]);

  const latestTeacherData = useMemo(() => {
    for (let i = history.length - 1; i >= 0; i -= 1) {
      const entry = history[i];
      if (entry.role === 'teacher' && entry.data) return entry.data;
    }
    return undefined;
  }, [history]);

  const activeSourceLabel = latestTeacherData
    ? latestTeacherData.source_mode === 'textbook_offline'
      ? 'Textbook Teacher · Free Offline'
      : 'Gemini Flash · Live'
    : 'Gemini Flash · Free Textbook';

  const handleAsk = async (rawText: string, mode = 'explain', forceLive = false) => {
    const q = rawText.trim();
    if (!q || asking) return;
    setAsking(true);
    setErrorMsg(null);
    setLastQuestionMeta({ text: q, mode });
    if (!forceLive) {
      setHistory((prev) => [...prev, { role: 'student', text: q }]);
      setQuestionInput('');
    }

    const res = await askAiTutor({
      question: q,
      chapterId: chapter.id,
      forceLive,
      context: {
        board: 'Kerala State SCERT',
        grade: 1,
        subject: subject.name,
        chapter: chapter.title,
        topic: chapter.coreConcepts[0] || unitTitle || chapter.title,
        currentSlideText: chapter.summary || chapter.audioScriptEn,
      },
      language: mode === 'malayalam' ? 'ml-IN' : mode === 'hindi' ? 'hi-IN' : 'en-IN',
      mode,
      history: history.slice(-4).map((m) => ({ role: m.role, text: m.text })),
    });

    setAsking(false);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setHistory((prev) => [
      ...prev,
      { role: 'teacher', text: res.data.display_text, data: res.data },
    ]);

    audioGuide.unlock();
    const lang = inferReplySpeechLang(res.data.spoken_text, mode);
    audioGuide.speak(res.data.spoken_text, lang, {
      id: audioId,
      unmute: true,
    });
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Ask Ms. Ananya about ${chapter.title}`}
      className="fixed inset-0 z-50 flex items-end sm:items-stretch justify-end bg-slate-950/50 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-md max-h-[90vh] sm:max-h-full h-[85vh] sm:h-full bg-white dark:bg-[#0F172A] border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-slate-800 rounded-t-2xl sm:rounded-none shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0 space-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
              <GraduationCap className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              Ask Ms. Ananya
            </div>
            <div dir={chapter.dir} className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {subject.name} · {chapter.title}
            </div>
            <div className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 pt-0.5">
              {latestTeacherData?.source_mode === 'textbook_offline' ? (
                <BookOpen className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
              )}
              {activeSourceLabel}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Ask Teacher drawer"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Open in Full AI Classroom shortcut */}
        {onOpenInClassroom && (
          <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between gap-2 shrink-0">
            <span className="text-[11px] text-slate-600 dark:text-slate-300">
              Want the full animated blackboard lesson?
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenInClassroom(chapter.id);
              }}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <GraduationCap className="h-3.5 w-3.5" />
              Open AI Classroom
            </button>
          </div>
        )}

        {/* Quick prompts */}
        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800/80 shrink-0">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp.label}
                type="button"
                disabled={asking}
                onClick={() => handleAsk(qp.text, qp.mode)}
                className="min-h-[34px] px-2.5 py-1 text-[11px] font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-700 dark:text-slate-200 hover:bg-indigo-50 hover:border-indigo-300 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer disabled:opacity-50"
              >
                {qp.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Chat Thread */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {latestTeacherData?.source_mode === 'textbook_offline' && (
            <div className="rounded-lg bg-amber-50/85 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200 flex items-start justify-between gap-2">
              <div className="flex items-start gap-1.5 min-w-0">
                <BookOpen className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-700 dark:text-amber-300" />
                <span className="leading-snug">
                  {latestTeacherData.fallback_reason ||
                    'Using the free built-in Textbook Teacher grounded in this SCERT chapter.'}
                </span>
              </div>
              {lastQuestionMeta && (
                <button
                  type="button"
                  disabled={asking}
                  onClick={() => handleAsk(lastQuestionMeta.text, lastQuestionMeta.mode, true)}
                  className="inline-flex items-center gap-1 min-h-[28px] px-2 py-0.5 rounded-md border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-amber-900 dark:text-amber-200 font-semibold text-[10px] hover:bg-amber-100 dark:hover:bg-amber-900/50 cursor-pointer shrink-0 disabled:opacity-50"
                >
                  <RefreshCw className={`h-3 w-3 ${asking ? 'animate-spin' : ''}`} />
                  Retry Live
                </button>
              )}
            </div>
          )}

          {history.length === 0 ? (
            <div className="py-6 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Ask anything about &ldquo;{chapter.title}&rdquo;
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto leading-relaxed">
                Tap a quick button above or type your own question below. Answers are grounded in your SCERT Class 1 textbook and read aloud in Indian English.
              </p>
            </div>
          ) : (
            history.map((item, idx) => (
              <div
                key={idx}
                className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  item.role === 'student'
                    ? 'bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 ml-6'
                    : 'bg-indigo-50/80 dark:bg-indigo-950/40 text-slate-900 dark:text-slate-100 border border-indigo-100 dark:border-indigo-900/60 mr-2'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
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
                      <button
                        type="button"
                        onClick={() => {
                          const txt = item.data?.spoken_text || item.text;
                          audioGuide.unlock();
                          audioGuide.speak(txt, inferReplySpeechLang(txt, item.data?.language), {
                            id: audioId,
                            unmute: true,
                          });
                        }}
                        className="inline-flex items-center gap-1 min-h-[28px] px-2 py-0.5 rounded-md border border-indigo-200 dark:border-indigo-800 text-[10px] font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 cursor-pointer shrink-0"
                      >
                        <Volume2 className="h-3 w-3" />
                        Listen
                      </button>
                    </div>
                  )}
                </div>
                <p dir={/[\u0600-\u06FF]/.test(item.text) ? 'rtl' : 'ltr'}>{item.text}</p>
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
            ))
          )}

          {errorMsg && (
            <div className="rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Question Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk(questionInput);
          }}
          className="px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={questionInput}
            onChange={(e) => setQuestionInput(e.target.value)}
            placeholder="Ask a doubt about this chapter..."
            className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={asking || !questionInput.trim()}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 text-sm font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 cursor-pointer shrink-0"
          >
            <Send className="h-4 w-4" />
            {asking ? '...' : 'Ask'}
          </button>
        </form>
      </div>
    </div>
  );
};
