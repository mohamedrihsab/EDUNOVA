import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Gamepad2,
  Lock,
  Music,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  CLASS1_CHAPTERS,
  CLASS1_SUBJECTS,
  getClass1ChapterById,
} from '../../data/class1Canonical';
import { getChapterVisualBlueprint } from '../../data/class1Visuals';
import { CLASS4_STARTER_CHAPTERS, type PrimaryStoryChapter } from '../../data/class4Starter';
import { CHAPTERS, SUBJECTS } from '../../data/curriculum';
import { ALL_QUESTIONS } from '../../data/questions';
import { fetchClass1Progress } from '../../services/class1Api';
import {
  loadStudentRewards,
  recordGamePlayed,
  saveArtworkToGallery,
} from '../../services/class1RewardsStore';
import { audioGuide } from '../../services/audioGuideService';
import { soundEffects } from '../../services/soundEffectsService';
import { Class1ChapterPlayer } from '../class1/Class1ChapterPlayer';
import { Class1StickerAndAwardsDrawer } from '../class1/Class1StickerAndAwardsDrawer';
import { RhymeJukebox } from '../kg/RhymeJukebox';
import { VoicePickerGuide } from '../VoicePickerGuide';
import { GrownUpsDrawer } from './GrownUpsDrawer';
import { PipMascot } from './PipMascot';
import { PrimaryStoryPlayer } from './PrimaryStoryPlayer';
import { StorybookKidsHome, type StorybookSubjectWorld } from './StorybookKidsHome';
import { StorybookMyStars } from './StorybookMyStars';
import { StorybookPlayHub } from './StorybookPlayHub';
import { StorybookTeacherView } from './StorybookTeacherView';
import type { ChapterProgressRecord } from '../../../api/_lib/class1ProgressStore';
import type { LabSceneType, StudentProfile, UserRole } from '../../types/edunova';
import { STORYBOOK_ASSETS } from '../../data/storybookAssets';

type KidTab = 'learn' | 'play' | 'rhymes' | 'teacher' | 'stars';
type GrownUpTool = null | 'notes' | 'lab3d' | 'progress' | 'settings';

interface StorybookKidsShellProps {
  student: StudentProfile;
  students: StudentProfile[];
  onSelectStudent: (id: string) => void;
  completedPlayChapters: string[];
  onCompletePlayChapter: (chapterId: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  isSignedIn: boolean;
  isStaff?: boolean;
  onSwitchRole: (role: UserRole) => void;
  onOpenSignIn: () => void;
  onSignOut: () => void;
  onOpenLabSceneInParent: (sceneId: LabSceneType) => void;
  onRecordPrimaryQuizDone: (chapter: PrimaryStoryChapter, scorePercent: number) => void;
  renderGrownUpTool: (tool: Exclude<GrownUpTool, null>) => React.ReactNode;
}

const KID_TABS: { id: KidTab; label: string; icon: typeof BookOpen }[] = [
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'play', label: 'Play', icon: Gamepad2 },
  { id: 'rhymes', label: 'Rhymes', icon: Music },
  { id: 'teacher', label: 'Teacher', icon: Sparkles },
  { id: 'stars', label: 'My Stars', icon: Star },
];

/**
 * Unified bright Storybook Shell for ALL Class 1-4 learners.
 * - Compact 60px top bar: Avatar/Name, Stars badge, Grown-Ups lock icon.
 * - Exactly 4 big kid tabs: Learn, Play, Teacher, My Stars.
 * - Zero sidebar clutter, zero duplicate GlobalAudioDock, zero scary voice banners.
 */
