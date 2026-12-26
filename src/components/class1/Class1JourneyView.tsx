import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  ChevronDown,
  ChevronUp,
  Monitor,
  Calculator,
  Globe,
  GraduationCap,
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
import {
  CLASS1_STICKERS,
  getNextStickerHint,
  loadStudentRewards,
} from '../../services/class1RewardsStore';
import { getChapterVisualBlueprint } from '../../data/class1Visuals';
import { ChapterSceneIllustration } from './ChapterSceneIllustration';
import { Class1ChapterPlayer } from './Class1ChapterPlayer';
import { Class1StickerAndAwardsDrawer } from './Class1StickerAndAwardsDrawer';
import type { LabSceneType } from '../../types/edunova';

interface Class1JourneyViewProps {
  studentId: string;
  studentName: string;
  isStaff?: boolean;
  externalRewardsTick?: number;
  onSummaryChange?: (summary: { totalStars: number; masteredCount: number }) => void;
  onOpen3DScene: (sceneId: LabSceneType) => void;
  onOpenInClassroom?: (chapterId: string) => void;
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
    <svg viewBox="0 0 36 36" className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" aria-hidden="true">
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
  externalRewardsTick = 0,
  onSummaryChange,
  onOpen3DScene,
  onOpenInClassroom,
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
  const [rewardsTick, setRewardsTick] = useState(0);
  const didSyncDefaultSubjectRef = useRef<string | null>(null);
  const [expandedUnitIds, setExpandedUnitIds] = useState<Set<string>>(() => new Set());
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
  const rewards = useMemo(
    () => loadStudentRewards(studentId),
    [studentId, rewardsTick, externalRewardsTick],
  );
  const nextSticker = useMemo(() => getNextStickerHint(rewards), [rewards]);

  useEffect(() => {
    onSummaryChange?.({ totalStars, masteredCount: masteredTotal });
  }, [onSummaryChange, totalStars, masteredTotal]);

  const recommendedChapter = useMemo(() => {
    const firstInProgress = CLASS1_CHAPTERS.find((c) => {
      const p = progressByChapter.get(c.id);
      return p && !p.mastered && ([1, 2, 3, 4, 5] as const).some((n) => p.steps[n]);
    });
    if (firstInProgress) return firstInProgress;
    const firstUnmastered = CLASS1_CHAPTERS.find((c) => !progressByChapter.get(c.id)?.mastered);
    return firstUnmastered || CLASS1_CHAPTERS[0];
  }, [progressByChapter]);

  useEffect(() => {
    if (loading) return;
    if (didSyncDefaultSubjectRef.current === studentId) return;
    didSyncDefaultSubjectRef.current = studentId;
    if (recommendedChapter?.subjectId) {
      setSelectedSubject(recommendedChapter.subjectId);
    }
  }, [loading, studentId, recommendedChapter]);

  const activeSubjectMeta = CLASS1_SUBJECTS.find((s) => s.id === selectedSubject) || CLASS1_SUBJECTS[0];
  const subjectUnits = useMemo(
    () => CLASS1_UNITS.filter((u) => u.subjectId === selectedSubject),
    [selectedSubject],
  );

  // Default expand only the active/first-unmastered unit per subject to avoid a 101-chapter scroll wall
  useEffect(() => {
    if (subjectUnits.length === 0) return;
    const recUnit = subjectUnits.find((u) =>
      getClass1ChaptersForUnit(u.id).some((c) => c.id === recommendedChapter?.id),
    );
    const firstOpenUnit = subjectUnits.find((u) =>
      getClass1ChaptersForUnit(u.id).some((c) => !progressByChapter.get(c.id)?.mastered),
    );
    const targetUnit = recUnit || firstOpenUnit || subjectUnits[0];
    setExpandedUnitIds(new Set([targetUnit.id]));
    // Re-pick default only when switching subjects or finishing initial progress load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSubject, loading]);

  const toggleUnit = (unitId: string) => {
    setExpandedUnitIds((prev) => {
      const next = new Set(prev);
      if (next.has(unitId)) next.delete(unitId);
      else next.add(unitId);
      return next;
    });
  };

  const allUnitsExpanded =
    subjectUnits.length > 0 && subjectUnits.every((u) => expandedUnitIds.has(u.id));

  const toggleAllUnits = () => {
    if (allUnitsExpanded) {
      setExpandedUnitIds(new Set());
    } else {
      setExpandedUnitIds(new Set(subjectUnits.map((u) => u.id)));
    }
  };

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
          onBackToTrail={() => {
            setActiveChapterId(null);
            setRewardsTick((t) => t + 1);
          }}
          onOpenChapter={(nextId) => {
            setActiveChapterId(nextId);
            loadProgress();
            setRewardsTick((t) => t + 1);
          }}
          onOpenStickerBook={() => setStickerDrawerOpen(true)}
          onOpenInClassroom={onOpenInClassroom}
        />
        <Class1StickerAndAwardsDrawer
          open={stickerDrawerOpen}
          onClose={() => {
            setStickerDrawerOpen(false);
            setRewardsTick((t) => t + 1);
          }}
          studentId={studentId}
          studentName={studentName}
          totalStars={totalStars}
          masteredCount={masteredTotal}
        />
      </>
    );
  }

