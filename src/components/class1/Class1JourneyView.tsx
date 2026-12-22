import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Play,
  Star,
  Volume2,
  VolumeX,
  BookOpenCheck,
  BookOpen,
  Monitor,
  Calculator,
  Globe,
  Languages,
} from 'lucide-react';
import {
  CLASS1_SUBJECTS,
  CLASS1_UNITS,
  MASTERY_PASS_PERCENT,
  getClass1ChaptersForUnit,
  type Class1SubjectCode,
} from '../../data/class1Canonical';
import type { ChapterProgressRecord, Class1LockConfig } from '../../../api/_lib/class1ProgressStore';
import { fetchClass1Progress } from '../../services/class1Api';
import { audioGuide, type AudioGuideState } from '../../services/audioGuideService';
import { getChapterVisualBlueprint } from '../../data/class1Visuals';
import { ChapterSceneIllustration } from './ChapterSceneIllustration';
import { Class1ChapterPlayer } from './Class1ChapterPlayer';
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
      .catch((err) => setErrorMsg(err instanceof Error ? err.message : 'Unable to load journey progress.'))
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

  const activeSubjectMeta = CLASS1_SUBJECTS.find((s) => s.id === selectedSubject) || CLASS1_SUBJECTS[0];
  const subjectUnits = useMemo(
    () => CLASS1_UNITS.filter((u) => u.subjectId === selectedSubject),
    [selectedSubject],
  );

  if (activeChapterId) {
    return (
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
      />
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

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <div className="flex items-center gap-2">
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
                <Icon className={`h-5 w-5 shrink-0 ${active ? 'text-white' : subj.accentTextClass}`} />
                <span className={`text-[11px] font-mono-num font-semibold ${active ? 'text-indigo-100' : 'text-slate-500'}`}>
                  {subjDone}/{subj.chapterCount}
                </span>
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

        {loading ? (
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
            const unitChapters = getClass1ChaptersForUnit(unit.id);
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
    </div>
  );
};
