import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Flame,
  Lock,
  Play,
  Search,
  Star,
  Volume2,
  VolumeX,
  BookOpenCheck,
  BookOpen,
  Monitor,
  Calculator,
  Globe,
  Languages,
  X,
} from 'lucide-react';
import {
  CLASS1_CHAPTERS,
  CLASS1_SUBJECTS,
  CLASS1_UNITS,
  MASTERY_PASS_PERCENT,
  getClass1ChaptersForUnit,
  getClass1SubjectById,
  type Class1SubjectCode,
} from '../../data/class1Canonical';
import type { ChapterProgressRecord, Class1LockConfig } from '../../../api/_lib/class1ProgressStore';
import { fetchClass1Progress } from '../../services/class1Api';
import { audioGuide, type AudioGuideState } from '../../services/audioGuideService';
import { loadStudentRewards } from '../../services/class1RewardsStore';
import { getChapterVisualBlueprint } from '../../data/class1Visuals';
import { ChapterSceneIllustration } from './ChapterSceneIllustration';
import { Class1ChapterPlayer } from './Class1ChapterPlayer';
import { Class1StickerAndAwardsDrawer } from './Class1StickerAndAwardsDrawer';
import type { LabSceneType } from '../../types/edunova';

interface Class1JourneyViewProps {
  studentId: string;
  studentName: string;
  isStaff?: boolean;
  onOpen3DScene: (sceneId: LabSceneType) => void;
}

const SUBJECT_ICONS: Record<Class1SubjectCode, typeof Calculator> = {
  'c1-math': Calculator,
  'c1-english': BookOpen,
  'c1-malayalam': Languages,
  'c1-arabic': Globe,
  'c1-ict': Monitor,
};

const SubjectProgressRing: React.FC<{ done: number; total: number; active: boolean }> = ({
  done,
  total,
  active,
}) => {
  const pct = total > 0 ? Math.min(1, done / total) : 0;
  const r = 14;
  const circ = 2 * Math.PI * r;
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" className="shrink-0" aria-hidden="true">
      <circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        stroke={active ? 'rgba(255,255,255,0.28)' : 'rgba(148,163,184,0.32)'}
        strokeWidth="3.5"
      />
      <circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        stroke={active ? '#FFFFFF' : pct >= 1 ? '#10B981' : '#4F46E5'}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - pct)}
        transform="rotate(-90 18 18)"
      />
      <text
        x="18"
        y="22"
        textAnchor="middle"
        fontSize="9"
        fontWeight="bold"
        fill={active ? '#FFFFFF' : 'currentColor'}
      >
        {Math.round(pct * 100)}%
      </text>
    </svg>
  );
};

