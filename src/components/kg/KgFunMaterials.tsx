import React, { useMemo, useState } from 'react';
import { Music, Play, RotateCcw, Sparkles, Star } from 'lucide-react';
import { audioGuide } from '../../services/audioGuideService';
import { soundEffects } from '../../services/soundEffectsService';
import { GuidedDrawingCanvas } from '../class1/GuidedDrawingCanvas';
import { PipMascot } from '../kids/PipMascot';

interface KgFunMaterialsProps {
  studentId: string;
  onEarnStar: (count?: number) => void;
  onSaveArt?: (dataUrl: string) => void;
}

type FunMode = 'music' | 'bubbles' | 'draw' | 'memory';

const XYLOPHONE_KEYS = [
  { label: 'Do', freq: 261.63, color: 'bg-rose-400 border-rose-500 shadow-[0_5px_0_#E11D48] h-48 sm:h-56' },
  { label: 'Re', freq: 293.66, color: 'bg-orange-400 border-orange-500 shadow-[0_5px_0_#EA580C] h-44 sm:h-52' },
  { label: 'Mi', freq: 329.63, color: 'bg-amber-400 border-amber-500 shadow-[0_5px_0_#D97706] h-40 sm:h-48' },
  { label: 'Fa', freq: 349.23, color: 'bg-emerald-400 border-emerald-500 shadow-[0_5px_0_#059669] h-36 sm:h-44' },
  { label: 'So', freq: 392.0, color: 'bg-sky-400 border-sky-500 shadow-[0_5px_0_#0284C7] h-32 sm:h-40' },
  { label: 'La', freq: 440.0, color: 'bg-indigo-400 border-indigo-500 shadow-[0_5px_0_#4F46E5] h-28 sm:h-36' },
  { label: 'Ti', freq: 493.88, color: 'bg-violet-400 border-violet-500 shadow-[0_5px_0_#7C3AED] h-26 sm:h-32' },
  { label: 'Do!', freq: 523.25, color: 'bg-pink-400 border-pink-500 shadow-[0_5px_0_#DB2777] h-24 sm:h-28' },
];

const TWINKLE_SEQ = [0, 0, 4, 4, 5, 5, 4, -1, 3, 3, 2, 2, 1, 1, 0];

const BUBBLE_COLORS = [
  'from-sky-200 to-sky-400 border-sky-300',
  'from-pink-200 to-pink-400 border-pink-300',
  'from-amber-200 to-amber-400 border-amber-300',
  'from-emerald-200 to-emerald-400 border-emerald-300',
  'from-violet-200 to-violet-400 border-violet-300',
];

const MEMORY_EMOJIS = ['🐱', '🐘', '🥭'];

