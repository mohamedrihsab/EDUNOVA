import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CloudRain,
  Music,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Sun,
  Volume2,
  Wind,
  Moon,
} from 'lucide-react';
import { audioGuide } from '../../services/audioGuideService';

/* ── 1. Balloon Pop Math ── */
const POP_ROUNDS = [
  { prompt: 'Pop balloons that equal 5!', target: 5, balloons: [
    { id: 'b1', expr: '2 + 3', val: 5, c: '#EF4444' },
    { id: 'b2', expr: '4 + 2', val: 6, c: '#0EA5E9' },
    { id: 'b3', expr: '1 + 4', val: 5, c: '#10B981' },
    { id: 'b4', expr: '3 + 1', val: 4, c: '#F59E0B' },
    { id: 'b5', expr: '5 + 0', val: 5, c: '#8B5CF6' },
    { id: 'b6', expr: '2 + 2', val: 4, c: '#EC4899' },
  ] },
  { prompt: 'Pop balloons that equal 8!', target: 8, balloons: [
    { id: 'c1', expr: '4 + 4', val: 8, c: '#F97316' },
    { id: 'c2', expr: '5 + 2', val: 7, c: '#0284C7' },
    { id: 'c3', expr: '6 + 2', val: 8, c: '#22C55E' },
    { id: 'c4', expr: '3 + 3', val: 6, c: '#A855F7' },
    { id: 'c5', expr: '7 + 1', val: 8, c: '#E11D48' },
    { id: 'c6', expr: '9 − 2', val: 7, c: '#14B8A6' },
  ] },
  { prompt: 'Pop balloons that equal 10!', target: 10, balloons: [
    { id: 'd1', expr: '6 + 4', val: 10, c: '#4F46E5' },
    { id: 'd2', expr: '5 + 4', val: 9, c: '#F59E0B' },
    { id: 'd3', expr: '7 + 3', val: 10, c: '#EC4899' },
    { id: 'd4', expr: '8 + 2', val: 10, c: '#10B981' },
    { id: 'd5', expr: '4 + 4', val: 8, c: '#0EA5E9' },
    { id: 'd6', expr: '5 + 2', val: 7, c: '#EF4444' },
  ] },
];

export const BalloonPopMathLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [popped, setPopped] = useState<string[]>([]);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const round = POP_ROUNDS[roundIdx];
  const need = round.balloons.filter((b) => b.val === round.target).length;
  const got = popped.length;
  const won = got === need;

  const tapBalloon = (b: (typeof round.balloons)[number]) => {
    if (popped.includes(b.id)) return;
    if (b.val === round.target) {
      const next = [...popped, b.id];
      setPopped(next);
      audioGuide.speak(`Pop! ${b.expr} equals ${b.val}!`, 'en-IN', { id: 'pop-math' });
      if (next.length === need) onDone();
    } else {
      setShakeId(b.id);
      audioGuide.speak(`${b.expr} is ${b.val}. Try finding ${round.target}!`, 'en-IN', { id: 'pop-math' });
      setTimeout(() => setShakeId(null), 450);
    }
  };

  return (
    <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/40 dark:bg-rose-950/20 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{round.prompt}</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Found <span className="font-mono-num font-bold">{got}/{need}</span> matching balloons
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => { setPopped([]); setRoundIdx((r) => (r + 1) % POP_ROUNDS.length); }}
            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
          >
            Next Round →
          </button>
          <button
            type="button"
            onClick={() => setPopped([])}
            aria-label="Reset balloons"
            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151C30] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {round.balloons.map((b) => {
          const isPopped = popped.includes(b.id);
          return (
            <button
              key={b.id}
              type="button"
              disabled={isPopped}
              onClick={() => tapBalloon(b)}
              className={`min-h-[82px] rounded-full border-2 font-mono-num text-lg font-extrabold text-white shadow-xs transition-all cursor-pointer flex flex-col items-center justify-center ${
                isPopped
                  ? 'opacity-35 scale-95 bg-slate-300 dark:bg-slate-700 border-dashed border-slate-400 text-slate-600 dark:text-slate-300 cursor-default'
                  : shakeId === b.id
                    ? 'border-rose-600 ring-2 ring-rose-400'
                    : 'border-white/70 active:scale-95'
              }`}
              style={!isPopped ? { backgroundColor: b.c } : undefined}
            >
              <span>{isPopped ? '✨ Popped!' : b.expr}</span>
            </button>
          );
        })}
      </div>

      {won && (
        <div className="rounded-xl border border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Woohoo! You popped every balloon that makes {round.target}!
        </div>
      )}
    </div>
  );
};