export const Class1JourneyView: React.FC<Class1JourneyViewProps> = ({
  studentId,
  studentName,
  isStaff = false,
  onOpen3DScene,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<Class1SubjectCode>('c1-math');
  const [progressList, setProgressList] = useState<ChapterProgressRecord[]>([]);
  const [lockConfig, setLockConfig] = useState<Class1LockConfig>({
    unitLocksEnabled: false,
    stepLocksEnabled: false,
    masteryPassPercent: MASTERY_PASS_PERCENT,
    updatedBy: 'system-default',
    updatedAt: '',
  });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);
  const [stickerDrawerOpen, setStickerDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'ready' | 'mastered'>('all');
  const [audioState, setAudioState] = useState<AudioGuideState>(() => audioGuide.getState());

  useEffect(() => audioGuide.subscribe(setAudioState), []);

  const loadProgress = () => {
    setLoading(true);
    setErrorMsg(null);
    fetchClass1Progress(isStaff ? studentId : undefined)
      .then((res) => {
        setProgressList(res.progress);
        if (res.lockConfig) setLockConfig(res.lockConfig);
      })
      .catch((err) => {
        const msg = err instanceof Error ? err.message : 'Unable to load journey progress.';
        if (/authentication required/i.test(msg)) return;
        setErrorMsg(msg);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProgress();
  }, [studentId, isStaff]);

  const progressByChapter = useMemo(() => {
    const map = new Map<string, ChapterProgressRecord>();
    progressList.forEach((p) => map.set(p.chapterId, p));
    return map;
  }, [progressList]);

  const totalStars = progressList.reduce((s, p) => s + p.stars, 0);
  const masteredTotal = progressList.filter((p) => p.mastered).length;
  const rewards = loadStudentRewards(studentId);

  const recommendedChapter = useMemo(() => {
    const firstInProgress = CLASS1_CHAPTERS.find((c) => {
      const p = progressByChapter.get(c.id);
      return p && !p.mastered && ([1, 2, 3, 4, 5] as const).some((n) => p.steps[n]);
    });
    if (firstInProgress) return firstInProgress;
    const firstUnmastered = CLASS1_CHAPTERS.find((c) => !progressByChapter.get(c.id)?.mastered);
    return firstUnmastered || CLASS1_CHAPTERS[0];
  }, [progressByChapter]);

  const activeSubjectMeta = CLASS1_SUBJECTS.find((s) => s.id === selectedSubject) || CLASS1_SUBJECTS[0];
  const subjectUnits = useMemo(
    () => CLASS1_UNITS.filter((u) => u.subjectId === selectedSubject),
    [selectedSubject],
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isGlobalSearching = normalizedQuery.length > 0;
  const searchMatches = useMemo(() => {
    if (!isGlobalSearching) return [];
    return CLASS1_CHAPTERS.filter((ch) => {
      const matchText =
        ch.title.toLowerCase().includes(normalizedQuery) ||
        ch.summary.toLowerCase().includes(normalizedQuery) ||
        (ch.coreConcepts || []).some((c) => c.toLowerCase().includes(normalizedQuery)) ||
        (ch.learningOutcomes || []).some((o) => o.toLowerCase().includes(normalizedQuery));
      if (!matchText) return false;
      const pr = progressByChapter.get(ch.id);
      const mastered = Boolean(pr?.mastered);
      if (statusFilter === 'mastered') return mastered;
      if (statusFilter === 'ready') return !mastered;
      return true;
    });
  }, [isGlobalSearching, normalizedQuery, statusFilter, progressByChapter]);

  if (activeChapterId) {
    return (
      <>
        <Class1ChapterPlayer
          chapterId={activeChapterId}
          studentId={studentId}
          initialProgress={progressByChapter.get(activeChapterId)}
          isStaff={isStaff}
          stepLocksEnabled={lockConfig.stepLocksEnabled}
          unitLocksEnabled={lockConfig.unitLocksEnabled}
          masteryPassPercent={lockConfig.masteryPassPercent}
          onProgressUpdated={() => loadProgress()}
          onOpen3DScene={onOpen3DScene}
          onBackToTrail={() => setActiveChapterId(null)}
          onOpenChapter={(nextId) => {
            setActiveChapterId(nextId);
            loadProgress();
          }}
          onOpenStickerBook={() => setStickerDrawerOpen(true)}
        />
        <Class1StickerAndAwardsDrawer
          open={stickerDrawerOpen}
          onClose={() => setStickerDrawerOpen(false)}
          studentId={studentId}
          studentName={studentName}
          totalStars={totalStars}
          masteredCount={masteredTotal}
        />
      </>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up max-w-6xl mx-auto">
      {/* Friendly Hero Greeting */}
      <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900/60 bg-white dark:bg-[#151C30] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">
            SCERT Kerala · Class 1 Guided Learning Journey
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-tight">
            Hello, {studentName}! Ready to learn?
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {lockConfig.unitLocksEnabled
              ? `Pick a subject below. Finish all 5 steps in each chapter (score ${lockConfig.masteryPassPercent}% on the quiz) to unlock the next adventure.`
              : `Pick any subject, unit, and chapter below to start learning. Complete the 5 steps and score ${lockConfig.masteryPassPercent}% on the quiz to earn stars.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStickerDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg border border-amber-400 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 hover:bg-amber-100"
            >
              <Award className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Sticker Book &amp; Art
            </button>
            <span className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-lg border border-orange-300 dark:border-orange-800 bg-orange-50 dark:bg-orange-950/40 text-xs font-bold text-orange-800 dark:text-orange-300 font-mono-num whitespace-nowrap shrink-0">
              <Flame className="h-3.5 w-3.5 text-orange-500" />
              {rewards.streakDays}d
            </span>
            <button
              type="button"
              onClick={() => audioGuide.toggleAutoRead()}
              aria-pressed={audioState.autoRead}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                audioState.autoRead
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-300'
              }`}
            >
              <BookOpenCheck className="h-3.5 w-3.5" />
              Auto-Read {audioState.autoRead ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              onClick={() => audioGuide.toggleMuted()}
              aria-pressed={audioState.muted}
              aria-label={audioState.muted ? 'Unmute audio guide' : 'Mute audio guide'}
              className={`inline-flex items-center justify-center min-h-[38px] min-w-[38px] rounded-lg border cursor-pointer shrink-0 ${
                audioState.muted
                  ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-200'
              }`}
            >
              {audioState.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
          <div className="hidden sm:block h-9 w-px bg-slate-200 dark:bg-slate-800" />
          <div className="flex items-center gap-5 shrink-0">
            <div className="text-center">
              <div className="text-2xl font-bold font-mono-num text-amber-600 dark:text-amber-400 flex items-center justify-center gap-1">
                <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
                {totalStars}
              </div>
              <div className="text-[11px] text-slate-500">Stars Earned</div>
            </div>
            <div className="h-9 w-px bg-slate-200 dark:bg-slate-800" />
            <div className="text-center">
              <div className="text-2xl font-bold font-mono-num text-emerald-600 dark:text-emerald-400">
                {masteredTotal} / 101
              </div>
              <div className="text-[11px] text-slate-500">Chapters Mastered</div>
            </div>
          </div>
        </div>
      </div>

      {/* Continue Where You Left Off Spotlight */}
      {recommendedChapter && (
        (() => {
          const recBp = getChapterVisualBlueprint(recommendedChapter);
          const recSubj = getClass1SubjectById(recommendedChapter.subjectId);
          const recPr = progressByChapter.get(recommendedChapter.id);
          const recSteps = recPr
            ? ([1, 2, 3, 4, 5] as const).filter((n) => recPr.steps[n]).length
            : 0;
          return (
            <div className="rounded-2xl border border-sky-200 dark:border-sky-900 bg-gradient-to-r from-sky-50 via-white to-indigo-50 dark:from-slate-900 dark:via-[#151C30] dark:to-indigo-950/40 p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <div className="w-full sm:w-44 shrink-0">
                <ChapterSceneIllustration
                  blueprint={recBp}
                  title={recommendedChapter.title}
                  lang={recommendedChapter.languageCode}
                  dir={recommendedChapter.dir}
                  compact
                />
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300 uppercase tracking-wide">
                  {recSteps > 0 ? 'Continue Where You Left Off' : 'Start Next Adventure'}
                </div>
                <div dir={recommendedChapter.dir} className="text-lg font-extrabold text-slate-900 dark:text-white truncate">
                  {recommendedChapter.title}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  {recSubj?.name} · Ch {recommendedChapter.chapterNumber} · {recSteps}/5 steps done · {recBp.recommendedMiniGames.length} games &amp; drawing
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveChapterId(recommendedChapter.id)}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4 fill-white" />
                {recSteps > 0 ? 'Continue' : 'Start Now'}
              </button>
            </div>
          );
        })()
      )}

      {/* 5 True Class 1 Subjects */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {CLASS1_SUBJECTS.map((subj) => {
          const Icon = SUBJECT_ICONS[subj.id];
          const active = subj.id === selectedSubject;
          const subjProg = progressList.filter((p) => p.subjectId === subj.id);
          const subjDone = subjProg.filter((p) => p.mastered).length;
          return (
            <button
              key={subj.id}
              type="button"
              onClick={() => {
                setSelectedSubject(subj.id);
                setLockedNotice(null);
                audioGuide.speak(`${subj.name}. ${subj.unitCount} units.`, 'en-IN');
              }}
              className={`min-h-[112px] text-left rounded-2xl border p-4 transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                active
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] text-slate-900 dark:text-slate-100 hover:border-indigo-400'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Icon className={`h-5 w-5 shrink-0 ${active ? 'text-white' : subj.accentTextClass}`} />
                  <span className={`text-[11px] font-mono-num font-semibold ${active ? 'text-indigo-100' : 'text-slate-500'}`}>
                    {subjDone}/{subj.chapterCount}
                  </span>
                </div>
                <SubjectProgressRing done={subjDone} total={subj.chapterCount} active={active} />
              </div>
              <div>
                <div className="text-sm font-bold leading-snug">{subj.name}</div>
                <div
                  dir={subj.dir}
                  className={`text-xs mt-0.5 ${active ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'}`}
                >
                  {subj.localName} · {subj.unitCount} units
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Search & Status Filter Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-3 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search all 101 chapters (English, Malayalam, Arabic)..."
            className="w-full min-h-[40px] pl-9 pr-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-0.5">
          {(
            [
              ['all', 'All'],
              ['ready', 'Ready'],
              ['mastered', 'Mastered'],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => setStatusFilter(id)}
              className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                statusFilter === id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={loadProgress}
            className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {lockedNotice && (
        <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 flex items-center justify-between gap-3 text-sm text-amber-900 dark:text-amber-200">
          <span className="inline-flex items-center gap-2">
            <Lock className="h-4 w-4 shrink-0" />
            {lockedNotice}
          </span>
          <button
            type="button"
            onClick={() => audioGuide.speak(lockedNotice, 'en-IN')}
            className="text-xs font-semibold underline cursor-pointer shrink-0"
          >
            Listen
          </button>
        </div>
      )}

      {/* Unit & Chapter Trail */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {activeSubjectMeta.name} — {subjectUnits.length} Units · {activeSubjectMeta.chapterCount} Chapters
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {activeSubjectMeta.bookTitles.join(' · ')}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              audioGuide.speak(
                `${activeSubjectMeta.name}. You have ${subjectUnits.length} units. Tap the first unlocked chapter to begin.`,
                'en-IN',
              )
            }
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-xs font-semibold text-sky-800 dark:text-sky-200 cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" /> Hear Guide
          </button>
        </div>

        {isGlobalSearching ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Search results for &ldquo;{searchQuery}&rdquo; ({searchMatches.length} found)
            </div>
            {searchMatches.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                No chapters matched. Try another word or switch the filter to All.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {searchMatches.map((ch) => {
                  const pr = progressByChapter.get(ch.id);
                  const mastered = Boolean(pr?.mastered);
                  const bp = getChapterVisualBlueprint(ch);
                  const subjMeta = getClass1SubjectById(ch.subjectId);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setActiveChapterId(ch.id)}
                      className="text-left rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-[#151C30] p-3 cursor-pointer hover:border-indigo-500 flex flex-col gap-2"
                    >
                      <ChapterSceneIllustration blueprint={bp} title={ch.title} lang={ch.languageCode} dir={ch.dir} compact />
                      <div dir={ch.dir}>
                        <div className="text-[11px] text-slate-500">
                          {subjMeta?.name} · Ch {ch.chapterNumber} · {bp.recommendedMiniGames.length} games
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white">{ch.title}</div>
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                        {mastered ? 'Mastered' : 'Open Chapter →'}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-28 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/50 animate-pulse"
              />
            ))}
          </div>
        ) : (
          subjectUnits.map((unit) => {
            const unitChapters = getClass1ChaptersForUnit(unit.id).filter((ch) => {
              if (statusFilter === 'all') return true;
              const mastered = Boolean(progressByChapter.get(ch.id)?.mastered);
              return statusFilter === 'mastered' ? mastered : !mastered;
            });
            if (unitChapters.length === 0) return null;
            const unitMastered = unitChapters.filter(
              (c) => progressByChapter.get(c.id)?.mastered,
            ).length;

            return (
              <div
                key={unit.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div dir={unit.dir} className="space-y-0.5">
                    <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      Unit {unit.unitNumber} · pp. {unit.pageRange} · {unit.bookTitle}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {unit.title}
                    </h3>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{unit.theme}</div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        if (audioState.muted) audioGuide.setMuted(false);
                        audioGuide.speak(
                          `${unit.title}. ${unit.theme || ''}`.trim(),
                          unit.languageCode,
                          { id: `c1-unit-${unit.id}`, dir: unit.dir },
                        );
                      }}
                      aria-label={`Listen to ${unit.title}`}
                      className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/40 text-xs font-semibold text-sky-800 dark:text-sky-200 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      Listen
                    </button>
                    <span className="text-xs font-mono-num font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {unitMastered}/{unitChapters.length} mastered
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {unitChapters.map((ch) => {
                    const pr = progressByChapter.get(ch.id);
                    const unlocked =
                      isStaff || !lockConfig.unitLocksEnabled || ch.subjectOrder === 1 || Boolean(pr?.unlocked);
                    const mastered = Boolean(pr?.mastered);
                    const stepsDone = pr
                      ? ([1, 2, 3, 4, 5] as const).filter((n) => pr.steps[n]).length
                      : 0;

                    const bp = getChapterVisualBlueprint(ch);
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          if (!unlocked) {
                            setLockedNotice(
                              `Finish the previous chapter with ${lockConfig.masteryPassPercent}% on the quiz to unlock "${ch.title}".`,
                            );
                            return;
                          }
                          setLockedNotice(null);
                          setActiveChapterId(ch.id);
                        }}
                        className={`text-left rounded-2xl border p-3 transition-colors flex flex-col justify-between gap-2.5 overflow-hidden ${
                          mastered
                            ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/20 cursor-pointer hover:border-emerald-600'
                            : unlocked
                              ? 'border-indigo-200 dark:border-indigo-800 bg-white dark:bg-[#151C30] cursor-pointer hover:border-indigo-500'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-400 cursor-pointer opacity-80'
                        }`}
                      >
                        <ChapterSceneIllustration
                          blueprint={bp}
                          title={ch.title}
                          lang={ch.languageCode}
                          dir={ch.dir}
                          compact
                        />

                        <div className="flex items-start justify-between gap-2 px-0.5">
                          <div dir={ch.dir} className="min-w-0">
                            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              Ch {ch.chapterNumber} · {stepsDone}/5 steps · {bp.recommendedMiniGames.length} games · Draw
                            </div>
                            <div className={`text-sm font-bold leading-snug mt-0.5 ${unlocked ? 'text-slate-900 dark:text-slate-100' : 'text-slate-500'}`}>
                              {ch.title}
                            </div>
                          </div>
                          {mastered ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                          ) : unlocked ? (
                            <Play className="h-5 w-5 text-indigo-600 shrink-0" />
                          ) : (
                            <Lock className="h-4 w-4 text-slate-400 shrink-0" />
                          )}
                        </div>

                        <div className="flex items-center justify-between text-[11px] px-0.5">
                          <span
                            className={`font-semibold ${
                              mastered
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : unlocked
                                  ? 'text-indigo-700 dark:text-indigo-300'
                                  : 'text-slate-500'
                            }`}
                          >
                            {mastered
                              ? `Mastered (${pr?.bestScorePercent || 0}%)`
                              : pr?.overrideActive
                                ? 'Unlocked by Parent'
                                : unlocked
                                  ? 'Ready to Learn'
                                  : 'Locked'}
                          </span>
                          <span className="inline-flex items-center gap-0.5 font-mono-num text-amber-600">
                            {[1, 2, 3].map((stIdx) => (
                              <Star
                                key={stIdx}
                                className={`h-3.5 w-3.5 ${
                                  stIdx <= (pr?.stars || 0)
                                    ? 'fill-amber-400 text-amber-500'
                                    : 'text-slate-300 dark:text-slate-700'
                                }`}
                              />
                            ))}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      <Class1StickerAndAwardsDrawer
        open={stickerDrawerOpen}
        onClose={() => setStickerDrawerOpen(false)}
        studentId={studentId}
        studentName={studentName}
        totalStars={totalStars}
        masteredCount={masteredTotal}
      />
    </div>
  );
};
