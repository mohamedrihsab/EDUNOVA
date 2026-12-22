import React, { useMemo, useState } from 'react';
import {
  Layers,
  Shuffle,
  HelpCircle,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  Box,
  Compass,
  ChevronRight,
  Lightbulb,
} from 'lucide-react';
import type { ExtractedBookUnit } from '../data/scertExtractedBooks';
import type { ChapterRecord, LabSceneType, StudioToolType } from '../types/edunova';

export interface UnitActivityCard {
  id: string;
  label: string;
  detail: string;
  chapterTitle: string;
}

export interface UnitFlashcard {
  id: string;
  front: string;
  back: string;
  sub?: string;
}

export interface UnitQuizItem {
  id: string;
  question: string;
  options: string[];
  answer: string;
  hint: string;
}

export interface NormalizedUnit {
  unitKey: string;
  title: string;
  subtitle: string;
  subject: string;
  grade: number;
  theme: string;
  overview: string;
  concepts: string[];
  flashcards: UnitFlashcard[];
  quiz: UnitQuizItem[];
  activities: UnitActivityCard[];
  recommendedTool: StudioToolType;
  recommendedToolLabel: string;
  recommendedScene: LabSceneType;
  recommendedSceneLabel: string;
}

export function recommendToolAndScene(
  subject: string,
  title: string,
  grade: number,
  explicitTool?: StudioToolType,
  explicitScene?: LabSceneType,
): {
  tool: StudioToolType;
  toolLabel: string;
  scene: LabSceneType;
  sceneLabel: string;
} {
  const s = subject.toLowerCase();
  const t = title.toLowerCase();

  let tool: StudioToolType = explicitTool || 'play';
  let toolLabel = 'Play & Learn Studio';
  let scene: LabSceneType = explicitScene || 'earth_day_night';
  let sceneLabel = 'Earth Day & Night 3D';

  if (s.includes('ict') || s.includes('computer') || t.includes('computer') || t.includes('mouse') || t.includes('keyboard') || t.includes('paint')) {
    tool = explicitTool || 'ict';
    toolLabel = 'ICT & Digital Lab';
    scene = explicitScene || 'computer_3d';
    sceneLabel = '3D Computer Workstation';
  } else if (s.includes('math')) {
    if (t.includes('time') || t.includes('clock') || t.includes('day') || t.includes('hour')) {
      tool = 'clock';
      toolLabel = 'Clock & Time Lab';
      scene = 'clock3d';
      sceneLabel = '3D Analog Clock';
    } else if (t.includes('money') || t.includes('coin') || t.includes('rupee') || t.includes('shop') || t.includes('price')) {
      tool = 'money';
      toolLabel = 'Money & Coins Shop';
      scene = grade <= 3 ? 'abacus3d' : 'placevalue3d';
      sceneLabel = grade <= 3 ? '3D Counting Abacus' : '3D Base-10 Blocks';
    } else if (t.includes('pattern') || t.includes('symmetry') || t.includes('order')) {
      tool = 'patterns';
      toolLabel = 'Patterns & Symmetry Lab';
      scene = 'geometry';
      sceneLabel = '3D Geometry Solids';
    } else if (t.includes('angle') || t.includes('shape') || t.includes('solid') || t.includes('geometry')) {
      tool = grade >= 3 ? 'angles' : 'patterns';
      toolLabel = grade >= 3 ? 'Angles & Protractor Lab' : 'Shapes & Patterns Lab';
      scene = 'geometry';
      sceneLabel = '3D Geometry Solids';
    } else if (t.includes('fraction') || t.includes('share') || t.includes('half')) {
      tool = 'fractions';
      toolLabel = 'Fraction Builder';
      scene = 'fractions3d';
      sceneLabel = '3D Fraction Blocks';
    } else if (t.includes('decimal') || t.includes('area') || t.includes('perimeter')) {
      tool = t.includes('decimal') ? 'decimals' : 'area';
      toolLabel = t.includes('decimal') ? 'Decimals & Shop' : 'Perimeter & Area Lab';
      scene = 'geometry';
      sceneLabel = '3D Geometry Solids';
    } else if (grade <= 2) {
      tool = 'numbers';
      toolLabel = 'Number Line & Bundles';
      scene = 'abacus3d';
      sceneLabel = '3D Counting Abacus';
    } else {
      tool = explicitTool || 'numbers';
      toolLabel = grade === 3 ? 'Number & Place Value Lab' : 'Fraction Builder';
      scene = explicitScene || 'placevalue3d';
      sceneLabel = '3D Base-10 Blocks';
    }
  } else if (s.includes('sci') || t.includes('plant') || t.includes('water') || t.includes('air') || t.includes('living')) {
    if (t.includes('water') || t.includes('rain') || t.includes('season')) {
      tool = 'nature';
      toolLabel = 'Living & Matter Sorter';
      scene = 'water_cycle';
      sceneLabel = '3D Water Cycle';
    } else if (t.includes('circuit') || t.includes('electric')) {
      tool = 'nature';
      toolLabel = 'Science Sorter Lab';
      scene = 'circuit';
      sceneLabel = '3D Electric Circuit';
    } else if (t.includes('solar') || t.includes('planet') || t.includes('earth')) {
      tool = 'nature';
      toolLabel = 'Science Sorter Lab';
      scene = 'solar';
      sceneLabel = '3D Solar System';
    } else if (t.includes('magnet')) {
      tool = 'nature';
      toolLabel = 'Science Sorter Lab';
      scene = 'magnet_poles';
      sceneLabel = '3D Magnet Field';
    } else if (t.includes('cell')) {
      tool = 'nature';
      toolLabel = 'Science Sorter Lab';
      scene = 'cell3d';
      sceneLabel = '3D Plant Cell';
    } else if (t.includes('light') || t.includes('prism')) {
      tool = 'nature';
      toolLabel = 'Science Sorter Lab';
      scene = 'prism_light';
      sceneLabel = '3D Glass Prism';
    } else if (t.includes('matter') || t.includes('solid') || t.includes('liquid')) {
      tool = 'nature';
      toolLabel = 'States of Matter Sorter';
      scene = 'states_of_matter';
      sceneLabel = '3D States of Matter';
    } else {
      tool = explicitTool || 'nature';
      toolLabel = 'Living & Matter Sorter';
      scene = explicitScene || 'plant';
      sceneLabel = '3D Plant Transport';
    }
  } else if (s.includes('social') || s.includes('env') || t.includes('map') || t.includes('town') || t.includes('home') || t.includes('kerala')) {
    if (t.includes('map') || t.includes('compass') || t.includes('direction')) {
      tool = 'compass';
      toolLabel = 'Compass Map Lab';
      scene = 'globe_lat_lon';
      sceneLabel = '3D Latitude & Longitude Globe';
    } else if (t.includes('environment') || t.includes('land') || t.includes('festival') || t.includes('mela')) {
      tool = 'map';
      toolLabel = 'Kerala & India Map Lab';
      scene = 'landforms3d';
      sceneLabel = '3D Kerala Landforms';
    } else {
      tool = explicitTool || 'map';
      toolLabel = 'Kerala & India Map Lab';
      scene = explicitScene || (grade <= 2 ? 'earth_day_night' : 'globe_lat_lon');
      sceneLabel = grade <= 2 ? '3D Earth Day & Night' : '3D Classroom Globe';
    }
  } else {
    // English, Malayalam, Hindi, Arabic
    tool = explicitTool || (grade <= 2 ? 'phonics' : 'grammar');
    toolLabel = grade <= 2 ? 'Phonics & Word Builder' : 'Grammar & Vocabulary Lab';
    scene = explicitScene || (grade === 1 ? 'plant' : 'earth_day_night');
    sceneLabel = grade === 1 ? '3D Plant Explorer' : '3D Earth Day & Night';
  }

  return { tool, toolLabel, scene, sceneLabel };
}