  return (
    <div className="space-y-5 animate-fade-up max-w-6xl mx-auto">
      {/* Compact Top Greeting & Quiet Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            SCERT Kerala · Class 1
          </p>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight text-balance">
            Hello, {studentName}!
          </h1>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-x-3 gap-y-2 w-full sm:w-auto shrink-0">
          <div className="flex items-center gap-4 text-xs">
            <div className="inline-flex items-center gap-1.5 font-mono-num font-bold text-amber-700 dark:text-amber-400" title="Stars earned">
              <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
              <span>{totalStars}</span>
            </div>
            <div className="inline-flex items-center gap-1 font-mono-num font-semibold text-emerald-700 dark:text-emerald-400" title="Chapters mastered">
              <CheckCircle2 className="h-4 w-4" />
              <span>{masteredTotal}/101</span>
            </div>
            <div className="inline-flex items-center gap-1 font-mono-num font-semibold text-orange-700 dark:text-orange-400" title="Daily streak">
              <Flame className="h-4 w-4 text-orange-500" />
              <span>{rewards.streakDays}d</span>
            </div>
          </div>
          <div className="hidden sm:block h-5 w-px bg-slate-200 dark:bg-slate-800" />
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => audioGuide.toggleAutoRead()}
              aria-pressed={audioState.autoRead}
              className={`inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                audioState.autoRead
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <BookOpenCheck className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Auto-Read</span> {audioState.autoRead ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              onClick={() => audioGuide.toggleMuted()}
              aria-pressed={audioState.muted}
              aria-label={audioState.muted ? 'Unmute audio guide' : 'Mute audio guide'}
              className={`inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-lg border cursor-pointer shrink-0 transition-colors ${
                audioState.muted
                  ? 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {audioState.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Single Focused Hero: Continue Where You Left Off */}
      {recommendedChapter && (
        (() => {
          const recBp = getChapterVisualBlueprint(recommendedChapter);
          const recSubj = getClass1SubjectById(recommendedChapter.subjectId);
          const recPr = progressByChapter.get(recommendedChapter.id);
          const recSteps = recPr
            ? ([1, 2, 3, 4, 5] as const).filter((n) => recPr.steps[n]).length
            : 0;
          return (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4 sm:p-6 flex flex-col md:flex-row items-stretch md:items-center gap-5 shadow-xs">
              <div className="w-full md:w-56 shrink-0 rounded-xl overflow-hidden">
                <ChapterSceneIllustration
                  blueprint={recBp}
                  title={recommendedChapter.title}
                  lang={recommendedChapter.languageCode}
                  dir={recommendedChapter.dir}
                  compact
                />
              </div>
              <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {recSteps > 0 ? 'Continue Where You Left Off' : 'Start Next Adventure'}
                  </div>
                  <h2
                    dir={recommendedChapter.dir}
                    className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug text-balance"
                  >
                    {recommendedChapter.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 tabular-nums">
                    {recSubj?.name} · Ch {recommendedChapter.chapterNumber} · {recSteps}/5 steps done · {recBp.recommendedMiniGames.length} games &amp; drawing
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveChapterId(recommendedChapter.id)}
                    className="btn-tactile inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Play className="h-4 w-4 fill-white" />
                    {recSteps > 0 ? 'Continue' : 'Start Now'}
                  </button>
                  {onOpenInClassroom && (
                    <button
                      type="button"
                      onClick={() => onOpenInClassroom(recommendedChapter.id)}
                      className="btn-tactile inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-sm font-bold cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <GraduationCap className="h-4 w-4 shrink-0" />
                      AI Classroom
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setStickerDrawerOpen(true)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[48px] px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 cursor-pointer whitespace-nowrap"
                  >
                    <Award className="h-4 w-4 text-amber-500 shrink-0" />
                    <span>
                      Stickers <span className="font-mono-num text-slate-500 dark:text-slate-400">({rewards.unlockedStickers.length}/{CLASS1_STICKERS.length})</span>
                    </span>
                  </button>
                </div>

                {nextSticker && (
                  <button
                    type="button"
                    onClick={() => setStickerDrawerOpen(true)}
                    className="text-left text-[11px] text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer truncate max-w-full"
                  >
                    Next sticker: <span className="font-semibold text-slate-700 dark:text-slate-200">{nextSticker.title}</span> — {nextSticker.unlockHint}
                  </button>
                )}
              </div>
            </div>
          );
        })()
      )}

      {/* 5 Class 1 Subjects — Clean Compact Picker */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {CLASS1_SUBJECTS.map((subj, idx) => {
          const Icon = SUBJECT_ICONS[subj.id];
          const active = subj.id === selectedSubject;
          const subjProg = progressList.filter((p) => p.subjectId === subj.id);
          const subjDone = subjProg.filter((p) => p.mastered).length;
          const spanLastOnMobile = idx === CLASS1_SUBJECTS.length - 1 ? 'col-span-2 sm:col-span-1' : '';
          return (
            <button
              key={subj.id}
              type="button"
              onClick={() => {
                setSelectedSubject(subj.id);
                setLockedNotice(null);
                audioGuide.speak(`${subj.name}. ${subj.unitCount} units.`, 'en-IN');
              }}
              className={`min-h-[82px] text-left rounded-xl border p-3 sm:p-3.5 transition-colors cursor-pointer flex items-center justify-between gap-2 ${spanLastOnMobile} ${
                active
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] text-slate-900 dark:text-slate-100 hover:border-indigo-400'
              }`}
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-white' : subj.accentTextClass}`} />
                  <span className="text-sm font-bold leading-snug truncate">{subj.name}</span>
                </div>
                <div
                  dir={subj.dir}
                  className={`text-[11px] truncate ${active ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'}`}
                >
                  {subj.localName}
                </div>
                <div className={`text-[11px] font-mono-num tabular-nums ${active ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'}`}>
                  {subjDone}/{subj.chapterCount} done
                </div>
              </div>
              <SubjectProgressRing done={subjDone} total={subj.chapterCount} active={active} />
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={loadProgress}
            className="btn-tactile px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer whitespace-nowrap shrink-0"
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

      {/* Unit & Chapter Trail with Integrated Search/Filter */}
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug">
              {activeSubjectMeta.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {subjectUnits.length} units · {activeSubjectMeta.chapterCount} chapters · {activeSubjectMeta.bookTitles.join(' · ')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <div className="relative w-full sm:w-auto sm:flex-1 min-w-0 sm:min-w-[180px] md:w-60">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label="Search all 101 chapters"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chapters..."
                className="w-full min-h-[38px] pl-8 pr-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto">
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] p-0.5 shrink-0">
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
                    className={`min-h-[32px] px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      statusFilter === id
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!isGlobalSearching && subjectUnits.length > 1 && (
                  <button
                    type="button"
                    onClick={toggleAllUnits}
                    className="min-h-[38px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {allUnitsExpanded ? 'Collapse all' : 'Expand all'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    audioGuide.speak(
                      `${activeSubjectMeta.name}. You have ${subjectUnits.length} units. Tap any chapter to begin.`,
                      'en-IN',
                    )
                  }
                  aria-label={`Hear guide for ${activeSubjectMeta.name}`}
                  className="inline-flex items-center justify-center min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 cursor-pointer shrink-0"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {isGlobalSearching ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Search results for &ldquo;{searchQuery}&rdquo; ({searchMatches.length} found)
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Clear search
              </button>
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
                      className="text-left rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] p-3 cursor-pointer hover:border-indigo-500 flex flex-col gap-2"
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
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-16 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/50 animate-pulse"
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
            const isExpanded = statusFilter !== 'all' || expandedUnitIds.has(unit.id);

            return (
              <div
                key={unit.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] overflow-hidden"
              >
                <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors">
                  <button
                    type="button"
                    onClick={() => toggleUnit(unit.id)}
                    aria-expanded={isExpanded}
                    className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer"
                  >
                    <span className="h-7 w-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-mono-num font-bold flex items-center justify-center shrink-0">
                      {unit.unitNumber}
                    </span>
                    <div dir={unit.dir} className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                        {unit.title}
                      </h3>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {unit.theme || `Unit ${unit.unitNumber}`} · pp. {unit.pageRange}
                      </div>
                    </div>
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-mono-num font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">
                      {unitMastered}/{unitChapters.length}
                    </span>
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
                      className="inline-flex items-center justify-center min-h-[34px] min-w-[34px] rounded-lg text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 cursor-pointer shrink-0"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleUnit(unit.id)}
                      aria-label={isExpanded ? `Collapse ${unit.title}` : `Expand ${unit.title}`}
                      className="inline-flex items-center justify-center min-h-[34px] min-w-[34px] rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                    >
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 dark:border-slate-800 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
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
                              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 cursor-pointer hover:border-emerald-500'
                              : unlocked
                                ? 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] cursor-pointer hover:border-indigo-400'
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
                              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                                Ch {ch.chapterNumber} · {stepsDone}/5 steps
                              </div>
                              <div className={`text-sm font-bold leading-snug mt-0.5 ${unlocked ? 'text-slate-900 dark:text-slate-100' : 'text-slate-500'}`}>
                                {ch.title}
                              </div>
                            </div>
                            {mastered ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                            ) : unlocked ? (
                              <Play className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                            ) : (
                              <Lock className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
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
                                    ? 'Ready'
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
                )}
              </div>
            );
          })
        )}
      </div>

      <Class1StickerAndAwardsDrawer
        open={stickerDrawerOpen}
        onClose={() => {
          setStickerDrawerOpen(false);
          setRewardsTick((t) => t + 1);
        }}
        studentId={studentId}
        studentName={studentName}
        totalStars={totalStars}
        masteredCount={masteredTotal}
      />
    </div>
  );
};
