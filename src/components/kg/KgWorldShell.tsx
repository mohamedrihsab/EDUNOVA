import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Lock,
  Music,
  Palette,
  Star,
} from 'lucide-react';
import { KG_STICKERS, KG_WEEKLY_PLAY_PLAN } from '../../data/kgCurriculum';
import { KG_ASSETS, STORYBOOK_ASSETS } from '../../data/storybookAssets';
import { audioGuide } from '../../services/audioGuideService';
import { soundEffects } from '../../services/soundEffectsService';
import { saveArtworkToGallery } from '../../services/class1RewardsStore';
import { GrownUpsDrawer } from '../kids/GrownUpsDrawer';
import { PipMascot } from '../kids/PipMascot';
import { VoicePickerGuide } from '../VoicePickerGuide';
import { KgEnglishCorner, type EngMode } from './KgEnglishCorner';
import { KgFunMaterials } from './KgFunMaterials';
import { KgMalayalamCorner } from './KgMalayalamCorner';
import { KgMathsPlayground } from './KgMathsPlayground';
import type { StudentProfile, UserRole } from '../../types/edunova';

type KgTab = 'home' | 'english' | 'malayalam' | 'maths' | 'fun';

interface KgWorldShellProps {
  student: StudentProfile;
  students: StudentProfile[];
  onSelectStudent: (id: string) => void;
  onEarnStars: (count: number) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  isSignedIn: boolean;
  onSwitchRole: (role: UserRole) => void;
  onOpenSignIn: () => void;
  onSignOut: () => void;
}

const KG_NAV_TABS: { id: Exclude<KgTab, 'home'>; label: string; emoji: string; activeBg: string }[] = [
  { id: 'english', label: 'English', emoji: '🔤', activeBg: 'bg-emerald-500 border-emerald-600 text-white shadow-[0_3px_0_#047857]' },
  { id: 'malayalam', label: 'മലയാളം', emoji: '🌺', activeBg: 'bg-teal-500 border-teal-600 text-white shadow-[0_3px_0_#0F766E]' },
  { id: 'maths', label: 'Maths', emoji: '🥭', activeBg: 'bg-amber-400 border-amber-500 text-amber-950 shadow-[0_3px_0_#D97706]' },
  { id: 'fun', label: 'Fun Toys', emoji: '🎶', activeBg: 'bg-pink-500 border-pink-600 text-white shadow-[0_3px_0_#BE185D]' },
];

/**
 * Dedicated Syllabus-Free Kindergarten (KG) World Shell (ages 3–5).
 * Pure early-childhood play across English, Malayalam, Maths, Real Audio Rhymes,
 * Stickers, and Fun Sensory Materials.
 */