export const StorybookKidsShell: React.FC<StorybookKidsShellProps> = ({
  student,
  students,
  onSelectStudent,
  completedPlayChapters,
  onCompletePlayChapter,
  darkMode,
  onToggleDarkMode,
  isSignedIn,
  isStaff = false,
  onSwitchRole,
  onOpenSignIn,
  onSignOut,
  onRecordPrimaryQuizDone,
  renderGrownUpTool,
}) => {
  const [tab, setTab] = useState<KidTab>('learn');
  const [activePrimaryChapter, setActivePrimaryChapter] = useState<PrimaryStoryChapter | null>(null);
  const [activeClass1ChapterId, setActiveClass1ChapterId] = useState<string | null>(null);
  const [grownUpsOpen, setGrownUpsOpen] = useState(false);
  const [voiceGuideOpen, setVoiceGuideOpen] = useState(false);
  const [stickerDrawerOpen, setStickerDrawerOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<GrownUpTool>(null);
  const [class1ProgressMap, setClass1ProgressMap] = useState<Record<string, ChapterProgressRecord>>({});
  const [rewardsTick, setRewardsTick] = useState(0);

  const isGrade1 = student.grade === 1;
  const showRhymes = student.grade === 1 || student.grade === 2;
  const visibleTabs = useMemo(
    () => (showRhymes ? KID_TABS : KID_TABS.filter((item) => item.id !== 'rhymes')),
    [showRhymes],
  );

  // Reset open chapter when switching children
  useEffect(() => {
    setActivePrimaryChapter(null);
    setActiveClass1ChapterId(null);
    setActiveTool(null);
    setTab('learn');
    audioGuide.stop();
  }, [student.id]);

  // Load Class 1 server progress when viewing a Class 1 child
  useEffect(() => {
    if (!isGrade1) return;
    let alive = true;
    fetchClass1Progress(student.id)
      .then((res) => {
        if (!alive) return;
        const map: Record<string, ChapterProgressRecord> = {};
        res.progress.forEach((p) => {
          map[p.chapterId] = p;
        });
        setClass1ProgressMap(map);
      })
      .catch(() => {
        // Keep local friendly state if offline
      });
    return () => {
      alive = false;
    };
  }, [isGrade1, student.id]);

  const rewards = useMemo(() => {
    void rewardsTick;
    return loadStudentRewards(student.id);
  }, [student.id, rewardsTick]);

  // Build illustrated Subject Worlds for Grades 1, 2, 3, or 4
  const worlds = useMemo<StorybookSubjectWorld[]>(() => {
    if (isGrade1) {
      return CLASS1_SUBJECTS.map((subj) => {
        const chs = CLASS1_CHAPTERS.filter((c) => c.subjectId === subj.id);
        return {
          id: subj.id,
          label: subj.name,
          chapters: chs.map((c) => {
            const prog = class1ProgressMap[c.id];
            const done = Boolean(prog?.mastered || (prog?.stars ?? 0) > 0);
            return {
              id: c.id,
              grade: 1 as const,
              subjectId: subj.id,
              subjectLabel: subj.name,
              title: c.title,
              shortSubtitle: c.coreConcepts?.[0] || c.summary?.slice(0, 60) || '',
              storyText: c.audioScriptEn || c.summary || c.title,
              languageCode: c.languageCode,
              dir: c.dir,
              words: [],
              questions: [],
              canonicalChapterId: c.id,
              completed: done,
              starsEarned: prog?.stars || (done ? 3 : 0),
            };
          }),
        };
      }).filter((w) => w.chapters.length > 0);
    }

    if (student.grade === 4) {
      const grouped = new Map<string, StorybookSubjectWorld>();
      CLASS4_STARTER_CHAPTERS.forEach((ch) => {
        const done = completedPlayChapters.includes(ch.id);
        const entry = grouped.get(ch.subjectId) || {
          id: ch.subjectId,
          label: ch.subjectLabel,
          chapters: [],
        };
        entry.chapters.push({ ...ch, completed: done, starsEarned: done ? 3 : 0 });
        grouped.set(ch.subjectId, entry);
      });
      return Array.from(grouped.values());
    }

    // Grades 2 & 3 — wrap existing curriculum chapters in joyful storybook cards
    const gradeChapters = CHAPTERS.filter((c) => c.grade === student.grade);
    const grouped = new Map<string, StorybookSubjectWorld>();
    gradeChapters.forEach((ch) => {
      const subj = SUBJECTS.find((s) => s.id === ch.subjectId);
      const subjLabel = subj?.name || 'Stories';
      const qs = ALL_QUESTIONS.filter((q) => q.chapterId === ch.id).slice(0, 5);
      const done = completedPlayChapters.includes(ch.id);
      const entry = grouped.get(ch.subjectId) || {
        id: ch.subjectId,
        label: subjLabel,
        chapters: [],
      };
      entry.chapters.push({
        id: ch.id,
        grade: student.grade as 2 | 3,
        subjectId: ch.subjectId,
        subjectLabel: subjLabel,
        title: ch.title,
        shortSubtitle: ch.learningObjectives?.[0] || ch.overview?.slice(0, 64) || '',
        storyText: ch.overview || ch.title,
        languageCode: 'en-IN',
        dir: 'ltr',
        words: (ch.keyVocabulary || []).map((v) => ({
          term: v.term,
          meaning: v.meaning,
          example: v.malayalam || v.hindi || '',
          lang: 'en-IN',
          dir: 'ltr',
        })),
        questions: qs.map((q) => {
          const opts = q.options || [];
          const correctIndex = Math.max(
            0,
            opts.findIndex((o) => o.id === q.correctOptionId),
          );
          return {
            id: q.id,
            question: q.question,
            options: opts.map((o) => o.text),
            correctIndex,
            hint: q.hint || 'Read the story again — you have got this!',
          };
        }),
        curriculumChapterId: ch.id,
        completed: done,
        starsEarned: done ? 3 : 0,
      });
      grouped.set(ch.subjectId, entry);
    });
    return Array.from(grouped.values());
  }, [isGrade1, student.grade, class1ProgressMap, completedPlayChapters]);

  const completedStoriesCount = useMemo(() => {
    if (isGrade1) {
      return Object.values(class1ProgressMap).filter((p) => p.mastered || p.stars > 0).length;
    }
    const allIds = worlds.flatMap((w) => w.chapters.map((c) => c.id));
    return allIds.filter((id) => completedPlayChapters.includes(id)).length;
  }, [isGrade1, class1ProgressMap, worlds, completedPlayChapters]);

  const totalStars = useMemo(() => {
    if (isGrade1) {
      return Object.values(class1ProgressMap).reduce((sum, p) => sum + (p.stars || 0), 0);
    }
    return Math.max(completedStoriesCount * 3, Math.round(student.points / 30));
  }, [isGrade1, class1ProgressMap, completedStoriesCount, student.points]);

  // Fallback blueprint/chapter for Play Hub games & crayon pad
  const playSampleChapter = useMemo(() => {
    if (activeClass1ChapterId) {
      return getClass1ChapterById(activeClass1ChapterId) || CLASS1_CHAPTERS[0];
    }
    return CLASS1_CHAPTERS[0];
  }, [activeClass1ChapterId]);
  const playBlueprint = useMemo(
    () => getChapterVisualBlueprint(playSampleChapter),
    [playSampleChapter],
  );

  const handleOpenChapter = (ch: PrimaryStoryChapter) => {
    if (ch.canonicalChapterId) {
      setActiveClass1ChapterId(ch.canonicalChapterId);
      setActivePrimaryChapter(null);
    } else {
      setActivePrimaryChapter(ch);
      setActiveClass1ChapterId(null);
    }
    setActiveTool(null);
    setTab('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTab = (next: KidTab) => {
    soundEffects.playTap();
    audioGuide.stop();
    setActiveTool(null);
    setActivePrimaryChapter(null);
    setActiveClass1ChapterId(null);
    setTab(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeTeacherTopic = activePrimaryChapter?.title
    || (activeClass1ChapterId ? getClass1ChapterById(activeClass1ChapterId)?.title : undefined)
    || `Class ${student.grade} stories and numbers`;

  return (
    <div className="min-h-dvh storybook-canvas text-[#172033] dark:text-[#F8FAFC] flex flex-col">
      {/* Compact Joyful Header (60px) — Avatar + Stars + 4 Desktop Tabs + Grown-Ups */}
      <header className="no-print sticky top-0 z-30 h-[62px] bg-[#FFFDF7]/92 dark:bg-[#10172A]/92 backdrop-blur-md border-b-2 border-[#E8E2D5] dark:border-slate-800 px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Kid Avatar + Name */}
        <button
          type="button"
          onClick={() => handleSelectTab('learn')}
          className="kid-press flex items-center gap-2.5 min-w-0 cursor-pointer shrink-0"
        >
          <img
            src={STORYBOOK_ASSETS.mascotPipOwl}
            alt="EduNova"
            className="h-10 w-10 rounded-full object-cover border-2 border-amber-300 bg-white shrink-0"
          />
          <div className="text-left min-w-0">
            <div className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-none truncate">
              {student.preferredName}
            </div>
            <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 leading-tight mt-0.5 tabular-nums">
              Class {student.grade}
            </div>
          </div>
        </button>

        {/* Center: 4 Big Kid Tabs (Desktop & Tablet md+) */}
        <nav
          aria-label="Kids learning tabs"
          className="hidden md:flex items-center gap-1.5 lg:gap-2"
        >
          {visibleTabs.map((item) => {
            const Icon = item.icon;
            const active = !activeTool && tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`kid-press inline-flex items-center gap-2 min-h-[44px] px-4 lg:px-5 rounded-2xl font-display font-bold text-sm lg:text-base cursor-pointer whitespace-nowrap border-2 transition-colors ${
                  active
                    ? 'bg-sky-500 border-sky-600 text-white shadow-[0_3px_0_#0284C7]'
                    : 'bg-white/80 dark:bg-[#1A233A] border-[#E8E2D5] dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-amber-50 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active && item.id === 'stars' ? 'fill-current' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Stars Counter + Grown-Ups Lock Button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleSelectTab('stars')}
            className="kid-press inline-flex items-center gap-1.5 min-h-[40px] px-3 sm:px-3.5 rounded-2xl bg-amber-100 dark:bg-amber-950/70 border-2 border-amber-300 dark:border-amber-700 font-display font-bold text-sm text-amber-950 dark:text-amber-200 tabular-nums cursor-pointer"
          >
            <Star className="h-4 w-4 fill-amber-500 text-amber-500 shrink-0" />
            <span>{totalStars}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEffects.playTap();
              setGrownUpsOpen(true);
            }}
            aria-label="Open Grown-Ups Corner"
            className="kid-press inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-2xl bg-white dark:bg-[#1A233A] border-2 border-[#E8E2D5] dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Lock className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">Grown-Ups</span>
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 pt-5 pb-28 md:pb-12">
        {activeTool ? (
          <div className="space-y-4 animate-fade-up">
            <button
              type="button"
              onClick={() => {
                soundEffects.playTap();
                setActiveTool(null);
              }}
              className="kid-press inline-flex items-center gap-2 min-h-[46px] px-4 rounded-2xl bg-white dark:bg-[#1A233A] border-2 border-[#E8E2D5] dark:border-slate-700 font-display font-semibold text-sm text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to My World
            </button>
            {renderGrownUpTool(activeTool)}
          </div>
        ) : activeClass1ChapterId ? (
          <Class1ChapterPlayer
            chapterId={activeClass1ChapterId}
            studentId={student.id}
            initialProgress={class1ProgressMap[activeClass1ChapterId]}
            isStaff={isStaff}
            onProgressUpdated={(rec) => {
              setClass1ProgressMap((prev) => ({ ...prev, [rec.chapterId]: rec }));
              if (rec.mastered) soundEffects.playFanfare();
            }}
            onOpen3DScene={() => setActiveTool('lab3d')}
            onBackToTrail={() => {
              audioGuide.stop();
              setActiveClass1ChapterId(null);
            }}
            onOpenChapter={(nextId) => {
              audioGuide.stop();
              setActiveClass1ChapterId(nextId);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenStickerBook={() => setStickerDrawerOpen(true)}
            onOpenInClassroom={() => {
              audioGuide.stop();
              setActiveClass1ChapterId(null);
              setTab('teacher');
            }}
          />
        ) : activePrimaryChapter ? (
          <PrimaryStoryPlayer
            chapter={activePrimaryChapter}
            onBack={() => setActivePrimaryChapter(null)}
            onComplete={(ch, scorePct) => {
              onCompletePlayChapter(ch.id);
              onRecordPrimaryQuizDone(ch, scorePct);
            }}
          />
        ) : tab === 'learn' ? (
          <StorybookKidsHome
            studentName={student.preferredName}
            grade={student.grade}
            worlds={worlds}
            totalStars={totalStars}
            onOpenChapter={handleOpenChapter}
            onOpenPlayTab={() => handleSelectTab('play')}
            onOpenRhymesTab={showRhymes ? () => handleSelectTab('rhymes') : undefined}
            onOpenTeacherTab={() => handleSelectTab('teacher')}
          />
        ) : tab === 'play' ? (
          <StorybookPlayHub
            studentName={student.preferredName}
            chapter={playSampleChapter}
            blueprint={playBlueprint}
            onOpenRhymes={showRhymes ? () => handleSelectTab('rhymes') : undefined}
            onActivityCompleted={(gameId) => {
              recordGamePlayed(student.id, gameId, completedStoriesCount);
              setRewardsTick((t) => t + 1);
            }}
            onSaveArt={(dataUrl) => {
              saveArtworkToGallery(student.id, playSampleChapter.id, 'My Drawing', dataUrl);
              setRewardsTick((t) => t + 1);
            }}
          />
        ) : tab === 'rhymes' && showRhymes ? (
          <div className="space-y-5 animate-fade-up">
            <section className="kid-card p-5 sm:p-6 bg-gradient-to-br from-pink-50 via-[#FFFDF7] to-amber-50 dark:from-pink-950/35 dark:via-[#1A233A] dark:to-amber-950/25 border-pink-200 dark:border-pink-800 flex flex-wrap items-center justify-between gap-4">
              <PipMascot
                size="md"
                message={`Sing along, ${student.preferredName}! Pick any rhyme and watch the words light up!`}
              />
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-pink-100 dark:bg-pink-950/70 border-2 border-pink-300 dark:border-pink-700 font-display font-bold text-sm text-pink-900 dark:text-pink-200 tabular-nums">
                <Music className="h-4 w-4 shrink-0" />
                110 Synced Rhymes
              </span>
            </section>
            <RhymeJukebox
              onEarnStar={() => {
                soundEffects.playCorrect();
                recordGamePlayed(student.id, 'rhyme-song', completedStoriesCount);
                setRewardsTick((t) => t + 1);
              }}
            />
          </div>
        ) : tab === 'teacher' ? (
          <StorybookTeacherView
            studentName={student.preferredName}
            grade={student.grade}
            board={student.board}
            activeTopic={activeTeacherTopic}
            activeChapterId={undefined}
          />
        ) : (
          <StorybookMyStars
            studentName={student.preferredName}
            grade={student.grade}
            points={student.points}
            completedStoriesCount={completedStoriesCount}
            savedArtCount={rewards.artworks.length}
            onOpenPlayTab={() => handleSelectTab('play')}
            onOpenStickerBook={() => setStickerDrawerOpen(true)}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Nav — EXACTLY 4 BIG KID TABS */}
      <nav
        aria-label="Mobile kids navigation"
        className={`no-print md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFDF7]/96 dark:bg-[#10172A]/96 backdrop-blur-md border-t-2 border-[#E8E2D5] dark:border-slate-800 grid gap-1 px-2 pt-1.5 pb-[calc(0.45rem+env(safe-area-inset-bottom))] ${
          showRhymes ? 'grid-cols-5' : 'grid-cols-4'
        }`}
      >
        {visibleTabs.map((item) => {
          const Icon = item.icon;
          const active = !activeTool && tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTab(item.id)}
              className={`min-h-[54px] min-w-0 flex flex-col items-center justify-center gap-0.5 rounded-2xl cursor-pointer transition-colors ${
                active
                  ? 'bg-sky-500 text-white shadow-[0_3px_0_#0284C7]'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-amber-50 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className={`h-5 w-5 shrink-0 ${active && item.id === 'stars' ? 'fill-current' : ''}`} />
              <span className="font-display text-[11px] font-bold leading-tight truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Sticker Book & Art Gallery Drawer */}
      <Class1StickerAndAwardsDrawer
        open={stickerDrawerOpen}
        onClose={() => {
          setStickerDrawerOpen(false);
          setRewardsTick((t) => t + 1);
        }}
        studentId={student.id}
        studentName={student.preferredName}
        totalStars={totalStars}
        masteredCount={completedStoriesCount}
      />

      {/* Protected Grown-Ups Drawer */}
      <GrownUpsDrawer
        open={grownUpsOpen}
        onClose={() => setGrownUpsOpen(false)}
        student={student}
        students={students}
        onSelectStudent={onSelectStudent}
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
        onOpenVoiceGuide={() => setVoiceGuideOpen(true)}
        onOpenNotes={() => setActiveTool('notes')}
        onOpenLab3D={() => setActiveTool('lab3d')}
        onOpenProgress={() => setActiveTool('progress')}
        onOpenSettings={() => setActiveTool('settings')}
        onOpenSignIn={onOpenSignIn}
        onSwitchRole={onSwitchRole}
        onSignOut={onSignOut}
        isSignedIn={isSignedIn}
      />

      {/* Voice Setup Guide — ONLY opened from Grown-Ups Corner */}
      <VoicePickerGuide
        open={voiceGuideOpen}
        onClose={() => setVoiceGuideOpen(false)}
      />
    </div>
  );
};