/* ── 2. My Body Explorer ── */
const BODY_PARTS = [
  { id: 'eyes', label: 'Eyes', ml: 'കണ്ണുകൾ', icon: '👀', job: 'We see colours, birds, and books with our eyes.', c: '#0284C7' },
  { id: 'ears', label: 'Ears', ml: 'ചെവികൾ', icon: '👂', job: 'We hear music, rain, and friends with our ears.', c: '#7C3AED' },
  { id: 'nose', label: 'Nose', ml: 'മൂക്ക്', icon: '👃', job: 'We smell sweet flowers and yummy food with our nose.', c: '#EA580C' },
  { id: 'mouth', label: 'Mouth', ml: 'വായ', icon: '👄', job: 'We smile, speak, sing, and taste food with our mouth.', c: '#E11D48' },
  { id: 'hands', label: 'Hands', ml: 'കൈകൾ', icon: '🙌', job: 'We clap, draw, wave hello, and help others with our hands.', c: '#16A34A' },
  { id: 'feet', label: 'Feet', ml: 'കാലുകൾ', icon: '🦶', job: 'We walk, hop, run, and dance with our feet.', c: '#D97706' },
];

export const BodyPartsTapLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [active, setActive] = useState(BODY_PARTS[0]);
  const [seen, setSeen] = useState<string[]>([BODY_PARTS[0].id]);

  const pick = (part: (typeof BODY_PARTS)[number]) => {
    setActive(part);
    audioGuide.speak(`${part.label}! ${part.job}`, 'en-IN', { id: 'body-parts' });
    setSeen((prev) => {
      const next = prev.includes(part.id) ? prev : [...prev, part.id];
      if (next.length >= 4) onDone();
      return next;
    });
  };

  return (
    <div className="rounded-2xl border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/20 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Tap My Body Parts to Hear!</h3>
        <span className="font-mono-num text-xs font-bold text-sky-700 dark:text-sky-300">
          {seen.length}/{BODY_PARTS.length} explored
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {BODY_PARTS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => pick(p)}
            className={`min-h-[78px] rounded-2xl border-2 p-3 text-center cursor-pointer transition-all active:scale-95 ${
              active.id === p.id
                ? 'text-white border-transparent shadow-sm'
                : seen.includes(p.id)
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30 text-slate-900 dark:text-slate-100'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-900 dark:text-slate-100'
            }`}
            style={active.id === p.id ? { backgroundColor: p.c } : undefined}
          >
            <div className="text-2xl">{p.icon}</div>
            <div className="text-xs font-bold mt-1">{p.label}</div>
            <div className={`text-[11px] font-['Noto_Sans_Malayalam',sans-serif] ${active.id === p.id ? 'text-white/90' : 'text-slate-500 dark:text-slate-400'}`}>
              {p.ml}
            </div>
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-white dark:bg-[#151C30] border border-sky-200 dark:border-sky-800 px-4 py-3 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
        <Volume2 className="h-4 w-4 text-sky-600 shrink-0" />
        <span><strong>{active.label}:</strong> {active.job}</span>
      </div>
    </div>
  );
};

/* ── 3. Weather & Dress Up ── */
const WEATHER_SCENES = [
  { id: 'sunny', name: 'Sunny Day', icon: Sun, color: '#F59E0B', tip: 'Bright and warm outside!', answer: 'Cap & Sunglasses' },
  { id: 'rainy', name: 'Rainy Day', icon: CloudRain, color: '#0284C7', tip: 'Raindrops are falling fast!', answer: 'Umbrella & Raincoat' },
  { id: 'windy', name: 'Windy Evening', icon: Wind, color: '#0D9488', tip: 'Breeze is blowing in the trees!', answer: 'Kite & Light Jacket' },
  { id: 'night', name: 'Bedtime Night', icon: Moon, color: '#4F46E5', tip: 'Moon and stars are shining!', answer: 'Cosy Pyjamas' },
];
const WEATHER_GEAR = ['Umbrella & Raincoat', 'Cap & Sunglasses', 'Cosy Pyjamas', 'Kite & Light Jacket'];

