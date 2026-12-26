import React, { useEffect, useMemo, useState } from 'react';
import { Bell, Music, Play, RotateCcw, Sparkles, Star, Wind } from 'lucide-react';
import { STORYBOOK_ASSETS } from '../../data/storybookAssets';
import { audioGuide } from '../../services/audioGuideService';
import { soundEffects } from '../../services/soundEffectsService';
import { GuidedDrawingCanvas } from '../class1/GuidedDrawingCanvas';
import { PipMascot } from '../kids/PipMascot';

interface KgFunMaterialsProps {
  studentId: string;
  onEarnStar: (count?: number) => void;
  onSaveArt?: (dataUrl: string) => void;
}

type FunMode = 'music' | 'bubbles' | 'draw' | 'memory' | 'giggle' | 'dress' | 'moods';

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

const SONGS = {
  twinkle: [0, 0, 4, 4, 5, 5, 4, -1, 3, 3, 2, 2, 1, 1, 0],
  mary: [2, 1, 0, 1, 2, 2, 2, -1, 1, 1, 1, -1, 2, 4, 4],
  buns: [2, 1, 0, -1, 2, 1, 0, -1, 0, 0, 0, 0, 1, 1, 1, 1, 2, 1, 0],
};

const BUBBLE_COLORS = [
  'from-sky-200 to-sky-400 border-sky-300',
  'from-pink-200 to-pink-400 border-pink-300',
  'from-amber-200 to-amber-400 border-amber-300',
  'from-emerald-200 to-emerald-400 border-emerald-300',
  'from-violet-200 to-violet-400 border-violet-300',
];

const MEMORY_SETS = {
  easy: ['🐱', '🐘', '🥭'],
  medium: ['🐱', '🐘', '🥭', '🌈'],
  hard: ['🐱', '🐘', '🥭', '🌈', '⭐', '🦋'],
};

const DRAW_TEMPLATES: { id: 'butterfly' | 'flower' | 'fish' | 'elephant' | 'train' | 'peacock'; label: string; emoji: string }[] = [
  { id: 'butterfly', label: 'Butterfly', emoji: '🦋' },
  { id: 'flower', label: 'Flower', emoji: '🌸' },
  { id: 'fish', label: 'Fish', emoji: '🐟' },
  { id: 'elephant', label: 'Elephant', emoji: '🐘' },
  { id: 'train', label: 'Train', emoji: '🚂' },
  { id: 'peacock', label: 'Peacock', emoji: '🦚' },
];

const GIGGLE_CRITTERS = ['🐰', '🐸', '🐥', '🐱', '⭐'];

const PIP_HATS = ['', '👑', '🎓', '🎩', '🌸', '🎀'];
const PIP_PROPS = ['', '🎈', '🎸', '🍦', '⭐', '🌈'];
const PIP_BGS = [
  'from-sky-100 to-emerald-100 dark:from-sky-950/60 dark:to-emerald-950/50',
  'from-amber-100 to-pink-100 dark:from-amber-950/60 dark:to-pink-950/50',
  'from-violet-100 to-indigo-100 dark:from-violet-950/60 dark:to-indigo-950/50',
  'from-rose-100 to-orange-100 dark:from-rose-950/60 dark:to-orange-950/50',
];

const MOOD_CARDS = [
  { id: 'happy', label: 'Happy', emoji: '😊', tip: 'Smile big and jump with joy!', bg: 'bg-amber-100 border-amber-300 dark:bg-amber-950/60 dark:border-amber-700' },
  { id: 'silly', label: 'Silly', emoji: '😜', tip: 'Wiggle your nose and giggle!', bg: 'bg-pink-100 border-pink-300 dark:bg-pink-950/60 dark:border-pink-700' },
  { id: 'sleepy', label: 'Sleepy', emoji: '😴', tip: 'Big cozy yawn and gentle hug.', bg: 'bg-indigo-100 border-indigo-300 dark:bg-indigo-950/60 dark:border-indigo-700' },
  { id: 'proud', label: 'Proud', emoji: '🤩', tip: 'Hands on hips — you did great!', bg: 'bg-emerald-100 border-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-700' },
  { id: 'calm', label: 'Calm', emoji: '😌', tip: 'Breathe in slow like smelling a flower.', bg: 'bg-sky-100 border-sky-300 dark:bg-sky-950/60 dark:border-sky-700' },
  { id: 'brave', label: 'Brave', emoji: '🦁', tip: 'Stand tall and roar gently!', bg: 'bg-orange-100 border-orange-300 dark:bg-orange-950/60 dark:border-orange-700' },
];