export function normalizeScertUnit(
  unit: ExtractedBookUnit,
  bookTitle: string,
  subject: string,
  grade = 1,
): NormalizedUnit {
  const concepts = Array.from(
    new Set(unit.chapters.flatMap((c) => c.coreConcepts || [])),
  ).slice(0, 12);

  const flashcards: UnitFlashcard[] = [];
  for (const ch of unit.chapters) {
    for (const v of ch.keyVocabulary || []) {
      flashcards.push({
        id: `${unit.id}-v-${ch.id}-${v.term}`,
        front: v.term,
        back: v.meaning,
        sub: [v.malayalam, v.hindi].filter(Boolean).join(' · ') || `Ch ${ch.chapterNumber}: ${ch.title}`,
      });
    }
    if (flashcards.length < 4) {
      for (const concept of ch.coreConcepts || []) {
        flashcards.push({
          id: `${unit.id}-c-${ch.id}-${concept}`,
          front: concept,
          back: ch.summary.slice(0, 120) + (ch.summary.length > 120 ? '…' : ''),
          sub: `Ch ${ch.chapterNumber}: ${ch.title}`,
        });
      }
    }
  }

  const quiz: UnitQuizItem[] = [];
  for (const ch of unit.chapters) {
    for (const [idx, sq] of (ch.sampleQuestions || []).entries()) {
      if (sq.options && sq.options.length >= 2) {
        quiz.push({
          id: `${unit.id}-q-${ch.id}-${idx}`,
          question: sq.question,
          options: sq.options,
          answer: sq.answer,
          hint: sq.hint || `Review Chapter ${ch.chapterNumber}: ${ch.title}`,
        });
      }
    }
  }

  // Fallback concept quiz if a unit has few MCQs
  if (quiz.length < 2 && concepts.length >= 2) {
    const firstCh = unit.chapters[0];
    quiz.push({
      id: `${unit.id}-auto-q1`,
      question: `Which concept is taught in Unit ${unit.unitNumber}: ${unit.unitTitle}?`,
      options: [concepts[0], 'Volcanic Eruptions', 'Deep Sea Submarines', 'Galaxy Collisions'],
      answer: concepts[0],
      hint: firstCh ? `Check the overview for ${firstCh.title}.` : unit.theme,
    });
  }

  const activities: UnitActivityCard[] = [];
  for (const ch of unit.chapters) {
    for (const [idx, act] of (ch.activities || []).entries()) {
      activities.push({
        id: `${unit.id}-a-${ch.id}-${idx}`,
        label: act,
        detail: ch.learningOutcomes?.[idx] || ch.learningOutcomes?.[0] || unit.theme,
        chapterTitle: `Ch ${ch.chapterNumber}: ${ch.title}`,
      });
    }
  }

  const rec = recommendToolAndScene(subject, `${unit.unitTitle} ${unit.theme}`, grade);

  return {
    unitKey: unit.id,
    title: `Unit ${unit.unitNumber}: ${unit.unitTitle}`,
    subtitle: `${bookTitle} · ${subject} · pp. ${unit.pageRange}`,
    subject,
    grade,
    theme: unit.theme,
    overview: unit.overview,
    concepts,
    flashcards: flashcards.slice(0, 14),
    quiz: quiz.slice(0, 8),
    activities: activities.slice(0, 10),
    recommendedTool: rec.tool,
    recommendedToolLabel: rec.toolLabel,
    recommendedScene: rec.scene,
    recommendedSceneLabel: rec.sceneLabel,
  };
}