export const WeatherDressLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [solved, setSolved] = useState<string[]>([]);
  const scene = WEATHER_SCENES[idx];
  const Icon = scene.icon;
  const ok = picked === scene.answer;

  const choose = (gear: string) => {
    setPicked(gear);
    if (gear === scene.answer) {
      audioGuide.speak(`Yes! On a ${scene.name.toLowerCase()}, we use ${gear}!`, 'en-IN', { id: 'weather-lab' });
      setSolved((prev) => {
        const next = prev.includes(scene.id) ? prev : [...prev, scene.id];
        if (next.length >= 2) onDone();
        return next;
      });
    } else {
      audioGuide.speak(`Try again! What helps on a ${scene.name.toLowerCase()}?`, 'en-IN', { id: 'weather-lab' });
    }
  };

  return (
    <div className="rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/20 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: scene.color }}>
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{scene.name}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">{scene.tip}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => { setPicked(null); setIdx((i) => (i + 1) % WEATHER_SCENES.length); }}
          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer"
        >
          Next Weather →
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {WEATHER_GEAR.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => choose(g)}
            className={`min-h-[48px] px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold text-left cursor-pointer transition-colors ${
              picked === g
                ? ok
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200'
                  : 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-800 dark:text-slate-100 hover:border-indigo-400'
            }`}
          >
            {g}
          </button>
        ))}
      </div>
      <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 font-mono-num">
        Matched: {solved.length}/{WEATHER_SCENES.length} weather scenes
      </div>
    </div>
  );
};

/* ── 4. Animal Voices Quiz ── */
const ANIMALS = [
  { id: 'cat', name: 'Cat', icon: '🐱', sound: 'Meow! Meow! I love milk and soft naps.' },
  { id: 'dog', name: 'Dog', icon: '🐶', sound: 'Woof! Woof! I wag my tail and guard home.' },
  { id: 'cow', name: 'Cow', icon: '🐄', sound: 'Moo! Moo! I eat green grass and give milk.' },
  { id: 'duck', name: 'Duck', icon: '🦆', sound: 'Quack! Quack! I swim gently in the pond.' },
  { id: 'frog', name: 'Frog', icon: '🐸', sound: 'Ribbit! Ribbit! I jump high near puddles.' },
  { id: 'lion', name: 'Lion', icon: '🦁', sound: 'Roar! I have a golden mane in the forest.' },
];

export const AnimalSoundsLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [targetIdx, setTargetIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const target = ANIMALS[targetIdx];

  const hearClue = () => {
    audioGuide.speak(target.sound, 'en-IN', { id: 'animal-voice' });
  };

  const guess = (a: (typeof ANIMALS)[number]) => {
    if (a.id === target.id) {
      const nextScore = score + 1;
      setScore(nextScore);
      setFeedback(`Yay! That was the ${a.name}!`);
      audioGuide.speak(`Correct! It is a ${a.name}!`, 'en-IN', { id: 'animal-voice' });
      if (nextScore >= 2) onDone();
      setTimeout(() => {
        setFeedback(null);
        setTargetIdx((i) => (i + 1) % ANIMALS.length);
      }, 900);
    } else {
      setFeedback(`That is a ${a.name}. Listen to the clue again!`);
      audioGuide.speak(`Not quite! That is a ${a.name}.`, 'en-IN', { id: 'animal-voice' });
    }
  };

  return (
    <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Who Makes This Sound?</h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">Clue: “{target.sound}”</p>
        </div>
        <button
          type="button"
          onClick={hearClue}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
        >
          <Volume2 className="h-4 w-4" /> Hear Clue
        </button>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {ANIMALS.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => guess(a)}
            className="min-h-[74px] rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] p-2 text-center cursor-pointer active:scale-95 hover:border-emerald-400"
          >
            <div className="text-2xl">{a.icon}</div>
            <div className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-1">{a.name}</div>
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between text-xs font-semibold">
        <span className="text-emerald-700 dark:text-emerald-300">{feedback || 'Tap the animal that matches the voice clue!'}</span>
        <span className="font-mono-num text-slate-500">Score: {score}</span>
      </div>
    </div>
  );
};

