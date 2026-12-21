import React, { useState } from 'react';
import {
  Calculator,
  Grid3X3,
  Ruler,
  Compass,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { FractionBuilder } from './FractionBuilder';
import { MathDisplay } from './MathDisplay';
import type { StudioToolType } from '../types/edunova';

interface InteractiveStudioViewProps {
  initialTool?: StudioToolType;
  solvedChallenges: string[];
  onSolveChallenge: (challengeId: string) => void;
}

// ── 1. DECIMAL PLACE-VALUE GRID & RUPEE SHOP ──
const SHOP_ITEMS = [
  { id: 'notebook', name: 'Notebook', price: 24.5, unit: '₹24.50' },
  { id: 'pencil', name: 'Pencil', price: 5.5, unit: '₹5.50' },
  { id: 'eraser', name: 'Eraser', price: 3.25, unit: '₹3.25' },
  { id: 'ruler', name: 'Scale (15 cm)', price: 12.75, unit: '₹12.75' },
  { id: 'crayon', name: 'Crayon Box', price: 35.0, unit: '₹35.00' },
  { id: 'marker', name: 'Sketch Pen', price: 18.5, unit: '₹18.50' },
];

const DecimalStudio: React.FC<{ onSolve: (id: string) => void }> = ({ onSolve }) => {
  const [shaded, setShaded] = useState(35);
  const [cart, setCart] = useState<Record<string, number>>({ notebook: 1, pencil: 1 });
  const [challengeOk, setChallengeOk] = useState<string | null>(null);

  const tenths = Math.floor(shaded / 10);
  const hundredths = shaded % 10;
  const totalBill = SHOP_ITEMS.reduce((sum, item) => sum + (cart[item.id] || 0) * item.price, 0);

  const checkDecimalChallenge = (target: number) => {
    if (shaded === target) {
      setChallengeOk(`Exact match! ${target}/100 = ${(target / 100).toFixed(2)} = ${target}%.`);
      onSolve('dec-grid');
    } else {
      setChallengeOk(`Currently ${shaded}/100 (${(shaded / 100).toFixed(2)}). Try shading exactly ${target} squares.`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Interactive 10×10 Hundredths Grid
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click any square or slide to link fractions, decimals, and percentages.
              </p>
            </div>
            <span className="text-xs font-mono-num font-bold text-cyan-700 dark:text-cyan-400">
              {shaded} / 100
            </span>
          </div>

          <div className="grid grid-cols-10 gap-1 max-w-[340px] mx-auto p-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {Array.from({ length: 100 }).map((_, idx) => {
              const active = idx < shaded;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setShaded(idx + 1 === shaded ? idx : idx + 1);
                    setChallengeOk(null);
                  }}
                  aria-label={`Shade ${idx + 1} hundredths`}
                  className={`aspect-square rounded-[3px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-cyan-600 dark:bg-cyan-500 hover:bg-cyan-700'
                      : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-cyan-100 dark:hover:bg-slate-700'
                  }`}
                />
              );
            })}
          </div>

          <label className="block space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="font-medium text-slate-700 dark:text-slate-300">Shaded Hundredths</span>
              <span className="font-mono-num">{(shaded / 100).toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={shaded}
              onChange={(e) => {
                setShaded(Number(e.target.value));
                setChallengeOk(null);
              }}
              className="w-full accent-cyan-600 cursor-pointer"
            />
          </label>

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-center">
            <div>
              <div className="text-[11px] text-slate-500">Fraction</div>
              <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                <MathDisplay latex={`\\frac{${shaded}}{100}`} />
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500">Decimal</div>
              <div className="text-lg font-bold font-mono-num text-cyan-700 dark:text-cyan-400 mt-0.5">
                {(shaded / 100).toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500">Percent</div>
              <div className="text-lg font-bold font-mono-num text-indigo-600 dark:text-indigo-400 mt-0.5">
                {shaded}%
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
            <span className="text-slate-600 dark:text-slate-400">
              {tenths} tenths ({(tenths * 0.1).toFixed(1)}) + {hundredths} hundredths ({(hundredths * 0.01).toFixed(2)})
            </span>
            <button
              type="button"
              onClick={() => checkDecimalChallenge(75)}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold cursor-pointer"
            >
              Check: Make 0.75
            </button>
          </div>

          {challengeOk && (
            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-xs text-emerald-900 dark:text-emerald-200">
              {challengeOk}
            </div>
          )}
        </div>

        {/* Indian Rupee & Paise Stationery Shop */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-amber-600" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Rupee & Paise Stationery Shop
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setCart({})}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Clear
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Add school supplies to practice aligning decimal points in everyday Indian bills.
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            {SHOP_ITEMS.map((item) => {
              const qty = cart[item.id] || 0;
              return (
                <div
                  key={item.id}
                  className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {item.name}
                    </div>
                    <div className="text-[11px] font-mono-num text-slate-500">{item.unit}</div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setCart((c) => ({ ...c, [item.id]: Math.max(0, (c[item.id] || 0) - 1) }))}
                      className="w-6 h-6 rounded border border-slate-300 dark:border-slate-700 text-xs font-bold cursor-pointer"
                    >
                      −
                    </button>
                    <span className="w-5 text-center text-xs font-mono-num">{qty}</span>
                    <button
                      type="button"
                      onClick={() => setCart((c) => ({ ...c, [item.id]: (c[item.id] || 0) + 1 }))}
                      className="w-6 h-6 rounded bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/80 p-4 space-y-2 font-mono-num text-xs">
            <div className="font-sans font-semibold text-slate-800 dark:text-slate-200">
              Live Aligned Decimal Bill
            </div>
            {SHOP_ITEMS.filter((i) => (cart[i.id] || 0) > 0).length === 0 ? (
              <div className="text-slate-500 font-sans">Cart is empty. Tap + on an item above.</div>
            ) : (
              SHOP_ITEMS.filter((i) => (cart[i.id] || 0) > 0).map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span className="font-sans text-slate-600 dark:text-slate-300">
                    {item.name} × {cart[item.id]}
                  </span>
                  <span>₹{((cart[item.id] || 0) * item.price).toFixed(2)}</span>
                </div>
              ))
            )}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between text-sm font-bold text-slate-900 dark:text-white">
              <span className="font-sans">Total Payable</span>
              <span>₹{totalBill.toFixed(2)}</span>
            </div>
          </div>

          {Math.abs(totalBill - 50) < 0.01 && (
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              Nice shopping math! Your bill totals exactly ₹50.00.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ── 2. PERIMETER & AREA GARDEN PLANNER ──
const AREA_CHALLENGES = [
  { id: 'area-c1', text: 'Build a rectangular garden with Area = 24 m²', check: (l: number, w: number) => l * w === 24 },
  { id: 'area-c2', text: 'Build a square plot with Perimeter = 20 m', check: (l: number, w: number) => l === w && 2 * (l + w) === 20 },
  { id: 'area-c3', text: 'Build a long bed with Area = 30 m² and Width = 3 m', check: (l: number, w: number) => l * w === 30 && Math.min(l, w) === 3 },
];

const AreaStudio: React.FC<{ onSolve: (id: string) => void }> = ({ onSolve }) => {
  const [length, setLength] = useState(6);
  const [width, setWidth] = useState(4);
  const [mode, setMode] = useState<'both' | 'perimeter' | 'area'>('both');
  const [chIdx, setChIdx] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const perimeter = 2 * (length + width);
  const area = length * width;
  const challenge = AREA_CHALLENGES[chIdx];

  const handleCheck = () => {
    if (challenge.check(length, width)) {
      setFeedback(`Spot on! A ${length} m × ${width} m plot gives Area = ${area} m² and Perimeter = ${perimeter} m.`);
      onSolve(challenge.id);
    } else {
      setFeedback(`Current plot is ${length} × ${width} m (Area ${area} m², Perimeter ${perimeter} m). Adjust the sliders and try again!`);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Perimeter & Area Garden Planner
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Fencing uses Perimeter (outer boundary); tiling or planting grass uses Area (inner squares).
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 text-xs">
          {(['both', 'perimeter', 'area'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-3 py-1.5 rounded-md font-medium capitalize cursor-pointer ${
                mode === m ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {m === 'both' ? 'Fence + Tiles' : m === 'perimeter' ? 'Fence (P)' : 'Tiles (A)'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 flex flex-col items-center justify-center p-5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 min-h-[290px]">
          <div className="text-xs font-mono-num text-amber-700 dark:text-amber-400 mb-2">
            Length: {length} m
          </div>
          <div className="flex items-center gap-3">
            <div className="text-xs font-mono-num text-cyan-700 dark:text-cyan-400 [writing-mode:vertical-rl] rotate-180">
              Width: {width} m
            </div>
            <div
              className={`grid gap-1 p-2 rounded-lg transition-all ${
                mode === 'perimeter' || mode === 'both'
                  ? 'border-4 border-amber-500 bg-amber-50/40 dark:bg-amber-950/20'
                  : 'border border-slate-300 dark:border-slate-700'
              }`}
              style={{
                gridTemplateColumns: `repeat(${length}, minmax(18px, 32px))`,
                gridTemplateRows: `repeat(${width}, minmax(18px, 32px))`,
              }}
            >
              {Array.from({ length: area }).map((_, i) => (
                <div
                  key={i}
                  className={`aspect-square rounded-[3px] flex items-center justify-center text-[9px] font-mono-num ${
                    mode === 'area' || mode === 'both'
                      ? 'bg-emerald-500/85 text-white'
                      : 'bg-slate-200/60 dark:bg-slate-800 text-slate-400'
                  }`}
                >
                  {length <= 8 && width <= 6 ? i + 1 : ''}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="font-medium text-slate-700 dark:text-slate-300">Garden Length (l)</span>
                <span className="font-mono-num font-bold">{length} m</span>
              </div>
              <input type="range" min={2} max={12} value={length} onChange={(e) => { setLength(Number(e.target.value)); setFeedback(null); }} className="w-full accent-amber-500 cursor-pointer" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="font-medium text-slate-700 dark:text-slate-300">Garden Width (w)</span>
                <span className="font-mono-num font-bold">{width} m</span>
              </div>
              <input type="range" min={2} max={8} value={width} onChange={(e) => { setWidth(Number(e.target.value)); setFeedback(null); }} className="w-full accent-cyan-600 cursor-pointer" />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="p-3 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900">
              <div className="text-[11px] text-amber-800 dark:text-amber-300">Perimeter (Fence)</div>
              <div className="text-xl font-bold font-mono-num text-amber-900 dark:text-amber-100">{perimeter} m</div>
              <MathDisplay latex={`2(${length}+${width})`} className="text-[11px] text-amber-800 dark:text-amber-300" />
            </div>
            <div className="p-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900">
              <div className="text-[11px] text-emerald-800 dark:text-emerald-300">Area (Tiles)</div>
              <div className="text-xl font-bold font-mono-num text-emerald-900 dark:text-emerald-100">{area} m²</div>
              <MathDisplay latex={`${length}\\times${width}`} className="text-[11px] text-emerald-800 dark:text-emerald-300" />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3.5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-900 dark:text-slate-100">Challenge {chIdx + 1}/{AREA_CHALLENGES.length}</span>
              <button
                type="button"
                onClick={() => { setChIdx((i) => (i + 1) % AREA_CHALLENGES.length); setFeedback(null); }}
                className="text-indigo-600 dark:text-indigo-400 font-medium cursor-pointer hover:underline"
              >
                Next →
              </button>
            </div>
            <p className="text-slate-600 dark:text-slate-300">{challenge.text}</p>
            <button type="button" onClick={handleCheck} className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold cursor-pointer">
              Check My Garden
            </button>
            {feedback && <p className="text-emerald-700 dark:text-emerald-300 leading-relaxed">{feedback}</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

// ── 3. COMPASS & INDIA MAP DIRECTION LAB ──
const COMPASS_QUESTIONS = [
  { id: 'cmp-1', prompt: 'From Central India (Nagpur), which direction is the Arabian Sea?', answer: 'W', explanation: 'The Arabian Sea borders India’s western coast (left on a north-up map).' },
  { id: 'cmp-2', prompt: 'From Kochi, which direction are the Western Ghats hills?', answer: 'E', explanation: 'The Western Ghats run along the eastern side of Kerala.' },
  { id: 'cmp-3', prompt: 'Which direction lies at the top of a standard north-up map?', answer: 'N', explanation: 'Standard maps always place North at the top.' },
  { id: 'cmp-4', prompt: 'From Delhi, which direction is Kerala (Southern India)?', answer: 'S', explanation: 'Kerala is near the southern tip of India.' },
  { id: 'cmp-5', prompt: 'Which direction is halfway between North and East (Assam/Meghalaya region)?', answer: 'NE', explanation: 'India’s Seven Sisters states are located in the North-East (NE).' },
];

const CompassStudio: React.FC<{ onSolve: (id: string) => void }> = ({ onSolve }) => {
  const [qIdx, setQIdx] = useState(0);
  const [selectedDir, setSelectedDir] = useState<string>('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const q = COMPASS_QUESTIONS[qIdx];

  const handlePick = (dir: string) => {
    setSelectedDir(dir);
    if (dir === q.answer) {
      setMsg({ ok: true, text: `Correct! ${q.explanation}` });
      onSolve(q.id);
    } else {
      setMsg({ ok: false, text: `You picked ${dir}. Check clockwise order: N (top) → E (right) → S (bottom) → W (left).` });
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 sm:p-6 space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Interactive Compass & India Map Lab
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Click any compass direction to practice cardinal and intermediate map reading.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-5 flex items-center justify-center">
          <div className="grid grid-cols-3 gap-2 w-64">
            {[
              ['NW', 'N', 'NE'],
              ['W', '•', 'E'],
              ['SW', 'S', 'SE'],
            ].flat().map((d) =>
              d === '•' ? (
                <div key={d} className="h-16 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-900 flex items-center justify-center text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                  India
                </div>
              ) : (
                <button
                  key={d}
                  type="button"
                  onClick={() => handlePick(d)}
                  className={`h-16 rounded-xl border text-sm font-bold font-mono-num cursor-pointer transition-colors ${
                    selectedDir === d
                      ? d === q.answer
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-rose-600 text-white border-rose-600'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-indigo-400'
                  }`}
                >
                  {d}
                </button>
              ),
            )}
          </div>
        </div>

        <div className="md:col-span-7 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-4 space-y-2">
            <div className="text-xs text-slate-500">Map Question {qIdx + 1} of {COMPASS_QUESTIONS.length}</div>
            <div className="text-base font-semibold text-slate-900 dark:text-slate-100">{q.prompt}</div>
            <div className="text-xs text-slate-500">
              Tip: Arabian Sea = West · Bay of Bengal = East · Himalayas = North · Indian Ocean = South.
            </div>
          </div>

          {msg && (
            <div className={`rounded-lg px-4 py-3 text-xs border ${msg.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200' : 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200'}`}>
              {msg.text}
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setQIdx((i) => (i + 1) % COMPASS_QUESTIONS.length);
                setSelectedDir('');
                setMsg(null);
              }}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white cursor-pointer"
            >
              Next Map Question →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── 4. GRAMMAR WORD SORTER & PLANT ANATOMY EXPLORER ──
const WORD_BANK: { word: string; type: 'noun' | 'pronoun' | 'verb' }[] = [
  { word: 'Meera', type: 'noun' },
  { word: 'Kochi', type: 'noun' },
  { word: 'She', type: 'pronoun' },
  { word: 'played', type: 'verb' },
  { word: 'football', type: 'noun' },
  { word: 'They', type: 'pronoun' },
  { word: 'reads', type: 'verb' },
  { word: 'It', type: 'pronoun' },
  { word: 'park', type: 'noun' },
];

const GrammarAndPlantStudio: React.FC<{ onSolve: (id: string) => void }> = ({ onSolve }) => {
  const [selectedType, setSelectedType] = useState<'noun' | 'pronoun' | 'verb'>('noun');
  const [picked, setPicked] = useState<Record<string, 'noun' | 'pronoun' | 'verb'>>({});
  const [plantPart, setPlantPart] = useState<'flower' | 'leaf' | 'stem' | 'roots'>('leaf');

  const correctCount = WORD_BANK.filter((w) => picked[w.word] === w.type).length;
  const partInfo = {
    flower: { title: 'Flower (പൂവ് / फूल)', desc: 'Helps the plant reproduce and develop into fruits containing seeds.' },
    leaf: { title: 'Leaves (ഇല / पत्ती)', desc: 'Absorb sunlight and prepare food for the plant through photosynthesis.' },
    stem: { title: 'Stem (കാണ്ഡം / तना)', desc: 'Supports branches and carries water upward from roots and food from leaves.' },
    roots: { title: 'Roots (വേരുകൾ / जड़ें)', desc: 'Anchor the plant firmly in soil and absorb water and dissolved minerals.' },
  }[plantPart];

  const handleSort = (word: string, actual: 'noun' | 'pronoun' | 'verb') => {
    const next = { ...picked, [word]: selectedType };
    setPicked(next);
    if (selectedType === actual) {
      const count = WORD_BANK.filter((w) => next[w.word] === w.type).length;
      if (count >= 6) onSolve('grammar-sort');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Grammar Word-Sorting Studio
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose a word bucket below, then tap each word to classify it.
            </p>
          </div>
          <span className="text-xs font-mono-num font-bold text-emerald-700 dark:text-emerald-400">
            {correctCount}/{WORD_BANK.length} correct
          </span>
        </div>

        <div className="flex gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 w-fit text-xs">
          {(['noun', 'pronoun', 'verb'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedType(t)}
              className={`px-3.5 py-1.5 rounded-md font-semibold capitalize cursor-pointer ${
                selectedType === t ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Tag as {t}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5">
          {WORD_BANK.map((item) => {
            const assigned = picked[item.word];
            const isCorrect = assigned === item.type;
            return (
              <button
                key={item.word}
                type="button"
                onClick={() => handleSort(item.word, item.type)}
                className={`px-4 py-2.5 rounded-xl border text-sm font-medium cursor-pointer transition-colors ${
                  !assigned
                    ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-indigo-400'
                    : isCorrect
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                      : 'border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                }`}
              >
                {item.word}
                {assigned && (
                  <span className="ml-2 text-[11px] font-mono-num">
                    ({assigned}{isCorrect ? ' ✓' : ' ✗'})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setPicked({})}
          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset words
        </button>
      </div>

      {/* Interactive SVG Plant Anatomy */}
      <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Clickable Plant Anatomy
        </h3>
        <svg viewBox="0 0 280 210" className="w-full h-48 rounded-lg bg-sky-50/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
          <rect x="0" y="155" width="280" height="55" fill="#78350F" opacity="0.65" />
          <g onClick={() => setPlantPart('roots')} className="cursor-pointer">
            <path d="M140 155 Q115 178 96 196 M140 155 Q168 178 186 196 M140 155 L140 198" stroke={plantPart === 'roots' ? '#FDE047' : '#D97706'} strokeWidth="6" fill="none" />
          </g>
          <g onClick={() => setPlantPart('stem')} className="cursor-pointer">
            <line x1="140" y1="156" x2="140" y2="52" stroke={plantPart === 'stem' ? '#38BDF8' : '#15803D'} strokeWidth="10" strokeLinecap="round" />
          </g>
          <g onClick={() => setPlantPart('leaf')} className="cursor-pointer">
            <ellipse cx="102" cy="108" rx="30" ry="13" transform="rotate(-22 102 108)" fill={plantPart === 'leaf' ? '#10B981' : '#22C55E'} />
            <ellipse cx="178" cy="96" rx="30" ry="13" transform="rotate(20 178 96)" fill={plantPart === 'leaf' ? '#10B981' : '#22C55E'} />
          </g>
          <g onClick={() => setPlantPart('flower')} className="cursor-pointer">
            <circle cx="140" cy="44" r="18" fill={plantPart === 'flower' ? '#F59E0B' : '#FB923C'} />
            <circle cx="140" cy="44" r="7" fill="#78350F" />
          </g>
        </svg>
        <div className="space-y-1 text-xs">
          <div className="font-semibold text-slate-900 dark:text-slate-100">{partInfo.title}</div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{partInfo.desc}</p>
        </div>
      </div>
    </div>
  );
};

export const InteractiveStudioView: React.FC<InteractiveStudioViewProps> = ({
  initialTool = 'fractions',
  solvedChallenges,
  onSolveChallenge,
}) => {
  const [tool, setTool] = useState<StudioToolType>(initialTool);

  const tools: { id: StudioToolType; label: string; icon: typeof Calculator }[] = [
    { id: 'fractions', label: 'Fraction Builder', icon: Calculator },
    { id: 'decimals', label: 'Decimals & Shop', icon: Grid3X3 },
    { id: 'area', label: 'Perimeter & Area', icon: Ruler },
    { id: 'compass', label: 'Compass Map Lab', icon: Compass },
    { id: 'grammar', label: 'Grammar & Plant', icon: BookOpen },
  ];

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Interactive Learning Studio
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Hands-on math, geography, biology, and grammar labs built for active visual discovery.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs text-indigo-700 dark:text-indigo-300 font-medium">
          <Sparkles className="h-3.5 w-3.5" />
          <span className="font-mono-num">{solvedChallenges.length}</span> studio challenges solved
        </div>
      </div>

      {/* Segmented Tool Switcher */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 w-fit">
        {tools.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTool(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                tool === t.id
                  ? 'bg-white dark:bg-[#151C30] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tool === 'fractions' && (
        <FractionBuilder onCompleteSuccess={() => onSolveChallenge('frac-builder')} />
      )}
      {tool === 'decimals' && <DecimalStudio onSolve={onSolveChallenge} />}
      {tool === 'area' && <AreaStudio onSolve={onSolveChallenge} />}
      {tool === 'compass' && <CompassStudio onSolve={onSolveChallenge} />}
      {tool === 'grammar' && <GrammarAndPlantStudio onSolve={onSolveChallenge} />}
    </div>
  );
};
