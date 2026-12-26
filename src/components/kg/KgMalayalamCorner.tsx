import React, { useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { KG_MALAYALAM_VOWELS, KG_MALAYALAM_WORDS } from '../../data/kgCurriculum';
import { audioGuide } from '../../services/audioGuideService';
import { soundEffects } from '../../services/soundEffectsService';
import { PipMascot } from '../kids/PipMascot';

interface KgMalayalamCornerProps {
  onEarnStar: (count?: number) => void;
}

type MlMode = 'vowels' | 'words' | 'spot';

export const KgMalayalamCorner: React.FC<KgMalayalamCornerProps> = ({ onEarnStar }) => {
  const [mode, setMode] = useState<MlMode>('vowels');
  const [selected, setSelected] = useState(KG_MALAYALAM_VOWELS[0]);
  const [group, setGroup] = useState('Family');
  const [targetIdx, setTargetIdx] = useState(0);
  const [spotMsg, setSpotMsg] = useState<string | null>(null);

  const groups = ['Family', 'Animals', 'Fruits & Nature'];
  const visibleWords = KG_MALAYALAM_WORDS.filter((w) => w.group === group);
  const targetWord = KG_MALAYALAM_WORDS[targetIdx % KG_MALAYALAM_WORDS.length];

  const spotChoices = useMemo(() => {
    const others = KG_MALAYALAM_WORDS.filter((w) => w.id !== targetWord.id);
    const pick = [...others].sort(() => Math.random() - 0.5).slice(0, 2);
    return [...pick, targetWord].sort((a, b) => a.id.localeCompare(b.id));
  }, [targetWord]);

  const speakVowel = (v: typeof KG_MALAYALAM_VOWELS[number]) => {
    soundEffects.playTap();
    setSelected(v);
    audioGuide.unlock();
    audioGuide.speak(`${v.letter}. ${v.word}`, 'ml-IN', { id: `kg-ml-${v.letter}`, unmute: true });
  };

  const handleSpotGuess = (id: string) => {
    if (id === targetWord.id) {
      soundEffects.playCorrect();
      onEarnStar(1);
      setSpotMsg(`മിടുക്കൻ! ${targetWord.label} (${targetWord.meaning})!`);
      audioGuide.speak(`Good job! ${targetWord.meaning}!`, 'en-IN', { id: 'kg-ml-win', unmute: true });
      window.setTimeout(() => {
        setTargetIdx((i) => (i + 1 + Math.floor(Math.random() * 3)) % KG_MALAYALAM_WORDS.length);
        setSpotMsg(null);
      }, 1500);
    } else {
      soundEffects.playTryAgain();
      setSpotMsg(`Try again! Find ${targetWord.label} (${targetWord.helper})`);
      audioGuide.speak(targetWord.spoken, 'ml-IN', { id: 'kg-ml-try', unmute: true });
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* 3 Big Play Buttons */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {[
          { id: 'vowels' as MlMode, label: 'അ ആ ഇ', emoji: '🌺' },
          { id: 'words' as MlMode, label: 'വാക്കുകൾ', emoji: '🐘' },
          { id: 'spot' as MlMode, label: 'Spot Game', emoji: '🎯' },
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

      {/* MODE 2: EVERYDAY KERALA WORDS */}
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
                className={`kid-press min-h-[48px] px-5 rounded-2xl border-2 font-display font-bold text-sm sm:text-base cursor-pointer ${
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
    </div>
  );
};
