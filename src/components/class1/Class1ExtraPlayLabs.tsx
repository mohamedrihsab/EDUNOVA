import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Droplets,
  Ear,
  Grid2x2,
  Music,
  RotateCcw,
  Sun,
  Moon,
  Volume2,
  Sparkles,
} from 'lucide-react';
import type { CanonicalChapter } from '../../data/class1Canonical';
import { audioGuide } from '../../services/audioGuideService';

/* ── 1. Addition & Subtraction Visual Story Basket ── */
const STORY_PROBLEMS = [
  {
    id: 'add-1',
    mode: 'add' as const,
    start: 3,
    change: 2,
    ans: 5,
    story: 'There are 3 golden mangoes in the basket. 2 more drop from the tree! How many mangoes now?',
    opts: [4, 5, 6, 7],
    color: '#FACC15',
    stroke: '#B45309',
  },
  {
    id: 'sub-1',
    mode: 'sub' as const,
    start: 6,
    change: 2,
    ans: 4,
    story: 'There are 6 red apples on the plate. Aami eats 2 sweet apples! How many apples are left?',
    opts: [3, 4, 5, 6],
    color: '#EF4444',
    stroke: '#991B1B',
  },
  {
    id: 'add-2',
    mode: 'add' as const,
    start: 4,
    change: 3,
    ans: 7,
    story: '4 green guavas sit in a tray. Appu puts 3 more guavas inside. How many altogether?',
    opts: [6, 7, 8, 9],
    color: '#22C55E',
    stroke: '#166534',
  },
  {
    id: 'sub-2',
    mode: 'sub' as const,
    start: 7,
    change: 3,
    ans: 4,
    story: '7 bright oranges sit in a bowl. We share 3 with friends! How many remain?',
    opts: [2, 3, 4, 5],
    color: '#F97316',
    stroke: '#9A3412',
  },
];

export const AdditionStoryLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const p = STORY_PROBLEMS[idx];
  const isCorrect = picked === p.ans;

  const choose = (val: number) => {
    setPicked(val);
    if (val === p.ans) {
      audioGuide.speak(
        `Correct! ${p.start} ${p.mode === 'add' ? 'plus' : 'minus'} ${p.change} equals ${p.ans}!`,
        'en-IN',
      );
      onDone();
    } else {
      audioGuide.speak(`Good try! Count the fruits again carefully.`, 'en-IN');
    }
  };

  return (
    <div className="rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/20 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Picture Story Math ({idx + 1} of {STORY_PROBLEMS.length})
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">{p.story}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => audioGuide.speak(p.story, 'en-IN')}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg bg-sky-600 text-white text-xs font-bold cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" /> Read Story
          </button>
          <button
            type="button"
            onClick={() => {
              setIdx((i) => (i + 1) % STORY_PROBLEMS.length);
              setPicked(null);
            }}
            className="min-h-[36px] px-3 rounded-lg border border-amber-300 dark:border-amber-800 bg-white dark:bg-[#151C30] text-xs font-bold cursor-pointer"
          >
            Next Story →
          </button>
        </div>
      </div>

      {/* Visual Fruit Basket SVG */}
      <svg viewBox="0 0 560 150" className="w-full h-36 rounded-xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-slate-700" role="img" aria-label="Story math fruit basket illustration">
        <text x="150" y="26" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#475569">
          Start: {p.start}
        </text>
        <text x="415" y="26" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#475569">
          {p.mode === 'add' ? `Add: +${p.change}` : `Take Away: −${p.change}`}
        </text>
        {/* Left group */}
        {Array.from({ length: p.start }).map((_, i) => (
          <circle
            key={`l-${i}`}
            cx={65 + (i % 4) * 52}
            cy={66 + Math.floor(i / 4) * 44}
            r="18"
            fill={p.color}
            stroke={p.stroke}
            strokeWidth="3"
          />
        ))}
        {/* Operator */}
        <text x="285" y="92" textAnchor="middle" fontSize="34" fontWeight="bold" fill="#4F46E5">
          {p.mode === 'add' ? '+' : '−'}
        </text>
        {/* Right group */}
        {Array.from({ length: p.change }).map((_, i) => (
          <g key={`r-${i}`}>
            <circle
              cx={360 + i * 56}
              cy={82}
              r="18"
              fill={p.color}
              stroke={p.stroke}
              strokeWidth="3"
              opacity={p.mode === 'sub' ? 0.45 : 1}
              strokeDasharray={p.mode === 'sub' ? '4 3' : undefined}
            />
            {p.mode === 'sub' && (
              <line x1={346 + i * 56} y1={68} x2={374 + i * 56} y2={96} stroke="#E11D48" strokeWidth="4" />
            )}
          </g>
        ))}
      </svg>

      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-sm font-extrabold font-mono-num text-indigo-700 dark:text-indigo-300 mr-1">
          {p.start} {p.mode === 'add' ? '+' : '−'} {p.change} =
        </span>
        {p.opts.map((val) => (
          <button
            key={val}
            type="button"
            onClick={() => choose(val)}
            className={`min-w-[56px] min-h-[48px] rounded-xl border-2 text-lg font-extrabold font-mono-num cursor-pointer transition-transform active:scale-95 ${
              picked === val
                ? val === p.ans
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-amber-500 bg-amber-100 text-amber-900'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] hover:border-indigo-500'
            }`}
          >
            {val}
          </button>
        ))}
        {isCorrect && (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" /> Superstar!
          </span>
        )}
      </div>
    </div>
  );
};