/* ── 5. Dot-to-Dot Star Maker ── */
const DOT_SHAPES = [
  {
    id: 'house',
    name: 'Shape House',
    color: '#EF4444',
    pts: [
      [150, 125], [220, 48], [290, 125], [270, 125], [270, 195], [170, 195], [170, 125],
    ],
  },
  {
    id: 'star',
    name: 'Shining Star',
    color: '#F59E0B',
    pts: [
      [220, 32], [248, 92], [312, 98], [262, 140], [276, 200], [220, 168], [164, 200], [178, 140], [128, 98], [192, 92],
    ],
  },
  {
    id: 'kite',
    name: 'Sky Kite',
    color: '#0EA5E9',
    pts: [
      [220, 36], [304, 112], [220, 188], [136, 112],
    ],
  },
];

export const DotToDotStarLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [shapeIdx, setShapeIdx] = useState(0);
  const [step, setStep] = useState(1);
  const shape = DOT_SHAPES[shapeIdx];
  const complete = step > shape.pts.length;

  const tapDot = (num: number) => {
    if (num !== step) {
      audioGuide.speak(`Tap dot number ${step} next!`, 'en-IN', { id: 'dot-game' });
      return;
    }
    audioGuide.speak(String(num), 'en-IN', { id: 'dot-game' });
    const next = step + 1;
    setStep(next);
    if (next > shape.pts.length) {
      audioGuide.speak(`Amazing! You drew a ${shape.name}!`, 'en-IN', { id: 'dot-game' });
      onDone();
    }
  };

  const linePts = useMemo(() => {
    const count = Math.min(step - 1, shape.pts.length);
    const chosen = shape.pts.slice(0, count);
    if (complete && chosen.length > 1) chosen.push(chosen[0]);
    return chosen.map((p) => p.join(',')).join(' ');
  }, [step, shape, complete]);

  return (
    <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Connect the Dots: {shape.name}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {complete ? `Finished! A glowing ${shape.name}!` : `Tap number ${step} next!`}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => { setStep(1); setShapeIdx((i) => (i + 1) % DOT_SHAPES.length); }}
            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer"
          >
            Next Picture →
          </button>
          <button
            type="button"
            onClick={() => setStep(1)}
            aria-label="Reset dots"
            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151C30] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-slate-900 p-2 overflow-hidden">
        <svg viewBox="0 0 440 228" className="w-full h-[210px] sm:h-[240px]" role="img" aria-label={`Connect the dots to draw a ${shape.name}`}>
          {linePts && (
            <polyline
              points={linePts}
              fill={complete ? `${shape.color}55` : 'none'}
              stroke={shape.color}
              strokeWidth="5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}
          {shape.pts.map(([x, y], i) => {
            const num = i + 1;
            const visited = num < step;
            const isNext = num === step;
            return (
              <g key={num} className="cursor-pointer" onClick={() => tapDot(num)}>
                <circle cx={x} cy={y} r={isNext ? 18 : 14} fill={visited ? '#10B981' : isNext ? '#FDE047' : '#FFFFFF'} stroke={isNext ? '#EA580C' : '#334155'} strokeWidth="3" />
                <text x={x} y={y + 5} textAnchor="middle" fontSize="13" fontWeight="bold" fill={visited ? '#FFFFFF' : '#0F172A'}>
                  {num}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

/* ── 6. Fruit Shop Cashier ── */
const SHOP_ITEMS = [
  { id: 'apple', name: 'Apple', icon: '🍎', price: 3 },
  { id: 'mango', name: 'Mango', icon: '🥭', price: 5 },
  { id: 'banana', name: 'Banana', icon: '🍌', price: 2 },
  { id: 'orange', name: 'Orange', icon: '🍊', price: 4 },
];

export const FruitShopCashierLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [bag, setBag] = useState<string[]>(['mango']);
  const [paid, setPaid] = useState(0);
  const total = bag.reduce((sum, id) => sum + (SHOP_ITEMS.find((x) => x.id === id)?.price || 0), 0);
  const exact = total > 0 && paid === total;

  const payCoin = (val: number) => {
    const next = paid + val;
    setPaid(next);
    audioGuide.speak(`Added ${val} rupees. Paid ${next} rupees.`, 'en-IN', { id: 'fruit-shop' });
    if (total > 0 && next === total) {
      audioGuide.speak(`Exact payment of ${total} rupees! Thank you for shopping!`, 'en-IN', { id: 'fruit-shop' });
      onDone();
    }
  };

  return (
    <div className="rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/20 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-amber-600" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Fruit Shop Cashier</h3>
        </div>
        <button
          type="button"
          onClick={() => { setBag([]); setPaid(0); }}
          className="min-h-[36px] px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151C30] text-xs font-semibold cursor-pointer"
        >
          Empty Bag
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {SHOP_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => { setBag((b) => [...b, item.id]); setPaid(0); }}
            className="min-h-[68px] rounded-xl border border-amber-200 dark:border-amber-800 bg-white dark:bg-[#151C30] p-2.5 text-center cursor-pointer active:scale-95 hover:border-amber-500"
          >
            <div className="text-2xl">{item.icon}</div>
            <div className="text-xs font-bold text-slate-800 dark:text-slate-100">{item.name} · ₹{item.price}</div>
          </button>
        ))}
      </div>

      <div className="rounded-xl bg-white dark:bg-[#151C30] border border-amber-200 dark:border-amber-800 p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5 min-h-[28px] text-xl">
          {bag.length > 0 ? (
            bag.map((id, i) => (
              <span key={`${id}-${i}`} title={SHOP_ITEMS.find((x) => x.id === id)?.name}>
                {SHOP_ITEMS.find((x) => x.id === id)?.icon}
              </span>
            ))
          ) : (
            <span className="text-xs text-slate-400">Tap fruits above to add them to your bag!</span>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold">
          <span>Bill Total: <span className="font-mono-num text-amber-700 dark:text-amber-300">₹{total}</span></span>
          <span>You Paid: <span className="font-mono-num text-indigo-700 dark:text-indigo-300">₹{paid}</span></span>
        </div>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 5, 10].map((coin) => (
            <button
              key={coin}
              type="button"
              onClick={() => payCoin(coin)}
              className="min-h-[42px] px-4 rounded-full border-2 border-amber-500 bg-amber-300 text-amber-950 font-mono-num text-sm font-extrabold cursor-pointer active:scale-95"
            >
              +₹{coin}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPaid(0)}
            className="min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
          >
            Clear Coins
          </button>
        </div>
        {exact && (
          <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" /> Exact match! Smart cashier!
          </div>
        )}
      </div>
    </div>
  );
};

/* ── 7. Opposites Match ── */
const OPPOSITE_PAIRS = [
  { id: 'big', a: 'Big 🐘', b: 'Small 🐜' },
  { id: 'hot', a: 'Hot ☀️', b: 'Cold 🧊' },
  { id: 'up', a: 'Up ⬆️', b: 'Down ⬇️' },
  { id: 'day', a: 'Day 🌤️', b: 'Night 🌙' },
  { id: 'happy', a: 'Happy 😊', b: 'Sad 😢' },
  { id: 'fast', a: 'Fast 🐇', b: 'Slow 🐢' },
];

export const OppositePairsLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [leftPick, setLeftPick] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const rightOrder = useMemo(() => ['up', 'big', 'happy', 'hot', 'fast', 'day'], []);

  const pickRight = (id: string) => {
    if (!leftPick || matched.includes(id)) return;
    if (leftPick === id) {
      const next = [...matched, id];
      setMatched(next);
      setLeftPick(null);
      const pair = OPPOSITE_PAIRS.find((p) => p.id === id);
      if (pair) audioGuide.speak(`Opposite match! ${pair.a} and ${pair.b}!`, 'en-IN', { id: 'opposites' });
      if (next.length >= 3) onDone();
    } else {
      audioGuide.speak('Try a different opposite!', 'en-IN', { id: 'opposites' });
      setLeftPick(null);
    }
  };

  return (
    <div className="rounded-2xl border border-violet-200 dark:border-violet-900 bg-violet-50/40 dark:bg-violet-950/20 p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Match the Opposites!</h3>
        <span className="font-mono-num text-xs font-bold text-violet-700 dark:text-violet-300">
          {matched.length}/{OPPOSITE_PAIRS.length} matched
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {OPPOSITE_PAIRS.map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={matched.includes(p.id)}
              onClick={() => setLeftPick(p.id)}
              className={`w-full min-h-[44px] px-3 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer ${
                matched.includes(p.id)
                  ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 opacity-65'
                  : leftPick === p.id
                    ? 'border-violet-600 bg-violet-600 text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30]'
              }`}
            >
              {p.a}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {rightOrder.map((id) => {
            const p = OPPOSITE_PAIRS.find((x) => x.id === id)!;
            return (
              <button
                key={id}
                type="button"
                disabled={matched.includes(id)}
                onClick={() => pickRight(id)}
                className={`w-full min-h-[44px] px-3 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer ${
                  matched.includes(id)
                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 opacity-65'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] hover:border-violet-400'
                }`}
              >
                {p.b}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ── 8. Traffic Signal Game ── */
const LIGHTS = [
  { id: 'red', label: 'RED', action: 'STOP', color: '#EF4444', msg: 'Red says STOP! Wait safely behind the line.' },
  { id: 'yellow', label: 'YELLOW', action: 'WAIT', color: '#FACC15', msg: 'Yellow says WAIT and get ready carefully.' },
  { id: 'green', label: 'GREEN', action: 'GO', color: '#22C55E', msg: 'Green says GO! Look left and right first.' },
] as const;

export const TrafficSafetyLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [light, setLight] = useState<(typeof LIGHTS)[number]>(LIGHTS[0]);
  const [tried, setTried] = useState<string[]>(['red']);

  const tapLight = (l: (typeof LIGHTS)[number]) => {
    setLight(l);
    audioGuide.speak(l.msg, 'en-IN', { id: 'traffic-lab' });
    setTried((prev) => {
      const next = prev.includes(l.id) ? prev : [...prev, l.id];
      if (next.length === 3) onDone();
      return next;
    });
  };

  return (
    <div className="rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-100/70 dark:bg-slate-900/50 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Traffic Signal Helper</h3>
        <span className="font-mono-num text-xs font-bold text-emerald-700 dark:text-emerald-300">
          {tried.length}/3 lights tried
        </span>
      </div>
      <div className="flex flex-col sm:flex-row items-center gap-5">
        <div className="bg-slate-900 p-4 rounded-3xl flex sm:flex-col gap-3 border-4 border-slate-700">
          {LIGHTS.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-label={`${l.label} light: ${l.action}`}
              onClick={() => tapLight(l)}
              className={`w-16 h-16 rounded-full border-4 transition-all cursor-pointer ${
                light.id === l.id ? 'border-white shadow-lg scale-105' : 'border-slate-800 opacity-35'
              }`}
              style={{ backgroundColor: l.color }}
            />
          ))}
        </div>
        <div className="flex-1 text-center sm:text-left space-y-2">
          <div className="text-2xl sm:text-3xl font-extrabold" style={{ color: light.color }}>
            {light.label} — {light.action}!
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-200">{light.msg}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tap all 3 lights to learn safe road rules!
          </p>
        </div>
      </div>
    </div>
  );
};

/* ── 9. Real-World Shape Detective ── */
const DETECTIVE_ROUNDS = [
  { shape: 'Circle ○', items: [
    { name: 'Clock', icon: '🕰️', shape: 'Circle ○' },
    { name: 'Book', icon: '📕', shape: 'Rectangle ▭' },
    { name: 'Slice', icon: '🍕', shape: 'Triangle △' },
    { name: 'Wheel', icon: '🛞', shape: 'Circle ○' },
  ] },
  { shape: 'Square □', items: [
    { name: 'Carrom Board', icon: '🟫', shape: 'Square □' },
    { name: 'Ball', icon: '⚽', shape: 'Circle ○' },
    { name: 'Window Tile', icon: '🪟', shape: 'Square □' },
    { name: 'Door', icon: '🚪', shape: 'Rectangle ▭' },
  ] },
  { shape: 'Triangle △', items: [
    { name: 'Ball', icon: '⚽', shape: 'Circle ○' },
    { name: 'Tent', icon: '⛺', shape: 'Triangle △' },
    { name: 'Door', icon: '🚪', shape: 'Rectangle ▭' },
    { name: 'Flag', icon: '🚩', shape: 'Triangle △' },
  ] },
  { shape: 'Rectangle ▭', items: [
    { name: 'Envelope', icon: '✉️', shape: 'Rectangle ▭' },
    { name: 'Coin', icon: '🪙', shape: 'Circle ○' },
    { name: 'TV Screen', icon: '📺', shape: 'Rectangle ▭' },
    { name: 'Orange', icon: '🍊', shape: 'Circle ○' },
  ] },
];

export const ShapeDetectiveLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [found, setFound] = useState<string[]>([]);
  const round = DETECTIVE_ROUNDS[roundIdx];
  const need = round.items.filter((i) => i.shape === round.shape).length;

  const spokenShape = round.shape.replace(/[○□△▭]/g, '').trim();

  const inspect = (item: (typeof round.items)[number]) => {
    if (item.shape === round.shape) {
      const next = found.includes(item.name) ? found : [...found, item.name];
      setFound(next);
      audioGuide.speak(`Yes! A ${item.name} is shaped like a ${spokenShape}!`, 'en-IN', { id: 'shape-det' });
      if (next.length === need) onDone();
    } else {
      const actualShape = item.shape.replace(/[○□△▭]/g, '').trim();
      audioGuide.speak(`A ${item.name} is a ${actualShape}, not a ${spokenShape}. Keep hunting!`, 'en-IN', { id: 'shape-det' });
    }
  };

  return (
    <div className="rounded-2xl border border-cyan-200 dark:border-cyan-900 bg-cyan-50/40 dark:bg-cyan-950/20 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-cyan-600" />
            Find every {round.shape}!
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-mono-num">
            Spotted {found.length}/{need}
          </p>
        </div>
        <button
          type="button"
          onClick={() => { setFound([]); setRoundIdx((i) => (i + 1) % DETECTIVE_ROUNDS.length); }}
          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-cyan-600 text-white text-xs font-bold cursor-pointer"
        >
          Next Shape →
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {round.items.map((item) => {
          const hit = found.includes(item.name);
          return (
            <button
              key={item.name}
              type="button"
              onClick={() => inspect(item)}
              className={`min-h-[82px] rounded-2xl border-2 p-3 text-center cursor-pointer active:scale-95 ${
                hit
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] hover:border-cyan-400'
              }`}
            >
              <div className="text-3xl">{item.icon}</div>
              <div className="text-xs font-bold mt-1 text-slate-800 dark:text-slate-100">{item.name}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ── 10. Rainbow Xylophone ── */
const KEYS = [
  { note: 'Do', freq: 261.63, c: '#EF4444' },
  { note: 'Re', freq: 293.66, c: '#F97316' },
  { note: 'Mi', freq: 329.63, c: '#FACC15' },
  { note: 'Fa', freq: 349.23, c: '#22C55E' },
  { note: 'Sol', freq: 392.0, c: '#0EA5E9' },
  { note: 'La', freq: 440.0, c: '#4F46E5' },
  { note: 'Ti', freq: 493.88, c: '#A855F7' },
];

function playTone(freq: number) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.46);
    setTimeout(() => { void ctx.close(); }, 600);
  } catch {
    // Silent fallback when audio context is blocked
  }
}

export const MusicXylophoneLab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [playedNotes, setPlayedNotes] = useState<string[]>([]);
  const [activeNote, setActiveNote] = useState<string | null>(null);

  const strike = (k: (typeof KEYS)[number]) => {
    playTone(k.freq);
    setActiveNote(k.note);
    setTimeout(() => setActiveNote(null), 220);
    setPlayedNotes((prev) => {
      const next = [...prev.slice(-7), k.note];
      if (next.length >= 4) onDone();
      return next;
    });
  };

  return (
    <div className="rounded-2xl border border-fuchsia-200 dark:border-fuchsia-900 bg-fuchsia-50/40 dark:bg-fuchsia-950/20 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Music className="h-5 w-5 text-fuchsia-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Rainbow Xylophone</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">Tap any colourful bar to make happy music!</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            ['Do', 'Mi', 'Sol'].forEach((n, i) => {
              const k = KEYS.find((x) => x.note === n);
              if (k) setTimeout(() => strike(k), i * 360);
            });
          }}
          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-fuchsia-600 text-white text-xs font-bold cursor-pointer"
        >
          Play Happy Tune
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2 items-end h-[170px] sm:h-[190px]">
        {KEYS.map((k, i) => (
          <button
            key={k.note}
            type="button"
            onClick={() => strike(k)}
            className={`rounded-xl text-white font-bold text-xs sm:text-sm cursor-pointer transition-transform flex flex-col items-center justify-end pb-3 border-2 border-white/60 ${
              activeNote === k.note ? 'scale-95 ring-2 ring-white' : ''
            }`}
            style={{
              backgroundColor: k.c,
              height: `${100 - i * 8}%`,
            }}
          >
            {k.note}
          </button>
        ))}
      </div>
      <div className="text-xs font-mono-num text-slate-600 dark:text-slate-300">
        Your song: {playedNotes.length > 0 ? playedNotes.join(' · ') : 'Tap the bars above!'}
      </div>
    </div>
  );
};