export const KgFunMaterials: React.FC<KgFunMaterialsProps> = ({
  studentId,
  onEarnStar,
  onSaveArt,
}) => {
  const [mode, setMode] = useState<FunMode>('music');
  const [activeKey, setActiveKey] = useState<number | null>(null);
  const [drumHit, setDrumHit] = useState(false);

  // Bubble Pop state
  const [poppedCount, setPoppedCount] = useState(0);
  const [bubbles, setBubbles] = useState(() =>
    Array.from({ length: 10 }, (_, i) => ({
      id: i,
      left: 8 + (i % 5) * 18,
      top: 12 + Math.floor(i / 5) * 42,
      size: 62 + (i % 3) * 16,
      color: BUBBLE_COLORS[i % BUBBLE_COLORS.length],
      popped: false,
    })),
  );

  // Memory Flip state
  const initialDeck = useMemo(
    () =>
      [...MEMORY_EMOJIS, ...MEMORY_EMOJIS]
        .map((emoji, idx) => ({ id: `${emoji}-${idx}`, emoji, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort)
        .map(({ id, emoji }) => ({ id, emoji })),
    [],
  );
  const [deck, setDeck] = useState(initialDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);

  const pressKey = (idx: number) => {
    setActiveKey(idx);
    soundEffects.playNote(XYLOPHONE_KEYS[idx].freq);
    window.setTimeout(() => setActiveKey((curr) => (curr === idx ? null : curr)), 200);
  };

  const playTwinkle = () => {
    TWINKLE_SEQ.forEach((noteIdx, step) => {
      window.setTimeout(() => {
        if (noteIdx >= 0) pressKey(noteIdx);
      }, step * 320);
    });
  };

  const popBubble = (id: number) => {
    soundEffects.playPop();
    setBubbles((prev) => prev.map((b) => (b.id === id ? { ...b, popped: true } : b)));
    const nextCount = poppedCount + 1;
    setPoppedCount(nextCount);
    audioGuide.unlock();
    audioGuide.speak(String(nextCount), 'en-IN', { id: 'kg-bubble-count', unmute: true });
    if (nextCount % 5 === 0) {
      soundEffects.playCorrect();
      onEarnStar(1);
    }
  };

  const refillBubbles = () => {
    soundEffects.playFlip();
    setBubbles((prev) => prev.map((b) => ({ ...b, popped: false })));
  };

  const handleFlipCard = (idx: number) => {
    if (flipped.length === 2 || flipped.includes(idx) || matched.includes(idx)) return;
    soundEffects.playFlip();
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length === 2) {
      const [a, b] = next;
      if (deck[a].emoji === deck[b].emoji) {
        soundEffects.playCorrect();
        const nextMatched = [...matched, a, b];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === deck.length) {
          soundEffects.playFanfare();
          onEarnStar(2);
          audioGuide.speak('Yay! You matched all pairs!', 'en-IN', { id: 'kg-mem-win', unmute: true });
        }
      } else {
        window.setTimeout(() => setFlipped([]), 800);
      }
    }
  };

  const resetMemory = () => {
    soundEffects.playFlip();
    setDeck(
      [...MEMORY_EMOJIS, ...MEMORY_EMOJIS]
        .map((emoji, idx) => ({ id: `${emoji}-${idx}-${Date.now()}`, emoji, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort)
        .map(({ id, emoji }) => ({ id, emoji })),
    );
    setFlipped([]);
    setMatched([]);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* 4 Big Fun Toy Switchers */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[
          { id: 'music' as FunMode, label: 'Music Toy', emoji: '🎶' },
          { id: 'bubbles' as FunMode, label: 'Bubble Pop', emoji: '🫧' },
          { id: 'draw' as FunMode, label: 'Crayon Art', emoji: '🖍️' },
          { id: 'memory' as FunMode, label: 'Match Pairs', emoji: '🃏' },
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
                  ? 'bg-pink-500 border-pink-600 text-white shadow-[0_4px_0_#BE185D]'
                  : 'bg-white dark:bg-[#1A233A] border-[#E8E2D5] dark:border-slate-700 text-slate-800 dark:text-slate-100 shadow-[0_3px_0_#E5DEC9] dark:shadow-[0_3px_0_#0B1120]'
              }`}
            >
              <span className="text-xl" aria-hidden="true">{item.emoji}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TOY 1: RAINBOW XYLOPHONE & DRUM */}
      {mode === 'music' && (
        <div className="kid-card p-5 sm:p-7 space-y-6 bg-gradient-to-b from-amber-50/70 to-[#FFFDF7] dark:from-slate-900 dark:to-[#1A233A]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <PipMascot size="sm" message="Tap the rainbow bars to make happy music!" />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={playTwinkle}
                className="kid-press min-h-[48px] px-5 rounded-2xl bg-sky-500 text-white font-display font-bold text-sm inline-flex items-center gap-2 shadow-[0_3px_0_#0284C7] cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" /> Play Twinkle
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEffects.playDrum();
                  setDrumHit(true);
                  window.setTimeout(() => setDrumHit(false), 180);
                }}
                className={`kid-press min-h-[48px] px-5 rounded-2xl bg-amber-400 text-amber-950 font-display font-bold text-sm inline-flex items-center gap-2 shadow-[0_3px_0_#D97706] cursor-pointer transition-transform ${
                  drumHit ? 'scale-110' : ''
                }`}
              >
                <Music className="h-4 w-4" /> Boom Drum!
              </button>
            </div>
          </div>

          <div className="grid grid-cols-8 gap-1.5 sm:gap-3 items-end pt-2">
            {XYLOPHONE_KEYS.map((k, idx) => (
              <button
                key={k.label}
                type="button"
                onClick={() => pressKey(idx)}
                className={`kid-press rounded-2xl border-2 text-white font-display font-bold text-xs sm:text-base flex flex-col items-center justify-end pb-3 cursor-pointer transition-transform ${k.color} ${
                  activeKey === idx ? 'scale-95 brightness-110' : ''
                }`}
              >
                <span className="h-3 w-3 rounded-full bg-white/70 mb-auto mt-3" />
                <span>{k.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TOY 2: BUBBLE POP GARDEN */}
      {mode === 'bubbles' && (
        <div className="kid-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <PipMascot
              size="sm"
              message={`Pop the shiny bubbles! Popped: ${poppedCount}`}
            />
            <button
              type="button"
              onClick={refillBubbles}
              className="kid-press min-h-[48px] px-5 rounded-2xl bg-sky-500 text-white font-display font-bold text-sm inline-flex items-center gap-1.5 shadow-[0_3px_0_#0284C7] cursor-pointer"
            >
              <Sparkles className="h-4 w-4" /> More Bubbles!
            </button>
          </div>

          <div className="relative h-[340px] sm:h-[380px] rounded-3xl overflow-hidden bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-100 dark:from-slate-800 dark:via-sky-950/70 dark:to-emerald-950/50 border-2 border-sky-200 dark:border-slate-700">
            {bubbles.map((b) =>
              b.popped ? null : (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => popBubble(b.id)}
                  aria-label="Pop bubble"
                  className={`absolute rounded-full bg-gradient-to-br ${b.color} border-2 shadow-lg cursor-pointer hover:scale-110 active:scale-75 transition-transform flex items-start justify-start p-3`}
                  style={{
                    left: `${b.left}%`,
                    top: `${b.top}%`,
                    width: `${b.size}px`,
                    height: `${b.size}px`,
                  }}
                >
                  <span className="h-3 w-3 rounded-full bg-white/80" />
                </button>
              ),
            )}
            {bubbles.every((b) => b.popped) && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-center p-4">
                <div className="font-display text-3xl font-bold text-sky-900 dark:text-sky-100 flex items-center gap-2">
                  <Star className="h-8 w-8 fill-amber-400 text-amber-500" />
                  All Popped!
                </div>
                <button
                  type="button"
                  onClick={refillBubbles}
                  className="kid-press min-h-[56px] px-7 rounded-2xl bg-pink-500 text-white font-display font-bold text-lg shadow-[0_4px_0_#BE185D] cursor-pointer"
                >
                  Blow More Bubbles!
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TOY 3: CRAYON & STICKER ART PAD */}
      {mode === 'draw' && (
        <div className="kid-card p-3 sm:p-5">
          <GuidedDrawingCanvas
            chapterId={`kg-art-${studentId}`}
            chapterTitle="My KG Art Pad"
            traceText="A"
            drawingPrompt="Color a bright happy picture with crayons and stamps!"
            coloringTemplate="butterfly"
            dir="ltr"
            onSaveToGallery={(url) => {
              soundEffects.playFanfare();
              onEarnStar(2);
              onSaveArt?.(url);
            }}
          />
        </div>
      )}

      {/* TOY 4: GENTLE TODDLER MEMORY PAIRS */}
      {mode === 'memory' && (
        <div className="kid-card p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <PipMascot
              size="sm"
              message={
                matched.length === deck.length
                  ? 'Yay! You matched every friend!'
                  : 'Flip two cards to find the twins!'
              }
            />
            <button
              type="button"
              onClick={resetMemory}
              className="kid-press min-h-[48px] px-4 rounded-2xl bg-amber-400 text-amber-950 font-display font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" /> Mix Again
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-md mx-auto">
            {deck.map((card, idx) => {
              const show = flipped.includes(idx) || matched.includes(idx);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handleFlipCard(idx)}
                  className={`kid-press aspect-square rounded-3xl border-2 flex items-center justify-center text-5xl sm:text-6xl cursor-pointer transition-all ${
                    show
                      ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 shadow-[0_4px_0_#F59E0B]'
                      : 'bg-sky-500 border-sky-600 text-white shadow-[0_4px_0_#0284C7]'
                  }`}
                >
                  {show ? card.emoji : '⭐'}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