export function normalizeChapterUnit(chapter: ChapterRecord, subjectName: string): NormalizedUnit {
  const flashcards: UnitFlashcard[] = chapter.keyVocabulary.map((v, idx) => ({
    id: `${chapter.id}-v-${idx}`,
    front: v.term,
    back: v.meaning,
    sub: [v.malayalam, v.hindi].filter(Boolean).join(' · ') || subjectName,
  }));

  const quiz: UnitQuizItem[] = (chapter.workedExamples || []).slice(0, 4).map((ex, idx) => ({
    id: `${chapter.id}-exq-${idx}`,
    question: ex.problem,
    options: [
      ex.answer,
      'Needs another step',
      'Check units carefully',
      'Compare with formula',
    ].filter((v, i, a) => a.indexOf(v) === i),
    answer: ex.answer,
    hint: ex.steps[0] || `Review ${chapter.title}`,
  }));

  if (chapter.topics.length > 0 && quiz.length < 3) {
    quiz.push({
      id: `${chapter.id}-topic-q`,
      question: `Which topic belongs to "${chapter.title}"?`,
      options: [chapter.topics[0].title, 'Tectonic Plate Drift', 'Roman Numerals XL', 'Binary Machine Code'],
      answer: chapter.topics[0].title,
      hint: chapter.overview.slice(0, 100),
    });
  }

  const activities: UnitActivityCard[] = chapter.topics.map((t, idx) => ({
    id: `${chapter.id}-t-${idx}`,
    label: t.title,
    detail: t.summary,
    chapterTitle: `Part ${idx + 1} · ${t.durationMinutes} min`,
  }));

  const rec = recommendToolAndScene(
    subjectName,
    chapter.title,
    chapter.grade,
    chapter.studioToolId,
    chapter.scene3dId,
  );

  return {
    unitKey: `ch-${chapter.id}`,
    title: `Ch ${chapter.number}: ${chapter.title}`,
    subtitle: `Class ${chapter.grade} · ${subjectName}`,
    subject: subjectName,
    grade: chapter.grade,
    theme: chapter.realLifeExample || chapter.sourceLabel,
    overview: chapter.overview,
    concepts: chapter.topics.flatMap((t) => t.concepts).slice(0, 12),
    flashcards: flashcards.slice(0, 14),
    quiz: quiz.slice(0, 6),
    activities,
    recommendedTool: rec.tool,
    recommendedToolLabel: rec.toolLabel,
    recommendedScene: rec.scene,
    recommendedSceneLabel: rec.sceneLabel,
  };
}

