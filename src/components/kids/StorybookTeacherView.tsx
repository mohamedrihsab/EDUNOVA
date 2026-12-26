import React, { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, Volume2 } from 'lucide-react';
import { STORYBOOK_ASSETS } from '../../data/storybookAssets';
import { askAiTutor } from '../../services/apiClient';
import { audioGuide } from '../../services/audioGuideService';
import { soundEffects } from '../../services/soundEffectsService';
import type { AudioLangCode } from '../../data/class1Canonical';
import { KidAudioStrip } from './KidAudioStrip';
import { PipMascot } from './PipMascot';

interface StorybookTeacherViewProps {
  studentName: string;
  grade: number;
  board?: string;
  activeTopic?: string;
  activeChapterId?: string;
}

interface TeacherMessage {
  id: string;
  role: 'kid' | 'teacher';
  text: string;
  spokenText?: string;
  lang: AudioLangCode;
}

const BIG_PROMPTS: { id: string; label: string; mode: string; lang: AudioLangCode; query: string; bg: string }[] = [
  {
    id: 'story',
    label: 'Tell a Story',
    mode: 'simple',
    lang: 'en-IN',
    query: 'Tell me a very short fun story to help me learn today!',
    bg: 'bg-amber-100 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-950 dark:text-amber-100 shadow-[0_3px_0_#FCD34D] dark:shadow-[0_3px_0_#78350F]',
  },
  {
    id: 'malayalam',
    label: 'മലയാളം',
    mode: 'malayalam',
    lang: 'ml-IN',
    query: 'Explain this very simply in Malayalam for a young child.',
    bg: 'bg-teal-100 dark:bg-teal-950/60 border-teal-300 dark:border-teal-700 text-teal-950 dark:text-teal-100 shadow-[0_3px_0_#5EEAD4] dark:shadow-[0_3px_0_#115E59]',
  },
  {
    id: 'hindi',
    label: 'हिन्दी',
    mode: 'hindi',
    lang: 'hi-IN',
    query: 'Explain this very simply in Hindi for a young child.',
    bg: 'bg-orange-100 dark:bg-orange-950/60 border-orange-300 dark:border-orange-700 text-orange-950 dark:text-orange-100 shadow-[0_3px_0_#FDBA74] dark:shadow-[0_3px_0_#9A3412]',
  },
  {
    id: 'riddle',
    label: 'Fun Riddle',
    mode: 'example',
    lang: 'en-IN',
    query: 'Ask me one easy playful riddle about numbers, animals, or stories!',
    bg: 'bg-emerald-100 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-950 dark:text-emerald-100 shadow-[0_3px_0_#6EE7B7] dark:shadow-[0_3px_0_#065F46]',
  },
  {
    id: 'recap',
    label: '3 Easy Tips',
    mode: 'summary',
    lang: 'en-IN',
    query: 'Give me 3 tiny easy things to remember for today!',
    bg: 'bg-sky-100 dark:bg-sky-950/60 border-sky-300 dark:border-sky-700 text-sky-950 dark:text-sky-100 shadow-[0_3px_0_#7DD3FC] dark:shadow-[0_3px_0_#0369A1]',
  },
];

function detectReplyLang(text: string, preferred: AudioLangCode): AudioLangCode {
  if (/[\u0D00-\u0D7F]/.test(text)) return 'ml-IN';
  if (/[\u0900-\u097F]/.test(text)) return 'hi-IN';
  if (/[\u0600-\u06FF]/.test(text)) return 'ar-SA';
  return preferred;
}

/**
 * Friendly, ultra-simple AI Teacher tab for Classes 1-4.
 * Uses ONE synchronized 3-control KidAudioStrip and big tappable question chips.
 * Zero duplicate dropdowns, zero soundOn mismatch, zero technical error banners.
 */
