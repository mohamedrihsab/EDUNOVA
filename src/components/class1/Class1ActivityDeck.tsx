import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Ear,
  Gamepad2,
  Grid2x2,
  Layers,
  MousePointer2,
  RotateCcw,
  Scale,
  Shapes,
  ShieldAlert,
  Sparkles,
  Volume2,
  Wand2,
} from 'lucide-react';
import type { CanonicalChapter } from '../../data/class1Canonical';
import type { ActivityGameId, ChapterVisualBlueprint } from '../../data/class1Visuals';
import { audioGuide } from '../../services/audioGuideService';
import {
  ClockTimeStudio,
  IctDigitalLabStudio,
  MoneyCoinsStudio,
  PhonicsWordStudio,
} from '../ExtraInteractiveStudios';
import {
  AbacusTensLab,
  AdditionStoryLab,
  ArabicWordJoinerLab,
  ColourMixingLab,
  DailyRoutineLab,
  ListenTapQuizLab,
  MalayalamWordBuilderLab,
  MemoryPairsLab,
  SkipCountHopLab,
  SyllableRhymeLab,
} from './Class1ExtraPlayLabs';
import {
  AnimalSoundsLab,
  BalloonPopMathLab,
  BodyPartsTapLab,
  DotToDotStarLab,
  FruitShopCashierLab,
  MusicXylophoneLab,
  OppositePairsLab,
  ShapeDetectiveLab,
  TrafficSafetyLab,
  WeatherDressLab,
} from './Class1MorePlayLabs';

interface Class1ActivityDeckProps {
  chapter: CanonicalChapter;
  blueprint: ChapterVisualBlueprint;
  onActivityCompleted: (gameId: string) => void;
}

type ArcadeCategory = 'all' | 'math' | 'lang' | 'logic' | 'life';

const GAME_META: Record<ActivityGameId, { label: string; icon: typeof Gamepad2; category: Exclude<ArcadeCategory, 'all'> }> = {
  count_tenframe: { label: 'Count & Ten-Frame', icon: Layers, category: 'math' },
  balance_compare: { label: 'Balance Seesaw', icon: Scale, category: 'math' },
  shape_builder: { label: 'Shape Builder', icon: Shapes, category: 'math' },
  pattern_seq: { label: 'Pattern Puzzle', icon: Sparkles, category: 'logic' },
  sort_baskets: { label: 'Sort Baskets', icon: Layers, category: 'logic' },
  order_sequence: { label: 'Order Train', icon: ArrowRight, category: 'logic' },
  shadow_match: { label: 'Shadow Match', icon: Wand2, category: 'logic' },
  memory_match: { label: 'Word Match', icon: Gamepad2, category: 'lang' },
  ict_explorer: { label: 'Computer Lab', icon: MousePointer2, category: 'life' },
  left_right_path: { label: 'Left & Right', icon: ArrowLeft, category: 'logic' },
  phonics_en: { label: 'Phonics Lab', icon: Volume2, category: 'lang' },
  aksharamala_ml: { label: 'അക്ഷരമാല', icon: Volume2, category: 'lang' },
  arabic_letters: { label: 'الحروف', icon: Volume2, category: 'lang' },
  clock_studio: { label: 'Clock Lab', icon: Gamepad2, category: 'math' },
  coins_studio: { label: 'Coins Market', icon: Gamepad2, category: 'math' },
  chart_bars: { label: 'Bar Chart', icon: BarChart3, category: 'math' },
  addition_story: { label: 'Story Math', icon: Sparkles, category: 'math' },
  abacus_tens: { label: 'Tens Bundler', icon: Layers, category: 'math' },
  colour_mixing: { label: 'Colour Mixer', icon: Wand2, category: 'life' },
  daily_routine: { label: 'My Day Clock', icon: Gamepad2, category: 'life' },
  syllable_rhyme: { label: 'Rhyme & Clap', icon: Volume2, category: 'lang' },
  ml_word_builder: { label: 'വാക്ക് കൂട്ടം', icon: Volume2, category: 'lang' },
  ar_word_joiner: { label: 'ركّب الكلمة', icon: Volume2, category: 'lang' },
  memory_pairs: { label: 'Memory Pairs', icon: Grid2x2, category: 'logic' },
  skip_count_hop: { label: 'Frog Hop Line', icon: ArrowRight, category: 'math' },
  listen_tap: { label: 'Listen & Tap', icon: Ear, category: 'lang' },
  balloon_pop_math: { label: 'Balloon Pop Math', icon: Sparkles, category: 'math' },
  body_parts_tap: { label: 'My Body Explorer', icon: Sparkles, category: 'life' },
  weather_dress: { label: 'Weather & Dress', icon: Sparkles, category: 'life' },
  animal_sounds: { label: 'Animal Voices', icon: Volume2, category: 'life' },
  number_trace_count: { label: 'Dot-to-Dot Stars', icon: Shapes, category: 'math' },
  fruit_shop_cashier: { label: 'Fruit Shop', icon: Gamepad2, category: 'math' },
  opposite_pairs: { label: 'Opposites Match', icon: Scale, category: 'lang' },
  traffic_safety: { label: 'Traffic Signals', icon: ShieldAlert, category: 'life' },
  shape_detective: { label: 'Shape Detective', icon: Shapes, category: 'math' },
  music_xylophone: { label: 'Rainbow Xylophone', icon: Volume2, category: 'life' },
};

const ALL_GAME_IDS = Object.keys(GAME_META) as ActivityGameId[];