/* ── 2. Authentic SCERT Tens & Ones Stick Bundler (1 to 20) ── */
export const AbacusTensLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [total, setTotal] = useState(12);
  const tens = Math.floor(total / 10);
  const ones = total % 10;

  const update = (delta: number) => {
    const next = Math.max(0, Math.min(20, total + delta));
    setTotal(next);
    audioGuide.speak(
      `${next}! That is ${Math.floor(next / 10)} ten bundle${Math.floor(next / 10) === 1 ? '' : 's'} and ${next % 10} loose stick${next % 10 === 1 ? '' : 's'}.`,
      'en-IN',
    );
    if (next >= 10) onDone();
  };

  return (
    <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/40 dark:bg-indigo-950/20 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Tens &amp; Ones Stick Bundler (1 to 20)
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Every 10 sticks tie together into 1 bright bundle of ten!
          </p>
        </div>
        <div className="text-2xl font-extrabold font-mono-num text-indigo-700 dark:text-indigo-300">
          {total}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border-2 border-indigo-300 dark:border-indigo-800 bg-white dark:bg-[#151C30] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-indigo-700 dark:text-indigo-300">
            <span>TENS (Bundles of 10)</span>
            <span className="font-mono-num text-base">{tens}</span>
          </div>
          <div className="flex flex-wrap gap-3 min-h-[76px] items-center">
            {tens === 0 ? (
              <span className="text-xs text-slate-400">Add 10 sticks to tie a bundle!</span>
            ) : (
              Array.from({ length: tens }).map((_, b) => (
                <div
                  key={b}
                  className="px-2.5 py-2 rounded-xl bg-indigo-100 dark:bg-indigo-950/70 border-2 border-indigo-500 flex items-center gap-1 relative"
                >
                  {Array.from({ length: 10 }).map((__, s) => (
                    <span key={s} className="w-1.5 h-10 rounded-full bg-indigo-600 dark:bg-indigo-400 block" />
                  ))}
                  <span className="absolute inset-x-1 top-1/2 -translate-y-1/2 h-2 bg-rose-500/85 rounded-full" />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border-2 border-emerald-300 dark:border-emerald-800 bg-white dark:bg-[#151C30] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <span>ONES (Loose Sticks)</span>
            <span className="font-mono-num text-base">{ones}</span>
          </div>
          <div className="flex flex-wrap gap-2 min-h-[76px] items-center">
            {ones === 0 ? (
              <span className="text-xs text-slate-400">Zero loose sticks!</span>
            ) : (
              Array.from({ length: ones }).map((_, s) => (
                <span key={s} className="w-3 h-12 rounded-full bg-emerald-500 border border-emerald-700 block" />
              ))
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => update(-1)}
            className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151C30] font-bold text-sm cursor-pointer"
          >
            − Remove 1
          </button>
          <button
            type="button"
            onClick={() => update(1)}
            className="min-h-[44px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm cursor-pointer"
          >
            + Add 1 Stick
          </button>
          <button
            type="button"
            onClick={() => update(5)}
            className="min-h-[44px] px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm cursor-pointer"
          >
            + Add 5
          </button>
        </div>
        <span className="text-sm font-bold font-mono-num text-slate-700 dark:text-slate-200">
          {tens} ten{tens === 1 ? '' : 's'} + {ones} one{ones === 1 ? '' : 's'} = {total}
        </span>
      </div>
    </div>
  );
};

/* ── 3. Interactive Paint Colour Mixing Studio ── */
const PAINT_DROPS = [
  { id: 'red', label: 'Red', hex: '#EF4444' },
  { id: 'yellow', label: 'Yellow', hex: '#FACC15' },
  { id: 'blue', label: 'Blue', hex: '#3B82F6' },
  { id: 'white', label: 'White', hex: '#F8FAFC' },
];

const MIX_RESULTS: Record<string, { name: string; hex: string; item: string }> = {
  'red+yellow': { name: 'Orange', hex: '#F97316', item: 'Like a bright carrot & marigold!' },
  'blue+yellow': { name: 'Green', hex: '#22C55E', item: 'Like fresh Kerala leaves & grass!' },
  'blue+red': { name: 'Purple', hex: '#9333EA', item: 'Like sweet grapes & brinjal!' },
  'red+white': { name: 'Pink', hex: '#F472B6', item: 'Like a smiling lotus flower!' },
  'blue+white': { name: 'Sky Blue', hex: '#38BDF8', item: 'Like a clear sunny sky!' },
  'white+yellow': { name: 'Cream Yellow', hex: '#FEF08A', item: 'Like warm morning butter!' },
};

export const ColourMixingLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [drops, setDrops] = useState<string[]>(['red', 'yellow']);
  const key = [...new Set(drops)].sort().join('+');
  const mix = MIX_RESULTS[key] || (drops.length === 1 ? { name: PAINT_DROPS.find((d) => d.id === drops[0])!.label, hex: PAINT_DROPS.find((d) => d.id === drops[0])!.hex, item: 'Pick a second colour to mix!' } : { name: 'Pick Two Colours', hex: '#CBD5E1', item: 'Tap any 2 paint drops above.' });

  const pickDrop = (id: string) => {
    const next = drops.length >= 2 ? [drops[1], id] : [...drops, id];
    setDrops(next);
    const k = [...new Set(next)].sort().join('+');
    const result = MIX_RESULTS[k];
    if (result) {
      audioGuide.speak(`Magic! ${next[0]} plus ${next[1]} makes ${result.name}! ${result.item}`, 'en-IN');
      onDone();
    } else {
      audioGuide.speak(id, 'en-IN');
    }
  };

  return (
    <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/40 dark:bg-rose-950/20 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
            <Droplets className="h-4 w-4 text-rose-600" />
            Magic Paint Colour Mixer
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Tap any two paint splashes to discover a brand-new colour!
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDrops([])}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151C30] text-xs font-semibold cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Clean Bowl
        </button>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {PAINT_DROPS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => pickDrop(d.id)}
            className={`inline-flex items-center gap-2 min-h-[46px] px-4 rounded-xl border-2 text-sm font-bold cursor-pointer transition-transform active:scale-95 ${
              drops.includes(d.id)
                ? 'border-slate-900 dark:border-white bg-white dark:bg-[#151C30] shadow-sm'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30]'
            }`}
          >
            <span className="w-6 h-6 rounded-full border border-slate-300" style={{ backgroundColor: d.hex }} />
            {d.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border-2 border-white dark:border-slate-700 p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm" style={{ backgroundColor: mix.hex }}>
        <div className="bg-white/92 dark:bg-slate-900/90 rounded-xl px-4 py-3 space-y-0.5">
          <div className="text-lg font-extrabold text-slate-900 dark:text-white">{mix.name}</div>
          <div className="text-xs font-medium text-slate-600 dark:text-slate-300">{mix.item}</div>
        </div>
        <Sparkles className="h-8 w-8 text-white drop-shadow" />
      </div>
    </div>
  );
};

/* ── 4. Daily Routine Sun & Moon Timeline ── */
const ROUTINE_SLOTS = [
  { id: 'wake', time: '6:30 AM', title: 'Wake Up & Smile', desc: 'Sun rises bright! Time to stretch and brush teeth.', sky: '#FEF08A', night: false },
  { id: 'eat', time: '8:00 AM', title: 'Healthy Breakfast', desc: 'Eat warm idli, puttu, or appam with family.', sky: '#FDE68A', night: false },
  { id: 'school', time: '9:00 AM', title: 'Go to School', desc: 'Board the school bus and learn with friends!', sky: '#BAE6FD', night: false },
  { id: 'lunch', time: '12:30 PM', title: 'Afternoon Lunch', desc: 'Sun is high overhead! Drink water and rest.', sky: '#7DD3FC', night: false },
  { id: 'play', time: '4:30 PM', title: 'Evening Playtime', desc: 'Play outdoors in the cool breeze.', sky: '#FDBA74', night: false },
  { id: 'sleep', time: '8:30 PM', title: 'Starry Bedtime', desc: 'Moon and stars shine! Read a story and sleep well.', sky: '#1E1B4B', night: true },
];

export const DailyRoutineLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [idx, setIdx] = useState(0);
  const slot = ROUTINE_SLOTS[idx];
  return (
    <div className="rounded-2xl border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/20 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          My Day Clock: Morning to Night
        </h3>
        <span className="font-mono-num text-sm font-bold text-sky-700 dark:text-sky-300">
          {slot.time}
        </span>
      </div>

      <div
        className="rounded-2xl p-5 flex items-center justify-between gap-4 transition-colors duration-300"
        style={{ backgroundColor: slot.sky }}
      >
        <div className={`space-y-1 ${slot.night ? 'text-white' : 'text-slate-900'}`}>
          <div className="text-lg font-extrabold">{slot.title}</div>
          <div className="text-xs sm:text-sm opacity-90">{slot.desc}</div>
        </div>
        {slot.night ? (
          <Moon className="h-12 w-12 text-amber-200 shrink-0" />
        ) : (
          <Sun className="h-12 w-12 text-amber-600 shrink-0" />
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
        {ROUTINE_SLOTS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              setIdx(i);
              audioGuide.speak(`${s.time}. ${s.title}. ${s.desc}`, 'en-IN');
              onDone();
            }}
            className={`min-h-[54px] px-2 py-2 rounded-xl border text-center cursor-pointer transition-colors ${
              i === idx
                ? 'bg-indigo-600 border-indigo-600 text-white'
                : 'bg-white dark:bg-[#151C30] border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
            }`}
          >
            <div className="text-[10px] font-mono-num font-bold opacity-80">{s.time}</div>
            <div className="text-[11px] font-bold leading-tight mt-0.5">{s.title.split(' ')[0]}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

/* ── 5. Syllable Clap & Rhyme Studio ── */
const RHYME_WORDS = [
  { word: 'CAT', pair: 'HAT', beats: 1, opts: ['HAT', 'SUN', 'BUS'] },
  { word: 'RAIN', pair: 'TRAIN', beats: 1, opts: ['CUP', 'TRAIN', 'DOG'] },
  { word: 'BLUE', pair: 'SHOE', beats: 1, opts: ['PEN', 'SHOE', 'POT'] },
  { word: 'AP-PLE', pair: 'MAPLE', beats: 2, opts: ['CAT', 'MAPLE', 'BAT'] },
];

export const SyllableRhymeLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [idx, setIdx] = useState(0);
  const [clapped, setClapped] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const item = RHYME_WORDS[idx];

  return (
    <div className="rounded-2xl border border-pink-200 dark:border-pink-900 bg-pink-50/40 dark:bg-pink-950/20 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
          <Music className="h-4 w-4 text-pink-600" />
          Rhyme &amp; Clap Studio
        </h3>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % RHYME_WORDS.length);
            setClapped(0);
            setPicked(null);
          }}
          className="px-3 py-1.5 rounded-lg border border-pink-300 dark:border-pink-800 bg-white dark:bg-[#151C30] text-xs font-bold cursor-pointer"
        >
          Next Word →
        </button>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#151C30] border border-pink-200 dark:border-pink-900 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-2xl font-extrabold text-pink-700 dark:text-pink-300 tracking-wide">
            {item.word}
          </div>
          <div className="text-xs text-slate-500">
            Clap the beats ({item.beats}) and pick the word that rhymes!
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setClapped((c) => c + 1);
            audioGuide.speak(item.word.replace('-', ' '), 'en-IN');
          }}
          className="min-h-[44px] px-4 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold cursor-pointer"
        >
          Clap! ({clapped})
        </button>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {item.opts.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => {
              setPicked(opt);
              if (opt === item.pair) {
                audioGuide.speak(`Yes! ${item.word.replace('-', '')} rhymes with ${opt}!`, 'en-IN');
                onDone();
              } else {
                audioGuide.speak('Listen to the ending sound and try again!', 'en-IN');
              }
            }}
            className={`min-h-[48px] px-5 rounded-xl border-2 text-sm font-extrabold cursor-pointer ${
              picked === opt
                ? opt === item.pair
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-amber-100 border-amber-500 text-amber-900'
                : 'bg-white dark:bg-[#151C30] border-slate-200 dark:border-slate-700 hover:border-pink-500'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
};

/* ── 6. Malayalam Syllable Word Builder ── */
const ML_WORDS = [
  { target: 'പറവ', meaning: 'Bird', parts: ['പ', 'റ', 'വ'] },
  { target: 'മരം', meaning: 'Tree', parts: ['മ', 'രം'] },
  { target: 'പൂവ്', meaning: 'Flower', parts: ['പൂ', 'വ്'] },
  { target: 'ആമ', meaning: 'Turtle', parts: ['ആ', 'മ'] },
  { target: 'വള്ളം', meaning: 'Boat', parts: ['വ', 'ള്ളം'] },
  { target: 'തോണി', meaning: 'Small Boat', parts: ['തോ', 'ണി'] },
];

export const MalayalamWordBuilderLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [idx, setIdx] = useState(0);
  const [built, setBuilt] = useState<string[]>([]);
  const w = ML_WORDS[idx];
  const isComplete = built.join('') === w.target;

  const tapPart = (part: string) => {
    if (isComplete) return;
    if (w.parts[built.length] === part) {
      const next = [...built, part];
      setBuilt(next);
      audioGuide.speak(next.length === w.parts.length ? w.target : part, 'ml-IN');
      if (next.length === w.parts.length) onDone();
    } else {
      audioGuide.speak('അടുത്ത ശരിയായ അക്ഷരം തിരഞ്ഞെടുക്കൂ!', 'ml-IN');
    }
  };

  return (
    <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 space-y-4 font-['Noto_Sans_Malayalam',sans-serif]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            അക്ഷരം ചേർത്ത് വാക്കുണ്ടാക്കാം ({idx + 1}/{ML_WORDS.length})
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Meaning: <strong>{w.meaning}</strong> — Tap tiles in order to build <strong>{w.target}</strong>!
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % ML_WORDS.length);
            setBuilt([]);
          }}
          className="px-3 py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-[#151C30] text-xs font-bold cursor-pointer"
        >
          അടുത്ത വാക്ക് →
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {w.parts.map((pt, i) => (
          <div
            key={i}
            className={`min-w-[68px] h-16 px-4 rounded-2xl border-2 flex items-center justify-center text-2xl font-extrabold ${
              built[i]
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'border-dashed border-emerald-400 bg-white dark:bg-[#151C30] text-slate-400'
            }`}
          >
            {built[i] || '?'}
          </div>
        ))}
        {isComplete && (
          <span className="text-lg font-extrabold text-emerald-700 dark:text-emerald-300 ml-2">
            = {w.target} ✓
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {[...w.parts].reverse().map((pt, i) => (
          <button
            key={`${pt}-${i}`}
            type="button"
            onClick={() => tapPart(pt)}
            className="min-w-[68px] min-h-[54px] px-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] hover:border-emerald-500 text-2xl font-extrabold cursor-pointer shadow-xs"
          >
            {pt}
          </button>
        ))}
      </div>
    </div>
  );
};

/* ── 7. Arabic RTL Letter-to-Word Joiner ── */
const AR_WORDS = [
  { target: 'بَيْت', meaning: 'Home', letters: ['ب', 'ي', 'ت'] },
  { target: 'سَمَك', meaning: 'Fish', letters: ['س', 'م', 'ك'] },
  { target: 'كِتَاب', meaning: 'Book', letters: ['ك', 'ت', 'ا', 'ب'] },
  { target: 'قِطّ', meaning: 'Cat', letters: ['ق', 'ط'] },
  { target: 'نَحْلَة', meaning: 'Bee', letters: ['ن', 'ح', 'ل', 'ة'] },
];

export const ArabicWordJoinerLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [idx, setIdx] = useState(0);
  const [built, setBuilt] = useState<string[]>([]);
  const w = AR_WORDS[idx];
  const isComplete = built.length === w.letters.length;

  const tapLetter = (ch: string) => {
    if (isComplete) return;
    if (w.letters[built.length] === ch) {
      const next = [...built, ch];
      setBuilt(next);
      audioGuide.speak(next.length === w.letters.length ? w.target : ch, 'ar-SA', { dir: 'rtl' });
      if (next.length === w.letters.length) onDone();
    } else {
      audioGuide.speak('حاول مرة أخرى!', 'ar-SA', { dir: 'rtl' });
    }
  };

  return (
    <div dir="rtl" className="rounded-2xl border border-teal-200 dark:border-teal-900 bg-teal-50/40 dark:bg-teal-950/20 p-5 space-y-4 font-['Noto_Naskh_Arabic',serif]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            رَكِّبِ الْكَلِمَةَ الْعَرَبِيَّة ({idx + 1}/{AR_WORDS.length})
          </h3>
          <p dir="ltr" className="text-xs text-slate-600 dark:text-slate-300 font-sans">
            Meaning: <strong>{w.meaning}</strong> — Tap Arabic letters right-to-left to form the word!
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % AR_WORDS.length);
            setBuilt([]);
          }}
          className="px-3 py-1.5 rounded-lg border border-teal-300 dark:border-teal-800 bg-white dark:bg-[#151C30] text-xs font-bold cursor-pointer font-sans"
        >
          Next →
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {w.letters.map((_, i) => (
          <div
            key={i}
            className={`min-w-[64px] h-16 px-3 rounded-2xl border-2 flex items-center justify-center text-3xl font-extrabold ${
              built[i]
                ? 'bg-teal-600 border-teal-600 text-white'
                : 'border-dashed border-teal-400 bg-white dark:bg-[#151C30] text-slate-400'
            }`}
          >
            {built[i] || '؟'}
          </div>
        ))}
        {isComplete && (
          <span className="text-3xl font-extrabold text-teal-700 dark:text-teal-300 mr-2">
            = {w.target} ✓
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {[...w.letters].reverse().map((ch, i) => (
          <button
            key={`${ch}-${i}`}
            type="button"
            onClick={() => tapLetter(ch)}
            className="min-w-[64px] min-h-[54px] px-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] hover:border-teal-500 text-3xl font-extrabold cursor-pointer shadow-xs"
          >
            {ch}
          </button>
        ))}
      </div>
    </div>
  );
};

/* ── 8. Memory Flip Pairs (Word ↔ Meaning / Script) ── */
const FALLBACK_PAIRS = [
  { key: 'mango', front: 'Mango', back: 'മാമ്പഴം' },
  { key: 'sun', front: 'Sun', back: 'സൂര്യൻ' },
  { key: 'star', front: 'Star', back: 'നക്ഷത്രം' },
  { key: 'book', front: 'Book', back: 'പുസ്തകം' },
];

export const MemoryPairsLab: React.FC<{
  chapter?: CanonicalChapter;
  onDone: () => void;
}> = ({ chapter, onDone }) => {
  const pairs = useMemo(() => {
    const vocab = chapter?.vocabulary || [];
    const usable = vocab
      .filter((v) => v.term && (v.malayalam || v.meaning))
      .slice(0, 4)
      .map((v, i) => ({
        key: `v-${i}`,
        front: v.term,
        back: chapter?.languageCode === 'en-IN' ? v.malayalam || v.meaning : v.meaning,
      }));
    return usable.length >= 3 ? usable : FALLBACK_PAIRS;
  }, [chapter]);

  const deck = useMemo(() => {
    const raw = pairs.flatMap((p) => [
      { id: `${p.key}-a`, key: p.key, text: p.front, kind: 'word' as const },
      { id: `${p.key}-b`, key: p.key, text: p.back, kind: 'match' as const },
    ]);
    // Deterministic gentle shuffle per chapter
    return raw
      .map((item, idx) => ({ item, sort: ((idx * 37 + 13) % raw.length) + (idx % 2) * 0.5 }))
      .sort((a, b) => a.sort - b.sort)
      .map((entry) => entry.item);
  }, [pairs]);

  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);

  useEffect(() => {
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  }, [deck]);

  const isWon = matched.length === pairs.length && pairs.length > 0;

  const reset = () => {
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  };

  const handleTap = (card: (typeof deck)[number]) => {
    if (flipped.length === 2 || flipped.includes(card.id) || matched.includes(card.key)) return;
    audioGuide.speak(card.text, card.kind === 'word' ? chapter?.languageCode || 'en-IN' : 'en-IN', {
      dir: card.kind === 'word' ? chapter?.dir : 'ltr',
    });
    const next = [...flipped, card.id];
    setFlipped(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const first = deck.find((c) => c.id === next[0]);
      if (first && first.key === card.key) {
        const nextMatched = [...matched, card.key];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === pairs.length) {
          audioGuide.speak('All pairs matched! Wonderful memory!', 'en-IN');
          onDone();
        }
      } else {
        setTimeout(() => setFlipped([]), 650);
      }
    }
  };

  return (
    <div className="rounded-2xl border border-violet-200 dark:border-violet-900 bg-violet-50/40 dark:bg-violet-950/20 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Grid2x2 className="h-4 w-4 text-violet-600" />
            Memory Flip Pairs
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Flip two cards to match each word with its meaning.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono-num tabular-nums font-bold text-violet-700 dark:text-violet-300">
            {matched.length}/{pairs.length} pairs · {moves} moves
          </span>
          <button
            type="button"
            onClick={reset}
            className="btn-tactile inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151C30] text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Restart
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {deck.map((card) => {
          const isOpen = flipped.includes(card.id) || matched.includes(card.key);
          const isDone = matched.includes(card.key);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleTap(card)}
              dir={card.kind === 'word' ? chapter?.dir || 'ltr' : 'auto'}
              className={`btn-tactile min-h-[76px] p-3 rounded-2xl border-2 text-center font-bold text-sm transition-colors cursor-pointer ${
                isDone
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                  : isOpen
                    ? 'border-violet-600 bg-white dark:bg-[#151C30] text-slate-900 dark:text-white'
                    : 'border-violet-300 dark:border-violet-800 bg-violet-600 text-white hover:bg-violet-700'
              }`}
            >
              {isOpen ? (
                <span className="block break-words leading-snug">{card.text}</span>
              ) : (
                <span className="text-xl font-extrabold">?</span>
              )}
            </button>
          );
        })}
      </div>

      {isWon && (
        <div className="rounded-xl border border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Matched all {pairs.length} pairs in {moves} moves!
        </div>
      )}
    </div>
  );
};

/* ── 9. Skip-Count Frog Hop Number Line ── */
const HOP_TARGETS = [
  { step: 2, target: 10, label: 'Hop by +2 to land on 10!' },
  { step: 5, target: 20, label: 'Hop by +5 to land on 20!' },
  { step: 1, target: 8, label: 'Hop by +1 to land on 8!' },
  { step: 10, target: 20, label: 'Big leap by +10 to land on 20!' },
];

export const SkipCountHopLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [pos, setPos] = useState(0);
  const [hops, setHops] = useState<number[]>([0]);
  const ch = HOP_TARGETS[challengeIdx % HOP_TARGETS.length];
  const maxNum = 20;
  const reached = pos === ch.target;

  const hop = (delta: number) => {
    const next = pos + delta;
    if (next > maxNum || next < 0) {
      audioGuide.speak('Too far! Reset or try a smaller hop.', 'en-IN');
      return;
    }
    setPos(next);
    setHops((prev) => [...prev, next]);
    audioGuide.speak(String(next), 'en-IN');
    if (next === ch.target) {
      audioGuide.speak(`Splash! You landed right on ${ch.target}!`, 'en-IN');
      onDone();
    }
  };

  const reset = (nextIdx = challengeIdx) => {
    setChallengeIdx(nextIdx);
    setPos(0);
    setHops([0]);
  };

  const xFor = (n: number) => 28 + (n / maxNum) * 584;

  return (
    <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Skip-Count Frog Hop ({challengeIdx + 1}/{HOP_TARGETS.length})
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">{ch.label}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => reset(challengeIdx)}
            className="btn-tactile inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151C30] text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={() => reset((challengeIdx + 1) % HOP_TARGETS.length)}
            className="btn-tactile px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
          >
            Next Challenge →
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <p className="sm:hidden text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
          Swipe left or right to see the full 0–20 number line.
        </p>
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#151C30] p-3 overflow-x-auto">
        <svg
          viewBox="0 0 640 130"
          className="w-full min-w-[460px] h-auto"
          role="img"
          aria-label={`Number line from 0 to 20, frog currently at ${pos}, goal is ${ch.target}`}
        >
          {/* Baseline */}
          <line x1="28" y1="92" x2="612" y2="92" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />

          {/* Hop arcs */}
          {hops.slice(1).map((to, idx) => {
            const from = hops[idx];
            const x1 = xFor(from);
            const x2 = xFor(to);
            const mid = (x1 + x2) / 2;
            const arcH = Math.min(54, Math.max(24, (to - from) * 6));
            return (
              <path
                key={`${from}-${to}-${idx}`}
                d={`M ${x1} 88 Q ${mid} ${88 - arcH * 1.6} ${x2} 88`}
                fill="none"
                stroke="#059669"
                strokeWidth="2.5"
                strokeDasharray="5 4"
                pathLength="1"
                className="svg-draw-on"
              />
            );
          })}

          {/* Ticks & numbers */}
          {Array.from({ length: maxNum + 1 }, (_, n) => {
            const x = xFor(n);
            const isTarget = n === ch.target;
            return (
              <g key={n}>
                <circle
                  cx={x}
                  cy="92"
                  r={isTarget ? 8 : n === pos ? 7 : 4}
                  fill={isTarget ? '#F59E0B' : n === pos ? '#059669' : '#CBD5E1'}
                  stroke={isTarget ? '#B45309' : 'none'}
                  strokeWidth="2"
                />
                <text
                  x={x}
                  y="116"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={isTarget || n === pos ? '700' : '500'}
                  fill={isTarget ? '#B45309' : n === pos ? '#047857' : '#64748B'}
                >
                  {n}
                </text>
              </g>
            );
          })}

          {/* Frog Marker */}
          <g transform={`translate(${xFor(pos)}, 66)`}>
            <circle cx="0" cy="0" r="14" fill="#10B981" stroke="#065F46" strokeWidth="2.5" />
            <circle cx="-5" cy="-6" r="3.5" fill="#FFFFFF" stroke="#065F46" strokeWidth="1.5" />
            <circle cx="5" cy="-6" r="3.5" fill="#FFFFFF" stroke="#065F46" strokeWidth="1.5" />
            <circle cx="-5" cy="-6" r="1.4" fill="#0F172A" />
            <circle cx="5" cy="-6" r="1.4" fill="#0F172A" />
            <path d="M -6 3 Q 0 8 6 3" fill="none" stroke="#065F46" strokeWidth="2" strokeLinecap="round" />
          </g>
        </svg>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[1, 2, 5, 10].map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => hop(step)}
              className={`btn-tactile min-h-[42px] px-4 rounded-xl border-2 text-sm font-bold tabular-nums cursor-pointer ${
                step === ch.step
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-800 dark:text-slate-100 hover:border-emerald-500'
              }`}
            >
              +{step} Hop
            </button>
          ))}
        </div>
        <div className="text-xs font-mono-num tabular-nums font-bold text-slate-700 dark:text-slate-200">
          Now at {pos} · Target {ch.target}
        </div>
      </div>

      {reached && (
        <div className="rounded-xl border border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Landed on {ch.target}! Jumps: {hops.join(' → ')}
        </div>
      )}
    </div>
  );
};

/* ── 10. Listen & Tap Audio Quiz ── */
const FALLBACK_LISTEN_WORDS = [
  { term: 'Butterfly', meaning: 'Colourful flying insect' },
  { term: 'Rainbow', meaning: 'Seven colours in the sky' },
  { term: 'Elephant', meaning: 'Big gentle animal with a trunk' },
  { term: 'Coconut', meaning: 'Tall tree fruit of Kerala' },
  { term: 'Lantern', meaning: 'Bright glowing lamp' },
];

export const ListenTapQuizLab: React.FC<{
  chapter?: CanonicalChapter;
  onDone: () => void;
}> = ({ chapter, onDone }) => {
  const words = useMemo(() => {
    const vocab = chapter?.vocabulary || [];
    const cleaned = vocab.filter((v) => v.term && v.meaning).slice(0, 6);
    return cleaned.length >= 3 ? cleaned : FALLBACK_LISTEN_WORDS;
  }, [chapter]);

  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'right' | 'wrong'>('idle');
  const [completed, setCompleted] = useState(false);

  const target = words[round % words.length];
  const options = useMemo(() => {
    const others = words.filter((_, i) => i !== round % words.length).slice(0, 3);
    const list = [target, ...others];
    return list
      .map((item, idx) => ({ item, sort: (idx * 5 + round * 3) % list.length }))
      .sort((a, b) => a.sort - b.sort)
      .map((entry) => entry.item);
  }, [words, round, target]);

  const playWord = () => {
    audioGuide.speak(target.term, chapter?.languageCode || 'en-IN', { dir: chapter?.dir });
  };

  const pickOption = (opt: (typeof words)[number]) => {
    if (completed) return;
    if (opt.term === target.term) {
      setFeedback('right');
      const nextScore = score + 1;
      setScore(nextScore);
      audioGuide.speak('Correct! Well listened!', 'en-IN');
      if (round + 1 >= Math.min(4, words.length)) {
        setCompleted(true);
        onDone();
      } else {
        setTimeout(() => {
          setRound((r) => r + 1);
          setFeedback('idle');
        }, 700);
      }
    } else {
      setFeedback('wrong');
      audioGuide.speak(`Listen again! That was ${opt.term}.`, chapter?.languageCode || 'en-IN', {
        dir: chapter?.dir,
      });
    }
  };

  const restart = () => {
    setRound(0);
    setScore(0);
    setFeedback('idle');
    setCompleted(false);
  };

  const totalRounds = Math.min(4, words.length);

  return (
    <div className="rounded-2xl border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/20 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Ear className="h-4 w-4 text-sky-600" />
            Listen &amp; Tap
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Press Hear Word, then tap the matching card below.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono-num tabular-nums font-bold text-sky-700 dark:text-sky-300">
            Score {score}/{totalRounds}
          </span>
          <button
            type="button"
            onClick={restart}
            className="btn-tactile inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151C30] text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={playWord}
          className="btn-tactile inline-flex items-center gap-2 min-h-[46px] px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold cursor-pointer"
        >
          <Volume2 className="h-4 w-4" />
          Hear Word ({Math.min(round + 1, totalRounds)}/{totalRounds})
        </button>
        <span className="text-xs text-slate-600 dark:text-slate-300">
          Clue: <strong>{target.meaning}</strong>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {options.map((opt) => (
          <button
            key={opt.term}
            type="button"
            dir={chapter?.dir || 'ltr'}
            onClick={() => pickOption(opt)}
            className="btn-tactile min-h-[54px] px-4 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] hover:border-sky-500 text-base font-bold text-slate-900 dark:text-white text-start cursor-pointer"
          >
            {opt.term}
          </button>
        ))}
      </div>

      {feedback === 'wrong' && (
        <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">
          Good try! Press Hear Word again and check the clue.
        </div>
      )}
      {completed && (
        <div className="rounded-xl border border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Golden ears! You scored {score} out of {totalRounds}!
        </div>
      )}
    </div>
  );
};

