import React, { useState } from 'react';
import { RotateCcw, Sparkles, Star, Volume2 } from 'lucide-react';
import { KG_COLOR_MIXES, KG_SHAPES } from '../../data/kgCurriculum';
import { audioGuide } from '../../services/audioGuideService';
import { soundEffects } from '../../services/soundEffectsService';
import { PipMascot } from '../kids/PipMascot';

interface KgMathsPlaygroundProps {
  onEarnStar: (count?: number) => void;
}

type MathsMode = 'count' | 'shapes' | 'colors' | 'patterns';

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
];

export const KgMathsPlayground: React.FC<KgMathsPlaygroundProps> = ({ onEarnStar }) => {
  const [mode, setMode] = useState<MathsMode>('count');
  const [counted, setCounted] = useState<number[]>([]);
  const [goal, setGoal] = useState(5);
  const [mixIdx, setMixIdx] = useState(0);
  const [patternIdx, setPatternIdx] = useState(0);
  const [bigMsg, setBigMsg] = useState<string | null>(null);
  const [patMsg, setPatMsg] = useState<string | null>(null);

  const toggleMango = (num: number) => {
    setCounted((prev) => {
      if (prev.includes(num)) return prev.filter((n) => n !== num);
      const next = [...prev, num];
      const countNow = next.length;
      soundEffects.playNote(SCALE_NOTES[(countNow - 1) % SCALE_NOTES.length]);
      audioGuide.unlock();
      audioGuide.speak(String(countNow), 'en-IN', { id: 'kg-count', unmute: true });
      if (countNow === goal) {
        soundEffects.playFanfare();
        onEarnStar(2);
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

  return (
    <div className="space-y-5 animate-fade-up">
      {/* 4 Big Play Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[
          { id: 'count' as MathsMode, label: 'Count 1–10', emoji: '🥭' },
          { id: 'shapes' as MathsMode, label: 'Shapes', emoji: '⭐' },
          { id: 'colors' as MathsMode, label: 'Color Mix', emoji: '🎨' },
          { id: 'patterns' as MathsMode, label: 'Big & Pattern', emoji: '🚂' },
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
              className={`kid-press min-h-[60px] rounded-2xl border-2 px-3 py-2 flex items-center justify-center gap-2 font-display font-bold text-sm sm:text-base cursor-pointer ${
                active
                  ? 'bg-amber-400 border-amber-500 text-amber-950 shadow-[0_4px_0_#D97706]'
                  : 'bg-white dark:bg-[#1A233A] border-[#E8E2D5] dark:border-slate-700 text-slate-800 dark:text-slate-100 shadow-[0_3px_0_#E5DEC9] dark:shadow-[0_3px_0_#0B1120]'
              }`}
            >
              <span className="text-xl" aria-hidden="true">{item.emoji}</span>
              <span>{item.label}</span>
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

      {/* MODE 2: BIG SHAPES */}
      {mode === 'shapes' && (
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

      {/* MODE 4: BIG vs SMALL & PATTERN TRAIN */}
      {mode === 'patterns' && (
        <div className="space-y-5">
          {/* Big vs Small */}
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

          {/* Pattern Train */}
          <div className="kid-card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Pattern Train 🚂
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
    </div>
  );
};