/* ── 1. Visual Ten-Frame Counter & Add/Sub ── */
const VisualCountTenFrame: React.FC<{
  targetCount: number;
  mode: ChapterVisualBlueprint['mathMode'];
  onDone: () => void;
}> = ({ targetCount, mode, onDone }) => {
  const goal = Math.max(1, Math.min(10, targetCount));
  const [filled, setFilled] = useState<boolean[]>(() =>
    Array.from({ length: 10 }, (_, i) => i < Math.min(goal, mode === 'make10' ? 6 : Math.max(2, goal - 2))),
  );
  const count = filled.filter(Boolean).length;
  const reached = mode === 'make10' ? count === 10 : count === goal;

  const toggle = (idx: number) => {
    setFilled((prev) => {
      const next = [...prev];
      next[idx] = !next[idx];
      const nextCount = next.filter(Boolean).length;
      audioGuide.speak(String(nextCount), 'en-IN');
      if ((mode === 'make10' && nextCount === 10) || (mode !== 'make10' && nextCount === goal)) {
        onDone();
      }
      return next;
    });
  };

  return (
    <div className="rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/20 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {mode === 'make10'
              ? 'Fill the Ten-Frame to Make 10 Mangoes!'
              : mode === 'subtract'
                ? `Take Away Game — Leave ${goal} Mangoes!`
                : `Tap Boxes to Count Exactly ${goal} Mangoes!`}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Watch the visual math equation update live as you tap each box.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFilled(Array(10).fill(false))}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151C30] text-xs font-semibold cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Clear
        </button>
      </div>

      <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5 max-w-md">
        {filled.map((isFull, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => toggle(idx)}
            className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-center cursor-pointer transition-transform active:scale-95 ${
              isFull
                ? 'border-amber-500 bg-white dark:bg-amber-900/40 shadow-xs'
                : 'border-dashed border-amber-300 dark:border-amber-800 bg-white/50 dark:bg-slate-900/40 hover:border-amber-500'
            }`}
          >
            {isFull ? (
              <svg viewBox="0 0 40 40" className="w-9 h-9" aria-hidden="true">
                <ellipse cx="20" cy="22" rx="12" ry="14" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" transform="rotate(-15 20 22)" />
                <ellipse cx="26" cy="9" rx="7" ry="3.5" fill="#16A34A" transform="rotate(-20 26 9)" />
              </svg>
            ) : (
              <span className="text-lg text-amber-300 font-bold">+</span>
            )}
            <span className="text-[10px] font-mono-num text-slate-500">{idx + 1}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 dark:border-indigo-900 bg-white dark:bg-[#151C30] px-4 py-3">
        <div className="text-lg font-extrabold font-mono-num text-indigo-700 dark:text-indigo-300">
          {count} + {10 - count} = 10
        </div>
        <span className={`text-xs font-bold inline-flex items-center gap-1.5 ${reached ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-300'}`}>
          {reached && <CheckCircle2 className="h-4 w-4" />}
          {reached ? 'Awesome job! Target reached!' : `Goal: ${mode === 'make10' ? 10 : goal} mangoes`}
        </span>
      </div>
    </div>
  );
};

/* ── 2. Tilting Balance Seesaw (More / Less / Equal) ── */
const BalanceCompareLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [left, setLeft] = useState(5);
  const [right, setRight] = useState(3);
  const tilt = left > right ? -8 : left < right ? 8 : 0;
  const symbol = left > right ? '>' : left < right ? '<' : '=';

  const update = (side: 'l' | 'r', delta: number) => {
    const nextL = side === 'l' ? Math.max(0, Math.min(8, left + delta)) : left;
    const nextR = side === 'r' ? Math.max(0, Math.min(8, right + delta)) : right;
    setLeft(nextL);
    setRight(nextR);
    if (nextL === nextR) {
      audioGuide.speak(`Balanced! ${nextL} equals ${nextR}.`, 'en-IN');
      onDone();
    } else {
      audioGuide.speak(nextL > nextR ? `${nextL} is more than ${nextR}` : `${nextL} is less than ${nextR}`, 'en-IN');
    }
  };

  return (
    <div className="rounded-2xl border border-orange-200 dark:border-orange-900 bg-orange-50/40 dark:bg-orange-950/20 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Seesaw Balance: Make Both Sides Equal!
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Add or remove apples on either side and watch the seesaw tip live.
          </p>
        </div>
        <span className="font-mono-num text-xl font-extrabold text-indigo-700 dark:text-indigo-300">
          {left} {symbol} {right}
        </span>
      </div>

      <svg viewBox="0 0 560 190" className="w-full h-44 rounded-xl bg-sky-50 dark:bg-slate-900 border border-sky-200 dark:border-slate-700" role="img" aria-label={`Balance seesaw comparing ${left} and ${right}`}>
        <polygon points="252,175 280,126 308,175" fill="#475569" />
        <g transform={`rotate(${tilt} 280 126)`} style={{ transition: 'transform 300ms ease' }}>
          <rect x="85" y="118" width="390" height="14" rx="7" fill="#EA580C" />
          {Array.from({ length: left }).map((_, i) => (
            <circle key={i} cx={108 + (i % 4) * 28} cy={104 - Math.floor(i / 4) * 24} r="12" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
          ))}
          {Array.from({ length: right }).map((_, i) => (
            <circle key={i} cx={370 + (i % 4) * 28} cy={104 - Math.floor(i / 4) * 24} r="12" fill="#22C55E" stroke="#166534" strokeWidth="2" />
          ))}
        </g>
        {tilt === 0 && (
          <text x="280" y="34" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#16A34A">
            Balanced! Equal Sides!
          </text>
        )}
      </svg>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-white dark:bg-[#151C30] border border-rose-200 dark:border-rose-900 p-3 flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-rose-700 dark:text-rose-300">Red: {left}</span>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => update('l', -1)} className="w-9 h-9 rounded-lg border font-bold cursor-pointer">−</button>
            <button type="button" onClick={() => update('l', 1)} className="w-9 h-9 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">+</button>
          </div>
        </div>
        <div className="rounded-xl bg-white dark:bg-[#151C30] border border-emerald-200 dark:border-emerald-900 p-3 flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">Green: {right}</span>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => update('r', -1)} className="w-9 h-9 rounded-lg border font-bold cursor-pointer">−</button>
            <button type="button" onClick={() => update('r', 1)} className="w-9 h-9 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">+</button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── 3. Interactive Shape House Builder ── */
const ShapeHouseBuilderLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const parts = [
    { id: 'wall', label: 'Square Wall □', speech: 'Added the square wall! Four equal sides.' },
    { id: 'roof', label: 'Triangle Roof △', speech: 'Added the triangle roof! Three straight sides.' },
    { id: 'door', label: 'Rectangle Door ▭', speech: 'Added the rectangle door! Two long sides and two short sides.' },
    { id: 'window', label: 'Circle Window ○', speech: 'Added the round circle window! No corners.' },
    { id: 'sun', label: 'Golden Sun ☀', speech: 'Added the bright glowing sun!' },
    { id: 'tree', label: 'Green Tree 🌳', speech: 'Added a happy green tree!' },
  ];
  const [placed, setPlaced] = useState<Record<string, boolean>>({ wall: true });

  const toggle = (id: string, speech: string) => {
    setPlaced((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      audioGuide.speak(speech, 'en-IN');
      if (Object.values(next).filter(Boolean).length >= 4) onDone();
      return next;
    });
  };

  return (
    <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/40 dark:bg-indigo-950/20 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Build a Picture Using Shapes!
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Tap the shape blocks below to build your house scene piece by piece.
          </p>
        </div>
        <span className="text-xs font-mono-num font-bold text-indigo-700 dark:text-indigo-300">
          {Object.values(placed).filter(Boolean).length}/{parts.length} placed
        </span>
      </div>

      <svg viewBox="0 0 560 220" className="w-full h-48 rounded-xl bg-sky-100 dark:bg-slate-900 border border-sky-200 dark:border-slate-700" role="img" aria-label="Interactive shape house builder canvas">
        <rect x="0" y="186" width="560" height="34" fill="#4ADE80" />
        {placed.sun && <circle cx="482" cy="48" r="28" fill="#FDE047" stroke="#EAB308" strokeWidth="4" />}
        {placed.tree && (
          <g>
            <rect x="92" y="128" width="20" height="58" rx="4" fill="#78350F" />
            <circle cx="102" cy="108" r="34" fill="#16A34A" />
          </g>
        )}
        {/* True equal-sided square wall (104x104) */}
        {placed.wall && <rect x="228" y="82" width="104" height="104" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="4" />}
        {placed.roof && <polygon points="212,82 280,26 348,82" fill="#EF4444" stroke="#B91C1C" strokeWidth="4" strokeLinejoin="round" />}
        {/* True rectangle door (34x56) */}
        {placed.door && <rect x="276" y="130" width="34" height="56" rx="4" fill="#4F46E5" />}
        {placed.window && <circle cx="252" cy="114" r="14" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />}
      </svg>

      <div className="flex flex-wrap gap-2">
        {parts.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => toggle(p.id, p.speech)}
            className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
              placed[p.id]
                ? 'bg-indigo-600 border-indigo-600 text-white'
                : 'bg-white dark:bg-[#151C30] border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-indigo-400'
            }`}
          >
            {placed[p.id] ? '✓ ' : '+ '}{p.label}
          </button>
        ))}
      </div>
    </div>
  );
};

/* ── 4. Multi-Round SVG Pattern Puzzle ── */
const PatternSeqLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const rounds = [
    { seq: ['●', '▲', '●', '▲'], ans: '●', opts: ['●', '▲', '■'], colors: ['#EF4444', '#0284C7', '#16A34A'] },
    { seq: ['■', '■', '●', '■', '■'], ans: '●', opts: ['▲', '●', '★'], colors: ['#4F46E5', '#F59E0B', '#EC4899'] },
    { seq: ['★', '♥', '★', '♥'], ans: '★', opts: ['♥', '■', '★'], colors: ['#EAB308', '#E11D48', '#0EA5E9'] },
  ];
  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const r = rounds[idx];

  const pick = (opt: string) => {
    if (opt === r.ans) {
      setFeedback('correct');
      audioGuide.speak('Correct pattern! Well done!', 'en-IN');
      onDone();
    } else {
      setFeedback('retry');
      audioGuide.speak('Look closely at what repeats and try again!', 'en-IN');
    }
  };

  return (
    <div className="rounded-2xl border border-purple-200 dark:border-purple-900 bg-purple-50/40 dark:bg-purple-950/20 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Pattern Puzzle ({idx + 1} of {rounds.length}) — What Comes Next?
        </h3>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % rounds.length);
            setFeedback(null);
          }}
          className="px-3 py-1.5 rounded-lg border border-purple-300 dark:border-purple-800 bg-white dark:bg-[#151C30] text-xs font-semibold cursor-pointer"
        >
          Next Pattern →
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {r.seq.map((sym, i) => (
          <div
            key={i}
            className="w-14 h-14 rounded-2xl bg-white dark:bg-[#151C30] border-2 border-purple-200 dark:border-purple-800 flex items-center justify-center text-3xl font-bold shadow-xs"
            style={{ color: r.colors[i % r.colors.length] }}
          >
            {sym}
          </div>
        ))}
        <div className="w-14 h-14 rounded-2xl border-2 border-dashed border-purple-500 bg-purple-100/70 dark:bg-purple-950/60 flex items-center justify-center text-2xl font-extrabold text-purple-700 dark:text-purple-300">
          {feedback === 'correct' ? r.ans : '?'}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Tap the answer:</span>
        {r.opts.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => pick(opt)}
            className="w-14 h-14 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] hover:border-purple-500 text-3xl cursor-pointer transition-transform active:scale-95"
          >
            {opt}
          </button>
        ))}
        {feedback === 'correct' && (
          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">✓ Yay! Exact match!</span>
        )}
        {feedback === 'retry' && (
          <span className="text-xs font-bold text-amber-700 dark:text-amber-400">Try another shape!</span>
        )}
      </div>
    </div>
  );
};

/* ── 5. Interactive 2-Basket Sorting Lab ── */
const SortBasketsLab: React.FC<{
  spec: ChapterVisualBlueprint['sortSpec'];
  onDone: () => void;
}> = ({ spec, onDone }) => {
  const [placed, setPlaced] = useState<Record<string, 'a' | 'b'>>({});
  const [selectedId, setSelectedId] = useState<string | null>(spec.items[0]?.id || null);

  const remaining = spec.items.filter((it) => !placed[it.id]);
  const selectedItem = remaining.find((it) => it.id === selectedId) || remaining[0];

  const dropInto = (group: 'a' | 'b') => {
    if (!selectedItem) return;
    if (selectedItem.group === group) {
      const next = { ...placed, [selectedItem.id]: group };
      setPlaced(next);
      setSelectedId(null);
      audioGuide.speak(`Yes! ${selectedItem.label} belongs in ${group === 'a' ? spec.groupA.label : spec.groupB.label}.`, 'en-IN');
      if (Object.keys(next).length >= Math.min(3, spec.items.length)) onDone();
    } else {
      audioGuide.speak('Oops! Try the other basket.', 'en-IN');
    }
  };

  return (
    <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">{spec.title}</h3>
        <button
          type="button"
          onClick={() => setPlaced({})}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151C30] cursor-pointer"
        >
          Reset
        </button>
      </div>

      {/* Item tray */}
      <div className="flex flex-wrap gap-2">
        {remaining.map((it) => (
          <button
            key={it.id}
            type="button"
            onClick={() => {
              setSelectedId(it.id);
              audioGuide.speak(it.label, 'en-IN');
            }}
            className={`inline-flex items-center gap-2 min-h-[46px] px-3.5 py-2 rounded-xl border-2 text-sm font-bold cursor-pointer ${
              selectedItem?.id === it.id
                ? 'border-indigo-600 bg-indigo-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-800 dark:text-slate-100'
            }`}
          >
            <span className="text-lg">{it.icon}</span>
            <span>{it.label}</span>
          </button>
        ))}
        {remaining.length === 0 && (
          <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
            All items sorted cleanly! Great work!
          </div>
        )}
      </div>

      {/* Two big target baskets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {(['a', 'b'] as const).map((g) => {
          const meta = g === 'a' ? spec.groupA : spec.groupB;
          const itemsHere = spec.items.filter((it) => placed[it.id] === g);
          return (
            <button
              key={g}
              type="button"
              onClick={() => dropInto(g)}
              className="text-left rounded-2xl border-2 border-dashed p-4 min-h-[108px] bg-white dark:bg-[#151C30] hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer space-y-2"
              style={{ borderColor: meta.color }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold" style={{ color: meta.color }}>
                  Put in: {meta.label}
                </span>
                <span className="text-[11px] text-slate-500">{meta.hint}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {itemsHere.map((it) => (
                  <span key={it.id} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold">
                    {it.icon} {it.label}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ── 6. Order Sequence Train ── */
const OrderSequenceLab: React.FC<{
  spec: ChapterVisualBlueprint['sequenceSpec'];
  onDone: () => void;
}> = ({ spec, onDone }) => {
  const shuffled = useMemo(
    () => [...spec.items].sort((a, b) => a.label.localeCompare(b.label)).reverse(),
    [spec.items],
  );
  const [picked, setPicked] = useState<string[]>([]);
  const expectedNext = spec.items[picked.length];

  const tapCard = (id: string, speech: string) => {
    if (!expectedNext) return;
    if (id === expectedNext.id) {
      const next = [...picked, id];
      setPicked(next);
      audioGuide.speak(speech, spec.lang, { dir: spec.dir });
      if (next.length === spec.items.length) onDone();
    } else {
      audioGuide.speak('Try the next card in order!', 'en-IN');
    }
  };

  return (
    <div dir={spec.dir} className="rounded-2xl border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/20 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{spec.title}</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">{spec.instruction}</p>
        </div>
        <button
          type="button"
          onClick={() => setPicked([])}
          className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151C30] text-xs font-semibold cursor-pointer"
        >
          Restart
        </button>
      </div>

      {/* Built order train */}
      <div className="flex flex-wrap gap-2">
        {spec.items.map((item, i) => {
          const filled = Boolean(picked[i]);
          return (
            <div
              key={item.id}
              className={`min-w-[68px] h-16 px-3 rounded-2xl border-2 flex flex-col items-center justify-center font-extrabold ${
                filled
                  ? 'text-white border-transparent shadow-xs'
                  : 'border-dashed border-sky-300 dark:border-sky-800 bg-white/70 dark:bg-slate-900/40 text-slate-400'
              }`}
              style={filled ? { backgroundColor: item.color } : undefined}
            >
              <span className="text-lg">{filled ? item.label : i + 1}</span>
              {filled && item.subLabel && <span className="text-[10px] opacity-90">{item.subLabel}</span>}
            </div>
          );
        })}
      </div>

      {/* Remaining shuffled cards */}
      <div className="flex flex-wrap gap-2 pt-1">
        {shuffled
          .filter((it) => !picked.includes(it.id))
          .map((it) => (
            <button
              key={it.id}
              type="button"
              onClick={() => tapCard(it.id, it.speech)}
              className="min-h-[52px] min-w-[68px] px-3.5 py-2 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] hover:border-sky-500 text-base font-extrabold cursor-pointer shadow-xs"
            >
              {it.label}
            </button>
          ))}
        {picked.length === spec.items.length && (
          <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
            ✓ Perfect sequence completed!
          </span>
        )}
      </div>
    </div>
  );
};

/* ── 7. SVG Silhouette Shadow Matcher ── */
const ShadowGlyph: React.FC<{ shape: string; color: string; isShadow?: boolean }> = ({
  shape,
  color,
  isShadow = false,
}) => {
  const fill = isShadow ? '#1E293B' : color;
  return (
    <svg viewBox="0 0 80 80" className="w-14 h-14 mx-auto" role="img" aria-label={isShadow ? `Shadow silhouette of ${shape}` : `${shape} shape`}>
      {shape === 'circle' && <circle cx="40" cy="40" r="28" fill={fill} />}
      {shape === 'square' && <rect x="14" y="14" width="52" height="52" rx="6" fill={fill} />}
      {shape === 'triangle' && <polygon points="40,10 70,68 10,68" fill={fill} />}
      {shape === 'star' && <polygon points="40,8 49,29 72,31 54,46 60,69 40,56 20,69 26,46 8,31 31,29" fill={fill} />}
      {shape === 'house' && (
        <>
          <polygon points="10,38 40,12 70,38" fill={fill} />
          <rect x="18" y="38" width="44" height="32" fill={fill} />
        </>
      )}
      {shape === 'tree' && (
        <>
          <rect x="34" y="44" width="12" height="26" fill={fill} />
          <circle cx="40" cy="32" r="22" fill={fill} />
        </>
      )}
      {shape === 'boat' && (
        <>
          <path d="M8 48 L72 48 L60 66 L20 66 Z" fill={fill} />
          <polygon points="38,14 60,44 38,44" fill={fill} />
        </>
      )}
      {shape === 'fish' && (
        <>
          <ellipse cx="36" cy="40" rx="22" ry="15" fill={fill} />
          <polygon points="56,40 72,24 72,56" fill={fill} />
        </>
      )}
      {shape === 'flower' && (
        <>
          <circle cx="40" cy="22" r="12" fill={fill} />
          <circle cx="58" cy="36" r="12" fill={fill} />
          <circle cx="22" cy="36" r="12" fill={fill} />
          <circle cx="40" cy="52" r="12" fill={fill} />
          <circle cx="40" cy="36" r="10" fill={isShadow ? '#1E293B' : '#FDE047'} />
        </>
      )}
      {shape === 'cat' && (
        <>
          <polygon points="18,34 22,12 36,28" fill={fill} />
          <polygon points="62,34 58,12 44,28" fill={fill} />
          <circle cx="40" cy="44" r="22" fill={fill} />
        </>
      )}
    </svg>
  );
};

const ShadowMatchLab: React.FC<{
  targets: ChapterVisualBlueprint['shadowTargets'];
  onDone: () => void;
}> = ({ targets, onDone }) => {
  const [selected, setSelected] = useState<string | null>(targets[0]?.id || null);
  const [matched, setMatched] = useState<Record<string, boolean>>({});
  const reversed = useMemo(() => [...targets].reverse(), [targets]);

  const tryMatch = (shadowId: string) => {
    if (!selected) return;
    if (selected === shadowId) {
      const next = { ...matched, [shadowId]: true };
      setMatched(next);
      setSelected(null);
      audioGuide.speak('Exact shadow match!', 'en-IN');
      if (Object.keys(next).length >= Math.min(2, targets.length)) onDone();
    } else {
      audioGuide.speak('Not quite — look closely at the shape outline!', 'en-IN');
    }
  };

  return (
    <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/40 dark:bg-indigo-950/20 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Whose Shadow Is This?
        </h3>
        <span className="text-xs font-mono-num font-bold text-indigo-700 dark:text-indigo-300">
          {Object.keys(matched).length}/{targets.length} matched
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {targets.map((t) => (
          <button
            key={t.id}
            type="button"
            disabled={Boolean(matched[t.id])}
            onClick={() => {
              setSelected(t.id);
              audioGuide.speak(t.label, 'en-IN');
            }}
            className={`p-3 rounded-2xl border-2 cursor-pointer text-center ${
              matched[t.id]
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 opacity-70'
                : selected === t.id
                  ? 'border-indigo-600 bg-white dark:bg-[#151C30] shadow-md'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30]'
            }`}
          >
            <ShadowGlyph shape={t.shape} color={t.color} />
            <div className="text-xs font-bold mt-1">{t.label}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-indigo-100 dark:border-indigo-900">
        {reversed.map((t) => (
          <button
            key={`sh-${t.id}`}
            type="button"
            disabled={Boolean(matched[t.id])}
            onClick={() => tryMatch(t.id)}
            className={`p-3 rounded-2xl border-2 border-dashed cursor-pointer text-center ${
              matched[t.id]
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                : 'border-slate-400 dark:border-slate-600 bg-slate-100 dark:bg-slate-900 hover:border-indigo-500'
            }`}
          >
            <ShadowGlyph shape={t.shape} color={t.color} isShadow={!matched[t.id]} />
            <div className="text-[11px] font-semibold mt-1 text-slate-600 dark:text-slate-300">
              {matched[t.id] ? '✓ Matched!' : 'Tap shadow'}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

/* ── 8. Left & Right Boat Path Game ── */
const LeftRightPathLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [pos, setPos] = useState(2);
  const goal = 4;

  const move = (dir: -1 | 1) => {
    const next = Math.max(0, Math.min(5, pos + dir));
    setPos(next);
    audioGuide.speak(dir === -1 ? 'Moved Left!' : 'Moved Right!', 'en-IN');
    if (next === goal) {
      audioGuide.speak('Hurray! You reached the golden star!', 'en-IN');
      onDone();
    }
  };

  return (
    <div className="rounded-2xl border border-cyan-200 dark:border-cyan-900 bg-cyan-50/40 dark:bg-cyan-950/20 p-5 space-y-4">
      <h3 className="text-base font-bold text-slate-900 dark:text-white">
        Guide the Boat Left &amp; Right to Reach the Star!
      </h3>
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {[0, 1, 2, 3, 4, 5].map((cell) => (
          <div
            key={cell}
            className={`h-16 rounded-2xl border-2 flex items-center justify-center text-2xl font-bold ${
              cell === pos
                ? 'border-sky-600 bg-sky-100 dark:bg-sky-900/50'
                : cell === goal
                  ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/40'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30]'
            }`}
          >
            {cell === pos ? '⛵' : cell === goal ? '⭐' : cell + 1}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => move(-1)}
          className="inline-flex items-center gap-2 min-h-[46px] px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Move Left
        </button>
        <button
          type="button"
          onClick={() => move(1)}
          className="inline-flex items-center gap-2 min-h-[46px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer"
        >
          Move Right <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

/* ── 9. Interactive Bar Chart Builder ── */
const BarChartBuilderLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [counts, setCounts] = useState([
    { id: 'm', name: 'Mangoes', color: '#F59E0B', val: 3 },
    { id: 'a', name: 'Apples', color: '#EF4444', val: 2 },
    { id: 'b', name: 'Bananas', color: '#EAB308', val: 5 },
    { id: 'g', name: 'Guavas', color: '#16A34A', val: 4 },
  ]);

  const change = (id: string, delta: number) => {
    setCounts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, val: Math.max(0, Math.min(7, c.val + delta)) } : c)),
    );
    onDone();
  };

  return (
    <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/40 dark:bg-indigo-950/20 p-5 space-y-4">
      <h3 className="text-base font-bold text-slate-900 dark:text-white">
        Count &amp; Build Your Picture Bar Chart!
      </h3>
      <div className="grid grid-cols-4 gap-2 sm:gap-3 items-end h-44 px-2.5 sm:px-3 pb-3 pt-6 bg-white dark:bg-[#151C30] rounded-xl border border-slate-200 dark:border-slate-700">
        {counts.map((c) => (
          <div key={c.id} className="flex flex-col items-center gap-1 h-full justify-end min-w-0">
            <span className="text-xs font-mono-num font-bold text-slate-800 dark:text-slate-100">{c.val}</span>
            <div
              className="w-full max-w-[56px] rounded-t-xl transition-all duration-200"
              style={{ height: `${Math.max(8, c.val * 18)}px`, backgroundColor: c.color }}
            />
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 truncate max-w-full text-center">{c.name}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {counts.map((c) => (
          <div key={c.id} className="flex items-center justify-between gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] px-2.5 py-2 min-w-0">
            <span className="text-xs font-semibold truncate min-w-0">{c.name}</span>
            <div className="flex gap-1 shrink-0">
              <button type="button" onClick={() => change(c.id, -1)} className="w-7 h-7 rounded-lg border font-bold cursor-pointer">−</button>
              <button type="button" onClick={() => change(c.id, 1)} className="w-7 h-7 rounded-lg text-white font-bold cursor-pointer" style={{ backgroundColor: c.color }}>+</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── 10. Malayalam Aksharamala Soundboard ── */
const ML_LETTERS = [
  { ch: 'അ', word: 'അമ്മ', en: 'Mother', color: '#E11D48' },
  { ch: 'ആ', word: 'ആന', en: 'Elephant', color: '#EA580C' },
  { ch: 'ഇ', word: 'ഇല', en: 'Leaf', color: '#16A34A' },
  { ch: 'ഈ', word: 'ഈച്ച', en: 'Fly', color: '#0284C7' },
  { ch: 'ഉ', word: 'ഉറുമ്പ്', en: 'Ant', color: '#4F46E5' },
  { ch: 'ഊ', word: 'ഊഞ്ഞാൽ', en: 'Swing', color: '#A855F7' },
  { ch: 'ക', word: 'കാക്ക', en: 'Crow', color: '#0D9488' },
  { ch: 'പ', word: 'പറവ', en: 'Bird', color: '#EC4899' },
  { ch: 'മ', word: 'മരം', en: 'Tree', color: '#15803D' },
  { ch: 'വ', word: 'വള്ളം', en: 'Boat', color: '#0369A1' },
];

const MalayalamAksharamalaLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [active, setActive] = useState(ML_LETTERS[0]);
  return (
    <div className="rounded-2xl border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/20 p-5 space-y-4">
      <h3 className="text-base font-bold text-slate-900 dark:text-white font-['Noto_Sans_Malayalam',sans-serif]">
        മലയാളം അക്ഷരക്കളരി — തൊട്ടു കേൾക്കൂ!
      </h3>
      <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
        {ML_LETTERS.map((l) => (
          <button
            key={l.ch}
            type="button"
            onClick={() => {
              setActive(l);
              audioGuide.speak(`${l.ch}. ${l.word}`, 'ml-IN', { id: 'ml-board' });
              onDone();
            }}
            className={`min-h-[60px] rounded-2xl border-2 text-2xl font-extrabold cursor-pointer transition-transform active:scale-95 font-['Noto_Sans_Malayalam',sans-serif] ${
              active.ch === l.ch
                ? 'text-white border-transparent shadow-md'
                : 'bg-white dark:bg-[#151C30] border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
            }`}
            style={active.ch === l.ch ? { backgroundColor: l.color } : undefined}
          >
            {l.ch}
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-white dark:bg-[#151C30] border border-sky-200 dark:border-sky-800 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="font-['Noto_Sans_Malayalam',sans-serif] min-w-0">
          <div className="text-xl sm:text-2xl font-extrabold" style={{ color: active.color }}>
            {active.ch} — {active.word}
          </div>
          <div className="text-xs text-slate-500">Meaning: {active.en}</div>
        </div>
        <button
          type="button"
          onClick={() => audioGuide.speak(`${active.ch}. ${active.word}`, 'ml-IN', { id: 'ml-board' })}
          className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-sky-600 text-white text-xs font-bold cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Volume2 className="h-4 w-4" /> കേൾക്കൂ
        </button>
      </div>
    </div>
  );
};

/* ── 11. Arabic RTL Letters Soundboard ── */
const AR_LETTERS = [
  { ch: 'أ', word: 'أُمِّي', en: 'My Mother', color: '#E11D48' },
  { ch: 'ب', word: 'بَيْت', en: 'Home', color: '#EA580C' },
  { ch: 'ت', word: 'تُفَّاح', en: 'Apple', color: '#16A34A' },
  { ch: 'ج', word: 'جَمَل', en: 'Camel', color: '#0284C7' },
  { ch: 'ح', word: 'حَدِيقَة', en: 'Garden', color: '#4F46E5' },
  { ch: 'ر', word: 'رَيَّان', en: 'Fresh', color: '#0D9488' },
  { ch: 'س', word: 'سَمَك', en: 'Fish', color: '#0EA5E9' },
  { ch: 'ق', word: 'قِطّ', en: 'Cat', color: '#F97316' },
  { ch: 'ك', word: 'كِتَاب', en: 'Book', color: '#6366F1' },
  { ch: 'ن', word: 'نَحْلَة', en: 'Honey Bee', color: '#EAB308' },
];

const ArabicLettersLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [active, setActive] = useState(AR_LETTERS[0]);
  return (
    <div dir="rtl" className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 space-y-4">
      <h3 className="text-base font-bold text-slate-900 dark:text-white font-['Noto_Naskh_Arabic',serif]">
        لَوْحَةُ الْحُرُوفِ الْعَرَبِيَّة — اضْغَطْ لِتَسْمَع!
      </h3>
      <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
        {AR_LETTERS.map((l) => (
          <button
            key={l.ch}
            type="button"
            onClick={() => {
              setActive(l);
              audioGuide.speak(`${l.ch}. ${l.word}`, 'ar-SA', { id: 'ar-board', dir: 'rtl' });
              onDone();
            }}
            className={`min-h-[60px] rounded-2xl border-2 text-2xl font-extrabold cursor-pointer transition-transform active:scale-95 font-['Noto_Naskh_Arabic',serif] ${
              active.ch === l.ch
                ? 'text-white border-transparent shadow-md'
                : 'bg-white dark:bg-[#151C30] border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
            }`}
            style={active.ch === l.ch ? { backgroundColor: l.color } : undefined}
          >
            {l.ch}
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-white dark:bg-[#151C30] border border-emerald-200 dark:border-emerald-800 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="font-['Noto_Naskh_Arabic',serif] min-w-0">
          <div className="text-xl sm:text-2xl font-extrabold" style={{ color: active.color }}>
            {active.ch} — {active.word}
          </div>
          <div dir="ltr" className="text-xs text-slate-500">Meaning: {active.en}</div>
        </div>
        <button
          type="button"
          onClick={() => audioGuide.speak(`${active.ch}. ${active.word}`, 'ar-SA', { id: 'ar-board', dir: 'rtl' })}
          className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Volume2 className="h-4 w-4" /> اسمع
        </button>
      </div>
    </div>
  );
};

/* ── 12. Bilingual Vocab Memory Match ── */
const VocabMemoryMatchLab: React.FC<{
  chapter: CanonicalChapter;
  onDone: () => void;
}> = ({ chapter, onDone }) => {
  const pairs = useMemo(() => chapter.vocabulary.slice(0, 4), [chapter.vocabulary]);
  const [leftIdx, setLeftIdx] = useState<number | null>(null);
  const [matched, setMatched] = useState<Record<number, boolean>>({});

  if (pairs.length < 2) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] p-4 text-sm text-slate-600">
        Try the other interactive games in the tabs above!
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/40 dark:bg-indigo-950/20 p-5 space-y-3">
      <div className="flex items-center justify-between text-xs font-bold text-indigo-800 dark:text-indigo-200">
        <span>Match Each Word to Its Meaning</span>
        <span className="font-mono-num">{Object.keys(matched).length}/{pairs.length} matched</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-2">
          {pairs.map((p, idx) => (
            <button
              key={idx}
              type="button"
              disabled={Boolean(matched[idx])}
              onClick={() => {
                setLeftIdx(idx);
                audioGuide.speak(p.term, chapter.languageCode, { dir: chapter.dir });
              }}
              dir={chapter.dir}
              className={`w-full min-h-[48px] text-start px-4 py-2 rounded-xl border-2 text-sm font-bold cursor-pointer ${
                matched[idx]
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                  : leftIdx === idx
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30]'
              }`}
            >
              {matched[idx] ? '✓ ' : ''}{p.term}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {pairs.map((p, idx) => (
            <button
              key={idx}
              type="button"
              disabled={Boolean(matched[idx])}
              onClick={() => {
                if (leftIdx === idx) {
                  const next = { ...matched, [idx]: true };
                  setMatched(next);
                  setLeftIdx(null);
                  audioGuide.speak('Correct match!', 'en-IN');
                  onDone();
                } else if (leftIdx !== null) {
                  audioGuide.speak('Try another one.', 'en-IN');
                }
              }}
              className={`w-full min-h-[48px] text-start px-4 py-2 rounded-xl border-2 text-sm cursor-pointer ${
                matched[idx]
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800 font-semibold'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] hover:border-sky-500'
              }`}
            >
              {p.meaning}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const Class1ActivityDeck: React.FC<Class1ActivityDeckProps> = ({
  chapter,
  blueprint,
  onActivityCompleted,
}) => {
  const games = blueprint.recommendedMiniGames;
  const recommendedKey = games.join(',');
  const [activeGame, setActiveGame] = useState<ActivityGameId>(games[0]);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [showAllArcade, setShowAllArcade] = useState(false);
  const [arcadeCategory, setArcadeCategory] = useState<ArcadeCategory>('all');

  useEffect(() => {
    setActiveGame(games[0]);
    setCompleted({});
    setShowAllArcade(false);
    setArcadeCategory('all');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter.id, recommendedKey]);

  const markDone = (id: ActivityGameId) => {
    setCompleted((prev) => ({ ...prev, [id]: true }));
    onActivityCompleted(id);
  };

  const visibleGames = showAllArcade
    ? ALL_GAME_IDS.filter((gid) => arcadeCategory === 'all' || GAME_META[gid].category === arcadeCategory)
    : games;

  return (
    <div className="space-y-4">
      {/* Multi-activity controls & Arcade toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAllArcade((v) => !v)}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-indigo-300 dark:border-indigo-800 bg-indigo-50/80 dark:bg-indigo-950/40 text-xs font-bold text-indigo-800 dark:text-indigo-200 cursor-pointer whitespace-nowrap"
          >
            {showAllArcade ? `← Chapter Games (${games.length})` : `All ${ALL_GAME_IDS.length} Games Arcade`}
          </button>
          <span className="text-xs font-mono-num font-bold text-emerald-700 dark:text-emerald-400">
            {Object.keys(completed).length}/{showAllArcade ? ALL_GAME_IDS.length : games.length} played
          </span>
        </div>

        {showAllArcade && (
          <div className="flex flex-wrap items-center gap-1.5">
            {([
              ['all', `All (${ALL_GAME_IDS.length})`],
              ['math', 'Math'],
              ['lang', 'Words & Lang'],
              ['logic', 'Puzzles'],
              ['life', 'Life & Music'],
            ] as [ArcadeCategory, string][]).map(([catId, label]) => (
              <button
                key={catId}
                type="button"
                aria-pressed={arcadeCategory === catId}
                onClick={() => setArcadeCategory(catId)}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                  arcadeCategory === catId
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent'
                    : 'bg-white dark:bg-[#151C30] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Game selector chips */}
      <div className={showAllArcade ? 'flex flex-wrap gap-2 max-h-[210px] sm:max-h-none overflow-y-auto pr-1' : 'flex flex-nowrap overflow-x-auto sm:flex-wrap gap-2 pb-1 sm:pb-0'}>
        {visibleGames.map((gid, idx) => {
          const meta = GAME_META[gid];
          const Icon = meta.icon;
          const isSelected = activeGame === gid;
          const isDone = Boolean(completed[gid]);
          return (
            <button
              key={gid}
              type="button"
              onClick={() => setActiveGame(gid)}
              className={`inline-flex items-center gap-2 min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                isSelected
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                  : isDone
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                    : 'bg-white dark:bg-[#151C30] border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-indigo-400'
              }`}
            >
              {isDone ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <Icon className="h-4 w-4 shrink-0" />}
              <span>
                {showAllArcade ? meta.label : `Game ${idx + 1}: ${meta.label}`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active game stage */}
      {activeGame === 'count_tenframe' && (
        <VisualCountTenFrame
          targetCount={blueprint.targetCount}
          mode={blueprint.mathMode}
          onDone={() => markDone('count_tenframe')}
        />
      )}
      {activeGame === 'balance_compare' && (
        <BalanceCompareLab onDone={() => markDone('balance_compare')} />
      )}
      {activeGame === 'shape_builder' && (
        <ShapeHouseBuilderLab onDone={() => markDone('shape_builder')} />
      )}
      {activeGame === 'pattern_seq' && (
        <PatternSeqLab onDone={() => markDone('pattern_seq')} />
      )}
      {activeGame === 'sort_baskets' && (
        <SortBasketsLab spec={blueprint.sortSpec} onDone={() => markDone('sort_baskets')} />
      )}
      {activeGame === 'order_sequence' && (
        <OrderSequenceLab spec={blueprint.sequenceSpec} onDone={() => markDone('order_sequence')} />
      )}
      {activeGame === 'shadow_match' && (
        <ShadowMatchLab targets={blueprint.shadowTargets} onDone={() => markDone('shadow_match')} />
      )}
      {activeGame === 'memory_match' && (
        <VocabMemoryMatchLab chapter={chapter} onDone={() => markDone('memory_match')} />
      )}
      {activeGame === 'left_right_path' && (
        <LeftRightPathLab onDone={() => markDone('left_right_path')} />
      )}
      {activeGame === 'chart_bars' && (
        <BarChartBuilderLab onDone={() => markDone('chart_bars')} />
      )}
      {activeGame === 'aksharamala_ml' && (
        <MalayalamAksharamalaLab onDone={() => markDone('aksharamala_ml')} />
      )}
      {activeGame === 'arabic_letters' && (
        <ArabicLettersLab onDone={() => markDone('arabic_letters')} />
      )}
      {activeGame === 'clock_studio' && (
        <ClockTimeStudio onSolve={() => markDone('clock_studio')} />
      )}
      {activeGame === 'coins_studio' && (
        <MoneyCoinsStudio onSolve={() => markDone('coins_studio')} />
      )}
      {activeGame === 'ict_explorer' && (
        <IctDigitalLabStudio onSolve={() => markDone('ict_explorer')} />
      )}
      {activeGame === 'phonics_en' && (
        <PhonicsWordStudio onSolve={() => markDone('phonics_en')} />
      )}
      {activeGame === 'addition_story' && (
        <AdditionStoryLab onDone={() => markDone('addition_story')} />
      )}
      {activeGame === 'abacus_tens' && (
        <AbacusTensLab onDone={() => markDone('abacus_tens')} />
      )}
      {activeGame === 'colour_mixing' && (
        <ColourMixingLab onDone={() => markDone('colour_mixing')} />
      )}
      {activeGame === 'daily_routine' && (
        <DailyRoutineLab onDone={() => markDone('daily_routine')} />
      )}
      {activeGame === 'syllable_rhyme' && (
        <SyllableRhymeLab onDone={() => markDone('syllable_rhyme')} />
      )}
      {activeGame === 'ml_word_builder' && (
        <MalayalamWordBuilderLab onDone={() => markDone('ml_word_builder')} />
      )}
      {activeGame === 'ar_word_joiner' && (
        <ArabicWordJoinerLab onDone={() => markDone('ar_word_joiner')} />
      )}
      {activeGame === 'memory_pairs' && (
        <MemoryPairsLab chapter={chapter} onDone={() => markDone('memory_pairs')} />
      )}
      {activeGame === 'skip_count_hop' && (
        <SkipCountHopLab onDone={() => markDone('skip_count_hop')} />
      )}
      {activeGame === 'listen_tap' && (
        <ListenTapQuizLab chapter={chapter} onDone={() => markDone('listen_tap')} />
      )}
      {activeGame === 'balloon_pop_math' && (
        <BalloonPopMathLab onDone={() => markDone('balloon_pop_math')} />
      )}
      {activeGame === 'body_parts_tap' && (
        <BodyPartsTapLab onDone={() => markDone('body_parts_tap')} />
      )}
      {activeGame === 'weather_dress' && (
        <WeatherDressLab onDone={() => markDone('weather_dress')} />
      )}
      {activeGame === 'animal_sounds' && (
        <AnimalSoundsLab onDone={() => markDone('animal_sounds')} />
      )}
      {activeGame === 'number_trace_count' && (
        <DotToDotStarLab onDone={() => markDone('number_trace_count')} />
      )}
      {activeGame === 'fruit_shop_cashier' && (
        <FruitShopCashierLab onDone={() => markDone('fruit_shop_cashier')} />
      )}
      {activeGame === 'opposite_pairs' && (
        <OppositePairsLab onDone={() => markDone('opposite_pairs')} />
      )}
      {activeGame === 'traffic_safety' && (
        <TrafficSafetyLab onDone={() => markDone('traffic_safety')} />
      )}
      {activeGame === 'shape_detective' && (
        <ShapeDetectiveLab onDone={() => markDone('shape_detective')} />
      )}
      {activeGame === 'music_xylophone' && (
        <MusicXylophoneLab onDone={() => markDone('music_xylophone')} />
      )}
    </div>
  );
};