export const KgWorldShell: React.FC<KgWorldShellProps> = ({
  student,
  students,
  onSelectStudent,
  onEarnStars,
  darkMode,
  onToggleDarkMode,
  isSignedIn,
  onSwitchRole,
  onOpenSignIn,
  onSignOut,
}) => {
  const [tab, setTab] = useState<KgTab>('home');
  const [engInitialMode, setEngInitialMode] = useState<EngMode>('abc');
  const [engKey, setEngKey] = useState(0);
  const [grownUpsOpen, setGrownUpsOpen] = useState(false);
  const [voiceGuideOpen, setVoiceGuideOpen] = useState(false);
  const [starsEarnedLocal, setStarsEarnedLocal] = useState(0);

  const totalStars = Math.max(starsEarnedLocal, Math.round(student.points / 15));

  const earnStar = (count = 1) => {
    setStarsEarnedLocal((s) => s + count);
    onEarnStars(count);
  };

  const openTab = (next: KgTab, spokenGreeting?: string, nextEngMode?: EngMode) => {
    soundEffects.playWhoosh();
    audioGuide.stop();
    if (next === 'english') {
      setEngInitialMode(nextEngMode || 'abc');
      setEngKey((k) => k + 1);
    }
    setTab(next);
    if (spokenGreeting) {
      audioGuide.unlock();
      audioGuide.speak(spokenGreeting, 'en-IN', { id: `kg-nav-${next}`, unmute: true });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const parentPlanGuide = (
    <div className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-4 space-y-3">
      <div className="flex items-center gap-2 text-sm font-bold text-amber-950 dark:text-amber-200">
        <Calendar className="h-4 w-4 text-amber-600" />
        Gentle Weekly KG Play Plan (No Syllabus)
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-300">
        15–20 minutes of joyful parent-child play each day across English, Malayalam, Maths, Rhymes, and Art.
      </p>
      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
        {KG_WEEKLY_PLAY_PLAN.map((row) => (
          <div
            key={row.day}
            className="rounded-xl bg-white dark:bg-[#1A233A] border border-amber-200/70 dark:border-slate-700 p-2.5 text-xs space-y-1"
          >
            <div className="font-bold text-slate-900 dark:text-white">{row.day}</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-0.5 text-slate-600 dark:text-slate-300">
              <span><strong>EN:</strong> {row.english}</span>
              <span><strong>ML:</strong> {row.malayalam}</span>
              <span><strong>Math:</strong> {row.maths}</span>
              <span><strong>Fun:</strong> {row.fun}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh storybook-canvas text-[#172033] dark:text-[#F8FAFC] flex flex-col">
      {/* Compact Joyful KG Header */}
      <header className="no-print sticky top-0 z-30 h-[62px] bg-[#FFFDF7]/94 dark:bg-[#10172A]/94 backdrop-blur-md border-b-2 border-[#E8E2D5] dark:border-slate-800 px-3 sm:px-5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => openTab('home')}
          className="kid-press flex items-center gap-2.5 cursor-pointer shrink-0 min-w-0"
        >
          <img
            src={STORYBOOK_ASSETS.mascotPipOwl}
            alt="EduNova KG"
            className="h-10 w-10 rounded-full object-cover border-2 border-pink-300 bg-white shrink-0"
          />
          <div className="text-left min-w-0">
            <div className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-none truncate">
              {student.preferredName}
            </div>
            <div className="text-[11px] font-bold text-pink-600 dark:text-pink-300 leading-tight mt-0.5">
              KG Playroom
            </div>
          </div>
        </button>

        {/* Desktop 4 Big Tabs */}
        <nav aria-label="KG learning tabs" className="hidden md:flex items-center gap-2">
          {KG_NAV_TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openTab(item.id)}
                className={`kid-press inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-2xl border-2 font-display font-bold text-sm cursor-pointer whitespace-nowrap ${
                  active
                    ? item.activeBg
                    : 'bg-white dark:bg-[#1A233A] border-[#E8E2D5] dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-amber-50 dark:hover:bg-slate-800'
                }`}
              >
                <span aria-hidden="true">{item.emoji}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Stars + Grown-Ups */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-2xl bg-amber-100 dark:bg-amber-950/70 border-2 border-amber-300 dark:border-amber-700 font-display font-bold text-sm text-amber-950 dark:text-amber-200 tabular-nums">
            <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
            <span>{totalStars}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEffects.playTap();
              setGrownUpsOpen(true);
            }}
            aria-label="Open Grown-Ups Corner"
            className="kid-press inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-2xl bg-white dark:bg-[#1A233A] border-2 border-[#E8E2D5] dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">Grown-Ups</span>
          </button>
        </div>
      </header>

      {/* Main KG Viewport */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 pt-5 pb-28 md:pb-16 space-y-5">
        {tab !== 'home' && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => openTab('home')}
              className="kid-press inline-flex items-center gap-2 min-h-[48px] px-4 rounded-2xl bg-white dark:bg-[#1A233A] border-2 border-[#E8E2D5] dark:border-slate-700 font-display font-bold text-sm text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Playroom
            </button>
          </div>
        )}

        {tab === 'home' && (
          <div className="space-y-6 animate-fade-up">
            {/* Magical Sunny KG Playroom Hero */}
            <section className="relative overflow-hidden rounded-3xl border-2 border-[#E8E2D5] dark:border-slate-700 shadow-[0_6px_0_#E5DEC9] dark:shadow-[0_6px_0_#0B1120] bg-amber-50 dark:bg-[#1A233A]">
              <img
                src={KG_ASSETS.sunnyPlayroom}
                alt="Sunny Kindergarten Rainbow Playroom"
                className="absolute inset-0 h-full w-full object-cover opacity-90 dark:opacity-35"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#FFFDF7]/95 via-[#FFFDF7]/82 to-[#FFFDF7]/25 dark:from-[#10172A]/95 dark:via-[#10172A]/80 dark:to-[#10172A]/40" />

              <div className="relative z-10 p-5 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
                <PipMascot
                  size="lg"
                  message={`Hello little ${student.preferredName}! Ready to sing, play, and giggle?`}
                />
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => openTab('english', 'Let us sing nursery rhymes!', 'rhymes')}
                    className="kid-press min-h-[56px] px-6 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-display font-bold text-base shadow-[0_4px_0_#D97706] inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Music className="h-5 w-5" /> 110 Rhymes!
                  </button>
                  <button
                    type="button"
                    onClick={() => openTab('fun', 'Let us play fun music and pop bubbles!')}
                    className="kid-press min-h-[56px] px-6 rounded-2xl bg-pink-500 hover:bg-pink-400 text-white font-display font-bold text-base shadow-[0_4px_0_#BE185D] inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Palette className="h-5 w-5" /> 9 Fun Toys!
                  </button>
                </div>
              </div>
            </section>

            {/* 4 Giant Picture Worlds */}
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                {
                  id: 'english' as KgTab,
                  title: 'English Garden',
                  subtitle: 'A–Z · 72 Words · 110 Rhymes · Rhyme Match · Action Play · Story Maker',
                  img: KG_ASSETS.englishAbc,
                  border: 'border-emerald-300 dark:border-emerald-700 shadow-[0_6px_0_#6EE7B7] dark:shadow-[0_6px_0_#064E3B]',
                  badge: 'text-emerald-700 dark:text-emerald-300',
                  speak: 'English Garden! Learn A B C, seventy-two words, one hundred and ten rhymes, and fun games!',
                },
                {
                  id: 'malayalam' as KgTab,
                  title: 'മലയാളം കളിക്കളം',
                  subtitle: 'അ ആ ഇ · 76 Words · 8 കുട്ടിപ്പാട്ട് · Match · Trace അ–ഉ · Greetings',
                  img: KG_ASSETS.malayalamKerala,
                  border: 'border-teal-300 dark:border-teal-700 shadow-[0_6px_0_#5EEAD4] dark:shadow-[0_6px_0_#115E59]',
                  badge: 'text-teal-700 dark:text-teal-300',
                  speak: 'Malayalam! Learn Kerala letters, seventy-six words, eight mini songs, and tracing!',
                },
                {
                  id: 'maths' as KgTab,
                  title: 'Maths Playground',
                  subtitle: 'Count 1–10 · Shapes · Colors · Sort Game · Trace 1–5 · Days & Time',
                  img: KG_ASSETS.mathsToys,
                  border: 'border-amber-300 dark:border-amber-700 shadow-[0_6px_0_#FCD34D] dark:shadow-[0_6px_0_#78350F]',
                  badge: 'text-amber-700 dark:text-amber-300',
                  speak: 'Maths Playground! Count mangoes, sort baskets, trace numbers, and hunt shapes!',
                },
                {
                  id: 'fun' as KgTab,
                  title: 'Fun Toys & Games',
                  subtitle: 'Music · Bubbles · Art · Pairs · Pop-Up · Dress Pip · Stickers · Freeze Dance',
                  img: KG_ASSETS.funCorner,
                  border: 'border-pink-300 dark:border-pink-700 shadow-[0_6px_0_#F9A8D4] dark:shadow-[0_6px_0_#831843]',
                  badge: 'text-pink-700 dark:text-pink-300',
                  speak: 'Fun Toys! Play the band, pop bubbles, build sticker scenes, and play freeze dance!',
                },
              ].map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => openTab(card.id, card.speak)}
                  className={`kid-press group overflow-hidden text-left rounded-3xl border-2 bg-white dark:bg-[#1A233A] cursor-pointer flex flex-col ${card.border}`}
                >
                  <div className="h-48 sm:h-52 w-full overflow-hidden bg-slate-100">
                    <img
                      src={card.img}
                      alt={card.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5 sm:p-6 space-y-1">
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-tight">
                      {card.title}
                    </h2>
                    <p className={`text-sm font-semibold ${card.badge}`}>
                      {card.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </section>

            {/* My KG Sticker Shelf */}
            <section className="kid-card p-5 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
                  My Sticker Shelf
                </h3>
                <span className="text-xs font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                  {totalStars} stars collected!
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {KG_STICKERS.map((st) => {
                  const unlocked = totalStars >= st.starsNeeded;
                  return (
                    <div
                      key={st.id}
                      className={`rounded-2xl border-2 p-3 flex flex-col items-center text-center gap-1 transition-all ${
                        unlocked
                          ? `${st.bg} dark:bg-slate-800 dark:border-amber-600 shadow-sm`
                          : 'bg-slate-50 dark:bg-slate-900/50 border-dashed border-slate-300 dark:border-slate-700 opacity-55'
                      }`}
                    >
                      <span className={`text-3xl ${unlocked ? '' : 'grayscale'}`} aria-hidden="true">
                        {st.emoji}
                      </span>
                      <span className="font-display text-xs font-bold text-slate-900 dark:text-white leading-tight">
                        {st.label}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                        {unlocked ? 'Earned!' : `${st.starsNeeded} ⭐`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {tab === 'english' && (
          <KgEnglishCorner
            key={engKey}
            initialMode={engInitialMode}
            onEarnStar={earnStar}
          />
        )}
        {tab === 'malayalam' && <KgMalayalamCorner onEarnStar={earnStar} />}
        {tab === 'maths' && <KgMathsPlayground onEarnStar={earnStar} />}
        {tab === 'fun' && (
          <KgFunMaterials
            studentId={student.id}
            onEarnStar={earnStar}
            onSaveArt={(url) => {
              saveArtworkToGallery(student.id, 'kg-art', 'My KG Drawing', url);
            }}
          />
        )}
      </main>

      {/* Mobile Bottom Nav — 4 Giant KG Tabs */}
      <nav
        aria-label="KG mobile navigation"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFDF7]/96 dark:bg-[#10172A]/96 backdrop-blur-md border-t-2 border-[#E8E2D5] dark:border-slate-800 grid grid-cols-4 gap-1 px-2 pt-1.5 pb-[calc(0.45rem+env(safe-area-inset-bottom))]"
      >
        {KG_NAV_TABS.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => openTab(item.id)}
              className={`min-h-[56px] min-w-0 flex flex-col items-center justify-center gap-0.5 rounded-2xl border-2 cursor-pointer transition-colors ${
                active
                  ? item.activeBg
                  : 'border-transparent text-slate-700 dark:text-slate-300'
              }`}
            >
              <span className="text-xl leading-none" aria-hidden="true">{item.emoji}</span>
              <span className="font-display text-[11px] font-bold leading-tight truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Grown-Ups Drawer — includes Weekly KG Play Plan! */}
      <GrownUpsDrawer
        open={grownUpsOpen}
        onClose={() => setGrownUpsOpen(false)}
        student={student}
        students={students}
        onSelectStudent={onSelectStudent}
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
        onOpenVoiceGuide={() => setVoiceGuideOpen(true)}
        onOpenNotes={() => setGrownUpsOpen(false)}
        onOpenLab3D={() => setGrownUpsOpen(false)}
        onOpenProgress={() => setGrownUpsOpen(false)}
        onOpenSettings={() => setGrownUpsOpen(false)}
        onOpenSignIn={onOpenSignIn}
        onSwitchRole={onSwitchRole}
        onSignOut={onSignOut}
        isSignedIn={isSignedIn}
        activeChapterGuide={parentPlanGuide}
      />

      <VoicePickerGuide open={voiceGuideOpen} onClose={() => setVoiceGuideOpen(false)} />
    </div>
  );
};
