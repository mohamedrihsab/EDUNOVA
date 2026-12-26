import React, { useMemo, useState } from 'react';
import { Music, Sparkles, Star, Volume2 } from 'lucide-react';
import {
  KG_ENGLISH_ALPHABET,
  KG_ENGLISH_RHYMES,
  KG_ENGLISH_WORDS,
} from '../../data/kgCurriculum';
import { audioGuide } from '../../services/audioGuideService';
import { soundEffects } from '../../services/soundEffectsService';
import { KidAudioStrip } from '../kids/KidAudioStrip';
import { PipMascot } from '../kids/PipMascot';

interface KgEnglishCornerProps {
  onEarnStar: (count?: number) => void;
}

type EngMode = 'abc' | 'words' | 'rhymes';

export const KgEnglishCorner: React.FC<KgEnglishCornerProps> = ({ onEarnStar }) => {
  const [mode, setMode] = useState<EngMode>('abc');
  const [selectedLetter, setSelectedLetter] = useState(KG_ENGLISH_ALPHABET[0]);
  const [findTarget, setFindTarget] = useState(() => KG_ENGLISH_ALPHABET[Math.floor(Math.random() * 8)]);
  const [findFeedback, setFindFeedback] = useState<string | null>(null);
  const [wordGroup, setWordGroup] = useState<string>('Animals');
  const [rhymeIdx, setRhymeIdx] = useState(0);
  const [claps, setClaps] = useState(0);

  const findOptions = useMemo(() => {
    const others = KG_ENGLISH_ALPHABET.filter((c) => c.letter !== findTarget.letter);
    const shuffled = [...others].sort(() => Math.random() - 0.5).slice(0, 2);
    return [...shuffled, findTarget].sort((a, b) => a.letter.localeCompare(b.letter));
  }, [findTarget]);

  const wordGroups = ['Animals', 'Fruits', 'Magic Words'];
  const visibleWords = KG_ENGLISH_WORDS.filter((w) => w.group === wordGroup);
  const activeRhyme = KG_ENGLISH_RHYMES[rhymeIdx];

  const tapLetter = (card: typeof KG_ENGLISH_ALPHABET[number]) => {
    soundEffects.playTap();
    setSelectedLetter(card);
    audioGuide.unlock();
    audioGuide.speak(card.spoken, 'en-IN', { id: `kg-en-${card.letter}`, unmute: true });
  };

  const handleFindGuess = (letter: string) => {
    if (letter === findTarget.letter) {
      soundEffects.playCorrect();
      onEarnStar(1);
      setFindFeedback(`Yay! ${findTarget.letter} is for ${findTarget.word}!`);
      audioGuide.speak(`Yay! ${findTarget.letter} for ${findTarget.word}!`, 'en-IN', {
        id: 'kg-en-find',
        unmute: true,
      });
      window.setTimeout(() => {
        setFindTarget(KG_ENGLISH_ALPHABET[Math.floor(Math.random() * KG_ENGLISH_ALPHABET.length)]);
        setFindFeedback(null);
      }, 1400);
    } else {
      soundEffects.playTryAgain();
      setFindFeedback(`Oops! Try finding ${findTarget.letter} for ${findTarget.word}!`);
      audioGuide.speak(`Try again! Find ${findTarget.letter} for ${findTarget.word}!`, 'en-IN', {
        id: 'kg-en-find',
        unmute: true,
      });
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* 3 Big Play Buttons */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {[
          { id: 'abc' as EngMode, label: 'A–Z Sounds', emoji: '🔤' },
          { id: 'words' as EngMode, label: 'First Words', emoji: '🐶' },
          { id: 'rhymes' as EngMode, label: 'Rhymes', emoji: '🎵' },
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
              className={`kid-press min-h-[60px] rounded-2xl border-2 px-3 py-2 flex flex-col sm:flex-row items-center justify-center gap-1.5 font-display font-bold text-sm sm:text-base cursor-pointer ${
                active
                  ? 'bg-emerald-500 border-emerald-600 text-white shadow-[0_4px_0_#047857]'
                  : 'bg-white dark:bg-[#1A233A] border-[#E8E2D5] dark:border-slate-700 text-slate-800 dark:text-slate-100 shadow-[0_3px_0_#E5DEC9] dark:shadow-[0_3px_0_#0B1120]'
              }`}
            >
              <span className="text-xl" aria-hidden="true">{item.emoji}</span>
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* MODE 1: A-Z PHONICS & FIND GAME */}
      {mode === 'abc' && (
        <div className="space-y-5">
          {/* Spotlight Card */}
          <button
            type="button"
            onClick={() => tapLetter(selectedLetter)}
            className={`kid-press w-full rounded-3xl border-2 p-6 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-4 cursor-pointer text-center sm:text-left shadow-[0_5px_0_rgba(0,0,0,0.08)] ${selectedLetter.color}`}
          >
            <div className="flex items-center gap-5">
              <div className="font-display text-7xl sm:text-8xl font-bold leading-none">
                {selectedLetter.letter}
              </div>
              <div className="text-6xl sm:text-7xl" aria-hidden="true">
                {selectedLetter.emoji}
              </div>
            </div>
            <div className="space-y-1">
              <div className="font-display text-3xl sm:text-4xl font-bold">
                {selectedLetter.word}
              </div>
              <div className="font-display text-base font-semibold opacity-80">
                Sound: “{selectedLetter.soundLabel}”
              </div>
              <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold">
                <Volume2 className="h-5 w-5" /> Tap to hear!
              </span>
            </div>
          </button>

          {/* Giant 26-Letter Tap Grid */}
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-7 lg:grid-cols-9 gap-2.5">
            {KG_ENGLISH_ALPHABET.map((card) => {
              const active = card.letter === selectedLetter.letter;
              return (
                <button
                  key={card.letter}
                  type="button"
                  onClick={() => tapLetter(card)}
                  className={`kid-press min-h-[74px] rounded-2xl border-2 flex flex-col items-center justify-center p-1.5 cursor-pointer ${card.color} ${
                    active ? 'ring-3 ring-sky-400 scale-105' : ''
                  }`}
                >
                  <span className="font-display text-2xl font-bold leading-none">{card.letter}</span>
                  <span className="text-xl mt-1" aria-hidden="true">{card.emoji}</span>
                </button>
              );
            })}
          </div>

          {/* Mini Find-the-Letter Game */}
          <div className="kid-card p-5 space-y-4 bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <PipMascot
                size="sm"
                message={findFeedback || `Can you tap ${findTarget.letter} for ${findTarget.word}?`}
              />
              <button
                type="button"
                onClick={() =>
                  audioGuide.speak(`Tap ${findTarget.letter} for ${findTarget.word}!`, 'en-IN', {
                    id: 'kg-en-prompt',
                    unmute: true,
                  })
                }
                className="kid-press min-h-[48px] px-4 rounded-2xl bg-emerald-500 text-white font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Volume2 className="h-4 w-4" /> Hear
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {findOptions.map((opt) => (
                <button
                  key={opt.letter}
                  type="button"
                  onClick={() => handleFindGuess(opt.letter)}
                  className={`kid-press min-h-[84px] rounded-2xl border-2 flex flex-col items-center justify-center gap-1 font-display font-bold cursor-pointer ${opt.color}`}
                >
                  <span className="text-3xl">{opt.letter}</span>
                  <span className="text-xs opacity-80">{opt.word}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: FIRST WORDS & MAGIC WORDS */}
      {mode === 'words' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {wordGroups.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  soundEffects.playTap();
                  setWordGroup(g);
                }}
                className={`kid-press min-h-[48px] px-5 rounded-2xl border-2 font-display font-bold text-sm sm:text-base cursor-pointer ${
                  wordGroup === g
                    ? 'bg-sky-500 border-sky-600 text-white shadow-[0_3px_0_#0284C7]'
                    : 'bg-white dark:bg-[#1A233A] border-[#E8E2D5] dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {visibleWords.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => {
                  soundEffects.playTap();
                  audioGuide.unlock();
                  audioGuide.speak(w.spoken, 'en-IN', { id: `kg-w-${w.id}`, unmute: true });
                }}
                className="kid-press kid-card p-5 flex flex-col items-center justify-center gap-2 text-center cursor-pointer min-h-[150px] hover:border-emerald-400"
              >
                <span className="text-5xl sm:text-6xl" aria-hidden="true">{w.emoji}</span>
                <span className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {w.label}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 dark:text-sky-300">
                  <Volume2 className="h-3.5 w-3.5" /> Tap
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MODE 3: RHYMES & CLAP ALONG */}
      {mode === 'rhymes' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {KG_ENGLISH_RHYMES.map((r, i) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  soundEffects.playFlip();
                  setRhymeIdx(i);
                  setClaps(0);
                }}
                className={`kid-press min-h-[48px] px-4 rounded-2xl border-2 font-display font-bold text-sm cursor-pointer inline-flex items-center gap-1.5 ${
                  rhymeIdx === i
                    ? 'bg-amber-400 border-amber-500 text-amber-950 shadow-[0_3px_0_#D97706]'
                    : 'bg-white dark:bg-[#1A233A] border-[#E8E2D5] dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                <span>{r.emoji}</span>
                <span>{r.title}</span>
              </button>
            ))}
          </div>

          <div className={`rounded-3xl border-2 p-6 sm:p-8 space-y-5 ${activeRhyme.color}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-5xl" aria-hidden="true">{activeRhyme.emoji}</span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  {activeRhyme.title}
                </h3>
              </div>
              <KidAudioStrip
                id={`kg-rhyme-${activeRhyme.id}`}
                text={activeRhyme.lines.join(' ')}
                activeLang="en-IN"
                listenLabel="Sing Rhyme"
              />
            </div>

            <div className="space-y-2.5">
              {activeRhyme.lines.map((line, i) => (
                <p
                  key={i}
                  className="font-display text-xl sm:text-2xl font-medium text-slate-800 dark:text-slate-100 leading-relaxed"
                >
                  {line}
                </p>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  soundEffects.playDrum();
                  const next = claps + 1;
                  setClaps(next);
                  if (next % 4 === 0) {
                    soundEffects.playCorrect();
                    onEarnStar(1);
                  }
                }}
                className="kid-press min-h-[60px] px-7 rounded-2xl bg-pink-500 hover:bg-pink-400 text-white font-display font-bold text-lg shadow-[0_4px_0_#BE185D] inline-flex items-center gap-2 cursor-pointer"
              >
                <Music className="h-5 w-5" />
                Clap Beat! ({claps})
              </button>
              {claps >= 4 && (
                <span className="inline-flex items-center gap-1 font-display font-bold text-amber-700 dark:text-amber-300">
                  <Sparkles className="h-5 w-5" /> Yay! Star earned! <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
