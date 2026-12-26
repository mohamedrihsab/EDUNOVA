import React, { useMemo, useState } from 'react';
import { RotateCcw, Sparkles, Star, Volume2 } from 'lucide-react';
import {
  KG_COLOR_MIXES,
  KG_DAYS_OF_WEEK,
  KG_DAY_ROUTINES,
  KG_SHAPES,
  KG_SORT_ROUNDS,
} from '../../data/kgCurriculum';
import { audioGuide } from '../../services/audioGuideService';
import { soundEffects } from '../../services/soundEffectsService';
import { PipMascot } from '../kids/PipMascot';
import { KgFingerTracePad } from './KgFingerTracePad';

interface KgMathsPlaygroundProps {
  onEarnStar: (count?: number) => void;
}

type MathsMode = 'count' | 'shapes' | 'colors' | 'patterns' | 'compare' | 'sort' | 'trace' | 'days';

const NUMBER_TRACE_ITEMS = [
  { char: '1', label: 'One', emoji: '🍎', speakText: 'One!', lang: 'en-IN' as const },
  { char: '2', label: 'Two', emoji: '🦆', speakText: 'Two!', lang: 'en-IN' as const },
  { char: '3', label: 'Three', emoji: '🎈', speakText: 'Three!', lang: 'en-IN' as const },
  { char: '4', label: 'Four', emoji: '⭐', speakText: 'Four!', lang: 'en-IN' as const },
  { char: '5', label: 'Five', emoji: '🥭', speakText: 'Five!', lang: 'en-IN' as const },
];

const SCALE_NOTES = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25];

const ShapeGraphic: React.FC<{ id: string; color: string }> = ({ id, color }) => {
  switch (id) {
    case 'circle':
      return <circle cx="50" cy="50" r="38" fill={color} />;
    case 'square':
      return <rect x="15" y="15" width="70" height="70" rx="12" fill={color} />;
    case 'triangle':
      return <polygon points="50,12 90,86 10,86" fill={color} stroke={color} strokeWidth="6" strokeLinejoin="round" />;
    case 'star':
      return (
        <polygon
          points="50,8 62,36 92,38 69,58 76,88 50,72 24,88 31,58 8,38 38,36"
          fill={color}
          stroke={color}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      );
    case 'heart':
      return (
        <path
          d="M50 85 C20 65, 10 42, 24 25 C34 13, 46 20, 50 30 C54 20, 66 13, 76 25 C90 42, 80 65, 50 85 Z"
          fill={color}
        />
      );
    default:
      return <ellipse cx="50" cy="50" rx="42" ry="28" fill={color} />;
  }
};

const PATTERN_LEVELS = [
  { seq: ['🔴', '🟡', '🔴', '🟡'], answer: '🔴', choices: ['🔴', '🔵', '🟢'], label: 'Red, Yellow, Red, Yellow... what comes next?' },
  { seq: ['⭐', '🌙', '⭐', '🌙'], answer: '⭐', choices: ['🌙', '⭐', '🍎'], label: 'Star, Moon, Star, Moon... what comes next?' },
  { seq: ['🍎', '🍎', '🍌', '🍎', '🍎'], answer: '🍌', choices: ['🍇', '🍎', '🍌'], label: 'Apple, Apple, Banana... what comes next?' },
  { seq: ['🐸', '🦋', '🐸', '🦋'], answer: '🐸', choices: ['🐱', '🐸', '🦋'], label: 'Frog, Butterfly, Frog, Butterfly... what comes next?' },
  { seq: ['🚗', '🚌', '🚂', '🚗', '🚌'], answer: '🚂', choices: ['🚂', '🚗', '✈️'], label: 'Car, Bus, Train... what comes next?' },
  { seq: ['🌸', '🍃', '🍃', '🌸', '🍃'], answer: '🍃', choices: ['🌸', '🍃', '🌻'], label: 'Flower, Leaf, Leaf... what comes next?' },
];

const COMPARE_ROUNDS = [
  { emoji: '🍎', left: 5, right: 2, ask: 'more' as const },
  { emoji: '🥭', left: 2, right: 6, ask: 'more' as const },
  { emoji: '⭐', left: 1, right: 4, ask: 'less' as const },
  { emoji: '🍓', left: 6, right: 3, ask: 'less' as const },
  { emoji: '🍪', left: 3, right: 5, ask: 'more' as const },
  { emoji: '🐥', left: 4, right: 1, ask: 'less' as const },
];

