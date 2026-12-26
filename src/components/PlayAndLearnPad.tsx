import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Volume2,
  Star,
  Monitor,
  MousePointer2,
  Keyboard,
  Cpu,
  Gamepad2,
  Lightbulb,
  BookOpen,
} from 'lucide-react';
import { CHAPTERS } from '../data/curriculum';
import { ALL_QUESTIONS, evaluateQuestionResponse } from '../data/questions';
import type { ChapterRecord } from '../types/edunova';

export interface PlayAndLearnPadProps {
  chapterId: string;
  onSpeak?: (text: string) => void;
  onComplete?: () => void;
}

/* ── CLASS 1 GAMES (10 BESPOKE ACTIVITIES) ── */
const TenFrameActivity: React.FC<{ onSpeak?: (t: string) => void; onComplete?: () => void }> = ({ onSpeak, onComplete }) => {
  const [filled, setFilled] = useState<boolean[]>(() => [true, true, true, true, true, true, false, false, false, false]);
  const [celebrated, setCelebrated] = useState(false);

  const count = filled.filter(Boolean).length;
  const need = 10 - count;

  const toggle = (idx: number) => {
    setFilled((prev) => {
      const next = [...prev];
      next[idx] = !next[idx];
      const nextCount = next.filter(Boolean).length;
      onSpeak?.(nextCount === 10 ? 'Yay! You filled all ten mangoes!' : `${nextCount} mangoes. ${10 - nextCount} more make ten.`);
      if (nextCount === 10 && !celebrated) {
        setCelebrated(true);
        onComplete?.();
      }
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Mango Ten-Frame Counter</h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">Tap the squares to fill or remove mangoes and see Friends of 10!</p>
        </div>
        <button
          type="button"
          onClick={() => setFilled(Array(10).fill(false))}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Clear
        </button>
      </div>

      <div className="grid grid-cols-5 gap-2.5 max-w-md">
        {filled.map((isFull, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => toggle(idx)}
            aria-label={`Mango slot ${idx + 1}, ${isFull ? 'filled' : 'empty'}`}
            className={`aspect-square rounded-2xl border-2 text-2xl sm:text-3xl flex flex-col items-center justify-center transition-all cursor-pointer active:scale-95 ${
              isFull
                ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/50 shadow-sm'
                : 'border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 hover:border-indigo-400'
            }`}
          >
            <span>{isFull ? '🥭' : '·'}</span>
            <span className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400 mt-0.5">{idx + 1}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-900/60 px-4 py-3">
        <span className="text-lg font-bold font-mono-num text-indigo-800 dark:text-indigo-200">
          {count} + {need} = 10
        </span>
        <span className="text-xs text-slate-700 dark:text-slate-300">
          {count === 10
            ? 'Superstar! Ten full mangoes make 1 bundle of ten!'
            : `Tap ${need} more empty ${need === 1 ? 'box' : 'boxes'} to make 10!`}
        </span>
        {count === 10 && <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 ml-auto shrink-0" />}
      </div>
    </div>
  );
};

const PatternAndMathActivity: React.FC<{ onSpeak?: (t: string) => void; onComplete?: () => void }> = ({ onSpeak, onComplete }) => {
  const [patternPick, setPatternPick] = useState<string | null>(null);
  const [apples, setApples] = useState(4);
  const [delta, setDelta] = useState(0);

  const choosePattern = (choice: string) => {
    setPatternPick(choice);
    if (choice === '●') {
      onSpeak?.('Yes! Circle comes next in the repeating pattern!');
      onComplete?.();
    } else {
      onSpeak?.('Try again! Look closely: Circle, Triangle, Circle, Triangle, then what?');
    }
  };

  const changeApples = (step: number) => {
    setApples((prev) => {
      const next = Math.max(0, Math.min(10, prev + step));
      setDelta(step);
      onSpeak?.(step > 0 ? `Added one apple. Now ${next} apples.` : `Took away one apple. Now ${next} left.`);
      return next;
    });
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 bg-slate-50/60 dark:bg-slate-900/40">
        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">Pattern Predictor</div>
        <div className="flex items-center gap-2 text-2xl sm:text-3xl font-bold tracking-wider py-2">
          <span className="text-indigo-600 dark:text-indigo-400">●</span>
          <span className="text-amber-500">▲</span>
          <span className="text-indigo-600 dark:text-indigo-400">●</span>
          <span className="text-amber-500">▲</span>
          <span className="w-10 h-10 rounded-xl border-2 border-dashed border-indigo-400 flex items-center justify-center text-base text-indigo-700 dark:text-indigo-300">
            {patternPick || '?'}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {['●', '▲', '■'].map((shape) => (
            <button
              key={shape}
              type="button"
              onClick={() => choosePattern(shape)}
              className={`px-4 py-2 rounded-xl text-xl font-bold border-2 cursor-pointer transition-all active:scale-95 ${
                patternPick === shape && shape === '●'
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700'
                  : patternPick === shape
                    ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/50 text-rose-700'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-400'
              }`}
            >
              {shape}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 bg-slate-50/60 dark:bg-slate-900/40">
        <div className="flex items-center justify-between">
          <div className="text-sm font-bold text-slate-900 dark:text-slate-100">Apple Basket (+ and −)</div>
          <span className="font-mono-num text-sm font-bold text-emerald-700 dark:text-emerald-300">{apples} apples</span>
        </div>
        <div className="min-h-[56px] flex flex-wrap gap-1.5 text-2xl items-center">
          {apples === 0 ? (
            <span className="text-xs text-slate-500 italic">Empty basket (0 apples)</span>
          ) : (
            Array.from({ length: apples }).map((_, idx) => <span key={idx}>🍎</span>)
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={apples === 0}
            onClick={() => changeApples(-1)}
            className="flex-1 py-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200 font-bold text-sm cursor-pointer disabled:opacity-40 active:scale-95"
          >
            − Take 1 Away
          </button>
          <button
            type="button"
            disabled={apples === 10}
            onClick={() => changeApples(1)}
            className="flex-1 py-2 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 font-bold text-sm cursor-pointer disabled:opacity-40 active:scale-95"
          >
            + Add 1 More
          </button>
        </div>
        {delta !== 0 && (
          <div className="text-[11px] font-mono-num text-slate-600 dark:text-slate-400">
            Last move: {delta > 0 ? `${apples - 1} + 1 = ${apples}` : `${apples + 1} − 1 = ${apples}`}
          </div>
        )}
      </div>
    </div>
  );
};

const CVC_WORDS = [
  { letters: ['c', 'a', 't'], word: 'cat', emoji: '🐱', ml: 'പൂച്ച', hi: 'बिल्ली' },
  { letters: ['s', 'u', 'n'], word: 'sun', emoji: '☀️', ml: 'സൂര്യൻ', hi: 'सूरज' },
  { letters: ['p', 'o', 't'], word: 'pot', emoji: '🍲', ml: 'കലം', hi: 'बर्तन' },
  { letters: ['b', 'e', 'd'], word: 'bed', emoji: '🛏️', ml: 'കട്ടിൽ', hi: 'बिस्तर' },
];

const PhonicsBlenderActivity: React.FC<{ onSpeak?: (t: string) => void; onComplete?: () => void }> = ({ onSpeak, onComplete }) => {
  const [wordIdx, setWordIdx] = useState(0);
  const [tapped, setTapped] = useState<number[]>([]);
  const current = CVC_WORDS[wordIdx];
  const allTapped = tapped.length === 3;

  const tapLetter = (idx: number) => {
    const next = tapped.includes(idx) ? tapped : [...tapped, idx];
    setTapped(next);
    if (next.length === 3) {
      onSpeak?.(`${current.letters.join(', ')}. Blended together: ${current.word}!`);
      onComplete?.();
    } else {
      onSpeak?.(current.letters[idx]);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Tap &amp; Blend CVC Word Pad</h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">Tap all 3 sound tiles in order to blend the word!</p>
        </div>
        <div className="flex gap-1.5">
          {CVC_WORDS.map((item, i) => (
            <button
              key={item.word}
              type="button"
              onClick={() => { setWordIdx(i); setTapped([]); }}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg border cursor-pointer ${
                i === wordIdx
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {item.emoji} {item.word}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {current.letters.map((ch, idx) => (
          <React.Fragment key={ch + idx}>
            <button
              type="button"
              onClick={() => tapLetter(idx)}
              className={`w-16 h-16 rounded-2xl border-2 text-2xl font-bold uppercase cursor-pointer transition-all active:scale-95 ${
                tapped.includes(idx)
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-200 shadow-sm'
                  : 'border-indigo-300 dark:border-indigo-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-indigo-50'
              }`}
            >
              /{ch}/
            </button>
            {idx < 2 && <span className="text-xl font-bold text-slate-400">+</span>}
          </React.Fragment>
        ))}
        <span className="text-xl font-bold text-slate-400">→</span>
        <div className={`px-4 py-3 rounded-2xl border-2 flex items-center gap-2.5 ${
          allTapped
            ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/50 text-slate-900 dark:text-slate-100'
            : 'border-dashed border-slate-300 dark:border-slate-700 text-slate-400'
        }`}>
          <span className="text-2xl">{allTapped ? current.emoji : '❓'}</span>
          <div>
            <div className="text-lg font-bold tracking-wide">{allTapped ? current.word : '___'}</div>
            {allTapped && (
              <div className="text-[11px] text-slate-600 dark:text-slate-400">
                {current.ml} · {current.hi}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const ANIMALS = [
  { name: 'Cat', emoji: '🐱', sound: 'Meow!', canFly: false },
  { name: 'Butterfly', emoji: '🦋', sound: 'Flutter quietly!', canFly: true },
  { name: 'Crow', emoji: '🐦‍⬛', sound: 'Caw caw!', canFly: true },
  { name: 'Elephant', emoji: '🐘', sound: 'Trumpet!', canFly: false },
  { name: 'Dog', emoji: '🐶', sound: 'Woof woof!', canFly: false },
  { name: 'Bee', emoji: '🐝', sound: 'Buzz buzz!', canFly: true },
];

const HoneybeesActivity: React.FC<{ onSpeak?: (t: string) => void; onComplete?: () => void }> = ({ onSpeak, onComplete }) => {
  const [sorted, setSorted] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState('Tap an animal button below to hear its sound and test if it can fly!');

  const testFly = (animal: typeof ANIMALS[number], guessFly: boolean) => {
    const ok = guessFly === animal.canFly;
    const msg = ok
      ? `Right! ${animal.name} ${animal.canFly ? 'has wings and CAN fly!' : 'has no wings so it walks!'}`
      : `Good try! ${animal.name} ${animal.canFly ? 'actually CAN fly with its wings!' : 'cannot fly — it walks on land!'}`;
    setFeedback(msg);
    onSpeak?.(`${animal.name} says ${animal.sound}. ${msg}`);
    if (ok) {
      setSorted((prev) => {
        const next = { ...prev, [animal.name]: true };
        if (Object.keys(next).length >= 3) onComplete?.();
        return next;
      });
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Meow Sounds &amp; Who Can Fly? Sorter</h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">Sort at least 3 friends correctly into Fly or Walk!</p>
        </div>
        <span className="text-xs font-semibold font-mono-num text-emerald-700 dark:text-emerald-300">
          {Object.keys(sorted).length}/6 sorted
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {ANIMALS.map((a) => (
          <div
            key={a.name}
            className={`rounded-xl border p-3 space-y-2 ${
              sorted[a.name]
                ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/40'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50'
            }`}
          >
            <button
              type="button"
              onClick={() => onSpeak?.(`${a.name} says ${a.sound}`)}
              className="w-full flex items-center justify-between cursor-pointer text-left"
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <span className="text-xl">{a.emoji}</span>
                {a.name}
              </span>
              <Volume2 className="h-3.5 w-3.5 text-slate-400" />
            </button>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => testFly(a, true)}
                className="flex-1 py-1 rounded-lg text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-200 border border-sky-200 dark:border-sky-800 cursor-pointer hover:bg-sky-100"
              >
                Can Fly
              </button>
              <button
                type="button"
                onClick={() => testFly(a, false)}
                className="flex-1 py-1 rounded-lg text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800 cursor-pointer hover:bg-amber-100"
              >
                Walks
              </button>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs font-medium text-indigo-800 dark:text-indigo-200 bg-indigo-50/70 dark:bg-indigo-950/40 rounded-lg px-3 py-2 border border-indigo-200/70 dark:border-indigo-900/60">
        {feedback}
      </p>
    </div>
  );
};

const SENSES = [
  { organ: 'Eyes', emoji: '👀', job: 'See colours & rainbows', ml: 'കണ്ണുകൾ — കാണുക' },
  { organ: 'Ears', emoji: '👂', job: 'Hear birds & music', ml: 'ചെവികൾ — കേൾക്കുക' },
  { organ: 'Nose', emoji: '👃', job: 'Smell flowers & warm food', ml: 'മൂക്ക് — മണക്കുക' },
  { organ: 'Tongue', emoji: '👅', job: 'Taste sweet mangoes', ml: 'നാവ് — രുചിക്കുക' },
  { organ: 'Skin', emoji: '✋', job: 'Feel soft, rough, hot or cold', ml: 'ത്വക്ക് — സ്പർശിക്കുക' },
];

const SensesActivity: React.FC<{ onSpeak?: (t: string) => void; onComplete?: () => void }> = ({ onSpeak, onComplete }) => {
  const [visited, setVisited] = useState<string[]>([]);
  const [selected, setSelected] = useState(SENSES[0]);

  const pick = (s: typeof SENSES[number]) => {
    setSelected(s);
    onSpeak?.(`Our ${s.organ.toLowerCase()} help us ${s.job.toLowerCase()}.`);
    setVisited((prev) => {
      const next = prev.includes(s.organ) ? prev : [...prev, s.organ];
      if (next.length === SENSES.length) onComplete?.();
      return next;
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Tap All 5 Sense Superpowers</h4>
        <span className="text-xs font-mono-num text-emerald-700 dark:text-emerald-300 font-semibold">{visited.length}/5 explored</span>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {SENSES.map((s) => (
          <button
            key={s.organ}
            type="button"
            onClick={() => pick(s)}
            className={`rounded-xl border-2 py-2.5 px-1 text-center cursor-pointer transition-all active:scale-95 ${
              selected.organ === s.organ
                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60'
                : visited.includes(s.organ)
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/30'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50'
            }`}
          >
            <div className="text-2xl">{s.emoji}</div>
            <div className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 mt-1">{s.organ}</div>
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-emerald-900 dark:text-emerald-100">{selected.emoji} {selected.organ}: {selected.job}</div>
          <div className="text-xs text-emerald-800/80 dark:text-emerald-300">{selected.ml}</div>
        </div>
        <CheckCircle2 className={`h-5 w-5 shrink-0 ${visited.length === 5 ? 'text-emerald-600' : 'text-slate-300 dark:text-slate-700'}`} />
      </div>
    </div>
  );
};

const HELPERS = [
  { role: 'Farmer', emoji: '🧑‍🌾', clue: 'Grows rice, fruits, and vegetables for our table.', ml: 'കർഷകൻ' },
  { role: 'Doctor', emoji: '👩‍⚕️', clue: 'Helps us feel better when we have a fever or cough.', ml: 'ഡോക്ടർ' },
  { role: 'Teacher', emoji: '👩‍🏫', clue: 'Helps children read stories, count, and be kind.', ml: 'അധ്യാപിക' },
  { role: 'Firefighter', emoji: '🧑‍🚒', clue: 'Stops fires safely and rescues people.', ml: 'അഗ്നിശമന സേനാംഗം' },
  { role: 'Postman', emoji: '📮', clue: 'Brings letters, cards, and parcels to our home.', ml: 'പോസ്റ്റ്മാൻ' },
];

const HelpersActivity: React.FC<{ onSpeak?: (t: string) => void; onComplete?: () => void }> = ({ onSpeak, onComplete }) => {
  const [targetIdx, setTargetIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState('Read the clue and tap the caring helper!');

  const target = HELPERS[targetIdx];

  const pick = (role: string) => {
    if (role === target.role) {
      const nextScore = score + 1;
      setScore(nextScore);
      setMsg(`Yay! A ${target.role} (${target.ml}) helps us this way!`);
      onSpeak?.(`Correct! A ${target.role} ${target.clue}`);
      if (nextScore >= 3) onComplete?.();
      window.setTimeout(() => setTargetIdx((i) => (i + 1) % HELPERS.length), 600);
    } else {
      setMsg(`Not quite! Who ${target.clue.toLowerCase()}`);
      onSpeak?.('Try another helper!');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">Who Helps Us?</div>
        <span className="text-xs font-mono-num font-semibold text-amber-700 dark:text-amber-300">Stars: {score} ⭐</span>
      </div>
      <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 px-4 py-2.5 text-sm font-medium text-amber-950 dark:text-amber-100">
        Clue: &ldquo;{target.clue}&rdquo;
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {HELPERS.map((h) => (
          <button
            key={h.role}
            type="button"
            onClick={() => pick(h.role)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 py-2.5 px-2 text-center hover:border-indigo-400 cursor-pointer active:scale-95 transition-all"
          >
            <div className="text-2xl">{h.emoji}</div>
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-1">{h.role}</div>
          </button>
        ))}
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-300">{msg}</p>
    </div>
  );
};

const COMPUTER_PARTS = [
  { id: 'monitor', label: 'Monitor', icon: Monitor, desc: 'Looks like a TV screen and shows pictures, letters, and games!', ml: 'മോണിറ്റർ' },
  { id: 'cpu', label: 'CPU', icon: Cpu, desc: 'The thinking brain box that helps the computer work smoothly.', ml: 'സിപിയു' },
  { id: 'keyboard', label: 'Keyboard', icon: Keyboard, desc: 'Has letter keys, number keys, and the long Spacebar for spaces.', ml: 'കീബോർഡ്' },
  { id: 'mouse', label: 'Mouse', icon: MousePointer2, desc: 'Move it gently to point, click, and draw in Kalipetti games!', ml: 'മൗസ്' },
];

const KalipettiDeskActivity: React.FC<{ onSpeak?: (t: string) => void; onComplete?: () => void }> = ({ onSpeak, onComplete }) => {
  const [selected, setSelected] = useState(COMPUTER_PARTS[0]);
  const [found, setFound] = useState<string[]>(['monitor']);

  const inspect = (part: typeof COMPUTER_PARTS[number]) => {
    setSelected(part);
    onSpeak?.(`${part.label}. ${part.desc}`);
    setFound((prev) => {
      const next = prev.includes(part.id) ? prev : [...prev, part.id];
      if (next.length === 4) onComplete?.();
      return next;
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Kalipetti Computer Desk Explorer</h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">Tap all 4 parts of the computer to meet every friend!</p>
        </div>
        <span className="text-xs font-mono-num font-semibold text-cyan-700 dark:text-cyan-300">{found.length}/4 discovered</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {COMPUTER_PARTS.map((part) => {
          const Icon = part.icon;
          const active = selected.id === part.id;
          return (
            <button
              key={part.id}
              type="button"
              onClick={() => inspect(part)}
              className={`rounded-xl border-2 p-3 flex flex-col items-center gap-1.5 cursor-pointer transition-all active:scale-95 ${
                active
                  ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-950/50 text-cyan-900 dark:text-cyan-100'
                  : found.includes(part.id)
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 text-slate-800 dark:text-slate-200'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Icon className="h-7 w-7" />
              <span className="text-xs font-bold">{part.label}</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">{part.ml}</span>
            </button>
          );
        })}
      </div>
      <div className="rounded-xl bg-slate-900 text-slate-100 px-4 py-3 text-xs sm:text-sm flex items-center justify-between gap-3">
        <span>
          <strong className="text-cyan-300">{selected.label}:</strong> {selected.desc}
        </span>
        {found.length === 4 && <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />}
      </div>
    </div>
  );
};

const MAL_VOWELS = [
  { letter: 'അ', word: 'അമ്മ', meaning: 'Mother', emoji: '👩‍👧' },
  { letter: 'ആ', word: 'ആന', meaning: 'Elephant', emoji: '🐘' },
  { letter: 'ഇ', word: 'ഇല', meaning: 'Leaf', emoji: '🍃' },
  { letter: 'ഈ', word: 'ഈച്ച', meaning: 'Fly', emoji: '🪰' },
  { letter: 'ഉ', word: 'ഉറുമ്പ്', meaning: 'Ant', emoji: '🐜' },
  { letter: 'ഊ', word: 'ഊഞ്ഞാൽ', meaning: 'Swing', emoji: '🛝' },
];

const MalayalamVowelsActivity: React.FC<{ onSpeak?: (t: string) => void; onComplete?: () => void }> = ({ onSpeak, onComplete }) => {
  const [selected, setSelected] = useState(MAL_VOWELS[0]);
  const [seen, setSeen] = useState<string[]>(['അ']);

  const pick = (item: typeof MAL_VOWELS[number]) => {
    setSelected(item);
    onSpeak?.(`${item.letter} — ${item.word}, ${item.meaning}`);
    setSeen((prev) => {
      const next = prev.includes(item.letter) ? prev : [...prev, item.letter];
      if (next.length === MAL_VOWELS.length) onComplete?.();
      return next;
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">സ്വരാക്ഷരങ്ങൾ Tap Cards (Malayalam Vowels)</h4>
        <span className="text-xs font-mono-num font-semibold text-sky-700 dark:text-sky-300">{seen.length}/6 tried</span>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {MAL_VOWELS.map((v) => (
          <button
            key={v.letter}
            type="button"
            onClick={() => pick(v)}
            className={`rounded-xl border-2 py-3 text-center cursor-pointer transition-all active:scale-95 ${
              selected.letter === v.letter
                ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60'
                : seen.includes(v.letter)
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/20'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50'
            }`}
          >
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{v.letter}</div>
            <div className="text-xs mt-1">{v.emoji}</div>
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-sky-50/80 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900/60 px-4 py-3 text-sm font-semibold text-sky-950 dark:text-sky-100">
        {selected.emoji} {selected.letter} — {selected.word} ({selected.meaning})
      </div>
    </div>
  );
};

const HINDI_WORDS = [
  { a: 'घ', b: 'र', word: 'घर', meaning: 'House', emoji: '🏠' },
  { a: 'ज', b: 'ल', word: 'जल', meaning: 'Water', emoji: '💧' },
  { a: 'फ', b: 'ल', word: 'फल', meaning: 'Fruit', emoji: '🍎' },
  { a: 'ब', b: 'स', word: 'बस', meaning: 'Bus', emoji: '🚌' },
];

const HindiBlenderActivity: React.FC<{ onSpeak?: (t: string) => void; onComplete?: () => void }> = ({ onSpeak, onComplete }) => {
  const [idx, setIdx] = useState(0);
  const [joined, setJoined] = useState(false);
  const w = HINDI_WORDS[idx];

  const join = () => {
    setJoined(true);
    onSpeak?.(`${w.a} aur ${w.b} milkar ${w.word} — ${w.meaning}!`);
    onComplete?.();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">दो अक्षर जोड़ो (Hindi Word Blender)</h4>
        <div className="flex gap-1.5">
          {HINDI_WORDS.map((item, i) => (
            <button
              key={item.word}
              type="button"
              onClick={() => { setIdx(i); setJoined(false); }}
              className={`px-2.5 py-1 text-xs rounded-lg border cursor-pointer ${
                i === idx
                  ? 'border-orange-500 bg-orange-50 text-orange-800 dark:bg-orange-950/60 dark:text-orange-200 font-bold'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {item.emoji} {item.word}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-16 h-16 rounded-2xl border-2 border-orange-300 dark:border-orange-800 bg-white dark:bg-slate-800 flex items-center justify-center text-3xl font-bold text-slate-900 dark:text-slate-100">
          {w.a}
        </div>
        <span className="text-2xl font-bold text-slate-400">+</span>
        <div className="w-16 h-16 rounded-2xl border-2 border-orange-300 dark:border-orange-800 bg-white dark:bg-slate-800 flex items-center justify-center text-3xl font-bold text-slate-900 dark:text-slate-100">
          {w.b}
        </div>
        <button
          type="button"
          onClick={join}
          className="px-4 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold cursor-pointer active:scale-95"
        >
          Join =
        </button>
        <div className={`px-4 py-2.5 rounded-2xl border-2 text-xl font-bold flex items-center gap-2 ${
          joined
            ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100'
            : 'border-dashed border-slate-300 dark:border-slate-700 text-slate-400'
        }`}>
          <span>{joined ? w.emoji : '❓'}</span>
          <span>{joined ? `${w.word} (${w.meaning})` : '___'}</span>
        </div>
      </div>
    </div>
  );
};

const ARABIC_CARDS = [
  { glyph: 'أ', name: 'Alif', hint: '1st letter — straight standing line' },
  { glyph: 'ب', name: 'Baa', hint: 'Boat shape with 1 dot underneath' },
  { glyph: 'ت', name: 'Taa', hint: 'Boat shape with 2 dots on top' },
  { glyph: 'كتاب', name: 'Kitab', hint: 'Means Book!' },
  { glyph: 'سلام', name: 'Salam', hint: 'Warm greeting meaning Peace / Hello!' },
];

const ArabicCardsActivity: React.FC<{ onSpeak?: (t: string) => void; onComplete?: () => void }> = ({ onSpeak, onComplete }) => {
  const [active, setActive] = useState(ARABIC_CARDS[0]);
  const [seen, setSeen] = useState<string[]>(['Alif']);

  const tap = (c: typeof ARABIC_CARDS[number]) => {
    setActive(c);
    onSpeak?.(`${c.name}. ${c.hint}`);
    setSeen((prev) => {
      const next = prev.includes(c.name) ? prev : [...prev, c.name];
      if (next.length === ARABIC_CARDS.length) onComplete?.();
      return next;
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Arabic Starter Cards (Read Right ← Left)</h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">Start tapping from the RIGHT side just like reading an Arabic book!</p>
        </div>
        <span className="text-xs font-mono-num font-semibold text-teal-700 dark:text-teal-300">{seen.length}/5 explored</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2" dir="rtl">
        {ARABIC_CARDS.map((c) => (
          <button
            key={c.name}
            type="button"
            onClick={() => tap(c)}
            className={`rounded-xl border-2 py-3 px-2 text-center cursor-pointer transition-all active:scale-95 ${
              active.name === c.name
                ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/60'
                : seen.includes(c.name)
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/20'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50'
            }`}
          >
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{c.glyph}</div>
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mt-1" dir="ltr">{c.name}</div>
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-teal-50/80 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-900/60 px-4 py-3 text-sm font-semibold text-teal-950 dark:text-teal-100">
        {active.glyph} · {active.name} — {active.hint}
      </div>
    </div>
  );
};

/* ── CLASS 2, 3 & 6 BESPOKE INTERACTIVE MINI-GAMES ── */
const PlaceValueBundleGame: React.FC<{ isHundreds?: boolean; onSpeak?: (t: string) => void; onComplete?: () => void }> = ({
  isHundreds,
  onSpeak,
  onComplete,
}) => {
  const [target, setTarget] = useState(isHundreds ? 245 : 46);
  const [h, setH] = useState(isHundreds ? 2 : 0);
  const [t, setT] = useState(0);
  const [o, setO] = useState(0);

  const built = h * 100 + t * 10 + o;
  const matched = built === target;

  useEffect(() => {
    if (matched) {
      onSpeak?.(`Awesome! ${built} equals ${target}!`);
      onComplete?.();
    }
  }, [matched]);

  const nextTarget = () => {
    const val = isHundreds ? [134, 245, 312, 405][Math.floor(Math.random() * 4)] : [27, 46, 53, 84][Math.floor(Math.random() * 4)];
    setTarget(val);
    setH(0);
    setT(0);
    setO(0);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {isHundreds ? 'House of Hundreds Builder' : 'Shell Bundles: Tens & Ones Game'}
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Build the target number <strong className="text-indigo-700 dark:text-indigo-300 font-mono-num">{target}</strong> using place-value blocks!
          </p>
        </div>
        <button type="button" onClick={nextTarget} className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer">
          New Target
        </button>
      </div>
      <div className={`grid gap-3 ${isHundreds ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {isHundreds && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 text-center space-y-2">
            <div className="text-xs text-slate-500">Hundreds (100)</div>
            <div className="text-2xl font-bold font-mono-num text-purple-600 dark:text-purple-400">{h}</div>
            <div className="flex justify-center gap-2">
              <button type="button" onClick={() => setH((v) => Math.max(0, v - 1))} className="px-3 py-1 rounded bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer">-</button>
              <button type="button" onClick={() => setH((v) => Math.min(9, v + 1))} className="px-3 py-1 rounded bg-purple-600 text-white text-xs font-bold cursor-pointer">+</button>
            </div>
          </div>
        )}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 text-center space-y-2">
          <div className="text-xs text-slate-500">Tens (10)</div>
          <div className="text-2xl font-bold font-mono-num text-indigo-600 dark:text-indigo-400">{t}</div>
          <div className="flex justify-center gap-2">
            <button type="button" onClick={() => setT((v) => Math.max(0, v - 1))} className="px-3 py-1 rounded bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer">-</button>
            <button type="button" onClick={() => setT((v) => Math.min(9, v + 1))} className="px-3 py-1 rounded bg-indigo-600 text-white text-xs font-bold cursor-pointer">+</button>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 text-center space-y-2">
          <div className="text-xs text-slate-500">Ones (1)</div>
          <div className="text-2xl font-bold font-mono-num text-amber-600 dark:text-amber-400">{o}</div>
          <div className="flex justify-center gap-2">
            <button type="button" onClick={() => setO((v) => Math.max(0, v - 1))} className="px-3 py-1 rounded bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer">-</button>
            <button type="button" onClick={() => setO((v) => Math.min(9, v + 1))} className="px-3 py-1 rounded bg-amber-600 text-white text-xs font-bold cursor-pointer">+</button>
          </div>
        </div>
      </div>
      <div className={`rounded-xl border px-4 py-3 flex items-center justify-between text-xs font-semibold ${
        matched
          ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100'
          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
      }`}>
        <span className="font-mono-num">Your number: {isHundreds ? `${h * 100} + ` : ''}{t * 10} + {o} = {built}</span>
        <span>{matched ? 'Target Matched!' : `Target: ${target}`}</span>
      </div>
    </div>
  );
};

const FairShareInteractiveGame: React.FC<{ onSpeak?: (t: string) => void; onComplete?: () => void }> = ({ onSpeak, onComplete }) => {
  const [slices, setSlices] = useState(4);
  const [taken, setTaken] = useState(1);

  const pickGoal = (targetN: number, targetD: number) => {
    setSlices(targetD);
    setTaken(targetN);
    onSpeak?.(`You shared ${targetN} out of ${targetD} equal slices!`);
    onComplete?.();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Fair Share Appam Cutter</h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">Cut into equal pieces and tap slices to share fairly!</p>
        </div>
        <div className="flex gap-1.5">
          {[2, 4, 6, 8].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => {
                setSlices(n);
                setTaken((p) => Math.min(p, n));
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                slices === n ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              {n} slices
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${slices}, minmax(0, 1fr))` }}>
        {Array.from({ length: slices }).map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              const next = idx + 1 === taken ? idx : idx + 1;
              setTaken(next);
              onSpeak?.(`${next} out of ${slices} equal slices.`);
              if (next > 0) onComplete?.();
            }}
            className={`h-14 rounded-xl border-2 text-xs font-bold cursor-pointer transition-all ${
              idx < taken
                ? 'border-amber-500 bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-100'
                : 'border-dashed border-slate-300 dark:border-slate-700 text-slate-400'
            }`}
          >
            🥞 1/{slices}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono-num font-bold text-indigo-700 dark:text-indigo-300">
          Share shown: {taken}/{slices} ({taken === slices / 2 ? 'Exact Half!' : taken * 4 === slices ? 'Exact Quarter!' : 'Equal Pieces'})
        </span>
        <div className="flex gap-2">
          <button type="button" onClick={() => pickGoal(1, 2)} className="px-2.5 py-1 rounded border border-indigo-300 text-indigo-700 dark:text-indigo-300 cursor-pointer">
            Show Half (1/2)
          </button>
          <button type="button" onClick={() => pickGoal(1, 4)} className="px-2.5 py-1 rounded border border-indigo-300 text-indigo-700 dark:text-indigo-300 cursor-pointer">
            Show Quarter (1/4)
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── UNIVERSAL 3-MODE PLAY & LEARN ARENA (WORKS FOR ALL 40 CHAPTERS) ── */
const UniversalChapterPlayArena: React.FC<{
  chapter: ChapterRecord;
  onSpeak?: (t: string) => void;
  onComplete?: () => void;
}> = ({ chapter, onSpeak, onComplete }) => {
  const [mode, setMode] = useState<'match' | 'challenge' | 'examples'>('match');

  // Mode 1: Vocabulary Match Game
  const vocabPairs = useMemo(() => chapter.keyVocabulary.slice(0, 4), [chapter]);
  const [selectedTerm, setSelectedTerm] = useState<string | null>(null);
  const [matchedTerms, setMatchedTerms] = useState<string[]>([]);
  const [matchMsg, setMatchMsg] = useState('Tap a word on the left, then tap its matching meaning on the right!');

  const shuffledMeanings = useMemo(() => {
    return [...vocabPairs].sort((a, b) => a.meaning.localeCompare(b.meaning));
  }, [vocabPairs]);

  // Mode 2: Quick Bite-sized Challenge from chapter questions
  const chapterQs = useMemo(() => ALL_QUESTIONS.filter((q) => q.chapterId === chapter.id), [chapter.id]);
  const [qIdx, setQIdx] = useState(0);
  const [qAns, setQAns] = useState('');
  const [qChecked, setQChecked] = useState<boolean | null>(null);
  const [qSolvedCount, setQSolvedCount] = useState(0);

  // Mode 3: Worked Example step-by-step explorer
  const examples = chapter.workedExamples || [];
  const [exIdx, setExIdx] = useState(0);
  const [revealedSteps, setRevealedSteps] = useState(1);

  useEffect(() => {
    setSelectedTerm(null);
    setMatchedTerms([]);
    setMatchMsg('Tap a word on the left, then tap its matching meaning on the right!');
    setQIdx(0);
    setQAns('');
    setQChecked(null);
    setQSolvedCount(0);
    setExIdx(0);
    setRevealedSteps(1);
  }, [chapter.id]);

  const handlePickMeaning = (termForMeaning: string) => {
    if (!selectedTerm) {
      setMatchMsg('First tap a key word on the left!');
      return;
    }
    if (selectedTerm === termForMeaning) {
      const next = matchedTerms.includes(selectedTerm) ? matchedTerms : [...matchedTerms, selectedTerm];
      setMatchedTerms(next);
      setSelectedTerm(null);
      setMatchMsg(`Matched "${termForMeaning}"!`);
      onSpeak?.(`Great match! ${termForMeaning}`);
      if (next.length >= Math.min(2, vocabPairs.length)) {
        onComplete?.();
      }
    } else {
      setMatchMsg('Not quite! Read the clue carefully and try another pair.');
      onSpeak?.('Try another match!');
    }
  };

  const activeQ = chapterQs[qIdx];
  const handleCheckQuickQ = () => {
    if (!activeQ || !qAns.trim()) return;
    const ok = evaluateQuestionResponse(activeQ, qAns);
    setQChecked(ok);
    if (ok) {
      const nextSolved = qSolvedCount + 1;
      setQSolvedCount(nextSolved);
      onSpeak?.(`Well done! ${activeQ.explanation}`);
      onComplete?.();
    } else {
      onSpeak?.(activeQ.hint || 'Check the hint and try again.');
    }
  };

  const activeEx = examples[exIdx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'match', label: '1. Word & Meaning Match', icon: Gamepad2 },
            { id: 'challenge', label: `2. Quick Play Quiz (${chapterQs.length})`, icon: Sparkles },
            { id: 'examples', label: `3. Solved Examples (${examples.length})`, icon: Lightbulb },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setMode(t.id as typeof mode)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                  mode === t.id
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
        <span className="text-xs font-mono-num text-emerald-700 dark:text-emerald-300 font-semibold">
          {matchedTerms.length}/{vocabPairs.length} matched · {qSolvedCount} solved
        </span>
      </div>

      {mode === 'match' && vocabPairs.length > 0 && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Key Words</div>
              {vocabPairs.map((v) => {
                const done = matchedTerms.includes(v.term);
                const selected = selectedTerm === v.term;
                return (
                  <button
                    key={v.term}
                    type="button"
                    disabled={done}
                    onClick={() => setSelectedTerm(v.term)}
                    className={`w-full text-left rounded-xl border-2 px-3.5 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                      done
                        ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 opacity-75'
                        : selected
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div>{v.term}</div>
                    {(v.malayalam || v.hindi) && (
                      <div className="text-[11px] font-normal text-slate-500 mt-0.5">
                        {v.malayalam || v.hindi}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Matching Meanings</div>
              {shuffledMeanings.map((v) => {
                const done = matchedTerms.includes(v.term);
                return (
                  <button
                    key={v.term}
                    type="button"
                    disabled={done}
                    onClick={() => handlePickMeaning(v.term)}
                    className={`w-full text-left rounded-xl border-2 px-3.5 py-2.5 text-xs transition-all cursor-pointer ${
                      done
                        ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 hover:border-indigo-400'
                    }`}
                  >
                    {v.meaning}
                  </button>
                );
              })}
            </div>
          </div>
          <p className="text-xs font-medium text-indigo-800 dark:text-indigo-200 bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 rounded-lg px-3 py-2">
            {matchMsg}
          </p>
        </div>
      )}

      {mode === 'challenge' && activeQ && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Challenge {(qIdx % chapterQs.length) + 1} of {chapterQs.length} · {activeQ.topic}</span>
            <button
              type="button"
              onClick={() => {
                setQIdx((i) => (i + 1) % chapterQs.length);
                setQAns('');
                setQChecked(null);
              }}
              className="text-indigo-600 dark:text-indigo-400 font-semibold cursor-pointer"
            >
              Next Question →
            </button>
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{activeQ.question}</div>
          {activeQ.options ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {activeQ.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setQAns(opt.id);
                    setQChecked(null);
                  }}
                  className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium cursor-pointer ${
                    qAns === opt.id
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                  }`}
                >
                  {opt.text}
                </button>
              ))}
            </div>
          ) : (
            <input
              type="text"
              value={qAns}
              onChange={(e) => {
                setQAns(e.target.value);
                setQChecked(null);
              }}
              placeholder="Type your answer..."
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCheckQuickQ}
              disabled={!qAns.trim()}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              Check Answer
            </button>
            {qChecked !== null && (
              <span className={`text-xs font-semibold ${qChecked ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}`}>
                {qChecked ? `Correct! ${activeQ.explanation}` : `Hint: ${activeQ.hint}`}
              </span>
            )}
          </div>
        </div>
      )}

      {mode === 'examples' && activeEx && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300">
              <BookOpen className="h-3.5 w-3.5" /> {activeEx.title}
            </div>
            {examples.length > 1 && (
              <div className="flex gap-1.5">
                {examples.map((ex, i) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => {
                      setExIdx(i);
                      setRevealedSteps(1);
                    }}
                    className={`px-2 py-0.5 rounded text-xs cursor-pointer ${
                      exIdx === i ? 'bg-indigo-600 text-white' : 'border border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    #{i + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{activeEx.problem}</div>
          <ol className="space-y-1.5">
            {activeEx.steps.slice(0, revealedSteps).map((step, i) => (
              <li key={i} className="text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2">
                <strong>Step {i + 1}:</strong> {step}
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center justify-between gap-2">
            {revealedSteps < activeEx.steps.length ? (
              <button
                type="button"
                onClick={() => {
                  const next = revealedSteps + 1;
                  setRevealedSteps(next);
                  if (next === activeEx.steps.length) onComplete?.();
                }}
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
              >
                Reveal Next Step ({revealedSteps}/{activeEx.steps.length})
              </button>
            ) : (
              <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-3 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                Final Answer: {activeEx.answer}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ── MAIN DISPATCHER COVERING ALL 40 CHAPTERS ── */
export const PlayAndLearnPad: React.FC<PlayAndLearnPadProps> = ({ chapterId, onSpeak, onComplete }) => {
  const [earnedStar, setEarnedStar] = useState(false);

  useEffect(() => {
    setEarnedStar(false);
  }, [chapterId]);

  const handleDone = () => {
    if (!earnedStar) {
      setEarnedStar(true);
      onComplete?.();
    }
  };

  const chapter = CHAPTERS.find((c) => c.id === chapterId) || CHAPTERS[0];

  let content: React.ReactNode;
  switch (chapter.id) {
    case 'c1-math-numbers':
      content = <TenFrameActivity onSpeak={onSpeak} onComplete={handleDone} />;
      break;
    case 'c1-math-add-sub':
      content = <PatternAndMathActivity onSpeak={onSpeak} onComplete={handleDone} />;
      break;
    case 'c1-eng-family':
      content = <PhonicsBlenderActivity onSpeak={onSpeak} onComplete={handleDone} />;
      break;
    case 'c1-scert-honeybees':
      content = <HoneybeesActivity onSpeak={onSpeak} onComplete={handleDone} />;
      break;
    case 'c1-sci-surroundings':
      content = <SensesActivity onSpeak={onSpeak} onComplete={handleDone} />;
      break;
    case 'c1-soc-home':
      content = <HelpersActivity onSpeak={onSpeak} onComplete={handleDone} />;
      break;
    case 'c1-scert-ict':
      content = <KalipettiDeskActivity onSpeak={onSpeak} onComplete={handleDone} />;
      break;
    case 'c1-mal-akshara':
      content = <MalayalamVowelsActivity onSpeak={onSpeak} onComplete={handleDone} />;
      break;
    case 'c1-hin-swar':
      content = <HindiBlenderActivity onSpeak={onSpeak} onComplete={handleDone} />;
      break;
    case 'c1-scert-arabic':
      content = <ArabicCardsActivity onSpeak={onSpeak} onComplete={handleDone} />;
      break;
    case 'c2-math-placevalue':
      content = (
        <div className="space-y-5">
          <PlaceValueBundleGame onSpeak={onSpeak} onComplete={handleDone} />
          <UniversalChapterPlayArena chapter={chapter} onSpeak={onSpeak} onComplete={handleDone} />
        </div>
      );
      break;
    case 'c3-math-hundreds':
      content = (
        <div className="space-y-5">
          <PlaceValueBundleGame isHundreds onSpeak={onSpeak} onComplete={handleDone} />
          <UniversalChapterPlayArena chapter={chapter} onSpeak={onSpeak} onComplete={handleDone} />
        </div>
      );
      break;
    case 'c3-math-fairshare':
    case 'math-fractions':
      content = (
        <div className="space-y-5">
          <FairShareInteractiveGame onSpeak={onSpeak} onComplete={handleDone} />
          <UniversalChapterPlayArena chapter={chapter} onSpeak={onSpeak} onComplete={handleDone} />
        </div>
      );
      break;
    default:
      content = <UniversalChapterPlayArena chapter={chapter} onSpeak={onSpeak} onComplete={handleDone} />;
      break;
  }

  return (
    <div className="rounded-2xl border-2 border-indigo-200/80 dark:border-indigo-900/70 bg-white dark:bg-[#151C30] p-4 sm:p-5 space-y-3 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
          <Sparkles className="h-4 w-4" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Class {chapter.grade} Play &amp; Learn · {chapter.title}
          </span>
        </div>
        {earnedStar && (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-300">
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
            Play &amp; Learn Star Earned!
          </span>
        )}
      </div>
      {content}
    </div>
  );
};
