import React, { useState } from 'react';
import { areFractionsEquivalent, gcd } from '../data/questions';
import { MathDisplay } from './MathDisplay';
import { CheckCircle2, RotateCcw, HelpCircle } from 'lucide-react';

interface FractionBuilderProps {
  initialTarget?: { numerator: number; denominator: number };
  onCompleteSuccess?: () => void;
}

const TARGET_PRESETS = [
  { numerator: 1, denominator: 2 },
  { numerator: 2, denominator: 3 },
  { numerator: 3, denominator: 4 },
  { numerator: 2, denominator: 5 },
];

export const FractionBuilder: React.FC<FractionBuilderProps> = ({
  initialTarget = { numerator: 1, denominator: 2 },
  onCompleteSuccess,
}) => {
  const [mode, setMode] = useState<'equivalent' | 'addition'>('equivalent');
  const [target, setTarget] = useState(initialTarget);
  const [denominator, setDenominator] = useState(4);
  const [numerator, setNumerator] = useState(1);
  const [checkedMsg, setCheckedMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Addition playground state
  const [addDen, setAddDen] = useState(8);
  const [addA, setAddA] = useState(2);
  const [addB, setAddB] = useState(3);

  const isMatch = areFractionsEquivalent(
    { n: numerator, d: denominator },
    { n: target.numerator, d: target.denominator },
  );
  const isDifferentForm = isMatch && denominator !== target.denominator;

  const divisor = gcd(numerator, denominator);
  const simplifiedN = numerator / divisor;
  const simplifiedD = denominator / divisor;

  const handleCheck = () => {
    if (isDifferentForm) {
      setCheckedMsg({
        ok: true,
        text: `Exact match! ${numerator}/${denominator} is equivalent to ${target.numerator}/${target.denominator} because both equal ${simplifiedN}/${simplifiedD}.`,
      });
      onCompleteSuccess?.();
    } else if (isMatch) {
      setCheckedMsg({
        ok: true,
        text: `That matches ${target.numerator}/${target.denominator} directly! Try changing the denominator to discover a different equivalent fraction.`,
      });
    } else {
      const targetPct = Math.round((target.numerator / target.denominator) * 100);
      const userPct = Math.round((numerator / denominator) * 100);
      setCheckedMsg({
        ok: false,
        text: `Not quite yet: ${numerator}/${denominator} covers about ${userPct}% while ${target.numerator}/${target.denominator} covers about ${targetPct}%. Try adjusting the shaded slices!`,
      });
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Interactive Fraction Playground
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Click slices directly or adjust sliders to visualize equivalence and fraction addition.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setMode('equivalent')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
              mode === 'equivalent'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Equivalent Builder
          </button>
          <button
            type="button"
            onClick={() => setMode('addition')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
              mode === 'addition'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Like Fraction Addition
          </button>
        </div>
      </div>

      {mode === 'equivalent' ? (
        <div className="space-y-5">
          {/* Target Selector */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Target fraction:</span>
            {TARGET_PRESETS.map((p) => {
              const active = p.numerator === target.numerator && p.denominator === target.denominator;
              return (
                <button
                  key={`${p.numerator}/${p.denominator}`}
                  type="button"
                  onClick={() => {
                    setTarget(p);
                    setCheckedMsg(null);
                  }}
                  className={`px-2.5 py-1 rounded-md font-mono-num font-medium cursor-pointer border transition-colors ${
                    active
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-500'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {p.numerator}/{p.denominator}
                </button>
              );
            })}
          </div>

          {/* Visual Comparison Bars */}
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Target Bar: <strong className="font-mono-num">{target.numerator}/{target.denominator}</strong>
                </span>
                <span className="font-mono-num text-slate-500 dark:text-slate-400">
                  {Math.round((target.numerator / target.denominator) * 100)}% of 1 whole
                </span>
              </div>
              <div className="h-12 flex rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700">
                {Array.from({ length: target.denominator }).map((_, i) => (
                  <div
                    key={i}
                    className={`flex-1 flex items-center justify-center text-xs font-mono-num ${
                      i > 0 ? 'border-l border-slate-300/80 dark:border-slate-700' : ''
                    } ${
                      i < target.numerator
                        ? 'bg-indigo-600 text-white font-semibold'
                        : 'bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    1/{target.denominator}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Your Bar (click any slice): <strong className="font-mono-num">{numerator}/{denominator}</strong>
                </span>
                <span className="font-mono-num text-slate-500 dark:text-slate-400">
                  {Math.round((numerator / denominator) * 100)}% of 1 whole
                </span>
              </div>
              <div className="h-14 flex rounded-lg overflow-hidden border-2 border-cyan-600/70 dark:border-cyan-500/70">
                {Array.from({ length: denominator }).map((_, i) => {
                  const active = i < numerator;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setNumerator(i + 1 === numerator ? i : i + 1);
                        setCheckedMsg(null);
                      }}
                      aria-label={`Shade ${i + 1} of ${denominator}`}
                      className={`flex-1 flex items-center justify-center text-[11px] font-mono-num cursor-pointer transition-colors ${
                        i > 0 ? 'border-l border-slate-300 dark:border-slate-700' : ''
                      } ${
                        active
                          ? 'bg-cyan-600 text-white font-semibold hover:bg-cyan-700'
                          : 'bg-white dark:bg-slate-900/80 text-slate-500 hover:bg-cyan-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      1/{denominator}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="space-y-1.5 block">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">Denominator (equal slices)</span>
                <span className="font-mono-num text-slate-900 dark:text-white">{denominator} parts</span>
              </div>
              <input
                type="range"
                min={2}
                max={12}
                value={denominator}
                onChange={(e) => {
                  const d = Number(e.target.value);
                  setDenominator(d);
                  setNumerator((n) => Math.min(n, d));
                  setCheckedMsg(null);
                }}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </label>

            <label className="space-y-1.5 block">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">Numerator (shaded parts)</span>
                <span className="font-mono-num text-slate-900 dark:text-white">{numerator} shaded</span>
              </div>
              <input
                type="range"
                min={0}
                max={denominator}
                value={numerator}
                onChange={(e) => {
                  setNumerator(Number(e.target.value));
                  setCheckedMsg(null);
                }}
                className="w-full accent-cyan-600 cursor-pointer"
              />
            </label>
          </div>

          {/* Live Math & Check Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-4 text-base text-slate-900 dark:text-slate-100">
              <MathDisplay
                latex={`\\frac{${target.numerator}}{${target.denominator}} ${isMatch ? '=' : '\\neq'} \\frac{${numerator}}{${denominator}}`}
              />
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {isMatch ? 'Equal value' : 'Different value'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setDenominator(target.denominator * 2);
                  setNumerator(target.numerator * 2);
                  setCheckedMsg(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Hint: ×2
              </button>
              <button
                type="button"
                onClick={() => {
                  setDenominator(4);
                  setNumerator(1);
                  setCheckedMsg(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={handleCheck}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Check Answer
              </button>
            </div>
          </div>

          {checkedMsg && (
            <div
              className={`rounded-lg px-4 py-3 text-xs sm:text-sm border ${
                checkedMsg.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-200'
                  : 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-200'
              }`}
            >
              {checkedMsg.text}
            </div>
          )}

          {/* Equivalent ladder */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              Equivalent family of <strong className="font-mono-num">{target.numerator}/{target.denominator}</strong>:
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-800 dark:text-slate-200">
              {[1, 2, 3, 4].map((k, idx) => (
                <React.Fragment key={k}>
                  {idx > 0 && <span className="text-slate-400">=</span>}
                  <MathDisplay latex={`\\frac{${target.numerator * k}}{${target.denominator * k}}`} />
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="space-y-1.5 block">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">Common Denominator</span>
                <span className="font-mono-num">{addDen}</span>
              </div>
              <input
                type="range"
                min={2}
                max={12}
                value={addDen}
                onChange={(e) => {
                  const d = Number(e.target.value);
                  setAddDen(d);
                  setAddA((a) => Math.min(a, d - 1));
                  setAddB((b) => Math.min(b, d - 1));
                }}
                className="w-full accent-slate-800 cursor-pointer"
              />
            </label>
            <label className="space-y-1.5 block">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-indigo-700 dark:text-indigo-400">Anu&apos;s share</span>
                <span className="font-mono-num">{addA}/{addDen}</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0, addDen - addB)}
                value={addA}
                onChange={(e) => setAddA(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </label>
            <label className="space-y-1.5 block">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-amber-700 dark:text-amber-400">Brother&apos;s share</span>
                <span className="font-mono-num">{addB}/{addDen}</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0, addDen - addA)}
                value={addB}
                onChange={(e) => setAddB(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </label>
          </div>

          <div className="h-14 flex rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700">
            {Array.from({ length: addDen }).map((_, i) => {
              const isA = i < addA;
              const isB = i >= addA && i < addA + addB;
              return (
                <div
                  key={i}
                  className={`flex-1 flex items-center justify-center text-[11px] font-mono-num ${
                    i > 0 ? 'border-l border-slate-300/70 dark:border-slate-700' : ''
                  } ${
                    isA
                      ? 'bg-indigo-600 text-white font-semibold'
                      : isB
                        ? 'bg-amber-500 text-white font-semibold'
                        : 'bg-slate-50 dark:bg-slate-900/60 text-slate-400'
                  }`}
                >
                  1/{addDen}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-lg text-slate-900 dark:text-slate-100">
              <MathDisplay latex={`\\frac{${addA}}{${addDen}} + \\frac{${addB}}{${addDen}} = \\frac{${addA + addB}}{${addDen}}`} />
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Same denominator stays <strong className="font-mono-num">{addDen}</strong>; add the numerators ({addA} + {addB} = {addA + addB}).
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
