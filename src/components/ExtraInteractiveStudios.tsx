import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Volume2,
  ShieldCheck,
  Monitor,
  Palette,
  Eraser,
} from 'lucide-react';
import { audioGuide } from '../services/audioGuideService';

interface StudioSolveProps {
  onSolve: (id: string) => void;
}

// ── 1. CLOCK & TIME LAB ──
const CLOCK_TARGETS = [
  { label: 'Morning School Bell (9:00 AM)', hour: 9, minute: 0, period: 'AM' as const },
  { label: 'Half Past Three (3:30 PM)', hour: 3, minute: 30, period: 'PM' as const },
  { label: 'Quarter Past Twelve (12:15 PM)', hour: 12, minute: 15, period: 'PM' as const },
  { label: 'Quarter to Seven (6:45 PM)', hour: 6, minute: 45, period: 'PM' as const },
];

export const ClockTimeStudio: React.FC<StudioSolveProps> = ({ onSolve }) => {
  const [hour, setHour] = useState(9);
  const [minute, setMinute] = useState(15);
  const [period, setPeriod] = useState<'AM' | 'PM'>('AM');
  const [targetIdx, setTargetIdx] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);

  const minuteAngle = minute * 6;
  const hourAngle = (hour % 12) * 30 + minute * 0.5;
  const target = CLOCK_TARGETS[targetIdx];

  const wordTime = useMemo(() => {
    if (minute === 0) return `${hour} o'clock`;
    if (minute === 15) return `Quarter past ${hour}`;
    if (minute === 30) return `Half past ${hour}`;
    if (minute === 45) return `Quarter to ${hour === 12 ? 1 : hour + 1}`;
    return `${minute} min past ${hour}`;
  }, [hour, minute]);

  const checkTarget = () => {
    if (hour === target.hour && minute === target.minute && period === target.period) {
      setMsg(`Spot on! That shows ${target.label}.`);
      onSolve('studio-clock');
    } else {
      setMsg(`Currently ${hour}:${String(minute).padStart(2, '0')} ${period}. Aim for ${target.hour}:${String(target.minute).padStart(2, '0')} ${target.period}.`);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 flex flex-col items-center space-y-4">
        <svg viewBox="0 0 240 240" className="w-60 h-60" role="img" aria-label={`Interactive analog clock showing ${hour}:${String(minute).padStart(2, "0")} ${period}`}>
          <circle cx="120" cy="120" r="108" fill="#0F172A" />
          <circle cx="120" cy="120" r="98" fill="#F8FAFC" stroke="#F59E0B" strokeWidth="4" />
          {Array.from({ length: 60 }).map((_, i) => {
            const ang = (i * 6 - 90) * (Math.PI / 180);
            const major = i % 5 === 0;
            const r1 = major ? 80 : 88;
            const r2 = 93;
            return (
              <line
                key={i}
                x1={120 + Math.cos(ang) * r1}
                y1={120 + Math.sin(ang) * r1}
                x2={120 + Math.cos(ang) * r2}
                y2={120 + Math.sin(ang) * r2}
                stroke={major ? '#0F172A' : '#94A3B8'}
                strokeWidth={major ? 3 : 1.2}
                strokeLinecap="round"
              />
            );
          })}
          {Array.from({ length: 12 }).map((_, idx) => {
            const n = idx + 1;
            const ang = (n * 30 - 90) * (Math.PI / 180);
            return (
              <text
                key={n}
                x={120 + Math.cos(ang) * 68}
                y={120 + Math.sin(ang) * 68 + 5}
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill="#0F172A"
              >
                {n}
              </text>
            );
          })}
          {/* Hour hand */}
          <line
            x1="120"
            y1="120"
            x2={120 + Math.sin((hourAngle * Math.PI) / 180) * 50}
            y2={120 - Math.cos((hourAngle * Math.PI) / 180) * 50}
            stroke="#1E293B"
            strokeWidth="7"
            strokeLinecap="round"
          />
          {/* Minute hand */}
          <line
            x1="120"
            y1="120"
            x2={120 + Math.sin((minuteAngle * Math.PI) / 180) * 76}
            y2={120 - Math.cos((minuteAngle * Math.PI) / 180) * 76}
            stroke="#4F46E5"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <circle cx="120" cy="120" r="6" fill="#F59E0B" />
        </svg>

        <div className="text-center space-y-1">
          <div className="text-3xl font-bold font-mono-num text-slate-900 dark:text-white">
            {String(hour).padStart(2, '0')}:{String(minute).padStart(2, '0')} {period}
          </div>
          <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{wordTime}</div>
        </div>
      </div>

      <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Interactive Clock &amp; Time Lab
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Move the hour and minute hands to read analog time, AM/PM, and quarter/half-hour words.
          </p>
        </div>

        <div className="space-y-3 text-xs">
          <label className="block space-y-1">
            <div className="flex justify-between font-medium">
              <span>Hour Hand</span>
              <span className="font-mono-num">{hour}</span>
            </div>
            <input
              type="range"
              min={1}
              max={12}
              value={hour}
              onChange={(e) => {
                setHour(Number(e.target.value));
                setMsg(null);
              }}
              className="w-full accent-slate-800 dark:accent-amber-400 cursor-pointer"
            />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between font-medium">
              <span>Minute Hand (step 5 min)</span>
              <span className="font-mono-num">{String(minute).padStart(2, '0')} min</span>
            </div>
            <input
              type="range"
              min={0}
              max={55}
              step={5}
              value={minute}
              onChange={(e) => {
                setMinute(Number(e.target.value));
                setMsg(null);
              }}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </label>
          <div className="flex items-center gap-2 pt-1">
            {(['AM', 'PM'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  period === p
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/50 dark:bg-indigo-950/30 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-indigo-800 dark:text-indigo-200">
              Challenge: Set {target.label}
            </span>
            <button
              type="button"
              onClick={() => {
                setTargetIdx((i) => (i + 1) % CLOCK_TARGETS.length);
                setMsg(null);
              }}
              className="text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Next Challenge
            </button>
          </div>
          <button
            type="button"
            onClick={checkTarget}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
          >
            Check My Clock
          </button>
          {msg && (
            <div className="text-xs font-medium text-emerald-800 dark:text-emerald-300">{msg}</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ── 2. MONEY & INDIAN RUPEE COINS LAB ──
const DENOMS = [
  { val: 1, label: '₹1', kind: 'coin' },
  { val: 2, label: '₹2', kind: 'coin' },
  { val: 5, label: '₹5', kind: 'coin' },
  { val: 10, label: '₹10', kind: 'note' },
  { val: 20, label: '₹20', kind: 'note' },
  { val: 50, label: '₹50', kind: 'note' },
  { val: 100, label: '₹100', kind: 'note' },
];
const MONEY_TARGETS = [17, 35, 68, 125];

export const MoneyCoinsStudio: React.FC<StudioSolveProps> = ({ onSolve }) => {
  const [counts, setCounts] = useState<Record<number, number>>({ 10: 1, 5: 1, 2: 1 });
  const [targetIdx, setTargetIdx] = useState(0);
  const [paidWith, setPaidWith] = useState(200);

  const total = DENOMS.reduce((s, d) => s + d.val * (counts[d.val] || 0), 0);
  const target = MONEY_TARGETS[targetIdx];
  const matched = total === target;
  if (matched) {
    // caller handles idempotency
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Indian Rupee Coins &amp; Notes Builder
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tap coins and notes to build exact totals and practice calculating change.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCounts({})}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Purse
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {DENOMS.map((d) => {
            const qty = counts[d.val] || 0;
            return (
              <div
                key={d.val}
                className={`rounded-xl border p-3 text-center space-y-2 ${
                  d.kind === 'coin'
                    ? 'border-amber-300 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/30'
                    : 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30'
                }`}
              >
                <div className="text-sm font-bold font-mono-num text-slate-900 dark:text-slate-100">
                  {d.label}
                </div>
                <div className="text-[10px] uppercase tracking-wide text-slate-500">
                  {d.kind}
                </div>
                <div className="flex items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCounts((c) => ({ ...c, [d.val]: Math.max(0, (c[d.val] || 0) - 1) }))}
                    className="w-7 h-7 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151C30] text-xs font-bold cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-6 text-xs font-mono-num font-bold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setCounts((c) => ({ ...c, [d.val]: (c[d.val] || 0) + 1 }))}
                    className="w-7 h-7 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
        <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 p-4 text-center space-y-1">
          <div className="text-xs text-slate-500">Current Purse Total</div>
          <div className="text-4xl font-bold font-mono-num text-emerald-700 dark:text-emerald-400">
            ₹{total}
          </div>
          <div className="text-[11px] text-slate-500">
            {total * 100} paise
          </div>
        </div>

        <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-indigo-800 dark:text-indigo-200">
              Goal: Build ₹{target}
            </span>
            <button
              type="button"
              onClick={() => setTargetIdx((i) => (i + 1) % MONEY_TARGETS.length)}
              className="text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Next Goal
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              if (matched) onSolve('studio-money');
            }}
            className={`w-full py-2 rounded-lg font-semibold cursor-pointer ${
              matched
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            {matched ? `Exact Match! ₹${target} Built` : `Difference: ₹${Math.abs(target - total)}`}
          </button>
        </div>

        <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2 text-xs">
          <div className="font-semibold text-slate-900 dark:text-slate-100">Change Calculator</div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-500">Paid note:</span>
            {[50, 100, 200, 500].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setPaidWith(n)}
                className={`px-2.5 py-1 rounded-md border font-mono-num cursor-pointer ${
                  paidWith === n
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                ₹{n}
              </button>
            ))}
          </div>
          <div className="font-mono-num text-sm font-bold text-slate-800 dark:text-slate-200">
            Change back: ₹{Math.max(0, paidWith - total)}
          </div>
        </div>
      </div>
    </div>
  );
};

// ── 3. PATTERNS & SYMMETRY BUILDER ──
const PATTERN_SEQ = [
  { items: ['●', '■', '●', '■', '●'], answer: '■', options: ['●', '■', '▲'], hint: 'Alternating circle, square pattern (ABAB).' },
  { items: ['2', '4', '6', '8'], answer: '10', options: ['9', '10', '12'], hint: 'Skip count forward by 2 (even numbers).' },
  { items: ['5', '10', '15', '20'], answer: '25', options: ['22', '24', '25'], hint: 'Multiples of 5 — add 5 each step.' },
  { items: ['▲', '▲', '●', '▲', '▲'], answer: '●', options: ['▲', '●', '■'], hint: 'AAB AAB repeating group.' },
];

export const PatternsSymmetryStudio: React.FC<StudioSolveProps> = ({ onSolve }) => {
  const [seqIdx, setSeqIdx] = useState(0);
  const [seqPicked, setSeqPicked] = useState<string | null>(null);
  const [grid, setGrid] = useState<boolean[][]>(() =>
    Array.from({ length: 6 }, () => Array.from({ length: 6 }, () => false)),
  );
  const [activeColor, setActiveColor] = useState('bg-indigo-600');

  const cur = PATTERN_SEQ[seqIdx];
  const toggleMirrorCell = (r: number, c: number) => {
    setGrid((prev) =>
      prev.map((row, ri) =>
        ri === r
          ? row.map((cell, ci) => (ci === c || ci === 5 - c ? !cell : cell))
          : row,
      ),
    );
    onSolve('studio-symmetry');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              What Comes Next? (Patterns)
            </h3>
            <p className="text-xs text-slate-500">Spot the rule and complete the sequence.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSeqIdx((i) => (i + 1) % PATTERN_SEQ.length);
              setSeqPicked(null);
            }}
            className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            Next Pattern
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 py-4">
          {cur.items.map((it, idx) => (
            <div
              key={idx}
              className="w-12 h-12 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-lg font-bold text-indigo-600 dark:text-indigo-400"
            >
              {it}
            </div>
          ))}
          <div className="w-12 h-12 rounded-xl border-2 border-dashed border-amber-500 bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center text-lg font-bold text-amber-600">
            {seqPicked || '?'}
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          {cur.options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                setSeqPicked(opt);
                if (opt === cur.answer) onSolve('studio-patterns');
              }}
              className={`px-5 py-2.5 rounded-xl border text-base font-bold cursor-pointer ${
                seqPicked === opt
                  ? opt === cur.answer
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-amber-500 border-amber-500 text-white'
                  : 'border-slate-200 dark:border-slate-700 hover:border-indigo-500'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        <div className="text-xs text-center text-slate-600 dark:text-slate-300">
          {seqPicked === cur.answer
            ? `Correct! ${cur.hint}`
            : seqPicked
              ? `Hint: ${cur.hint}`
              : 'Tap an option to continue the pattern.'}
        </div>
      </div>

      <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Line of Symmetry Mirror Grid
            </h3>
            <p className="text-xs text-slate-500">Tap any square — its mirror twin paints automatically!</p>
          </div>
          <button
            type="button"
            onClick={() => setGrid(Array.from({ length: 6 }, () => Array.from({ length: 6 }, () => false)))}
            className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            Clear
          </button>
        </div>

        <div className="flex gap-2 text-xs">
          {[
            { label: 'Indigo', cls: 'bg-indigo-600' },
            { label: 'Cyan', cls: 'bg-cyan-600' },
            { label: 'Emerald', cls: 'bg-emerald-600' },
            { label: 'Amber', cls: 'bg-amber-500' },
          ].map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={() => setActiveColor(c.cls)}
              className={`px-2.5 py-1 rounded-md border cursor-pointer ${
                activeColor === c.cls ? 'border-slate-900 dark:border-white font-semibold' : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="relative w-full max-w-[300px] mx-auto grid grid-cols-6 gap-1 p-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-0.5 bg-rose-500 z-10" />
          {grid.map((row, r) =>
            row.map((filled, c) => (
              <button
                key={`${r}-${c}`}
                type="button"
                aria-label={`Row ${r + 1} Col ${c + 1}`}
                onClick={() => toggleMirrorCell(r, c)}
                className={`aspect-square rounded-md cursor-pointer transition-colors ${
                  filled ? activeColor : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                }`}
              />
            )),
          )}
        </div>
      </div>
    </div>
  );
};

// ── 4. ANGLES & PROTRACTOR LAB ──
export const AnglesProtractorStudio: React.FC<StudioSolveProps> = ({ onSolve }) => {
  const [angle, setAngle] = useState(60);
  const [triA, setTriA] = useState(60);
  const [triB, setTriB] = useState(60);
  const triC = Math.max(1, 180 - triA - triB);

  const kind =
    angle === 90
      ? { name: 'Right Angle', desc: 'Exact square corner (90°).' }
      : angle === 180
        ? { name: 'Straight Angle', desc: 'Forms a straight line (180°).' }
        : angle < 90
          ? { name: 'Acute Angle', desc: 'Sharper than a right angle (< 90°).' }
          : angle < 180
            ? { name: 'Obtuse Angle', desc: 'Wider than a right angle (90° to 180°).' }
            : { name: 'Reflex Angle', desc: 'Greater than a straight line (> 180°).' };

  const rad = (angle * Math.PI) / 180;
  const cx = 140;
  const cy = 145;
  const radius = 96;
  const rx = cx + Math.cos(rad) * radius;
  const ry = cy - Math.sin(rad) * radius;
  const arcR = 38;
  const ax = cx + Math.cos(rad) * arcR;
  const ay = cy - Math.sin(rad) * arcR;
  const largeArc = angle > 180 ? 1 : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Interactive Protractor &amp; Angle Classifier
          </h3>
          <p className="text-xs text-slate-500">
            Sweep the ray from 10° to 300° to see acute, right, obtuse, straight, and reflex angles live.
          </p>
        </div>

        <svg viewBox="0 0 280 200" className="w-full max-w-[400px] mx-auto bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800" role="img" aria-label="Interactive angle protractor diagram">
          {/* Protractor arc */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="2"
          />
          {[0, 30, 60, 90, 120, 150, 180].map((deg) => {
            const dRad = (deg * Math.PI) / 180;
            return (
              <g key={deg}>
                <line
                  x1={cx + Math.cos(dRad) * (radius - 7)}
                  y1={cy - Math.sin(dRad) * (radius - 7)}
                  x2={cx + Math.cos(dRad) * radius}
                  y2={cy - Math.sin(dRad) * radius}
                  stroke="#64748B"
                  strokeWidth="1.5"
                />
                <text
                  x={cx + Math.cos(dRad) * (radius + 14)}
                  y={cy - Math.sin(dRad) * (radius + 14) + 3}
                  textAnchor="middle"
                  fontSize="9"
                  fill="#64748B"
                >
                  {deg}°
                </text>
              </g>
            );
          })}
          {/* Angle sector */}
          <path
            d={`M ${cx} ${cy} L ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${ax} ${ay} Z`}
            fill="rgba(79,70,229,0.22)"
            stroke="#4F46E5"
            strokeWidth="1.5"
          />
          {/* Base ray */}
          <line x1={cx} y1={cy} x2={cx + radius} y2={cy} stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
          {/* Moving ray */}
          <line x1={cx} y1={cy} x2={rx} y2={ry} stroke="#4F46E5" strokeWidth="3" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r="4.5" fill="#F59E0B" />
        </svg>

        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-indigo-700 dark:text-indigo-400">{kind.name}: {angle}°</span>
            <span className="text-slate-500">{kind.desc}</span>
          </div>
          <input
            type="range"
            min={10}
            max={300}
            step={5}
            value={angle}
            onChange={(e) => {
              const v = Number(e.target.value);
              setAngle(v);
              if (v === 90 || v === 180) onSolve('studio-angles');
            }}
            className="w-full accent-indigo-600 cursor-pointer"
          />
          <div className="flex flex-wrap gap-1.5 pt-1">
            {[45, 90, 120, 180, 240].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setAngle(preset);
                  onSolve('studio-angles');
                }}
                className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Jump {preset}°
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4 text-xs">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Triangle Angle Sum (180°)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Adjust Angles A and B — Angle C always completes 180°.
          </p>
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between"><span>Angle A</span><span className="font-mono-num">{triA}°</span></div>
          <input
            type="range"
            min={20}
            max={120}
            value={triA}
            onChange={(e) => {
              const nextA = Number(e.target.value);
              setTriA(nextA);
              if (nextA + triB > 170) setTriB(Math.max(10, 170 - nextA));
            }}
            className="w-full accent-indigo-600"
          />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between"><span>Angle B</span><span className="font-mono-num">{triB}°</span></div>
          <input
            type="range"
            min={20}
            max={Math.max(20, 160 - triA)}
            value={triB}
            onChange={(e) => setTriB(Number(e.target.value))}
            className="w-full accent-cyan-600"
          />
        </label>
        <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-4 text-center space-y-1">
          <div className="font-mono-num text-lg font-bold text-emerald-700 dark:text-emerald-400">
            {triA}° + {triB}° + {triC}° = 180°
          </div>
          <div className="text-[11px] text-slate-500">
            {triA === 60 && triB === 60
              ? 'Equilateral triangle'
              : triA === 90 || triB === 90 || triC === 90
                ? 'Right-angled triangle'
                : triA === triB || triB === triC || triA === triC
                  ? 'Isosceles triangle'
                  : 'Scalene triangle'}
          </div>
        </div>
      </div>
    </div>
  );
};

// ── 5. PHONICS, RHYMES & MULTILINGUAL WORD BUILDER ──
const ONSETS = ['c', 'b', 'h', 'm', 'p', 'r', 's', 'f'];
const RIMES = ['at', 'an', 'in', 'ot', 'un', 'og'];
const VALID_CVC = new Set([
  'cat', 'bat', 'hat', 'mat', 'pat', 'rat', 'sat', 'fat',
  'can', 'ban', 'man', 'pan', 'ran', 'fan',
  'bin', 'fin', 'pin', 'sin', 'tin',
  'cot', 'hot', 'pot', 'rot', 'not',
  'bun', 'fun', 'run', 'sun', 'pun',
  'bog', 'dog', 'fog', 'hog', 'log',
]);

const BILINGUAL_CARDS = [
  { en: 'Water', ml: 'വെള്ളം', hi: 'पानी', ar: 'ماء' },
  { en: 'Sun', ml: 'സൂര്യൻ', hi: 'सूरज', ar: 'شمس' },
  { en: 'Book', ml: 'പുസ്തകം', hi: 'किताब', ar: 'كتاب' },
  { en: 'Home', ml: 'വീട്', hi: 'घर', ar: 'بيت' },
  { en: 'Tree', ml: 'മരം', hi: 'पेड़', ar: 'شجرة' },
  { en: 'Flower', ml: 'പൂവ്', hi: 'फूल', ar: 'زهرة' },
];

export const PhonicsWordStudio: React.FC<StudioSolveProps> = ({ onSolve }) => {
  const [onset, setOnset] = useState('c');
  const [rime, setRime] = useState('at');
  const [spokenMsg, setSpokenMsg] = useState<string | null>(null);
  const [langIdx, setLangIdx] = useState(0);

  const word = `${onset}${rime}`;
  const isReal = VALID_CVC.has(word);

  const speakWord = (w: string) => {
    audioGuide.speak(w, 'en-IN', { id: 'studio-phonics', rate: 0.85 });
    setSpokenMsg(`Reading aloud: "${w}"`);
    if (isReal) onSolve('studio-phonics');
  };

  const bWord = BILINGUAL_CARDS[langIdx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            CVC Phonics &amp; Rhyming Word Blender
          </h3>
          <p className="text-xs text-slate-500">
            Combine a starting sound with a rhyming family ending to build and hear words.
          </p>
        </div>

        <div className="rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 p-5 text-center space-y-2">
          <div className="text-5xl font-bold tracking-wider">
            <span className="text-amber-600">{onset}</span>
            <span className="text-indigo-600 dark:text-indigo-400">{rime}</span>
          </div>
          <div className={`text-xs font-semibold ${isReal ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500'}`}>
            {isReal ? `"${word}" is a real English word!` : `Try another letter pair with "-${rime}"`}
          </div>
          <button
            type="button"
            onClick={() => speakWord(word)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" /> Blend &amp; Speak
          </button>
          {spokenMsg && <div className="text-[11px] text-slate-500">{spokenMsg}</div>}
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <div className="font-semibold mb-1.5">1. Pick Starting Sound</div>
            <div className="flex flex-wrap gap-1.5">
              {ONSETS.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => setOnset(o)}
                  className={`w-9 h-9 rounded-lg border font-bold cursor-pointer ${
                    onset === o
                      ? 'bg-amber-500 border-amber-500 text-white'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="font-semibold mb-1.5">2. Pick Rhyming Family</div>
            <div className="flex flex-wrap gap-1.5">
              {RIMES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRime(r)}
                  className={`px-3.5 py-2 rounded-lg border font-bold cursor-pointer ${
                    rime === r
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  -{r}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            4-Language Word Bridge
          </h3>
          <button
            type="button"
            onClick={() => {
              setLangIdx((i) => (i + 1) % BILINGUAL_CARDS.length);
              onSolve('studio-multilang');
            }}
            className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            Next Word
          </button>
        </div>
        <div className="space-y-2.5 text-sm">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 flex justify-between">
            <span className="text-xs text-slate-500">English</span>
            <span className="font-bold">{bWord.en}</span>
          </div>
          <div className="rounded-lg border border-cyan-200 dark:border-cyan-900 bg-cyan-50/40 dark:bg-cyan-950/30 p-3 flex justify-between">
            <span className="text-xs text-cyan-700 dark:text-cyan-400">Malayalam</span>
            <span className="font-bold">{bWord.ml}</span>
          </div>
          <div className="rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/30 p-3 flex justify-between">
            <span className="text-xs text-amber-700 dark:text-amber-400">Hindi</span>
            <span className="font-bold">{bWord.hi}</span>
          </div>
          <div className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/30 p-3 flex justify-between">
            <span className="text-xs text-emerald-700 dark:text-emerald-400">Arabic</span>
            <span className="font-bold" dir="rtl">{bWord.ar}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── 6. ICT & DIGITAL SAFETY LAB ──
const ICT_PARTS = [
  { id: 'monitor', name: 'Monitor (Screen)', type: 'Output', role: 'Shows pictures, text, drawings, and learning videos.' },
  { id: 'cpu', name: 'CPU Tower (System Unit)', type: 'Processing', role: 'The brain of the computer that processes instructions.' },
  { id: 'keyboard', name: 'Keyboard', type: 'Input', role: 'Used to type letters, numbers, spaces, and shortcuts.' },
  { id: 'mouse', name: 'Mouse', type: 'Input', role: 'Moves the pointer to click, double-click, and drag items.' },
  { id: 'printer', name: 'Printer', type: 'Output', role: 'Prints drawings and documents from the screen onto paper.' },
];
const PAINT_COLORS = ['#4F46E5', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#0F172A'];

export const IctDigitalLabStudio: React.FC<StudioSolveProps> = ({ onSolve }) => {
  const [selectedPart, setSelectedPart] = useState(ICT_PARTS[0]);
  const [brush, setBrush] = useState(PAINT_COLORS[0]);
  const [canvas, setCanvas] = useState<string[]>(() => Array(64).fill(''));
  const [safetyAns, setSafetyAns] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Monitor className="h-4 w-4 text-indigo-600" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Computer Parts Explorer (Kalipetti ICT)
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {ICT_PARTS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSelectedPart(p);
                onSolve('studio-ict');
              }}
              className={`px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                selectedPart.id === p.id
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
        <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 space-y-1.5 text-xs">
          <div className="font-bold text-slate-900 dark:text-slate-100">{selectedPart.name}</div>
          <div className="text-cyan-700 dark:text-cyan-400 font-semibold">Category: {selectedPart.type} Device</div>
          <p className="text-slate-600 dark:text-slate-300">{selectedPart.role}</p>
        </div>

        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 space-y-2 text-xs">
          <div className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 dark:text-emerald-200">
            <ShieldCheck className="h-4 w-4" />
            Digital Safety Quick Check
          </div>
          <p className="text-slate-700 dark:text-slate-300">
            Should you share your password or home address with a stranger online?
          </p>
          <div className="flex gap-2">
            {['Never — keep it private', 'Yes — share freely'].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setSafetyAns(opt);
                  if (opt.startsWith('Never')) onSolve('studio-ict-safety');
                }}
                className={`px-3 py-1.5 rounded-lg border cursor-pointer ${
                  safetyAns === opt
                    ? opt.startsWith('Never')
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-amber-500 border-amber-500 text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30]'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          {safetyAns && (
            <div className="font-medium text-emerald-800 dark:text-emerald-300">
              {safetyAns.startsWith('Never')
                ? 'Correct! Always tell a parent or teacher if anyone asks for private info.'
                : 'Be safe! Private info like passwords and addresses should never be shared online.'}
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-amber-500" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Mini Digital Paint Pad (8×8)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setCanvas(Array(64).fill(''))}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <Eraser className="h-3.5 w-3.5" /> Clear
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {PAINT_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setBrush(c)}
              aria-label={`Select brush ${c}`}
              className={`w-7 h-7 rounded-lg cursor-pointer ${brush === c ? 'ring-2 ring-offset-2 ring-indigo-500' : ''}`}
              style={{ backgroundColor: c }}
            />
          ))}
          <button
            type="button"
            onClick={() => setBrush('')}
            className={`px-2.5 py-1 rounded-lg border text-xs cursor-pointer ${brush === '' ? 'bg-slate-900 text-white' : 'border-slate-200 dark:border-slate-700'}`}
          >
            Eraser
          </button>
        </div>
        <div className="w-full max-w-[320px] mx-auto grid grid-cols-8 gap-1 p-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {canvas.map((col, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Pixel ${idx + 1}`}
              onClick={() => {
                setCanvas((prev) => prev.map((v, i) => (i === idx ? brush : v)));
                onSolve('studio-paint');
              }}
              className="aspect-square rounded-[3px] border border-slate-200 dark:border-slate-700 cursor-pointer"
              style={{ backgroundColor: col || '#FFFFFF' }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

// ── 7. LIVING, MATTER & FOOD CHAIN SORTER ──
type SortMode = 'living' | 'matter' | 'diet';
const SORT_DATASETS: Record<
  SortMode,
  {
    title: string;
    buckets: string[];
    items: { name: string; bucket: string }[];
  }
> = {
  living: {
    title: 'Living vs Non-Living Things',
    buckets: ['Living', 'Non-Living'],
    items: [
      { name: 'Coconut Tree', bucket: 'Living' },
      { name: 'Wooden Chair', bucket: 'Non-Living' },
      { name: 'Butterfly', bucket: 'Living' },
      { name: 'Granite Rock', bucket: 'Non-Living' },
      { name: 'Mango Seed', bucket: 'Living' },
      { name: 'Steel Spoon', bucket: 'Non-Living' },
    ],
  },
  matter: {
    title: 'States of Matter Sorter',
    buckets: ['Solid', 'Liquid', 'Gas'],
    items: [
      { name: 'Ice Cube', bucket: 'Solid' },
      { name: 'Drinking Water', bucket: 'Liquid' },
      { name: 'Steam Vapour', bucket: 'Gas' },
      { name: 'Chalk Piece', bucket: 'Solid' },
      { name: 'Milk', bucket: 'Liquid' },
      { name: 'Oxygen Air', bucket: 'Gas' },
    ],
  },
  diet: {
    title: 'Food Habits Sorter',
    buckets: ['Herbivore', 'Carnivore', 'Omnivore'],
    items: [
      { name: 'Cow', bucket: 'Herbivore' },
      { name: 'Lion', bucket: 'Carnivore' },
      { name: 'Bear', bucket: 'Omnivore' },
      { name: 'Deer', bucket: 'Herbivore' },
      { name: 'Tiger', bucket: 'Carnivore' },
      { name: 'Crow', bucket: 'Omnivore' },
    ],
  },
};

export const NatureSorterStudio: React.FC<StudioSolveProps> = ({ onSolve }) => {
  const [sortMode, setSortMode] = useState<SortMode>('living');
  const [picked, setPicked] = useState<Record<string, string>>({});

  const ds = SORT_DATASETS[sortMode];
  const score = ds.items.filter((it) => picked[it.name] === it.bucket).length;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {ds.title}
          </h3>
          <p className="text-xs text-slate-500">
            Classify every item into the right group ({score}/{ds.items.length} correct).
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 text-xs">
          {([
            { id: 'living', label: 'Living / Non-Living' },
            { id: 'matter', label: 'Solid / Liquid / Gas' },
            { id: 'diet', label: 'Food Chain Habits' },
          ] as { id: SortMode; label: string }[]).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setSortMode(m.id);
                setPicked({});
              }}
              className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
                sortMode === m.id ? 'bg-white dark:bg-[#151C30] shadow-sm' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {ds.items.map((item) => {
          const choice = picked[item.name];
          const ok = choice === item.bucket;
          return (
            <div
              key={item.name}
              className={`rounded-xl border p-3.5 space-y-2.5 text-xs ${
                choice
                  ? ok
                    ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30'
                    : 'border-amber-500 bg-amber-50/60 dark:bg-amber-950/30'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40'
              }`}
            >
              <div className="flex items-center justify-between font-bold text-slate-900 dark:text-slate-100">
                <span>{item.name}</span>
                {ok && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ds.buckets.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => {
                      const next = { ...picked, [item.name]: b };
                      setPicked(next);
                      const nextScore = ds.items.filter((it) => next[it.name] === it.bucket).length;
                      if (nextScore === ds.items.length) onSolve(`studio-sort-${sortMode}`);
                    }}
                    className={`px-2.5 py-1 rounded-md border cursor-pointer ${
                      choice === b
                        ? b === item.bucket
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-amber-500 border-amber-500 text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30]'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {score === ds.items.length && (
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          <Sparkles className="h-4 w-4" />
          All {ds.items.length} items sorted correctly!
        </div>
      )}
    </div>
  );
};

// ── 8. KERALA & INDIA MAP EXPLORER ──
const MAP_REGIONS = [
  { id: 'himalayas', name: 'Himalayas (North)', x: 150, y: 42, desc: 'Young fold mountain range forming India’s snowy northern wall.' },
  { id: 'deccan', name: 'Deccan Plateau (Centre)', x: 145, y: 155, desc: 'Elevated triangular plateau rich in minerals and rivers.' },
  { id: 'kerala', name: 'Kerala & Western Ghats', x: 118, y: 230, desc: 'Coastal green state famous for backwaters, spice hills, and monsoon rain.' },
  { id: 'arabian', name: 'Arabian Sea (West)', x: 58, y: 185, desc: 'Large water body along India’s western coast.' },
  { id: 'bay', name: 'Bay of Bengal (East)', x: 232, y: 175, desc: 'Eastern sea receiving major rivers like Ganga, Godavari, and Krishna.' },
  { id: 'indian', name: 'Indian Ocean (South)', x: 148, y: 278, desc: 'Ocean lying to the south of the Indian peninsula.' },
];

export const MapExplorerStudio: React.FC<StudioSolveProps> = ({ onSolve }) => {
  const [selected, setSelected] = useState(MAP_REGIONS[2]);
  const [visited, setVisited] = useState<Record<string, boolean>>({ kerala: true });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
        <div className="text-xs text-slate-500">
          Stylized learning map — tap any region marker to explore geography &amp; directions.
        </div>
        <svg viewBox="0 0 300 310" className="w-full max-w-[360px] mx-auto rounded-xl bg-sky-100 dark:bg-slate-900 border border-sky-200 dark:border-slate-800" role="img" aria-label="Interactive stylized geography map">
          {/* Stylized Indian Peninsula */}
          <path
            d="M 120 35 L 185 38 L 210 75 L 235 90 L 205 125 L 195 168 L 165 235 L 145 262 L 122 242 L 105 190 L 95 140 L 82 110 L 108 72 Z"
            fill="#86EFAC"
            stroke="#15803D"
            strokeWidth="2.5"
          />
          {/* Western Ghats ridge line */}
          <path d="M 106 142 Q 112 195 126 238" fill="none" stroke="#166534" strokeWidth="4" strokeDasharray="4 3" />
          {/* Kerala highlight */}
          <path d="M 116 212 Q 114 232 128 250" fill="none" stroke="#0284C7" strokeWidth="6" strokeLinecap="round" />

          {/* Compass rose */}
          <g transform="translate(262 36)">
            <circle r="18" fill="#FFFFFF" stroke="#94A3B8" />
            <text y="-6" textAnchor="middle" fontSize="9" fontWeight="700" fill="#DC2626">N</text>
            <text y="12" textAnchor="middle" fontSize="8" fill="#475569">S</text>
            <text x="-11" y="3" textAnchor="middle" fontSize="8" fill="#475569">W</text>
            <text x="11" y="3" textAnchor="middle" fontSize="8" fill="#475569">E</text>
          </g>

          {MAP_REGIONS.map((r) => {
            const active = selected.id === r.id;
            return (
              <g
                key={r.id}
                onClick={() => {
                  setSelected(r);
                  const next = { ...visited, [r.id]: true };
                  setVisited(next);
                  if (Object.keys(next).length >= 4) onSolve('studio-map');
                }}
                className="cursor-pointer"
              >
                <circle
                  cx={r.x}
                  cy={r.y}
                  r={active ? 10 : 7}
                  fill={active ? '#4F46E5' : '#F59E0B'}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Kerala &amp; India Geography Explorer
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Discovered {Object.keys(visited).length} / {MAP_REGIONS.length} regions.
          </p>
        </div>

        <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/50 dark:bg-indigo-950/30 p-4 space-y-1.5">
          <div className="text-sm font-bold text-indigo-800 dark:text-indigo-200">{selected.name}</div>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{selected.desc}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {MAP_REGIONS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                setSelected(r);
                const next = { ...visited, [r.id]: true };
                setVisited(next);
                if (Object.keys(next).length >= 4) onSolve('studio-map');
              }}
              className={`text-left px-3 py-2 rounded-lg border cursor-pointer ${
                selected.id === r.id
                  ? 'border-indigo-600 bg-indigo-600 text-white font-semibold'
                  : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400'
              }`}
            >
              {visited[r.id] ? '✓ ' : ''}{r.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
