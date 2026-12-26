import React, { useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import {
  KG_MALAYALAM_GREETINGS,
  KG_MALAYALAM_VOWELS,
  KG_MALAYALAM_WORDS,
} from '../../data/kgCurriculum';
import { audioGuide } from '../../services/audioGuideService';
import { soundEffects } from '../../services/soundEffectsService';
import { PipMascot } from '../kids/PipMascot';

interface KgMalayalamCornerProps {
  onEarnStar: (count?: number) => void;
}

type MlMode = 'vowels' | 'words' | 'spot' | 'match' | 'greetings';

export const KgMalayalamCorner: React.FC<KgMalayalamCornerProps> = ({ onEarnStar }) => {
  const [mode, setMode] = useState<MlMode>('vowels');
  const [selected, setSelected] = useState(KG_MALAYALAM_VOWELS[0]);
  const [group, setGroup] = useState('Family');
  const [targetIdx, setTargetIdx] = useState(0);
  const [spotMsg, setSpotMsg] = useState<string | null>(null);

  // Match Picture Game state
  const [matchIdx, setMatchIdx] = useState(2);
  const [matchMsg, setMatchMsg] = useState<string | null>(null);

  const groups = ['Family', 'Animals', 'Fruits & Nature', 'Colors', 'Body Parts', 'Numbers'];
  const visibleWords = KG_MALAYALAM_WORDS.filter((w) => w.group === group);
  const targetWord = KG_MALAYALAM_WORDS[targetIdx % KG_MALAYALAM_WORDS.length];
  const matchTarget = KG_MALAYALAM_WORDS[matchIdx % KG_MALAYALAM_WORDS.length];

  const spotChoices = useMemo(() => {
    const others = KG_MALAYALAM_WORDS.filter((w) => w.id !== targetWord.id);
    const pick = [...others].sort(() => Math.random() - 0.5).slice(0, 2);
    return [...pick, targetWord].sort((a, b) => a.id.localeCompare(b.id));
  }, [targetWord]);

  const matchChoices = useMemo(() => {
    const others = KG_MALAYALAM_WORDS.filter((w) => w.id !== matchTarget.id);
    const pick = [...others].sort(() => Math.random() - 0.5).slice(0, 3);
    return [...pick, matchTarget].sort((a, b) => a.id.localeCompare(b.id));
  }, [matchTarget]);

  const speakVowel = (v: typeof KG_MALAYALAM_VOWELS[number]) => {
    soundEffects.playTap();
    setSelected(v);
    audioGuide.unlock();
    audioGuide.speak(`${v.letter}. ${v.word}`, 'ml-IN', { id: `kg-ml-${v.letter}`, unmute: true });
  };

  const handleSpotGuess = (id: string) => {
    if (id === targetWord.id) {
      soundEffects.playApplause();
      onEarnStar(1);
      setSpotMsg(`മിടുക്കൻ! ${targetWord.label} (${targetWord.meaning})!`);
      audioGuide.playPraise('ml-IN');
      window.setTimeout(() => {
        setTargetIdx((i) => (i + 1 + Math.floor(Math.random() * 4)) % KG_MALAYALAM_WORDS.length);
        setSpotMsg(null);
      }, 1700);
    } else {
      soundEffects.playTryAgain();
      setSpotMsg(`Try again! Find ${targetWord.label} (${targetWord.helper})`);
      audioGuide.playTryAgain('ml-IN');
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* 5 Big Play Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {[
          { id: 'vowels' as MlMode, label: 'അ ആ ഇ', emoji: '🌺' },
          { id: 'words' as MlMode, label: 'വാക്കുകൾ', emoji: '🐘' },
          { id: 'spot' as MlMode, label: 'Spot Game', emoji: '🎯' },
          { id: 'match' as MlMode, label: 'Match Word', emoji: '🧩' },
          { id: 'greetings' as MlMode, label: 'Sweet Words', emoji: '🙏' },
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
              className={`kid-press min-h-[58px] rounded-2xl border-2 px-2.5 py-2 flex flex-col sm:flex-row items-center justify-center gap-1.5 font-display font-bold text-xs sm:text-sm cursor-pointer ${
                active
                  ? 'bg-teal-500 border-teal-600 text-white shadow-[0_4px_0_#0F766E]'
                  : 'bg-white dark:bg-[#1A233A] border-[#E8E2D5] dark:border-slate-700 text-slate-800 dark:text-slate-100 shadow-[0_3px_0_#E5DEC9] dark:shadow-[0_3px_0_#0B1120]'
              }`}
            >
              <span className="text-xl" aria-hidden="true">{item.emoji}</span>
              <span className="truncate font-['Noto_Sans_Malayalam',var(--font-display),sans-serif]">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* MODE 1: MALAYALAM SWARAKSHARANGAL */}
      {mode === 'vowels' && (
        <div className="space-y-5">
          <button
            type="button"
            onClick={() => speakVowel(selected)}
            className={`kid-press w-full rounded-3xl border-2 p-6 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-4 cursor-pointer text-center sm:text-left shadow-[0_5px_0_rgba(0,0,0,0.08)] ${selected.color}`}
          >
            <div className="flex items-center gap-5">
              <div className="font-['Noto_Sans_Malayalam',sans-serif] text-7xl sm:text-8xl font-bold leading-none">
                {selected.letter}
              </div>
              <div className="text-6xl sm:text-7xl" aria-hidden="true">{selected.emoji}</div>
            </div>
            <div className="space-y-1">
              <div className="font-['Noto_Sans_Malayalam',sans-serif] text-3xl sm:text-4xl font-bold">
                {selected.word}
              </div>
              <div className="font-display text-lg font-semibold opacity-85">
                {selected.meaning} · Sound: “{selected.phonetic}”
              </div>
              <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold">
                <Volume2 className="h-5 w-5" /> കേൾക്കാൻ തൊടുക (Tap!)
              </span>
            </div>
          </button>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {KG_MALAYALAM_VOWELS.map((v) => {
              const active = v.letter === selected.letter;
              return (
                <button
                  key={v.letter}
                  type="button"
                  onClick={() => speakVowel(v)}
                  className={`kid-press min-h-[104px] rounded-3xl border-2 p-3 flex flex-col items-center justify-center gap-1 cursor-pointer ${v.color} ${
                    active ? 'ring-3 ring-sky-400 scale-105' : ''
                  }`}
                >
                  <span className="font-['Noto_Sans_Malayalam',sans-serif] text-4xl font-bold leading-none">
                    {v.letter}
                  </span>
                  <span className="text-2xl mt-0.5" aria-hidden="true">{v.emoji}</span>
                  <span className="text-xs font-semibold opacity-80">{v.meaning}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 2: EVERYDAY KERALA WORDS (6 Groups!) */}
      {mode === 'words' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {groups.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  soundEffects.playTap();
                  setGroup(g);
                }}
                className={`kid-press min-h-[46px] px-4 rounded-2xl border-2 font-display font-bold text-sm cursor-pointer ${
                  group === g
                    ? 'bg-teal-500 border-teal-600 text-white shadow-[0_3px_0_#0F766E]'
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
                  audioGuide.speak(w.spoken, 'ml-IN', { id: `kg-mlw-${w.id}`, unmute: true });
                }}
                className="kid-press kid-card p-5 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer min-h-[160px] hover:border-teal-400"
              >
                <span className="text-5xl sm:text-6xl" aria-hidden="true">{w.emoji}</span>
                <span className="font-['Noto_Sans_Malayalam',sans-serif] text-2xl font-bold text-slate-900 dark:text-white">
                  {w.label}
                </span>
                <span className="text-xs font-bold text-teal-700 dark:text-teal-300">
                  {w.helper} · {w.meaning}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MODE 3: LISTEN & SPOT GAME */}
      {mode === 'spot' && (
        <div className="kid-card p-6 sm:p-8 space-y-6 bg-teal-50/60 dark:bg-teal-950/30 border-teal-300 dark:border-teal-700">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <PipMascot
              size="md"
              message={spotMsg || `Find ${targetWord.label} (${targetWord.helper})!`}
            />
            <button
              type="button"
              onClick={() => {
                soundEffects.playTap();
                audioGuide.unlock();
                audioGuide.speak(targetWord.spoken, 'ml-IN', { id: 'kg-ml-spot-q', unmute: true });
              }}
              className="kid-press min-h-[56px] px-6 rounded-2xl bg-teal-500 hover:bg-teal-400 text-white font-display font-bold text-base shadow-[0_4px_0_#0F766E] inline-flex items-center gap-2 cursor-pointer"
            >
              <Volume2 className="h-5 w-5" /> കേൾക്കുക (Listen)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {spotChoices.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => handleSpotGuess(w.id)}
                className="kid-press rounded-3xl p-6 bg-white dark:bg-[#1E2942] border-2 border-teal-200 dark:border-teal-800 shadow-[0_4px_0_#99F6E4] dark:shadow-[0_4px_0_#115E59] flex flex-col items-center justify-center gap-2 cursor-pointer min-h-[160px]"
              >
                <span className="text-6xl" aria-hidden="true">{w.emoji}</span>
                <span className="font-['Noto_Sans_Malayalam',sans-serif] text-2xl font-bold text-slate-900 dark:text-white">
                  {w.label}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {w.meaning}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MODE 4: MATCH PICTURE TO MALAYALAM WORD */}
      {mode === 'match' && (
        <div className="kid-card p-6 sm:p-8 space-y-6 bg-sky-50/70 dark:bg-sky-950/30 border-sky-300 dark:border-sky-700">
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="text-7xl sm:text-8xl" aria-hidden="true">{matchTarget.emoji}</span>
            <PipMascot
              size="sm"
              message={matchMsg || `Which Malayalam word matches “${matchTarget.meaning}”?`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5 max-w-xl mx-auto">
            {matchChoices.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => {
                  audioGuide.unlock();
                  audioGuide.speak(w.spoken, 'ml-IN', { id: `kg-ml-m-${w.id}`, unmute: true });
                  if (w.id === matchTarget.id) {
                    soundEffects.playSparkle();
                    onEarnStar(1);
                    setMatchMsg(`ശരിയാണ്! ${w.label} means ${w.meaning}!`);
                    window.setTimeout(() => audioGuide.playPraise('ml-IN'), 450);
                    window.setTimeout(() => {
                      setMatchIdx((i) => (i + 3 + Math.floor(Math.random() * 3)) % KG_MALAYALAM_WORDS.length);
                      setMatchMsg(null);
                    }, 1800);
                  } else {
                    soundEffects.playTryAgain();
                    window.setTimeout(() => audioGuide.playTryAgain('ml-IN'), 420);
                    setMatchMsg(`Oops, that is ${w.meaning}! Try again!`);
                  }
                }}
                className="kid-press min-h-[96px] rounded-3xl border-2 border-sky-200 dark:border-sky-800 bg-white dark:bg-[#1E2942] shadow-[0_4px_0_#BAE6FD] dark:shadow-[0_4px_0_#075985] flex flex-col items-center justify-center gap-1 p-4 cursor-pointer"
              >
                <span className="font-['Noto_Sans_Malayalam',sans-serif] text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  {w.label}
                </span>
                <span className="text-xs font-bold text-sky-600 dark:text-sky-300">{w.helper}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MODE 5: SWEET KERALA GREETINGS & FEELINGS */}
      {mode === 'greetings' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {KG_MALAYALAM_GREETINGS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                soundEffects.playBell();
                audioGuide.unlock();
                audioGuide.speak(g.phrase, 'ml-IN', { id: `kg-mlg-${g.id}`, unmute: true });
              }}
              className={`kid-press rounded-3xl border-2 p-6 flex flex-col items-center justify-center gap-2 text-center cursor-pointer min-h-[170px] ${g.bg}`}
            >
              <span className="text-6xl" aria-hidden="true">{g.emoji}</span>
              <span className="font-['Noto_Sans_Malayalam',sans-serif] text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                {g.phrase}
              </span>
              <span className="font-display text-sm font-bold text-slate-700 dark:text-slate-200">
                {g.helper} · {g.meaning}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