interface UnitInteractiveLabProps {
  unit: NormalizedUnit;
  onOpenStudio?: (toolId: StudioToolType) => void;
  onOpen3D?: (sceneId: LabSceneType) => void;
  onSolved?: (unitKey: string) => void;
  compact?: boolean;
}

type LabMode = 'flashcards' | 'match' | 'quiz' | 'activities';

export const UnitInteractiveLab: React.FC<UnitInteractiveLabProps> = ({
  unit,
  onOpenStudio,
  onOpen3D,
  onSolved,
  compact = false,
}) => {
  const [mode, setMode] = useState<LabMode>('flashcards');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownIds, setKnownIds] = useState<Record<string, boolean>>({});

  // Match game state
  const matchPairs = useMemo(() => unit.flashcards.slice(0, 4), [unit.flashcards]);
  const shuffledBacks = useMemo(() => {
    const arr = [...matchPairs];
    arr.sort((a, b) => a.back.localeCompare(b.back));
    return arr;
  }, [matchPairs]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Record<string, boolean>>({});
  const [matchFeedback, setMatchFeedback] = useState<string | null>(null);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [showQuizHints, setShowQuizHints] = useState<Record<string, boolean>>({});

  // Activity checklist state
  const [checkedActs, setCheckedActs] = useState<Record<string, boolean>>({});

  // Subject mini-builder state (interactive scramble / counting)
  const [counterVal, setCounterVal] = useState(3);
  const isMath = unit.subject.toLowerCase().includes('math');

  const safeCardIdx = unit.flashcards.length > 0 ? cardIdx % unit.flashcards.length : 0;
  const activeCard = unit.flashcards[safeCardIdx];
  const knownCount = unit.flashcards.filter((c) => knownIds[c.id]).length;
  const doneActCount = unit.activities.filter((a) => checkedActs[a.id]).length;
  const matchedCount = matchPairs.filter((p) => matchedIds[p.id]).length;
  const correctQuizCount = unit.quiz.filter(
    (q) => quizAnswers[q.id] && quizAnswers[q.id].trim().toLowerCase() === q.answer.trim().toLowerCase(),
  ).length;

  const handleMatchRight = (pairId: string) => {
    if (!selectedLeft) {
      setMatchFeedback('Tap a term on the left first.');
      return;
    }
    if (selectedLeft === pairId) {
      const next = { ...matchedIds, [pairId]: true };
      setMatchedIds(next);
      setSelectedLeft(null);
      setMatchFeedback('Correct match!');
      if (Object.keys(next).length >= matchPairs.length) {
        onSolved?.(`${unit.unitKey}:match`);
      }
    } else {
      setMatchFeedback('Not quite — try matching a different meaning.');
    }
  };

  return (
    <div
      className={`rounded-xl border border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/40 dark:bg-indigo-950/20 ${
        compact ? 'p-4' : 'p-5'
      } space-y-4`}
    >
      {/* Header & Direct Studio / 3D Lab Launchers */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            Unit-Wise Interactive Learning Lab
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
            {unit.title}
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {unit.subtitle} · Theme: {unit.theme}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenStudio && (
            <button
              type="button"
              onClick={() => onOpenStudio(unit.recommendedTool)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold cursor-pointer"
            >
              <Compass className="h-3.5 w-3.5" />
              {unit.recommendedToolLabel}
            </button>
          )}
          {onOpen3D && (
            <button
              type="button"
              onClick={() => onOpen3D(unit.recommendedScene)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-300 dark:border-cyan-800 bg-white dark:bg-[#151C30] text-cyan-800 dark:text-cyan-300 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 text-[11px] font-semibold cursor-pointer"
            >
              <Box className="h-3.5 w-3.5" />
              {unit.recommendedSceneLabel}
            </button>
          )}
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 w-fit text-xs">
        {(
          [
            { id: 'flashcards', label: `Flip Cards (${knownCount}/${unit.flashcards.length})`, icon: Layers },
            { id: 'match', label: `Match Game (${matchedCount}/${matchPairs.length})`, icon: Shuffle },
            { id: 'quiz', label: `Unit Quiz (${correctQuizCount}/${unit.quiz.length})`, icon: HelpCircle },
            { id: 'activities', label: `Hands-On (${doneActCount}/${unit.activities.length})`, icon: CheckCircle2 },
          ] as { id: LabMode; label: string; icon: typeof Layers }[]
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium cursor-pointer transition-colors ${
                mode === tab.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* MODE 1: FLASHCARD FLIPPER */}
      {mode === 'flashcards' && (
        <div className="space-y-3">
          {!activeCard ? (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4 text-xs text-slate-500">
              No vocabulary cards available for this unit yet. Try the Hands-On tab or open the Studio launcher above.
            </div>
          ) : (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="w-full min-h-[140px] rounded-xl border-2 border-indigo-200 dark:border-indigo-800 bg-white dark:bg-[#151C30] p-5 text-center cursor-pointer transition-colors hover:border-indigo-500 flex flex-col items-center justify-center gap-2"
              >
                <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                  {flipped ? 'Meaning / Explanation (Tap to flip back)' : `Card ${safeCardIdx + 1} of ${unit.flashcards.length} (Tap to reveal)`}
                </div>
                <div className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {flipped ? activeCard.back : activeCard.front}
                </div>
                {activeCard.sub && (
                  <div className="text-xs text-cyan-700 dark:text-cyan-400">{activeCard.sub}</div>
                )}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCardIdx((i) => (i - 1 + unit.flashcards.length) % unit.flashcards.length);
                      setFlipped(false);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] cursor-pointer hover:border-indigo-400"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCardIdx((i) => (i + 1) % unit.flashcards.length);
                      setFlipped(false);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] cursor-pointer hover:border-indigo-400"
                  >
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const next = { ...knownIds, [activeCard.id]: !knownIds[activeCard.id] };
                    setKnownIds(next);
                    if (Object.values(next).filter(Boolean).length >= Math.min(3, unit.flashcards.length)) {
                      onSolved?.(`${unit.unitKey}:cards`);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                    knownIds[activeCard.id]
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {knownIds[activeCard.id] ? 'Mastered!' : 'Mark as Known'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: TAP-TO-MATCH GAME */}
      {mode === 'match' && (
        <div className="space-y-3">
          {matchPairs.length < 2 ? (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4 text-xs text-slate-500">
              Need at least 2 terms for the matching game. Use the Flip Cards or Unit Quiz tabs instead.
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>Tap a term on the left, then tap its matching meaning on the right.</span>
                <button
                  type="button"
                  onClick={() => {
                    setMatchedIds({});
                    setSelectedLeft(null);
                    setMatchFeedback(null);
                  }}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-2">
                  {matchPairs.map((pair) => {
                    const done = Boolean(matchedIds[pair.id]);
                    const sel = selectedLeft === pair.id;
                    return (
                      <button
                        key={pair.id}
                        type="button"
                        disabled={done}
                        onClick={() => {
                          setSelectedLeft(pair.id);
                          setMatchFeedback(null);
                        }}
                        className={`w-full text-left px-3 py-2.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                          done
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                            : sel
                              ? 'border-indigo-600 bg-indigo-600 text-white'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-800 dark:text-slate-200 hover:border-indigo-400'
                        }`}
                      >
                        {done ? '✓ ' : ''}{pair.front}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2">
                  {shuffledBacks.map((pair) => {
                    const done = Boolean(matchedIds[pair.id]);
                    return (
                      <button
                        key={pair.id}
                        type="button"
                        disabled={done}
                        onClick={() => handleMatchRight(pair.id)}
                        className={`w-full text-left px-3 py-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                          done
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-700 dark:text-slate-300 hover:border-cyan-500'
                        }`}
                      >
                        {pair.back}
                      </button>
                    );
                  })}
                </div>
              </div>

              {matchFeedback && (
                <div
                  className={`text-xs font-semibold ${
                    matchFeedback.startsWith('Correct')
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {matchFeedback}
                </div>
              )}

              {matchedCount === matchPairs.length && (
                <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                  Great job! All {matchPairs.length} unit terms matched!
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* MODE 3: UNIT QUICK QUIZ */}
      {mode === 'quiz' && (
        <div className="space-y-3">
          {unit.quiz.length === 0 ? (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4 text-xs text-slate-500">
              No unit quiz questions yet. Practice with the Flip Cards and Hands-On activities.
            </div>
          ) : (
            unit.quiz.map((q, idx) => {
              const picked = quizAnswers[q.id];
              const isCorrect =
                picked && picked.trim().toLowerCase() === q.answer.trim().toLowerCase();
              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4 space-y-2.5 text-xs"
                >
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    {idx + 1}. {q.question}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt) => {
                      const active = picked === opt;
                      const match = opt.trim().toLowerCase() === q.answer.trim().toLowerCase();
                      let cls =
                        'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-200 hover:border-indigo-400';
                      if (active && match) {
                        cls =
                          'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                      } else if (active && !match) {
                        cls =
                          'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            const next = { ...quizAnswers, [q.id]: opt };
                            setQuizAnswers(next);
                            if (match) onSolved?.(`${unit.unitKey}:quiz`);
                          }}
                          className={`text-left px-3 py-2 rounded-lg border cursor-pointer transition-colors ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setShowQuizHints((h) => ({ ...h, [q.id]: !h[q.id] }))}
                      className="inline-flex items-center gap-1 text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      <Lightbulb className="h-3 w-3" />
                      {showQuizHints[q.id] ? 'Hide Hint' : 'Need a Hint?'}
                    </button>
                    {picked && (
                      <span
                        className={
                          isCorrect
                            ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                            : 'text-amber-700 dark:text-amber-400 font-semibold'
                        }
                      >
                        {isCorrect ? 'Correct!' : 'Try again'}
                      </span>
                    )}
                  </div>
                  {showQuizHints[q.id] && (
                    <div className="text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 rounded-md px-3 py-2 border border-slate-200 dark:border-slate-800">
                      {q.hint}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* MODE 4: SUBJECT-ADAPTED HANDS-ON ACTIVITIES */}
      {mode === 'activities' && (
        <div className="space-y-3">
          {isMath && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  Quick Grouping Counter (Visual Math Pad)
                </span>
                <span className="font-mono-num font-bold text-indigo-600 dark:text-indigo-400">
                  {counterVal} items
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 min-h-[28px]">
                {Array.from({ length: counterVal }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-6 h-6 rounded-md inline-flex items-center justify-center text-[10px] font-bold text-white ${
                      i < 10 ? 'bg-indigo-600' : 'bg-cyan-600'
                    }`}
                  >
                    {i + 1}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setCounterVal((v) => Math.max(1, v - 1))}
                  className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  − 1
                </button>
                <button
                  type="button"
                  onClick={() => setCounterVal((v) => Math.min(20, v + 1))}
                  className="px-3 py-1 rounded-lg bg-indigo-600 text-white cursor-pointer"
                >
                  + 1
                </button>
                <button
                  type="button"
                  onClick={() => setCounterVal((v) => Math.min(20, v + 5))}
                  className="px-3 py-1 rounded-lg bg-cyan-600 text-white cursor-pointer"
                >
                  + 5
                </button>
                <span className="text-[11px] text-slate-500">
                  {Math.floor(counterVal / 10)} ten(s) + {counterVal % 10} one(s) · {counterVal % 2 === 0 ? 'Even' : 'Odd'}
                </span>
              </div>
            </div>
          )}

          {unit.activities.length > 0 ? (
            <div className="space-y-2">
              {unit.activities.map((act) => {
                const done = Boolean(checkedActs[act.id]);
                return (
                  <label
                    key={act.id}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs cursor-pointer transition-colors ${
                      done
                        ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] hover:border-indigo-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={(e) => {
                        const next = { ...checkedActs, [act.id]: e.target.checked };
                        setCheckedActs(next);
                        if (Object.values(next).filter(Boolean).length >= Math.min(2, unit.activities.length)) {
                          onSolved?.(`${unit.unitKey}:activities`);
                        }
                      }}
                      className="mt-0.5 accent-emerald-600"
                    />
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{act.label}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {act.chapterTitle} — {act.detail}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          ) : (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4 text-xs text-slate-500">
              Try the recommended Studio &amp; 3D Lab buttons above for hands-on practice!
            </div>
          )}
        </div>
      )}
    </div>
  );
};
