import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Play,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  getSubjectWorldImage,
  getSubjectWorldStyle,
  KG_ASSETS,
  STORYBOOK_ASSETS,
} from '../../data/storybookAssets';
import type { PrimaryStoryChapter } from '../../data/class4Starter';
import { soundEffects } from '../../services/soundEffectsService';
import { audioGuide } from '../../services/audioGuideService';
import { PipMascot } from './PipMascot';

export interface StorybookSubjectWorld {
  id: string;
  label: string;
  chapters: PrimaryStoryChapter[];
}

interface StorybookKidsHomeProps {
  studentName: string;
  grade: number;
  worlds: StorybookSubjectWorld[];
  totalStars: number;
  onOpenChapter: (chapter: PrimaryStoryChapter) => void;
  onOpenPlayTab: () => void;
  onOpenRhymesTab?: () => void;
  onOpenTeacherTab: () => void;
}

/**
 * Bright warm storybook home shared by ALL young learners (Classes 1-4).
 * Replaces dense SaaS dashboards, search boxes, and technical jargon with:
 * - Waving Pip mascot greeting
 * - One giant "Keep Going" hero button
 * - Illustrated Subject World picture cards
 * - Stepping-stone Story Path inside each world
 */
export const StorybookKidsHome: React.FC<StorybookKidsHomeProps> = ({
  studentName,
  grade,
  worlds,
  totalStars,
  onOpenChapter,
  onOpenPlayTab,
  onOpenRhymesTab,
  onOpenTeacherTab,
}) => {
  const [activeWorldId, setActiveWorldId] = useState<string | null>(null);

  const allChapters = useMemo(
    () => worlds.flatMap((w) => w.chapters),
    [worlds],
  );

  const nextChapter = useMemo(() => {
    const unfinished = allChapters.find((c) => !c.completed);
    return unfinished || allChapters[0] || null;
  }, [allChapters]);

  const completedCount = useMemo(
    () => allChapters.filter((c) => c.completed).length,
    [allChapters],
  );

  const activeWorld = useMemo(
    () => worlds.find((w) => w.id === activeWorldId) || null,
    [worlds, activeWorldId],
  );

  const openWorld = (world: StorybookSubjectWorld) => {
    soundEffects.playFlip();
    audioGuide.unlock();
    const style = getSubjectWorldStyle(world.id + ' ' + world.label);
    audioGuide.speak(`${style.kidName}! Pick a story!`, 'en-IN', {
      id: `world-open-${world.id}`,
      unmute: true,
    });
    setActiveWorldId(world.id);
  };

  const handleOpenChapter = (ch: PrimaryStoryChapter) => {
    soundEffects.playTap();
    onOpenChapter(ch);
  };

  // Inside a chosen Subject World — Stepping-Stone Story Path
  if (activeWorld) {
    const style = getSubjectWorldStyle(activeWorld.id + ' ' + activeWorld.label);
    const worldImg = getSubjectWorldImage(activeWorld.id + ' ' + activeWorld.label);
    const doneInWorld = activeWorld.chapters.filter((c) => c.completed).length;

    return (
      <div className="space-y-5 sm:space-y-6 animate-fade-up">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              soundEffects.playTap();
              setActiveWorldId(null);
            }}
            className="kid-press inline-flex items-center gap-2 min-h-[50px] px-5 rounded-2xl bg-white dark:bg-[#1A233A] border-2 border-[#E8E2D5] dark:border-slate-700 font-display font-semibold text-base text-slate-800 dark:text-slate-100 shadow-[0_3px_0_#E5DEC9] dark:shadow-[0_3px_0_#0B1120] cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
            All Worlds
          </button>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-100 dark:bg-amber-950/60 border-2 border-amber-300 dark:border-amber-800 font-display font-bold text-amber-900 dark:text-amber-200 tabular-nums">
            <Star className="h-5 w-5 fill-amber-500 text-amber-500" />
            {doneInWorld} / {activeWorld.chapters.length} Done
          </div>
        </div>

        {/* World Picture Header */}
        <div className={`kid-card overflow-hidden grid grid-cols-1 md:grid-cols-12 ${style.accentBg} ${style.accentBorder}`}>
          <div className="md:col-span-5 h-44 sm:h-52 md:h-auto overflow-hidden">
            <img
              src={worldImg}
              alt={style.kidName}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-center gap-3">
            <div className={`font-display text-sm font-semibold uppercase tracking-wide ${style.accentText}`}>
              Class {grade} · {activeWorld.label}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
              {style.kidName}
            </h1>
            <PipMascot
              size="sm"
              message="Tap any big story card to listen and earn stars!"
            />
          </div>
        </div>

        {/* Stepping-Stone Story Path Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeWorld.chapters.map((chapter, idx) => {
            const isNext = !chapter.completed && activeWorld.chapters.findIndex((c) => !c.completed) === idx;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => handleOpenChapter(chapter)}
                className={`kid-press group text-left rounded-3xl p-5 border-2 flex flex-col gap-3 cursor-pointer min-h-[140px] ${
                  chapter.completed
                    ? 'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-800 shadow-[0_4px_0_#6EE7B7] dark:shadow-[0_4px_0_#064E3B]'
                    : isNext
                      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 dark:border-amber-600 shadow-[0_5px_0_#F59E0B] dark:shadow-[0_5px_0_#78350F]'
                      : 'bg-white dark:bg-[#1A233A] border-[#E8E2D5] dark:border-slate-700 shadow-[0_4px_0_#E5DEC9] dark:shadow-[0_4px_0_#0B1120]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span
                    className={`h-11 w-11 rounded-2xl flex items-center justify-center font-display text-xl font-bold tabular-nums shrink-0 ${
                      chapter.completed
                        ? 'bg-emerald-500 text-white'
                        : isNext
                          ? 'bg-amber-400 text-amber-950'
                          : 'bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-200'
                    }`}
                  >
                    {chapter.completed ? <CheckCircle2 className="h-6 w-6" /> : idx + 1}
                  </span>

                  <div className="flex items-center gap-0.5" aria-hidden="true">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-5 w-5 ${
                          chapter.completed || (chapter.starsEarned && s <= chapter.starsEarned)
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <h2
                    dir={chapter.dir}
                    className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug line-clamp-2"
                  >
                    {chapter.title}
                  </h2>
                  {chapter.shortSubtitle && (
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 line-clamp-1">
                      {chapter.shortSubtitle}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between w-full pt-1">
                  <span className="font-display text-sm font-semibold text-sky-700 dark:text-sky-300 inline-flex items-center gap-1">
                    {chapter.completed ? 'Read Again' : isNext ? 'Start Now!' : 'Open Story'}
                  </span>
                  <span className="h-9 w-9 rounded-xl bg-sky-500 text-white flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Play className="h-4 w-4 fill-current ml-0.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Main Storybook World Landing
  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-up">
      {/* Hero Banner with Waving Pip */}
      <section className="relative overflow-hidden rounded-3xl border-2 border-[#E8E2D5] dark:border-slate-700 shadow-[0_6px_0_#E5DEC9] dark:shadow-[0_6px_0_#0B1120] bg-sky-100 dark:bg-[#1A233A]">
        <img
          src={STORYBOOK_ASSETS.storybookWorldBanner}
          alt="Sunny storybook hills and treehouse"
          className="absolute inset-0 h-full w-full object-cover opacity-90 dark:opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#FFFDF7]/95 via-[#FFFDF7]/85 to-[#FFFDF7]/30 dark:from-[#10172A]/95 dark:via-[#10172A]/80 dark:to-[#10172A]/40" />

        <div className="relative z-10 p-5 sm:p-7 md:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-4 max-w-xl">
            <PipMascot
              size="lg"
              message={`Hi ${studentName}! Ready for a fun Class ${grade} story today?`}
            />

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-amber-100/95 dark:bg-amber-950/80 border-2 border-amber-300 dark:border-amber-700 font-display font-bold text-amber-950 dark:text-amber-200 tabular-nums">
                <Star className="h-5 w-5 fill-amber-500 text-amber-500" />
                {totalStars} Stars
              </div>
              <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-emerald-100/95 dark:bg-emerald-950/80 border-2 border-emerald-300 dark:border-emerald-700 font-display font-bold text-emerald-950 dark:text-emerald-200 tabular-nums">
                <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                {completedCount} Stories Done
              </div>
            </div>
          </div>

          {/* ONE Giant Obvious Next Action */}
          {nextChapter && (
            <button
              type="button"
              onClick={() => handleOpenChapter(nextChapter)}
              className="kid-press group w-full lg:w-[340px] text-left rounded-3xl p-5 bg-white/95 dark:bg-[#1E2942]/95 border-2 border-sky-400 dark:border-sky-600 shadow-[0_6px_0_#0284C7] dark:shadow-[0_6px_0_#0369A1] cursor-pointer space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                  Your Next Story
                </span>
                <span className="h-10 w-10 rounded-2xl bg-sky-500 text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                </span>
              </div>
              <div>
                <h2
                  dir={nextChapter.dir}
                  className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug line-clamp-2"
                >
                  {nextChapter.title}
                </h2>
                <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300 truncate">
                  {nextChapter.subjectLabel}
                </p>
              </div>
              <div className="w-full min-h-[48px] rounded-2xl bg-sky-500 group-hover:bg-sky-400 text-white font-display font-bold text-base flex items-center justify-center gap-2 transition-colors">
                <span>Tap to Start!</span>
                <ChevronRight className="h-5 w-5" />
              </div>
            </button>
          )}
        </div>
      </section>

      {/* Big Illustrated Subject World Cards */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Pick a World
          </h2>
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
            Tap any picture to begin!
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {worlds.map((world) => {
            const style = getSubjectWorldStyle(world.id + ' ' + world.label);
            const img = getSubjectWorldImage(world.id + ' ' + world.label);
            const done = world.chapters.filter((c) => c.completed).length;
            const total = world.chapters.length;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;

            return (
              <button
                key={world.id}
                type="button"
                onClick={() => openWorld(world)}
                className={`kid-press group overflow-hidden text-left rounded-3xl border-2 bg-white dark:bg-[#1A233A] cursor-pointer flex flex-col ${style.accentBorder} ${style.shadowClass}`}
              >
                <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={img}
                    alt={style.kidName}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3 px-3 py-1.5 rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-amber-300 dark:border-amber-700 font-display font-bold text-sm text-amber-900 dark:text-amber-200 inline-flex items-center gap-1 tabular-nums shadow-sm">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                    {done}/{total}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className={`font-display text-xs font-bold uppercase tracking-wide ${style.accentText}`}>
                      {world.label}
                    </div>
                    <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white leading-tight mt-0.5">
                      {style.kidName}
                    </h3>
                  </div>

                  {/* Visual Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="h-3 w-full rounded-full bg-[#EFEAE0] dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-400 transition-all duration-300"
                        style={{ width: `${Math.max(done > 0 ? 12 : 4, pct)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>{total} {total === 1 ? 'story' : 'stories'}</span>
                      <span className="font-display text-sm font-bold text-sky-600 dark:text-sky-300 inline-flex items-center gap-0.5">
                        Open <ChevronRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Friendly Quick Shortcuts */}
      <section className={`grid grid-cols-1 gap-4 ${onOpenRhymesTab ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
        <button
          type="button"
          onClick={() => {
            soundEffects.playTap();
            onOpenPlayTab();
          }}
          className="kid-press rounded-3xl p-5 bg-orange-50 dark:bg-orange-950/35 border-2 border-orange-300 dark:border-orange-800 shadow-[0_4px_0_#FDBA74] dark:shadow-[0_4px_0_#7C2D12] flex items-center gap-4 text-left cursor-pointer"
        >
          <img
            src={STORYBOOK_ASSETS.worldIctRobot}
            alt="Fun games and drawing"
            className="h-16 w-16 rounded-2xl object-cover shrink-0 border-2 border-white dark:border-slate-700"
          />
          <div className="min-w-0">
            <h3 className="font-display text-xl font-bold text-orange-950 dark:text-orange-100">
              Games &amp; Drawing
            </h3>
            <p className="text-sm text-orange-800/90 dark:text-orange-200/90">
              Count, match shapes &amp; paint!
            </p>
          </div>
        </button>

        {onOpenRhymesTab && (
          <button
            type="button"
            onClick={() => {
              soundEffects.playTap();
              onOpenRhymesTab();
            }}
            className="kid-press rounded-3xl p-5 bg-pink-50 dark:bg-pink-950/35 border-2 border-pink-300 dark:border-pink-800 shadow-[0_4px_0_#F9A8D4] dark:shadow-[0_4px_0_#831843] flex items-center gap-4 text-left cursor-pointer"
          >
            <img
              src={KG_ASSETS.funCorner}
              alt="Sing nursery rhymes"
              className="h-16 w-16 rounded-2xl object-cover shrink-0 border-2 border-white dark:border-slate-700"
            />
            <div className="min-w-0">
              <h3 className="font-display text-xl font-bold text-pink-950 dark:text-pink-100">
                Sing Rhymes
              </h3>
              <p className="text-sm text-pink-800/90 dark:text-pink-200/90">
                110 songs with karaoke words!
              </p>
            </div>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            soundEffects.playTap();
            onOpenTeacherTab();
          }}
          className="kid-press rounded-3xl p-5 bg-violet-50 dark:bg-violet-950/35 border-2 border-violet-300 dark:border-violet-800 shadow-[0_4px_0_#C4B5FD] dark:shadow-[0_4px_0_#4C1D95] flex items-center gap-4 text-left cursor-pointer"
        >
          <img
            src={STORYBOOK_ASSETS.teacherAnanyaPortrait}
            alt="Ms. Ananya teacher"
            className="h-16 w-16 rounded-2xl object-cover object-top shrink-0 border-2 border-white dark:border-slate-700"
          />
          <div className="min-w-0">
            <h3 className="font-display text-xl font-bold text-violet-950 dark:text-violet-100">
              Ask Teacher
            </h3>
            <p className="text-sm text-violet-800/90 dark:text-violet-200/90">
              Hear stories &amp; simple answers!
            </p>
          </div>
        </button>
      </section>
    </div>
  );
};