export const KgMathsPlayground: React.FC<KgMathsPlaygroundProps> = ({ onEarnStar }) => {
  const [mode, setMode] = useState<MathsMode>('count');
  const [counted, setCounted] = useState<number[]>([]);
  const [goal, setGoal] = useState(5);
  const [mixIdx, setMixIdx] = useState(0);
  const [patternIdx, setPatternIdx] = useState(0);
  const [bigMsg, setBigMsg] = useState<string | null>(null);
  const [patMsg, setPatMsg] = useState<string | null>(null);

  // Shape hunt state
  const [huntIdx, setHuntIdx] = useState(0);
  const [huntMsg, setHuntMsg] = useState<string | null>(null);

  // More or Less state
  const [compareIdx, setCompareIdx] = useState(0);
  const [compareMsg, setCompareMsg] = useState<string | null>(null);

  // Active day of week
  const [selectedDay, setSelectedDay] = useState(0);

  // Sort Game state
  const [sortRoundIdx, setSortRoundIdx] = useState(0);
  const [sortItemIdx, setSortItemIdx] = useState(0);
  const [sortMsg, setSortMsg] = useState<string | null>(null);
  const [sortedLeft, setSortedLeft] = useState<string[]>([]);
  const [sortedRight, setSortedRight] = useState<string[]>([]);

  const toggleMango = (num: number) => {
    setCounted((prev) => {
      if (prev.includes(num)) return prev.filter((n) => n !== num);
      const next = [...prev, num];
      const countNow = next.length;
      soundEffects.playNote(SCALE_NOTES[(countNow - 1) % SCALE_NOTES.length]);
      audioGuide.unlock();
      audioGuide.speak(String(countNow), 'en-IN', { id: `kg-num-${countNow}`, unmute: true });
      if (countNow === goal) {
        soundEffects.playApplause();
        onEarnStar(2);
        window.setTimeout(() => audioGuide.playPraise('en-IN'), 500);
      }
      return next;
    });
  };

  const resetCount = (nextGoal?: number) => {
    soundEffects.playFlip();
    setCounted([]);
    if (nextGoal) setGoal(nextGoal);
  };

  const activeMix = KG_COLOR_MIXES[mixIdx];
  const activePattern = PATTERN_LEVELS[patternIdx % PATTERN_LEVELS.length];
  const activeCompare = COMPARE_ROUNDS[compareIdx % COMPARE_ROUNDS.length];
  const huntTarget = KG_SHAPES[huntIdx % KG_SHAPES.length];

  const huntChoices = useMemo(() => {
    const others = KG_SHAPES.filter((s) => s.id !== huntTarget.id);
    const pick = [...others].sort(() => Math.random() - 0.5).slice(0, 2);
    return [...pick, huntTarget].sort((a, b) => a.name.localeCompare(b.name));
  }, [huntTarget]);

  const handleComparePick = (side: 'left' | 'right') => {
    const isLeftCorrect =
      activeCompare.ask === 'more'
        ? activeCompare.left > activeCompare.right
        : activeCompare.left < activeCompare.right;
    const correct = side === 'left' ? isLeftCorrect : !isLeftCorrect;
    if (correct) {
      soundEffects.playApplause();
      onEarnStar(1);
      audioGuide.playPraise('en-IN');
      setCompareMsg(
        `Yay! ${side === 'left' ? activeCompare.left : activeCompare.right} is ${activeCompare.ask.toUpperCase()}!`,
      );
      window.setTimeout(() => {
        setCompareIdx((i) => i + 1);
        setCompareMsg(null);
      }, 1500);
    } else {
      soundEffects.playTryAgain();
      audioGuide.playTryAgain('en-IN');
      setCompareMsg(`Count carefully! Which basket has ${activeCompare.ask.toUpperCase()}?`);
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* 8 Big Play Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {[
          { id: 'count' as MathsMode, label: 'Count 1–10', emoji: '🥭' },
          { id: 'shapes' as MathsMode, label: 'Shapes', emoji: '⭐' },
          { id: 'colors' as MathsMode, label: 'Color Mix', emoji: '🎨' },
          { id: 'patterns' as MathsMode, label: 'Patterns', emoji: '🚂' },
          { id: 'compare' as MathsMode, label: 'More/Less', emoji: '🧺' },
          { id: 'sort' as MathsMode, label: 'Sort Game', emoji: '🗂️' },
          { id: 'trace' as MathsMode, label: 'Trace 1–5', emoji: '✍️' },
          { id: 'days' as MathsMode, label: 'Days/Time', emoji: '🌅' },
        ].map((item) => {
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                soundEffects.playFlip();
                setMode(item.id);
              }}
              className={`kid-press min-h-[56px] rounded-2xl border-2 px-2.5 py-2 flex items-center justify-center gap-1.5 font-display font-bold text-xs sm:text-sm cursor-pointer ${
                active
                  ? 'bg-amber-400 border-amber-500 text-amber-950 shadow-[0_4px_0_#D97706]'
                  : 'bg-white dark:bg-[#1A233A] border-[#E8E2D5] dark:border-slate-700 text-slate-800 dark:text-slate-100 shadow-[0_3px_0_#E5DEC9] dark:shadow-[0_3px_0_#0B1120]'
              }`}
            >
              <span className="text-lg" aria-hidden="true">{item.emoji}</span>
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* MODE 1: TOUCH & COUNT 1-10 */}
      {mode === 'count' && (
        <div className="kid-card p-5 sm:p-7 space-y-6 bg-amber-50/60 dark:bg-amber-950/25 border-amber-300 dark:border-amber-700">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <PipMascot
              size="sm"
              message={
                counted.length === goal
                  ? `Hooray! You counted ${goal} yummy mangoes!`
                  : `Tap ${goal} mangoes to feed Pip! (${counted.length} of ${goal})`
              }
            />
            <div className="flex items-center gap-2">
              <div className="font-display text-4xl font-bold text-amber-900 dark:text-amber-200 tabular-nums px-4 py-1 rounded-2xl bg-white dark:bg-slate-900 border-2 border-amber-300 dark:border-amber-700">
                {counted.length}
              </div>
              <button
                type="button"
                onClick={() => resetCount(goal >= 10 ? 3 : goal + 2)}
                className="kid-press h-12 px-4 rounded-2xl bg-sky-500 text-white font-display font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" /> New
              </button>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-3 sm:gap-4">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => {
              const picked = counted.includes(num);
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => toggleMango(num)}
                  className={`kid-press aspect-square rounded-3xl border-2 flex flex-col items-center justify-center cursor-pointer transition-all ${
                    picked
                      ? 'bg-amber-400 border-amber-500 scale-105 shadow-[0_4px_0_#D97706]'
                      : 'bg-white dark:bg-[#1E2942] border-[#E8E2D5] dark:border-slate-700 opacity-75 hover:opacity-100'
                  }`}
                >
                  <span className={`text-4xl sm:text-5xl transition-transform ${picked ? 'scale-110' : 'grayscale-[0.4]'}`} aria-hidden="true">
                    🥭
                  </span>
                  <span className="font-display text-sm font-bold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                    {num}
                  </span>
                </button>
              );
            })}
          </div>

          {counted.length === goal && (
            <div className="flex items-center justify-center gap-2 font-display text-xl font-bold text-emerald-700 dark:text-emerald-300">
              <Star className="h-6 w-6 fill-amber-400 text-amber-500" />
              Yay! You earned 2 golden stars!
              <Star className="h-6 w-6 fill-amber-400 text-amber-500" />
            </div>
          )}
        </div>
      )}

      {/* MODE 2: BIG SHAPES + SHAPE HUNT GAME */}
      {mode === 'shapes' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {KG_SHAPES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  soundEffects.playCorrect();
                  audioGuide.unlock();
                  audioGuide.speak(`${s.name}! ${s.everyday}`, 'en-IN', { id: `kg-sh-${s.id}`, unmute: true });
                }}
                className="kid-press kid-card p-5 flex flex-col items-center text-center gap-2 cursor-pointer"
              >
                <svg viewBox="0 0 100 100" className="h-24 w-24 sm:h-28 sm:w-28 drop-shadow-sm" aria-hidden="true">
                  <ShapeGraphic id={s.id} color={s.color} />
                </svg>
                <div className="font-display text-2xl font-bold text-slate-900 dark:text-white">{s.name}</div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{s.everyday}</p>
              </button>
            ))}
          </div>

          {/* Shape Hunt Mini-Game */}
          <div className="kid-card p-5 sm:p-6 space-y-4 bg-sky-50/70 dark:bg-sky-950/30 border-sky-300 dark:border-sky-700">
            <PipMascot
              size="sm"
              message={huntMsg || `Shape Hunt! Can you tap the ${huntTarget.name}?`}
            />
            <div className="grid grid-cols-3 gap-3">
              {huntChoices.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    if (s.id === huntTarget.id) {
                      soundEffects.playSparkle();
                      onEarnStar(1);
                      audioGuide.playPraise('en-IN');
                      setHuntMsg(`Yay! You found the ${s.name}!`);
                      window.setTimeout(() => {
                        setHuntIdx((i) => i + 1);
                        setHuntMsg(null);
                      }, 1400);
                    } else {
                      soundEffects.playTryAgain();
                      audioGuide.playTryAgain('en-IN');
                      setHuntMsg(`That is a ${s.name}! Try finding the ${huntTarget.name}.`);
                    }
                  }}
                  className="kid-press p-4 rounded-3xl border-2 border-[#E8E2D5] dark:border-slate-700 bg-white dark:bg-[#1E2942] flex items-center justify-center cursor-pointer"
                >
                  <svg viewBox="0 0 100 100" className="h-20 w-20" aria-label={s.name}>
                    <ShapeGraphic id={s.id} color={s.color} />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: COLOUR MIXING MAGIC */}
      {mode === 'colors' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {KG_COLOR_MIXES.map((m, i) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  soundEffects.playPop();
                  setMixIdx(i);
                  audioGuide.unlock();
                  audioGuide.speak(`${m.first} plus ${m.second} makes ${m.result}! ${m.example}`, 'en-IN', {
                    id: `kg-mix-${m.id}`,
                    unmute: true,
                  });
                }}
                className={`kid-press min-h-[48px] px-5 rounded-2xl border-2 font-display font-bold text-sm sm:text-base cursor-pointer ${
                  mixIdx === i
                    ? 'bg-violet-500 border-violet-600 text-white shadow-[0_3px_0_#6D28D9]'
                    : 'bg-white dark:bg-[#1A233A] border-[#E8E2D5] dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {m.emoji} {m.result}
              </button>
            ))}
          </div>

          <div className="kid-card p-6 sm:p-10 text-center space-y-6">
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <div className="flex flex-col items-center gap-2">
                <div
                  className="h-24 w-24 sm:h-28 sm:w-28 rounded-full border-4 border-white shadow-md"
                  style={{ backgroundColor: activeMix.firstHex }}
                />
                <span className="font-display text-lg font-bold text-slate-900 dark:text-white">{activeMix.first}</span>
              </div>
              <span className="font-display text-4xl font-bold text-slate-400">+</span>
              <div className="flex flex-col items-center gap-2">
                <div
                  className="h-24 w-24 sm:h-28 sm:w-28 rounded-full border-4 border-slate-200 shadow-md"
                  style={{ backgroundColor: activeMix.secondHex }}
                />
                <span className="font-display text-lg font-bold text-slate-900 dark:text-white">{activeMix.second}</span>
              </div>
              <span className="font-display text-4xl font-bold text-slate-400">=</span>
              <button
                type="button"
                onClick={() => {
                  soundEffects.playCorrect();
                  onEarnStar(1);
                  audioGuide.speak(`Magic! ${activeMix.result}! ${activeMix.example}`, 'en-IN', {
                    id: 'kg-mix-yay',
                    unmute: true,
                  });
                }}
                className="kid-press flex flex-col items-center gap-2 cursor-pointer"
              >
                <div
                  className="h-28 w-28 sm:h-32 sm:w-32 rounded-full border-4 border-white shadow-lg flex items-center justify-center text-5xl"
                  style={{ backgroundColor: activeMix.resultHex }}
                >
                  <span aria-hidden="true">{activeMix.emoji}</span>
                </div>
                <span className="font-display text-2xl font-bold text-slate-900 dark:text-white">{activeMix.result}!</span>
              </button>
            </div>
            <p className="font-display text-lg text-slate-600 dark:text-slate-300 inline-flex items-center gap-2 justify-center">
              <Sparkles className="h-5 w-5 text-amber-500" /> {activeMix.example}
            </p>
          </div>
        </div>
      )}

      {/* MODE 4: BIG vs SMALL & 6-LEVEL PATTERN TRAIN */}
      {mode === 'patterns' && (
        <div className="space-y-5">
          <div className="kid-card p-6 space-y-4">
            <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Tap the BIG Elephant!
            </h3>
            <div className="grid grid-cols-2 gap-4 items-center">
              <button
                type="button"
                onClick={() => {
                  soundEffects.playTryAgain();
                  setBigMsg('That is the tiny baby elephant! Tap the BIG one!');
                }}
                className="kid-press min-h-[140px] rounded-3xl border-2 border-[#E8E2D5] dark:border-slate-700 bg-sky-50/60 dark:bg-slate-800 flex items-center justify-center cursor-pointer"
              >
                <span className="text-4xl" aria-label="Small elephant">🐘</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEffects.playCorrect();
                  onEarnStar(1);
                  setBigMsg('Yay! You found the BIG elephant!');
                  audioGuide.speak('Yay! Big elephant!', 'en-IN', { id: 'kg-big', unmute: true });
                }}
                className="kid-press min-h-[140px] rounded-3xl border-2 border-emerald-300 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/40 flex items-center justify-center cursor-pointer"
              >
                <span className="text-8xl" aria-label="Big elephant">🐘</span>
              </button>
            </div>
            {bigMsg && (
              <p className="font-display text-lg font-bold text-center text-emerald-700 dark:text-emerald-300">
                {bigMsg}
              </p>
            )}
          </div>

          <div className="kid-card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Pattern Train 🚂 ({(patternIdx % PATTERN_LEVELS.length) + 1}/{PATTERN_LEVELS.length})
              </h3>
              <button
                type="button"
                onClick={() => audioGuide.speak(activePattern.label, 'en-IN', { id: 'kg-pat-q', unmute: true })}
                className="kid-press min-h-[44px] px-4 rounded-xl bg-sky-500 text-white font-display font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="h-4 w-4" /> Hear
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 py-3 rounded-2xl bg-amber-50/70 dark:bg-slate-900/70">
              {activePattern.seq.map((item, i) => (
                <span key={i} className="h-14 w-14 rounded-2xl bg-white dark:bg-slate-800 border-2 border-amber-300 flex items-center justify-center text-3xl shadow-sm">
                  {item}
                </span>
              ))}
              <span className="h-14 w-14 rounded-2xl bg-amber-200 dark:bg-amber-900/60 border-2 border-dashed border-amber-500 flex items-center justify-center font-display text-2xl font-bold text-amber-950 dark:text-amber-100">
                ?
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {activePattern.choices.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => {
                    if (ch === activePattern.answer) {
                      soundEffects.playCorrect();
                      onEarnStar(1);
                      setPatMsg('Woohoo! Pattern solved!');
                      window.setTimeout(() => {
                        setPatternIdx((i) => i + 1);
                        setPatMsg(null);
                      }, 1200);
                    } else {
                      soundEffects.playTryAgain();
                      setPatMsg('Try the next picture!');
                    }
                  }}
                  className="kid-press min-h-[76px] rounded-2xl border-2 border-[#E8E2D5] dark:border-slate-700 bg-white dark:bg-[#1E2942] text-4xl cursor-pointer hover:border-amber-400"
                >
                  {ch}
                </button>
              ))}
            </div>
            {patMsg && (
              <p className="font-display text-lg font-bold text-center text-amber-700 dark:text-amber-300">
                {patMsg}
              </p>
            )}
          </div>
        </div>
      )}

      {/* MODE 5: MORE OR LESS BASKETS */}
      {mode === 'compare' && (
        <div className="kid-card p-6 sm:p-8 space-y-6 bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <PipMascot
              size="sm"
              message={
                compareMsg ||
                `Tap the basket with ${activeCompare.ask === 'more' ? 'MORE' : 'LESS'} yummy ${activeCompare.emoji}!`
              }
            />
            <span className="font-display text-lg font-bold px-4 py-1.5 rounded-2xl bg-rose-500 text-white uppercase">
              Find {activeCompare.ask}!
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {([
              { side: 'left' as const, count: activeCompare.left },
              { side: 'right' as const, count: activeCompare.right },
            ]).map((basket) => (
              <button
                key={basket.side}
                type="button"
                onClick={() => handleComparePick(basket.side)}
                className="kid-press min-h-[190px] rounded-3xl border-3 border-amber-300 dark:border-amber-700 bg-amber-50/90 dark:bg-[#1E2942] p-6 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-rose-400"
              >
                <div className="flex flex-wrap items-center justify-center gap-2 text-5xl">
                  {Array.from({ length: basket.count }).map((_, i) => (
                    <span key={i} aria-hidden="true">{activeCompare.emoji}</span>
                  ))}
                </div>
                <span className="font-display text-xl font-bold text-slate-700 dark:text-slate-200">
                  🧺 Basket {basket.side === 'left' ? 'A' : 'B'}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MODE 6: DAYS OF THE WEEK & DAY/NIGHT ROUTINES */}
      {mode === 'days' && (
        <div className="space-y-5">
          {/* 7 Days Rainbow Strip */}
          <div className="kid-card p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              7 Days of the Week 🌈
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {KG_DAYS_OF_WEEK.map((d, i) => (
                <button
                  key={d.day}
                  type="button"
                  onClick={() => {
                    soundEffects.playNote(SCALE_NOTES[i]);
                    setSelectedDay(i);
                    audioGuide.unlock();
                    audioGuide.speak(`${d.day}! ${d.activity}`, 'en-IN', { id: `kg-day-${d.day}`, unmute: true });
                  }}
                  className={`kid-press rounded-2xl p-3.5 text-white flex flex-col items-center gap-1 cursor-pointer ${d.color} ${
                    selectedDay === i ? 'ring-4 ring-slate-900/20 dark:ring-white/40 scale-105' : ''
                  }`}
                >
                  <span className="text-3xl">{d.emoji}</span>
                  <span className="font-display text-base font-bold">{d.short}</span>
                </button>
              ))}
            </div>
            <div className="rounded-2xl bg-amber-50 dark:bg-slate-900/70 p-4 text-center font-display text-xl font-bold text-slate-900 dark:text-white">
              {KG_DAYS_OF_WEEK[selectedDay].emoji} {KG_DAYS_OF_WEEK[selectedDay].day}: {KG_DAYS_OF_WEEK[selectedDay].activity}
            </div>
          </div>

          {/* Morning -> Noon -> Evening -> Night */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {KG_DAY_ROUTINES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  soundEffects.playBell();
                  audioGuide.unlock();
                  audioGuide.speak(`${r.label}! ${r.prompt}`, 'en-IN', { id: `kg-rt-${r.id}`, unmute: true });
                }}
                className={`kid-press rounded-3xl border-2 p-5 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer min-h-[168px] ${r.bg}`}
              >
                <span className="text-6xl" aria-hidden="true">{r.emoji}</span>
                <span className="font-display text-xl font-bold text-slate-900 dark:text-white">{r.label}</span>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{r.time}</span>
                <span className="text-xs font-medium text-slate-700 dark:text-slate-200">{r.prompt}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      {/* MODE 7: SORTING BUCKETS GAME */}
      {mode === 'sort' && (() => {
        const round = KG_SORT_ROUNDS[sortRoundIdx % KG_SORT_ROUNDS.length];
        const roundComplete = sortItemIdx >= round.items.length;
        const currentItem = roundComplete ? null : round.items[sortItemIdx];

        const switchRound = (idx: number) => {
          soundEffects.playFlip();
          setSortRoundIdx(idx);
          setSortItemIdx(0);
          setSortedLeft([]);
          setSortedRight([]);
          setSortMsg(null);
        };

        const pickBucket = (side: 'L' | 'R') => {
          if (!currentItem) return;
          if (currentItem.bucket === side) {
            soundEffects.playSparkle();
            soundEffects.playCorrect();
            if (side === 'L') setSortedLeft((prev) => [...prev, currentItem.emoji]);
            else setSortedRight((prev) => [...prev, currentItem.emoji]);
            const nextIdx = sortItemIdx + 1;
            setSortItemIdx(nextIdx);
            if (nextIdx >= round.items.length) {
              soundEffects.playApplause();
              onEarnStar(2);
              audioGuide.playPraise('en-IN');
              setSortMsg(`Hooray! You sorted all ${round.title}!`);
            } else {
              setSortMsg(`Yes! ${currentItem.name} goes in ${side === 'L' ? round.left.label : round.right.label}!`);
            }
          } else {
            soundEffects.playTryAgain();
            audioGuide.playTryAgain('en-IN');
            setSortMsg(`Oops! Try the other basket for ${currentItem.name}!`);
          }
        };

        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {KG_SORT_ROUNDS.map((r, idx) => (
                <button
                  key={r.title}
                  type="button"
                  onClick={() => switchRound(idx)}
                  className={`kid-press min-h-[46px] px-4 rounded-2xl border-2 font-display font-bold text-sm cursor-pointer ${
                    sortRoundIdx === idx
                      ? 'bg-amber-400 border-amber-500 text-amber-950 shadow-[0_3px_0_#D97706]'
                      : 'bg-white dark:bg-[#1A233A] border-[#E8E2D5] dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {r.left.emoji} {r.title}
                </button>
              ))}
            </div>

            <div className="kid-card p-6 sm:p-8 space-y-6 bg-amber-50/60 dark:bg-amber-950/25 border-amber-300 dark:border-amber-700">
              <div className="flex flex-col items-center gap-3 text-center">
                {currentItem ? (
                  <>
                    <div className="h-28 w-28 sm:h-32 sm:w-32 rounded-3xl bg-white dark:bg-[#1E2942] border-3 border-amber-400 shadow-lg flex flex-col items-center justify-center gap-1 animate-fade-up">
                      <span className="text-5xl sm:text-6xl" aria-hidden="true">{currentItem.emoji}</span>
                      <span className="font-display text-sm font-bold text-slate-900 dark:text-white">{currentItem.name}</span>
                    </div>
                    <PipMascot
                      size="sm"
                      message={sortMsg || `Where does ${currentItem.name} go?`}
                    />
                  </>
                ) : (
                  <div className="space-y-3">
                    <div className="text-6xl" aria-hidden="true">🎉</div>
                    <PipMascot size="sm" message={sortMsg || 'All sorted! Amazing job!'} />
                    <button
                      type="button"
                      onClick={() => switchRound((sortRoundIdx + 1) % KG_SORT_ROUNDS.length)}
                      className="kid-press min-h-[52px] px-7 rounded-2xl bg-emerald-500 border-2 border-emerald-600 text-white font-display font-bold text-base shadow-[0_4px_0_#047857] cursor-pointer"
                    >
                      Play Next Sort Game!
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  disabled={roundComplete}
                  onClick={() => pickBucket('L')}
                  className="kid-press min-h-[160px] rounded-3xl border-3 border-emerald-300 dark:border-emerald-700 bg-white dark:bg-[#1E2942] p-5 flex flex-col items-center justify-between gap-3 cursor-pointer disabled:opacity-75"
                >
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-5xl" aria-hidden="true">{round.left.emoji}</span>
                    <span className="font-display text-xl font-bold text-emerald-700 dark:text-emerald-300">{round.left.label}</span>
                  </div>
                  <div className="flex flex-wrap justify-center gap-1.5 text-2xl min-h-[32px]">
                    {sortedLeft.map((em, i) => <span key={i}>{em}</span>)}
                  </div>
                </button>

                <button
                  type="button"
                  disabled={roundComplete}
                  onClick={() => pickBucket('R')}
                  className="kid-press min-h-[160px] rounded-3xl border-3 border-sky-300 dark:border-sky-700 bg-white dark:bg-[#1E2942] p-5 flex flex-col items-center justify-between gap-3 cursor-pointer disabled:opacity-75"
                >
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-5xl" aria-hidden="true">{round.right.emoji}</span>
                    <span className="font-display text-xl font-bold text-sky-700 dark:text-sky-300">{round.right.label}</span>
                  </div>
                  <div className="flex flex-wrap justify-center gap-1.5 text-2xl min-h-[32px]">
                    {sortedRight.map((em, i) => <span key={i}>{em}</span>)}
                  </div>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODE 8: TRACE NUMBERS 1–5 */}
      {mode === 'trace' && (
        <KgFingerTracePad
          title="Trace Numbers (1–5)"
          items={NUMBER_TRACE_ITEMS}
          accentBg="bg-amber-400 border-amber-500 text-amber-950 shadow-[0_4px_0_#D97706]"
          onComplete={() => onEarnStar(1)}
        />
      )}
    </div>
  );
};
