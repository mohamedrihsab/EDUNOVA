import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Box,
  CheckCircle2,
  FileText,
  Headphones,
  Lock,
  LogOut,
  Moon,
  Music,
  ShieldCheck,
  Sparkles,
  Sun,
  UserCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { audioGuide } from '../../services/audioGuideService';
import { soundEffects } from '../../services/soundEffectsService';
import { isIndianEnglishVoice } from '../../utils/speechNormalizer';
import type { StudentProfile, UserRole } from '../../types/edunova';

interface GrownUpsDrawerProps {
  open: boolean;
  onClose: () => void;
  student: StudentProfile;
  students: StudentProfile[];
  onSelectStudent: (id: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenVoiceGuide: () => void;
  onOpenNotes: () => void;
  onOpenLab3D: () => void;
  onOpenProgress: () => void;
  onOpenSettings: () => void;
  onOpenSignIn: () => void;
  onSwitchRole: (role: UserRole) => void;
  onSignOut?: () => void;
  isSignedIn: boolean;
  activeChapterGuide?: React.ReactNode;
}

/**
 * Calm adult corner keeping all technical voice-pack diagnostics, settings,
 * printable sheets, notes, 3D Lab, and portal switches safely away from young kids.
 * Uses a simple randomized addition lock so children stay inside their storybook world.
 */
export const GrownUpsDrawer: React.FC<GrownUpsDrawerProps> = ({
  open,
  onClose,
  student,
  students,
  onSelectStudent,
  darkMode,
  onToggleDarkMode,
  onOpenVoiceGuide,
  onOpenNotes,
  onOpenLab3D,
  onOpenProgress,
  onOpenSettings,
  onOpenSignIn,
  onSwitchRole,
  onSignOut,
  isSignedIn,
  activeChapterGuide,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [answer, setAnswer] = useState('');
  const [wrongMsg, setWrongMsg] = useState(false);
  const [voiceMuted, setVoiceMuted] = useState(() => audioGuide.getState().muted);
  const [chimesOn, setChimesOn] = useState(() => soundEffects.isEnabled());

  const mathCheck = useMemo(() => {
    const a = 6 + Math.floor(Math.random() * 6);
    const b = 4 + Math.floor(Math.random() * 5);
    return { a, b, sum: a + b };
    // Regenerate each time drawer opens while locked
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const closeAndRelock = () => {
    setUnlocked(false);
    setAnswer('');
    setWrongMsg(false);
    onClose();
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(answer.trim()) === mathCheck.sum) {
      soundEffects.playCorrect();
      setUnlocked(true);
      setWrongMsg(false);
    } else {
      soundEffects.playTryAgain();
      setWrongMsg(true);
    }
  };

  const enSupport = audioGuide.getVoiceSupport('en-IN');
  const installedVoices = audioGuide.listInstalledVoices('en-IN');
  const activeVoice = installedVoices.find((v) => v.name === enSupport.voiceName) || null;
  const isTrueIndian = activeVoice ? isIndianEnglishVoice(activeVoice) : enSupport.hasNativeVoice;

  const toggleVoiceMute = () => {
    const nextMuted = !voiceMuted;
    audioGuide.setMuted(nextMuted);
    setVoiceMuted(nextMuted);
    if (!nextMuted) soundEffects.playTap();
  };

  const toggleChimes = () => {
    const next = soundEffects.toggle();
    setChimesOn(next);
  };

  const runVoiceTest = () => {
    audioGuide.testVoice('en-IN', `Hello! EduNova voice test for ${student.preferredName}.`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Grown-Ups Corner"
    >
      <div className="w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFFDF7] dark:bg-[#151C30] border-2 border-[#E8E2D5] dark:border-slate-700 shadow-2xl animate-modal-pop">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 bg-[#FFFDF7]/95 dark:bg-[#151C30]/95 backdrop-blur-md border-b border-[#E8E2D5] dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-10 w-10 rounded-2xl bg-slate-900 dark:bg-sky-600 text-white flex items-center justify-center shrink-0">
              <Lock className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white truncate">
                Grown-Ups Corner
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Voice setup, reports, worksheets &amp; parent tools
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAndRelock}
            aria-label="Close Grown-Ups corner"
            className="h-10 w-10 rounded-xl flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Parent Gate */}
        {!unlocked ? (
          <form onSubmit={handleUnlockSubmit} className="p-6 space-y-5 text-center">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Quick check for parents &amp; teachers
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                What is <strong className="tabular-nums">{mathCheck.a} + {mathCheck.b}</strong>?
              </p>
            </div>
            <input
              type="number"
              inputMode="numeric"
              value={answer}
              onChange={(e) => {
                setAnswer(e.target.value);
                setWrongMsg(false);
              }}
              placeholder="Type answer"
              autoFocus
              className="mx-auto block w-40 px-4 py-3 text-center font-display text-xl font-bold rounded-2xl border-2 border-[#E8E2D5] dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:border-sky-500 outline-none"
            />
            {wrongMsg && (
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                Not quite — please try again.
              </p>
            )}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={closeAndRelock}
                className="min-h-[48px] px-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Back to Story
              </button>
              <button
                type="submit"
                className="min-h-[48px] px-6 rounded-2xl bg-slate-900 dark:bg-sky-500 text-white text-sm font-bold cursor-pointer hover:opacity-95"
              >
                Unlock Grown-Ups
              </button>
            </div>
          </form>
        ) : (
          <div className="p-5 space-y-5">
            {/* Sound & Voice Setup */}
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1A233A] p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <Headphones className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                  Sound &amp; Voice Setup
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                    isTrueIndian
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-amber-700 dark:text-amber-300'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {isTrueIndian
                    ? 'Indian English active'
                    : enSupport.availableCount > 0
                      ? 'Best available voice active'
                      : 'Chimes + visual mode'}
                </span>
              </div>

              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-[11px] text-emerald-900 dark:text-emerald-200 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>Built-in HD Voices Active:</strong> 160+ natural Indian English &amp; Malayalam clips play directly inside the app (no TTS needed for core words, letters, numbers &amp; praise).
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => audioGuide.playPraise('en-IN')}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                  >
                    Test EN
                  </button>
                  <button
                    type="button"
                    onClick={() => audioGuide.playPraise('ml-IN')}
                    className="px-2.5 py-1 rounded-lg bg-teal-600 text-white font-bold cursor-pointer"
                  >
                    Test ML
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={toggleVoiceMute}
                  className={`min-h-[48px] flex items-center justify-center gap-2 rounded-xl border text-xs font-bold cursor-pointer ${
                    !voiceMuted
                      ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-300 dark:border-sky-800 text-sky-900 dark:text-sky-200'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {voiceMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  {voiceMuted ? 'Voice Off' : 'Voice On'}
                </button>
                <button
                  type="button"
                  onClick={toggleChimes}
                  className={`min-h-[48px] flex items-center justify-center gap-2 rounded-xl border text-xs font-bold cursor-pointer ${
                    chimesOn
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Music className="h-4 w-4" />
                  {chimesOn ? 'Fun Chimes On' : 'Fun Chimes Off'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={runVoiceTest}
                  className="min-h-[42px] px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
                >
                  Test Voice
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeAndRelock();
                    onOpenVoiceGuide();
                  }}
                  className="min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Install Indian English Voice Guide
                </button>
              </div>
              {enSupport.voiceName && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Current device voice: <span className="font-semibold text-slate-700 dark:text-slate-300">{enSupport.voiceName}</span>
                </p>
              )}
            </section>

            {/* Optional Current Chapter Companion Guide */}
            {activeChapterGuide && (
              <section className="space-y-2">{activeChapterGuide}</section>
            )}

            {/* Switch Child Profile */}
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1A233A] p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <UserCheck className="h-4 w-4 text-amber-500" />
                Switch Learner
              </div>
              <div className="flex flex-wrap gap-2">
                {students.map((s) => {
                  const active = s.id === student.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        soundEffects.playTap();
                        onSelectStudent(s.id);
                        closeAndRelock();
                      }}
                      className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-bold cursor-pointer ${
                        active
                          ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-400 text-amber-950 dark:text-amber-200'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {s.preferredName} ({s.grade === 0 ? 'KG' : `Class ${s.grade}`})
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Parent Tools Grid */}
            <section className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  closeAndRelock();
                  onOpenProgress();
                }}
                className="min-h-[56px] p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1A233A] flex flex-col items-start gap-1 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 cursor-pointer"
              >
                <BarChart3 className="h-4 w-4 text-emerald-600" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">Progress Report</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  closeAndRelock();
                  onOpenNotes();
                }}
                className="min-h-[56px] p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1A233A] flex flex-col items-start gap-1 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 cursor-pointer"
              >
                <FileText className="h-4 w-4 text-indigo-600" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">My Notes</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  closeAndRelock();
                  onOpenLab3D();
                }}
                className="min-h-[56px] p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1A233A] flex flex-col items-start gap-1 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 cursor-pointer"
              >
                <Box className="h-4 w-4 text-orange-500" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">3D Lab</span>
              </button>
              <button
                type="button"
                onClick={onToggleDarkMode}
                className="min-h-[56px] p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1A233A] flex flex-col items-start gap-1 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 cursor-pointer"
              >
                {darkMode ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-slate-700 dark:text-slate-300" />}
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  {darkMode ? 'Light Theme' : 'Dark Theme'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  closeAndRelock();
                  onOpenSettings();
                }}
                className="min-h-[56px] p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1A233A] flex flex-col items-start gap-1 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-violet-500" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">Settings</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  closeAndRelock();
                  onSwitchRole('supervisor');
                }}
                className="min-h-[56px] p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1A233A] flex flex-col items-start gap-1 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 cursor-pointer"
              >
                <BookOpen className="h-4 w-4 text-teal-600" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">Parent Portal</span>
              </button>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  closeAndRelock();
                  onOpenSignIn();
                }}
                className="min-h-[40px] px-3 rounded-xl text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Account &amp; Teacher Login
              </button>
              {isSignedIn && onSignOut && (
                <button
                  type="button"
                  onClick={() => {
                    closeAndRelock();
                    onSignOut();
                  }}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-xs font-bold text-rose-700 dark:text-rose-300 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