export const StorybookTeacherView: React.FC<StorybookTeacherViewProps> = ({
  studentName,
  grade,
  board = 'Kerala State SCERT',
  activeTopic = 'fun stories and numbers',
  activeChapterId,
}) => {
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [replyLang, setReplyLang] = useState<AudioLangCode>('en-IN');
  const [messages, setMessages] = useState<TeacherMessage[]>(() => [
    {
      id: 'welcome',
      role: 'teacher',
      text: `Hello ${studentName}! I am Ms. Ananya. Tap a colorful button below or type any question, and I will read the answer aloud to you!`,
      spokenText: `Hello ${studentName}! I am Ms. Ananya. Tap a button below or ask me anything!`,
      lang: 'en-IN',
    },
  ]);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, busy]);

  const latestTeacher = [...messages].reverse().find((m) => m.role === 'teacher') || messages[0];

  const ask = async (rawQuery: string, mode = 'simple', preferredLang: AudioLangCode = 'en-IN') => {
    const q = rawQuery.trim();
    if (!q || busy) return;
    soundEffects.playTap();
    audioGuide.unlock();

    const userMsg: TeacherMessage = {
      id: `kid-${Date.now()}`,
      role: 'kid',
      text: q,
      lang: preferredLang,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setBusy(true);

    const res = await askAiTutor({
      question: q,
      chapterId: activeChapterId,
      context: {
        board,
        grade,
        subject: 'Primary Learning',
        chapter: activeTopic,
        topic: activeTopic,
        currentSlideText: `Teaching ${studentName}, a friendly Class ${grade} child.`,
      },
      language: preferredLang === 'ar-SA' ? 'en-IN' : preferredLang,
      mode,
      history: messages.slice(-4).map((m) => ({
        role: m.role === 'kid' ? 'student' : 'teacher',
        text: m.text,
      })),
    });

    setBusy(false);

    if (!res.ok) {
      soundEffects.playTryAgain();
      const gentleText = `Let us try a simple idea together! Ask me to tell a story about ${activeTopic}.`;
      setMessages((prev) => [
        ...prev,
        {
          id: `t-${Date.now()}`,
          role: 'teacher',
          text: gentleText,
          spokenText: gentleText,
          lang: 'en-IN',
        },
      ]);
      return;
    }

    const detected = detectReplyLang(res.data.spoken_text || res.data.display_text, preferredLang);
    setReplyLang(detected);
    soundEffects.playCorrect();
    const replyMsg: TeacherMessage = {
      id: `t-${Date.now()}`,
      role: 'teacher',
      text: res.data.display_text,
      spokenText: res.data.spoken_text || res.data.display_text,
      lang: detected,
    };
    setMessages((prev) => [...prev, replyMsg]);

    audioGuide.speak(replyMsg.spokenText || replyMsg.text, detected, {
      id: 'storybook-teacher-latest',
      dir: detected === 'ar-SA' ? 'rtl' : 'ltr',
      unmute: true,
    });
  };

  return (
    <div className="space-y-5 animate-fade-up max-w-4xl mx-auto">
      {/* Warm Teacher Stage Card */}
      <section className="kid-card p-5 sm:p-6 bg-gradient-to-br from-violet-50 via-[#FFFDF7] to-sky-50 dark:from-violet-950/35 dark:via-[#1A233A] dark:to-sky-950/30 border-violet-200 dark:border-violet-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <img
              src={STORYBOOK_ASSETS.teacherAnanyaPortrait}
              alt="Ms. Ananya"
              className="h-16 w-16 sm:h-20 sm:w-20 rounded-3xl object-cover object-top border-3 border-white dark:border-slate-700 shadow-md shrink-0"
            />
            <div className="min-w-0">
              <div className="font-display text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                Your Friendly Teacher
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-tight">
                Ms. Ananya
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 truncate">
                Class {grade} Helper · Always free to ask!
              </p>
            </div>
          </div>

          <PipMascot size="sm" />
        </div>

        {/* ONE clean 3-Control KidAudioStrip synced to the latest answer */}
        <KidAudioStrip
          id="storybook-teacher-latest"
          text={latestTeacher.spokenText || latestTeacher.text}
          dir={replyLang === 'ar-SA' ? 'rtl' : 'ltr'}
          activeLang={replyLang}
          languages={[
            { code: 'en-IN', label: 'English' },
            { code: 'ml-IN', label: 'മലയാളം' },
            { code: 'hi-IN', label: 'हिन्दी' },
          ]}
          onLanguageChange={(next) => {
            setReplyLang(next);
            const prompt =
              next === 'ml-IN'
                ? 'Please explain this simply in Malayalam!'
                : next === 'hi-IN'
                  ? 'Please explain this simply in Hindi!'
                  : 'Please tell this simply in English!';
            void ask(prompt, next === 'ml-IN' ? 'malayalam' : next === 'hi-IN' ? 'hindi' : 'simple', next);
          }}
          listenLabel="Hear Answer"
        />
      </section>

      {/* Big Colorful Tap-to-Ask Chips */}
      <section className="flex flex-wrap gap-2.5">
        {BIG_PROMPTS.map((p) => (
          <button
            key={p.id}
            type="button"
            disabled={busy}
            onClick={() => void ask(p.query, p.mode, p.lang)}
            className={`kid-press min-h-[50px] px-5 rounded-2xl border-2 font-display font-bold text-sm sm:text-base cursor-pointer disabled:opacity-50 ${p.bg}`}
          >
            {p.label}
          </button>
        ))}
      </section>

      {/* Cozy Conversation Stream */}
      <section className="kid-card p-4 sm:p-6 space-y-4 max-h-[380px] overflow-y-auto">
        {messages.map((m) => {
          const isTeacher = m.role === 'teacher';
          return (
            <div
              key={m.id}
              className={`flex ${isTeacher ? 'justify-start' : 'justify-end'}`}
            >
              <div
                className={`max-w-[88%] sm:max-w-[78%] rounded-3xl px-5 py-3.5 text-base leading-relaxed ${
                  isTeacher
                    ? 'bg-sky-50 dark:bg-sky-950/45 border-2 border-sky-200 dark:border-sky-800 text-slate-900 dark:text-slate-100'
                    : 'bg-amber-400 text-amber-950 font-display font-semibold shadow-[0_3px_0_#D97706]'
                }`}
              >
                <p dir="auto" className="whitespace-pre-wrap">{m.text}</p>
                {isTeacher && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEffects.playTap();
                      audioGuide.speak(m.spokenText || m.text, m.lang, {
                        id: 'storybook-teacher-latest',
                        dir: m.lang === 'ar-SA' ? 'rtl' : 'ltr',
                        unmute: true,
                      });
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" /> Listen again
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {busy && (
          <div className="flex items-center gap-2 text-sm font-display font-semibold text-violet-600 dark:text-violet-300 px-2">
            <Sparkles className="h-4 w-4 animate-spin" />
            Ms. Ananya is thinking...
          </div>
        )}
        <div ref={scrollEndRef} />
      </section>

      {/* Big Friendly Ask Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask(input, 'simple', 'en-IN');
        }}
        className="flex items-center gap-2.5"
      >
        <input
          type="text"
          dir="auto"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask anything, ${studentName}...`}
          className="flex-1 min-w-0 min-h-[56px] px-5 rounded-2xl border-2 border-[#E8E2D5] dark:border-slate-700 bg-white dark:bg-[#1A233A] text-base font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 outline-none"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          aria-label="Ask teacher"
          className="kid-press h-[56px] px-6 rounded-2xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-white font-display font-bold text-base inline-flex items-center gap-2 shadow-[0_4px_0_#0284C7] cursor-pointer shrink-0"
        >
          <Send className="h-5 w-5" />
          <span className="hidden sm:inline">Ask</span>
        </button>
      </form>
    </div>
  );
};