export const KgFunMaterials: React.FC<KgFunMaterialsProps> = ({
  studentId,
  onEarnStar,
  onSaveArt,
}) => {
  const [mode, setMode] = useState<FunMode>('music');
  const [activeKey, setActiveKey] = useState<number | null>(null);
  const [drumHit, setDrumHit] = useState(false);
  const [drawTemplate, setDrawTemplate] = useState<'butterfly' | 'flower' | 'fish' | 'elephant' | 'train' | 'peacock'>('butterfly');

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
  const [memLevel, setMemLevel] = useState<'easy' | 'medium' | 'hard'>('easy');
  const makeDeck = (lvl: 'easy' | 'medium' | 'hard') => {
    const emojis = MEMORY_SETS[lvl];
    return [...emojis, ...emojis]
      .map((emoji, idx) => ({ id: `${emoji}-${idx}-${Math.random()}`, emoji, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ id, emoji }) => ({ id, emoji }));
  };
  const initialDeck = useMemo(() => makeDeck('easy'), []);
  const [deck, setDeck] = useState(initialDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);

  // Whack-a-Giggle state
  const [giggleHole, setGiggleHole] = useState(2);
  const [giggleEmoji, setGiggleEmoji] = useState('🐰');
  const [giggleScore, setGiggleScore] = useState(0);

  // Dress Pip state
  const [hatIdx, setHatIdx] = useState(1);
  const [propIdx, setPropIdx] = useState(1);
  const [bgIdx, setBgIdx] = useState(0);

  // Calm Breathing Balloon state
  const [breathing, setBreathing] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'in' | 'out'>('in');

  useEffect(() => {
    if (!breathing || mode !== 'moods') return;
    const id = window.setInterval(() => {
      setBreathPhase((p) => (p === 'in' ? 'out' : 'in'));
    }, 3200);
    return () => window.clearInterval(id);
  }, [breathing, mode]);

  // Move giggle critter gently every 1.7s
  useEffect(() => {
    if (mode !== 'giggle') return;
    const id = window.setInterval(() => {
      setGiggleHole(Math.floor(Math.random() * 9));
      setGiggleEmoji(GIGGLE_CRITTERS[Math.floor(Math.random() * GIGGLE_CRITTERS.length)]);
    }, 1700);
    return () => window.clearInterval(id);
  }, [mode]);

  const pressKey = (idx: number) => {
    setActiveKey(idx);
    soundEffects.playNote(XYLOPHONE_KEYS[idx].freq);
    window.setTimeout(() => setActiveKey((curr) => (curr === idx ? null : curr)), 200);
  };

  const playSong = (songKey: keyof typeof SONGS) => {
    SONGS[songKey].forEach((noteIdx, step) => {
      window.setTimeout(() => {
        if (noteIdx >= 0) pressKey(noteIdx);
      }, step * 310);
    });
  };

  const popBubble = (id: number) => {
    soundEffects.playPop();
    setBubbles((prev) => prev.map((b) => (b.id === id ? { ...b, popped: true } : b)));
    const nextCount = poppedCount + 1;
    setPoppedCount(nextCount);
    audioGuide.unlock();
    if (nextCount <= 10) {
      audioGuide.speak(String(nextCount), 'en-IN', { id: `kg-num-${nextCount}`, unmute: true });
    }
    if (nextCount % 5 === 0) {
      soundEffects.playApplause();
      onEarnStar(1);
      window.setTimeout(() => audioGuide.playPraise('en-IN'), 450);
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
        soundEffects.playSparkle();
        const nextMatched = [...matched, a, b];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === deck.length) {
          soundEffects.playApplause();
          onEarnStar(2);
          audioGuide.speak('Yay! You matched all pairs!', 'en-IN', { id: 'kg-praise-mem', unmute: true });
        }
      } else {
        window.setTimeout(() => setFlipped([]), 800);
      }
    }
  };

  const resetMemory = (lvl: 'easy' | 'medium' | 'hard' = memLevel) => {
    soundEffects.playFlip();
    setMemLevel(lvl);
    setDeck(makeDeck(lvl));
    setFlipped([]);
    setMatched([]);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* 7 Big Fun Toy Switchers */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {[
          { id: 'music' as FunMode, label: 'Music Band', emoji: '🎶' },
          { id: 'bubbles' as FunMode, label: 'Bubble Pop', emoji: '🫧' },
          { id: 'draw' as FunMode, label: 'Crayon Art', emoji: '🖍️' },
          { id: 'memory' as FunMode, label: 'Match Pairs', emoji: '🃏' },
          { id: 'giggle' as FunMode, label: 'Pop-Up Game', emoji: '🐰' },
          { id: 'dress' as FunMode, label: 'Dress Pip', emoji: '👑' },
          { id: 'moods' as FunMode, label: 'Moods & Calm', emoji: '😊' },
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
              className={`kid-press min-h-[56px] rounded-2xl border-2 px-2 py-2 flex items-center justify-center gap-1.5 font-display font-bold text-xs sm:text-sm cursor-pointer ${
                active
                  ? 'bg-pink-500 border-pink-600 text-white shadow-[0_4px_0_#BE185D]'
                  : 'bg-white dark:bg-[#1A233A] border-[#E8E2D5] dark:border-slate-700 text-slate-800 dark:text-slate-100 shadow-[0_3px_0_#E5DEC9] dark:shadow-[0_3px_0_#0B1120]'
              }`}
            >
              <span className="text-lg" aria-hidden="true">{item.emoji}</span>
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TOY 1: RAINBOW XYLOPHONE & BAND */}
      {mode === 'music' && (
        <div className="kid-card p-5 sm:p-7 space-y-6 bg-gradient-to-b from-amber-50/70 to-[#FFFDF7] dark:from-slate-900 dark:to-[#1A233A]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <PipMascot size="sm" message="Play the rainbow bars or tap the band!" />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => playSong('twinkle')}
                className="kid-press min-h-[44px] px-4 rounded-2xl bg-sky-500 text-white font-display font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-[0_3px_0_#0284C7] cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" /> Twinkle
              </button>
              <button
                type="button"
                onClick={() => playSong('mary')}
                className="kid-press min-h-[44px] px-4 rounded-2xl bg-emerald-500 text-white font-display font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-[0_3px_0_#047857] cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" /> Mary Lamb
              </button>
              <button
                type="button"
                onClick={() => playSong('buns')}
                className="kid-press min-h-[44px] px-4 rounded-2xl bg-violet-500 text-white font-display font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-[0_3px_0_#6D28D9] cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" /> Hot Buns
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

          {/* 3 Mini Percussion Instruments */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                soundEffects.playDrum();
                setDrumHit(true);
                window.setTimeout(() => setDrumHit(false), 180);
              }}
              className={`kid-press min-h-[68px] rounded-2xl bg-amber-400 text-amber-950 font-display font-bold text-sm sm:text-base shadow-[0_4px_0_#D97706] inline-flex items-center justify-center gap-2 cursor-pointer transition-transform ${
                drumHit ? 'scale-105' : ''
              }`}
            >
              <Music className="h-5 w-5" /> Boom Drum!
            </button>
            <button
              type="button"
              onClick={() => soundEffects.playBell()}
              className="kid-press min-h-[68px] rounded-2xl bg-yellow-300 text-yellow-950 font-display font-bold text-sm sm:text-base shadow-[0_4px_0_#CA8A04] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Bell className="h-5 w-5" /> Ding Bell!
            </button>
            <button
              type="button"
              onClick={() => soundEffects.playShaker()}
              className="kid-press min-h-[68px] rounded-2xl bg-pink-400 text-white font-display font-bold text-sm sm:text-base shadow-[0_4px_0_#BE185D] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="h-5 w-5" /> Chiki Shaker!
            </button>
          </div>
        </div>
      )}

      {/* TOY 2: BUBBLE POP GARDEN */}
      {mode === 'bubbles' && (
        <div className="kid-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <PipMascot size="sm" message={`Pop the shiny bubbles! Popped: ${poppedCount}`} />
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

      {/* TOY 3: CRAYON & STICKER ART PAD (4 Templates!) */}
      {mode === 'draw' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {DRAW_TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  soundEffects.playTap();
                  setDrawTemplate(t.id);
                }}
                className={`kid-press min-h-[44px] px-4 rounded-2xl border-2 font-display font-bold text-sm cursor-pointer ${
                  drawTemplate === t.id
                    ? 'bg-emerald-500 border-emerald-600 text-white'
                    : 'bg-white dark:bg-[#1A233A] border-[#E8E2D5] dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {t.emoji} {t.label}
              </button>
            ))}
          </div>
          <div className="kid-card p-3 sm:p-5">
            <GuidedDrawingCanvas
              key={drawTemplate}
              chapterId={`kg-art-${studentId}-${drawTemplate}`}
              chapterTitle={`My KG ${drawTemplate} Art`}
              traceText="A"
              drawingPrompt="Color a bright happy picture with crayons and stamps!"
              coloringTemplate={drawTemplate}
              dir="ltr"
              onSaveToGallery={(url) => {
                soundEffects.playFanfare();
                onEarnStar(2);
                onSaveArt?.(url);
              }}
            />
          </div>
        </div>
      )}

      {/* TOY 4: MEMORY PAIRS (Easy / Medium / Hard) */}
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
            <div className="flex flex-wrap gap-2">
              {(['easy', 'medium', 'hard'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => resetMemory(lvl)}
                  className={`kid-press min-h-[44px] px-3.5 rounded-xl border-2 font-display font-bold text-xs capitalize cursor-pointer ${
                    memLevel === lvl
                      ? 'bg-sky-500 border-sky-600 text-white'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {lvl}
                </button>
              ))}
              <button
                type="button"
                onClick={() => resetMemory(memLevel)}
                className="kid-press min-h-[44px] px-4 rounded-xl bg-amber-400 text-amber-950 font-display font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Mix
              </button>
            </div>
          </div>

          <div
            className={`grid gap-3 sm:gap-4 mx-auto ${
              memLevel === 'easy' ? 'grid-cols-3 max-w-md' : 'grid-cols-4 max-w-lg'
            }`}
          >
            {deck.map((card, idx) => {
              const show = flipped.includes(idx) || matched.includes(idx);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handleFlipCard(idx)}
                  className={`kid-press aspect-square rounded-3xl border-2 flex items-center justify-center text-4xl sm:text-5xl cursor-pointer transition-all ${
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

      {/* TOY 5: POP-UP GIGGLE GAME (Gentle Whack-a-Giggle!) */}
      {mode === 'giggle' && (
        <div className="kid-card p-5 sm:p-7 space-y-5 bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-700">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <PipMascot size="sm" message={`Gently tap the smiling friend! Caught: ${giggleScore}`} />
            <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-amber-100 dark:bg-amber-950/70 border-2 border-amber-300 font-display font-bold text-lg text-amber-950 dark:text-amber-200 tabular-nums">
              <Star className="h-5 w-5 fill-amber-500 text-amber-500" /> {giggleScore}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-md mx-auto">
            {Array.from({ length: 9 }).map((_, idx) => {
              const active = idx === giggleHole;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (active) {
                      soundEffects.playGiggle();
                      const next = giggleScore + 1;
                      setGiggleScore(next);
                      setGiggleHole((h) => (h + 1 + Math.floor(Math.random() * 5)) % 9);
                      setGiggleEmoji(GIGGLE_CRITTERS[Math.floor(Math.random() * GIGGLE_CRITTERS.length)]);
                      if (next % 4 === 0) {
                        soundEffects.playApplause();
                        onEarnStar(1);
                        audioGuide.playPraise('en-IN');
                      }
                    } else {
                      soundEffects.playBoing();
                    }
                  }}
                  className={`kid-press aspect-square rounded-3xl border-3 flex items-center justify-center cursor-pointer transition-all ${
                    active
                      ? 'bg-white dark:bg-[#1E2942] border-emerald-400 shadow-[0_5px_0_#34D399] scale-105'
                      : 'bg-emerald-200/70 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800'
                  }`}
                >
                  {active ? (
                    <span className="text-5xl sm:text-6xl animate-bounce" aria-label="Smiling friend">
                      {giggleEmoji}
                    </span>
                  ) : (
                    <span className="text-2xl opacity-40" aria-hidden="true">🌿</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TOY 6: DRESS UP PIP THE OWL */}
      {mode === 'dress' && (
        <div className="kid-card p-5 sm:p-7 space-y-6">
          <div className={`relative rounded-3xl border-2 border-white dark:border-slate-700 bg-gradient-to-br ${PIP_BGS[bgIdx]} p-8 flex flex-col items-center justify-center gap-3 overflow-hidden`}>
            <div className="relative h-44 w-44 sm:h-52 sm:w-52">
              <img
                src={STORYBOOK_ASSETS.mascotPipOwl}
                alt="Pip the Owl"
                className="h-full w-full rounded-full object-cover border-4 border-white shadow-xl"
              />
              {PIP_HATS[hatIdx] && (
                <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-6xl drop-shadow-md" aria-hidden="true">
                  {PIP_HATS[hatIdx]}
                </span>
              )}
              {PIP_PROPS[propIdx] && (
                <span className="absolute -right-5 bottom-4 text-5xl drop-shadow-md" aria-hidden="true">
                  {PIP_PROPS[propIdx]}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                soundEffects.playSparkle();
                soundEffects.playGiggle();
                onEarnStar(1);
                audioGuide.speak('Wow! Pip looks so cute and happy!', 'en-IN', { id: 'kg-praise-dress', unmute: true });
              }}
              className="kid-press mt-2 min-h-[48px] px-6 rounded-2xl bg-pink-500 text-white font-display font-bold text-base shadow-[0_3px_0_#BE185D] cursor-pointer"
            >
              Yay! So Cute!
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <div className="font-display text-sm font-bold text-slate-700 dark:text-slate-200">Pick a Hat</div>
              <div className="flex flex-wrap gap-2">
                {PIP_HATS.map((hat, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => { soundEffects.playTap(); setHatIdx(i); }}
                    className={`kid-press h-12 w-12 rounded-2xl border-2 text-2xl flex items-center justify-center cursor-pointer ${
                      hatIdx === i ? 'bg-amber-200 border-amber-500' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {hat || '✖️'}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <div className="font-display text-sm font-bold text-slate-700 dark:text-slate-200">Pick a Toy</div>
              <div className="flex flex-wrap gap-2">
                {PIP_PROPS.map((prop, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => { soundEffects.playTap(); setPropIdx(i); }}
                    className={`kid-press h-12 w-12 rounded-2xl border-2 text-2xl flex items-center justify-center cursor-pointer ${
                      propIdx === i ? 'bg-pink-200 border-pink-500' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {prop || '✖️'}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <div className="font-display text-sm font-bold text-slate-700 dark:text-slate-200">Pick Room Color</div>
              <div className="flex flex-wrap gap-2">
                {PIP_BGS.map((bg, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => { soundEffects.playTap(); setBgIdx(i); }}
                    className={`kid-press h-12 w-12 rounded-2xl border-2 bg-gradient-to-br ${bg} cursor-pointer ${
                      bgIdx === i ? 'border-sky-500 scale-105' : 'border-slate-200 dark:border-slate-700'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOY 7: EMOTION MIRROR & CALM BALLOON BREATHING */}
      {mode === 'moods' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            {MOOD_CARDS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  soundEffects.playBell();
                  audioGuide.unlock();
                  audioGuide.speak(`${m.label}! ${m.tip}`, 'en-IN', { id: `kg-mood-${m.id}`, unmute: true });
                }}
                className={`kid-press rounded-3xl border-2 p-5 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer min-h-[160px] ${m.bg}`}
              >
                <span className="text-6xl" aria-hidden="true">{m.emoji}</span>
                <span className="font-display text-xl font-bold text-slate-900 dark:text-white">{m.label}</span>
                <span className="text-xs font-medium text-slate-700 dark:text-slate-200">{m.tip}</span>
              </button>
            ))}
          </div>

          <div className="kid-card p-6 sm:p-8 flex flex-col items-center text-center gap-5 bg-sky-50/70 dark:bg-sky-950/30 border-sky-300 dark:border-sky-700">
            <div className="flex items-center gap-2 font-display text-2xl font-bold text-sky-900 dark:text-sky-100">
              <Wind className="h-6 w-6 text-sky-500" />
              Calm Balloon Breathing
            </div>
            <div className="h-44 flex items-center justify-center">
              <div
                className={`rounded-full bg-gradient-to-br from-sky-300 to-cyan-500 border-4 border-white shadow-xl flex items-center justify-center font-display font-bold text-white transition-all duration-[3000ms] ease-in-out ${
                  breathing && breathPhase === 'in' ? 'h-40 w-40 text-xl' : 'h-24 w-24 text-sm'
                }`}
              >
                {breathing ? (breathPhase === 'in' ? 'Breathe In…' : 'Blow Out…') : 'Ready!'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEffects.playFlip();
                setBreathing((b) => !b);
                setBreathPhase('in');
              }}
              className="kid-press min-h-[52px] px-7 rounded-2xl bg-sky-500 text-white font-display font-bold text-base shadow-[0_4px_0_#0284C7] cursor-pointer"
            >
              {breathing ? 'Stop Breathing Game' : 'Start Calm Breathing'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
