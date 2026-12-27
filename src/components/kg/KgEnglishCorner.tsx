import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, ListMusic, Search, Shuffle, Sparkles, Volume2, X } from 'lucide-react';
import {
  KG_ACTION_CARDS,
  KG_ANIMAL_SOUNDS,
  KG_ENGLISH_ALPHABET,
  KG_ENGLISH_RHYMES,
  KG_ENGLISH_WORDS,
  KG_RHYMING_PAIRS,
  KG_STORY_ACTIONS,
  KG_STORY_HEROES,
  KG_STORY_PLACES,
} from '../../data/kgCurriculum';
import { KG_SJP_RHYMES } from '../../data/kgSjpRhymes';
import { KG_SUNG_COLLECTION_RHYMES } from '../../data/kgSungRhymes';
import { KG_VINTAGE_RHYMES } from '../../data/kgVintageRhymes';
import { GENERATED_RHYME_SYNC } from '../../data/generatedRhymeSync';
import { audioGuide } from '../../services/audioGuideService';
import { getFavoriteRhymeIds, toggleFavoriteRhyme } from '../../services/lrcSyncCodec';
import { soundEffects } from '../../services/soundEffectsService';
import { PipMascot } from '../kids/PipMascot';
import { KgRhymePlayer } from './KgRhymePlayer';

interface KgEnglishCornerProps {
  onEarnStar: (count?: number) => void;
  initialMode?: EngMode;
}

export type EngMode = 'abc' | 'words' | 'rhymes' | 'animals' | 'rhymeMatch' | 'actions' | 'story';

export const KgEnglishCorner: React.FC<KgEnglishCornerProps> = ({
  onEarnStar,
  initialMode = 'abc',
}) => {
  const [mode, setMode] = useState<EngMode>(initialMode);
  const [selectedLetter, setSelectedLetter] = useState(KG_ENGLISH_ALPHABET[0]);
  const [findTarget, setFindTarget] = useState(
    () => KG_ENGLISH_ALPHABET[Math.floor(Math.random() * 8)],
  );
  const [findFeedback, setFindFeedback] = useState<string | null>(null);
  const [wordGroup, setWordGroup] = useState<string>('Animals');
  const [rhymeCollection, setRhymeCollection] = useState<'sjp' | 'sung' | 'vintage' | 'classic'>('sjp');
  const [rhymeIdx, setRhymeIdx] = useState(0);
  const [rhymeQuery, setRhymeQuery] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => getFavoriteRhymeIds());
  const [autoPlayNext, setAutoPlayNext] = useState(false);
  const [autoPlayTrigger, setAutoPlayTrigger] = useState(false);

  // Animal quiz state
  const [animalTargetIdx, setAnimalTargetIdx] = useState(0);
  const [animalMsg, setAnimalMsg] = useState<string | null>(null);

  // Story Builder state
  const [heroIdx, setHeroIdx] = useState(0);
  const [placeIdx, setPlaceIdx] = useState(0);
  const [actionIdx, setActionIdx] = useState(0);

  // Rhyme Match state
  const [rhymePairIdx, setRhymePairIdx] = useState(0);
  const [rhymeMatchMsg, setRhymeMatchMsg] = useState<string | null>(null);

  // Action Play state
  const [lastActionId, setLastActionId] = useState<string | null>(null);
  const [actionDoneCount, setActionDoneCount] = useState(0);

  const findOptions = useMemo(() => {
    const others = KG_ENGLISH_ALPHABET.filter((c) => c.letter !== findTarget.letter);
    const shuffled = [...others].sort(() => Math.random() - 0.5).slice(0, 2);
    return [...shuffled, findTarget].sort((a, b) => a.letter.localeCompare(b.letter));
  }, [findTarget]);

  const wordGroups = [
    'Animals',
    'Fruits',
    'Magic Words',
    'Body Parts',
    'Vehicles',
    'Weather',
    'Colors',
    'Food & Drinks',
    'Home & Toys',
    'Nature',
    'Birds & Bugs',
    'Feelings',
  ];
  const visibleWords = KG_ENGLISH_WORDS.filter((w) => w.group === wordGroup);
  const allRhymes = useMemo(
    () => [
      ...KG_SJP_RHYMES,
      ...KG_SUNG_COLLECTION_RHYMES,
      ...KG_VINTAGE_RHYMES,
      ...KG_ENGLISH_RHYMES,
    ],
    [],
  );

  const baseRhymeList =
    rhymeQuery.trim().length > 0 || favoritesOnly
      ? allRhymes
      : rhymeCollection === 'sjp'
        ? KG_SJP_RHYMES
        : rhymeCollection === 'sung'
          ? KG_SUNG_COLLECTION_RHYMES
          : rhymeCollection === 'vintage'
            ? KG_VINTAGE_RHYMES
            : KG_ENGLISH_RHYMES;

  const rhymeList = useMemo(() => {
    const q = rhymeQuery.trim().toLowerCase();
    const favSet = new Set(favoriteIds);
    return baseRhymeList.filter((r) => {
      if (favoritesOnly && !favSet.has(r.id)) return false;
      if (!q) return true;
      const syncedLines = GENERATED_RHYME_SYNC[r.id]?.lines ?? r.lines;
      return (
        r.title.toLowerCase().includes(q) ||
        syncedLines.some((line) => line.toLowerCase().includes(q))
      );
    });
  }, [baseRhymeList, rhymeQuery, favoritesOnly, favoriteIds]);

  const safeRhymeIdx = rhymeList.length > 0 ? rhymeIdx % rhymeList.length : 0;
  const activeRhyme = rhymeList[safeRhymeIdx] ?? allRhymes[0];

  const selectRhymeIndex = (nextIdx: number, shouldAutoPlay = false) => {
    if (rhymeList.length === 0) return;
    const wrapped = ((nextIdx % rhymeList.length) + rhymeList.length) % rhymeList.length;
    setAutoPlayTrigger(shouldAutoPlay);
    setRhymeIdx(wrapped);
  };

  const shuffleRhyme = () => {
    if (rhymeList.length <= 1) return;
    soundEffects.playFlip();
    let pick = safeRhymeIdx;
    for (let attempt = 0; attempt < 6 && pick === safeRhymeIdx; attempt += 1) {
      pick = Math.floor(Math.random() * rhymeList.length);
    }
    selectRhymeIndex(pick, autoPlayNext);
  };

  const animalTarget = KG_ANIMAL_SOUNDS[animalTargetIdx % KG_ANIMAL_SOUNDS.length];
  const animalChoices = useMemo(() => {
    const others = KG_ANIMAL_SOUNDS.filter((a) => a.id !== animalTarget.id);
    const pick = [...others].sort(() => Math.random() - 0.5).slice(0, 2);
    return [...pick, animalTarget].sort((a, b) => a.name.localeCompare(b.name));
  }, [animalTarget]);

  const builtStory = `One sunny day, ${KG_STORY_HEROES[heroIdx].label} went to the ${KG_STORY_PLACES[placeIdx].label} and ${KG_STORY_ACTIONS[actionIdx].label}! Everyone clapped and laughed. The end!`;

  const currentRhymePair = KG_RHYMING_PAIRS[rhymePairIdx % KG_RHYMING_PAIRS.length];
  const rhymeMatchOptions = useMemo(() => {
    const opts = [
      { word: currentRhymePair.match, emoji: currentRhymePair.matchEmoji, correct: true },
      { word: currentRhymePair.wrong, emoji: currentRhymePair.wrongEmoji, correct: false },
    ];
    return rhymePairIdx % 2 === 0 ? opts : [opts[1], opts[0]];
  }, [currentRhymePair, rhymePairIdx]);

  const tapLetter = (card: typeof KG_ENGLISH_ALPHABET[number]) => {
    soundEffects.playTap();
    setSelectedLetter(card);
    audioGuide.unlock();
    audioGuide.speak(card.spoken, 'en-IN', { id: `kg-en-${card.letter}`, unmute: true });
  };

  const handleFindGuess = (letter: string) => {
    if (letter === findTarget.letter) {
      soundEffects.playApplause();
      onEarnStar(1);
      setFindFeedback(`Yay! ${findTarget.letter} is for ${findTarget.word}!`);
      audioGuide.playPraise('en-IN');
      window.setTimeout(() => {
        setFindTarget(KG_ENGLISH_ALPHABET[Math.floor(Math.random() * KG_ENGLISH_ALPHABET.length)]);
        setFindFeedback(null);
      }, 1500);
    } else {
      soundEffects.playTryAgain();
      setFindFeedback(`Oops! Try finding ${findTarget.letter} for ${findTarget.word}!`);
      audioGuide.playTryAgain('en-IN');
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* 7 Big Play Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {[
          { id: 'abc' as EngMode, label: 'A–Z Sounds', emoji: '🔤' },
          { id: 'words' as EngMode, label: 'First Words', emoji: '🐶' },
          { id: 'rhymes' as EngMode, label: '110 Rhymes', emoji: '🎵' },
          { id: 'animals' as EngMode, label: 'Animals', emoji: '🦁' },
          { id: 'rhymeMatch' as EngMode, label: 'Rhyme Match', emoji: '🎩' },
          { id: 'actions' as EngMode, label: 'Action Play', emoji: '🦘' },
          { id: 'story' as EngMode, label: 'Story Maker', emoji: '📖' },
        ].map((item) => {
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                soundEffects.playFlip();
                audioGuide.stop();
                setMode(item.id);
              }}
              className={`kid-press min-h-[58px] rounded-2xl border-2 px-2.5 py-2 flex flex-col sm:flex-row items-center justify-center gap-1.5 font-display font-bold text-xs sm:text-sm cursor-pointer ${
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

      {/* MODE 2: FIRST WORDS (6 Groups!) */}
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
                className={`kid-press min-h-[46px] px-4 rounded-2xl border-2 font-display font-bold text-sm cursor-pointer ${
                  wordGroup === g
                    ? 'bg-sky-500 border-sky-600 text-white shadow-[0_3px_0_#0284C7]'
                    : 'bg-white dark:bg-[#1A233A] border-[#E8E2D5] dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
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

      {/* MODE 3: REAL AUDIO RHYMES JUKEBOX (23 USJ Edu + 26 Sung + 12 Vintage + 24 Classic!) */}
      {mode === 'rhymes' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="inline-flex flex-wrap rounded-2xl bg-slate-100 dark:bg-slate-800/80 p-1 gap-1 border border-[#E8E2D5] dark:border-slate-700">
              <button
                type="button"
                onClick={() => {
                  soundEffects.playFlip();
                  setFavoritesOnly(false);
                  setRhymeQuery('');
                  setRhymeCollection('sjp');
                  setAutoPlayTrigger(false);
                  setRhymeIdx(0);
                }}
                className={`kid-press min-h-[42px] px-3.5 rounded-xl font-display font-bold text-xs sm:text-sm cursor-pointer ${
                  !favoritesOnly && !rhymeQuery.trim() && rhymeCollection === 'sjp'
                    ? 'bg-emerald-500 text-white shadow-[0_2px_0_#047857]'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                🎓 Clean Edu ({KG_SJP_RHYMES.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEffects.playFlip();
                  setFavoritesOnly(false);
                  setRhymeQuery('');
                  setRhymeCollection('sung');
                  setAutoPlayTrigger(false);
                  setRhymeIdx(0);
                }}
                className={`kid-press min-h-[42px] px-3.5 rounded-xl font-display font-bold text-xs sm:text-sm cursor-pointer ${
                  !favoritesOnly && !rhymeQuery.trim() && rhymeCollection === 'sung'
                    ? 'bg-pink-500 text-white shadow-[0_2px_0_#BE185D]'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                🎤 Sung Songs ({KG_SUNG_COLLECTION_RHYMES.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEffects.playFlip();
                  setFavoritesOnly(false);
                  setRhymeQuery('');
                  setRhymeCollection('vintage');
                  setAutoPlayTrigger(false);
                  setRhymeIdx(0);
                }}
                className={`kid-press min-h-[42px] px-3.5 rounded-xl font-display font-bold text-xs sm:text-sm cursor-pointer ${
                  !favoritesOnly && !rhymeQuery.trim() && rhymeCollection === 'vintage'
                    ? 'bg-violet-500 text-white shadow-[0_2px_0_#6D28D9]'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                📻 Vintage ({KG_VINTAGE_RHYMES.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEffects.playFlip();
                  setFavoritesOnly(false);
                  setRhymeQuery('');
                  setRhymeCollection('classic');
                  setAutoPlayTrigger(false);
                  setRhymeIdx(0);
                }}
                className={`kid-press min-h-[42px] px-3.5 rounded-xl font-display font-bold text-xs sm:text-sm cursor-pointer ${
                  !favoritesOnly && !rhymeQuery.trim() && rhymeCollection === 'classic'
                    ? 'bg-amber-400 text-amber-950 shadow-[0_2px_0_#D97706]'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                🎶 Classic Tunes ({KG_ENGLISH_RHYMES.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEffects.playFlip();
                  setFavoritesOnly((v) => !v);
                  setAutoPlayTrigger(false);
                  setRhymeIdx(0);
                }}
                className={`kid-press min-h-[42px] px-3.5 rounded-xl font-display font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer ${
                  favoritesOnly
                    ? 'bg-rose-500 text-white shadow-[0_2px_0_#BE123C]'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${favoritesOnly ? 'fill-white' : ''}`} />
                Saved ({favoriteIds.length})
              </button>
            </div>
            <span className="font-display text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 tabular-nums">
              {rhymeList.length > 0 ? `Song ${safeRhymeIdx + 1} / ${rhymeList.length}` : '0 songs'}
            </span>
          </div>

          {/* Search + Transport Bar */}
          <div className="flex flex-wrap items-center gap-2 px-1">
            <div className="relative flex-1 min-w-[210px]">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={rhymeQuery}
                onChange={(e) => {
                  setRhymeQuery(e.target.value);
                  setAutoPlayTrigger(false);
                  setRhymeIdx(0);
                }}
                placeholder={`Search all ${allRhymes.length} rhymes or lyrics…`}
                aria-label="Search rhymes or lyrics"
                className="w-full min-h-[44px] pl-10 pr-9 rounded-2xl border-2 border-[#E8E2D5] dark:border-slate-700 bg-white dark:bg-[#1A233A] text-sm font-medium text-slate-800 dark:text-slate-100 focus:border-emerald-500 outline-none"
              />
              {rhymeQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setRhymeQuery('');
                    setRhymeIdx(0);
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={rhymeList.length <= 1}
                onClick={() => {
                  soundEffects.playFlip();
                  selectRhymeIndex(safeRhymeIdx - 1, autoPlayNext);
                }}
                aria-label="Previous rhyme"
                className="kid-press min-h-[44px] px-3 rounded-2xl border-2 border-[#E8E2D5] dark:border-slate-700 bg-white dark:bg-[#1A233A] text-slate-700 dark:text-slate-200 font-display font-bold text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-45"
              >
                <ChevronLeft className="h-4 w-4" /> Prev
              </button>
              <button
                type="button"
                disabled={rhymeList.length <= 1}
                onClick={() => {
                  soundEffects.playFlip();
                  selectRhymeIndex(safeRhymeIdx + 1, autoPlayNext);
                }}
                aria-label="Next rhyme"
                className="kid-press min-h-[44px] px-3 rounded-2xl border-2 border-[#E8E2D5] dark:border-slate-700 bg-white dark:bg-[#1A233A] text-slate-700 dark:text-slate-200 font-display font-bold text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-45"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={rhymeList.length <= 1}
                onClick={shuffleRhyme}
                aria-label="Shuffle rhyme"
                className="kid-press min-h-[44px] px-3 rounded-2xl border-2 border-[#E8E2D5] dark:border-slate-700 bg-white dark:bg-[#1A233A] text-slate-700 dark:text-slate-200 font-display font-bold text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-45"
              >
                <Shuffle className="h-4 w-4" /> Shuffle
              </button>
              <button
                type="button"
                aria-pressed={autoPlayNext}
                onClick={() => {
                  soundEffects.playTap();
                  setAutoPlayNext((v) => !v);
                }}
                className={`kid-press min-h-[44px] px-3 rounded-2xl border-2 font-display font-bold text-xs inline-flex items-center gap-1 cursor-pointer ${
                  autoPlayNext
                    ? 'bg-emerald-500 border-emerald-600 text-white shadow-[0_2px_0_#047857]'
                    : 'bg-white dark:bg-[#1A233A] border-[#E8E2D5] dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                <ListMusic className="h-4 w-4" /> Auto-Play
              </button>
            </div>
          </div>

          {rhymeList.length === 0 ? (
            <div className="kid-card p-6 text-center space-y-2 bg-white dark:bg-[#1A233A]">
              <p className="font-display text-base font-bold text-slate-800 dark:text-slate-100">
                {favoritesOnly && favoriteIds.length === 0
                  ? 'No saved rhymes yet.'
                  : 'No rhymes matched your search.'}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {favoritesOnly && favoriteIds.length === 0
                  ? 'Tap the heart on any rhyme card or inside Sync to build your playlist.'
                  : 'Try another title or lyric keyword.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setFavoritesOnly(false);
                  setRhymeQuery('');
                  setRhymeIdx(0);
                }}
                className="kid-press mt-1 min-h-[40px] px-4 rounded-xl bg-emerald-500 text-white font-display font-bold text-xs cursor-pointer"
              >
                Show All Songs
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 max-h-[260px] overflow-y-auto pr-1 pb-1">
              {rhymeList.map((r, i) => {
                const fav = favoriteIds.includes(r.id);
                return (
                  <div
                    key={r.id}
                    className={`relative rounded-2xl border-2 flex items-center gap-1 pr-1.5 transition-colors ${
                      safeRhymeIdx === i
                        ? 'bg-amber-400 border-amber-500 text-amber-950 shadow-[0_3px_0_#D97706]'
                        : 'bg-white dark:bg-[#1A233A] border-[#E8E2D5] dark:border-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        soundEffects.playFlip();
                        selectRhymeIndex(i, false);
                      }}
                      className="kid-press flex-1 min-h-[60px] px-3 py-2 font-display font-bold text-xs sm:text-sm cursor-pointer flex items-center gap-2 text-left min-w-0"
                    >
                      <span className="text-2xl shrink-0" aria-hidden="true">{r.emoji}</span>
                      <span className="leading-tight line-clamp-2">{r.title}</span>
                    </button>
                    <button
                      type="button"
                      aria-label={fav ? `Remove ${r.title} from saved` : `Save ${r.title}`}
                      onClick={() => {
                        soundEffects.playTap();
                        setFavoriteIds(toggleFavoriteRhyme(r.id));
                      }}
                      className="shrink-0 h-9 w-9 rounded-xl flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          fav
                            ? 'fill-rose-500 text-rose-500'
                            : safeRhymeIdx === i
                              ? 'text-amber-900/60'
                              : 'text-slate-400'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {activeRhyme && (
            <KgRhymePlayer
              rhyme={activeRhyme}
              autoPlayOnLoad={autoPlayTrigger}
              onCompleteRhyme={() => onEarnStar(1)}
              onEarnClapStar={() => onEarnStar(1)}
              onFavoriteChange={(ids) => setFavoriteIds(ids)}
              onEndedAdvance={() => {
                if (autoPlayNext && rhymeList.length > 1) {
                  selectRhymeIndex(safeRhymeIdx + 1, true);
                }
              }}
            />
          )}
        </div>
      )}

      {/* MODE 4: ANIMAL SOUNDS + GUESS GAME */}
      {mode === 'animals' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {KG_ANIMAL_SOUNDS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => {
                  soundEffects.playAnimalSound(a.id);
                  audioGuide.unlock();
                  window.setTimeout(() => {
                    audioGuide.speak(a.spoken, 'en-IN', { id: `kg-ani-${a.id}`, unmute: true });
                  }, 320);
                }}
                className={`kid-press rounded-3xl border-2 p-5 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer min-h-[168px] ${a.color}`}
              >
                <span className="text-6xl" aria-hidden="true">{a.emoji}</span>
                <span className="font-display text-xl font-bold text-slate-900 dark:text-white">{a.name}</span>
                <span className="font-display text-sm font-bold text-rose-700 dark:text-rose-300">{a.soundText}</span>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{a.action}</span>
              </button>
            ))}
          </div>

          <div className="kid-card p-5 sm:p-6 space-y-4 bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <PipMascot
                size="sm"
                message={animalMsg || `Who says “${animalTarget.soundText}”?`}
              />
              <button
                type="button"
                onClick={() =>
                  audioGuide.speak(`Who says ${animalTarget.soundText.toLowerCase()}?`, 'en-IN', {
                    id: 'kg-ani-q',
                    unmute: true,
                  })
                }
                className="kid-press min-h-[48px] px-4 rounded-2xl bg-amber-500 text-white font-display font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="h-4 w-4" /> Hint
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {animalChoices.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    if (c.id === animalTarget.id) {
                      soundEffects.playAnimalSound(c.id);
                      soundEffects.playSparkle();
                      onEarnStar(1);
                      setAnimalMsg(`Yes! The ${c.name} says ${c.soundText}!`);
                      window.setTimeout(() => audioGuide.playPraise('en-IN'), 260);
                      window.setTimeout(() => {
                        setAnimalTargetIdx((i) => i + 1 + Math.floor(Math.random() * 2));
                        setAnimalMsg(null);
                      }, 1500);
                    } else {
                      soundEffects.playTryAgain();
                      audioGuide.playTryAgain('en-IN');
                      setAnimalMsg(`Try again! Who says ${animalTarget.soundText}?`);
                    }
                  }}
                  className="kid-press min-h-[100px] rounded-2xl border-2 border-[#E8E2D5] dark:border-slate-700 bg-white dark:bg-[#1E2942] flex flex-col items-center justify-center gap-1 cursor-pointer"
                >
                  <span className="text-5xl" aria-hidden="true">{c.emoji}</span>
                  <span className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">{c.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODE 5: SILLY STORY MAKER */}
      {mode === 'story' && (
        <div className="kid-card p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <PipMascot size="sm" message="Pick 3 pictures to make your own funny story!" />
            <button
              type="button"
              onClick={() => {
                soundEffects.playFanfare();
                onEarnStar(1);
                audioGuide.unlock();
                audioGuide.speak(builtStory, 'en-IN', { id: 'kg-story-read', unmute: true });
              }}
              className="kid-press min-h-[54px] px-6 rounded-2xl bg-emerald-500 text-white font-display font-bold text-base shadow-[0_4px_0_#047857] inline-flex items-center gap-2 cursor-pointer"
            >
              <Volume2 className="h-5 w-5" /> Read My Story!
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <div className="font-display text-sm font-bold text-emerald-700 dark:text-emerald-300">1. Who?</div>
              <div className="grid grid-cols-2 gap-2">
                {KG_STORY_HEROES.map((h, i) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => { soundEffects.playTap(); setHeroIdx(i); }}
                    className={`kid-press p-3 rounded-2xl border-2 flex flex-col items-center gap-1 cursor-pointer ${
                      heroIdx === i ? 'bg-emerald-100 border-emerald-500 dark:bg-emerald-950/60' : 'bg-white dark:bg-[#1E2942] border-[#E8E2D5] dark:border-slate-700'
                    }`}
                  >
                    <span className="text-4xl">{h.emoji}</span>
                    <span className="font-display text-xs font-bold text-center">{h.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <div className="font-display text-sm font-bold text-sky-700 dark:text-sky-300">2. Where?</div>
              <div className="grid grid-cols-2 gap-2">
                {KG_STORY_PLACES.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => { soundEffects.playTap(); setPlaceIdx(i); }}
                    className={`kid-press p-3 rounded-2xl border-2 flex flex-col items-center gap-1 cursor-pointer ${
                      placeIdx === i ? 'bg-sky-100 border-sky-500 dark:bg-sky-950/60' : 'bg-white dark:bg-[#1E2942] border-[#E8E2D5] dark:border-slate-700'
                    }`}
                  >
                    <span className="text-4xl">{p.emoji}</span>
                    <span className="font-display text-xs font-bold text-center">{p.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <div className="font-display text-sm font-bold text-pink-700 dark:text-pink-300">3. Did What?</div>
              <div className="grid grid-cols-2 gap-2">
                {KG_STORY_ACTIONS.map((a, i) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => { soundEffects.playTap(); setActionIdx(i); }}
                    className={`kid-press p-3 rounded-2xl border-2 flex flex-col items-center gap-1 cursor-pointer ${
                      actionIdx === i ? 'bg-pink-100 border-pink-500 dark:bg-pink-950/60' : 'bg-white dark:bg-[#1E2942] border-[#E8E2D5] dark:border-slate-700'
                    }`}
                  >
                    <span className="text-4xl">{a.emoji}</span>
                    <span className="font-display text-xs font-bold text-center">{a.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-amber-50 dark:bg-amber-950/35 border-2 border-amber-300 dark:border-amber-700 p-5 sm:p-6 text-center space-y-3">
            <div className="text-5xl flex items-center justify-center gap-3">
              <span>{KG_STORY_HEROES[heroIdx].emoji}</span>
              <span className="text-2xl text-amber-500">+</span>
              <span>{KG_STORY_PLACES[placeIdx].emoji}</span>
              <span className="text-2xl text-amber-500">+</span>
              <span>{KG_STORY_ACTIONS[actionIdx].emoji}</span>
            </div>
            <p className="font-display text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white leading-relaxed">
              {builtStory}
            </p>
            <button
              type="button"
              onClick={() => {
                soundEffects.playFlip();
                setHeroIdx(Math.floor(Math.random() * KG_STORY_HEROES.length));
                setPlaceIdx(Math.floor(Math.random() * KG_STORY_PLACES.length));
                setActionIdx(Math.floor(Math.random() * KG_STORY_ACTIONS.length));
              }}
              className="kid-press min-h-[44px] px-5 rounded-2xl bg-amber-400 text-amber-950 font-display font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" /> Surprise Story!
            </button>
          </div>
        </div>
      )}
      {/* MODE 5B: RHYME MATCH GAME */}
      {mode === 'rhymeMatch' && (
        <div className="kid-card p-6 sm:p-8 space-y-6 bg-violet-50/70 dark:bg-violet-950/30 border-violet-300 dark:border-violet-700">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="h-28 w-28 sm:h-32 sm:w-32 rounded-3xl bg-white dark:bg-[#1E2942] border-3 border-violet-300 dark:border-violet-600 shadow-md flex flex-col items-center justify-center gap-1">
              <span className="text-5xl sm:text-6xl" aria-hidden="true">{currentRhymePair.emoji}</span>
              <span className="font-display text-lg font-bold text-slate-900 dark:text-white">{currentRhymePair.word}</span>
            </div>
            <PipMascot
              size="sm"
              message={rhymeMatchMsg || `Which word sounds like “${currentRhymePair.word}”?`}
            />
            <button
              type="button"
              onClick={() => {
                soundEffects.playTap();
                audioGuide.unlock();
                audioGuide.speak(
                  `Which word rhymes with ${currentRhymePair.word}? ${rhymeMatchOptions[0].word} or ${rhymeMatchOptions[1].word}?`,
                  'en-IN',
                  { id: 'kg-rm-q', unmute: true },
                );
              }}
              className="kid-press min-h-[44px] px-5 rounded-2xl bg-violet-500 text-white font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Volume2 className="h-4 w-4" /> Listen
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto">
            {rhymeMatchOptions.map((opt) => (
              <button
                key={opt.word}
                type="button"
                onClick={() => {
                  audioGuide.unlock();
                  if (opt.correct) {
                    soundEffects.playApplause();
                    soundEffects.playSparkle();
                    onEarnStar(1);
                    setRhymeMatchMsg(`Yay! ${currentRhymePair.word} and ${opt.word} rhyme!`);
                    audioGuide.playPraise('en-IN');
                    window.setTimeout(() => {
                      setRhymePairIdx((i) => i + 1);
                      setRhymeMatchMsg(null);
                    }, 1500);
                  } else {
                    soundEffects.playTryAgain();
                    audioGuide.playTryAgain('en-IN');
                    setRhymeMatchMsg(`Hmm, try again! Say “${currentRhymePair.word}”…`);
                  }
                }}
                className="kid-press min-h-[150px] rounded-3xl border-3 border-violet-200 dark:border-violet-800 bg-white dark:bg-[#1E2942] shadow-[0_4px_0_#DDD6FE] dark:shadow-[0_4px_0_#4C1D95] flex flex-col items-center justify-center gap-2 p-4 cursor-pointer"
              >
                <span className="text-6xl" aria-hidden="true">{opt.emoji}</span>
                <span className="font-display text-2xl font-bold text-slate-900 dark:text-white">{opt.word}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MODE 5C: ACTION PLAY MOVEMENT CARDS */}
      {mode === 'actions' && (
        <div className="space-y-5">
          <div className="kid-card p-5 flex flex-wrap items-center justify-between gap-3 bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700">
            <PipMascot
              size="sm"
              message={
                lastActionId
                  ? `Awesome moving! Actions done: ${actionDoneCount}!`
                  : 'Tap a card and do the silly action together!'
              }
            />
            <button
              type="button"
              onClick={() => {
                const pick = KG_ACTION_CARDS[Math.floor(Math.random() * KG_ACTION_CARDS.length)];
                setLastActionId(pick.id);
                setActionDoneCount((c) => c + 1);
                soundEffects.playBoing();
                audioGuide.unlock();
                audioGuide.speak(pick.label, 'en-IN', { id: `kg-act-${pick.id}`, unmute: true });
                onEarnStar(1);
              }}
              className="kid-press min-h-[50px] px-5 rounded-2xl bg-amber-400 border-2 border-amber-500 text-amber-950 font-display font-bold text-sm shadow-[0_3px_0_#D97706] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" /> Surprise Action!
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {KG_ACTION_CARDS.map((card) => {
              const active = lastActionId === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    setLastActionId(card.id);
                    const next = actionDoneCount + 1;
                    setActionDoneCount(next);
                    if (card.id === 'clap') soundEffects.playClap();
                    else if (card.id === 'jump') soundEffects.playBoing();
                    else if (card.id === 'spin') soundEffects.playWhoosh();
                    else if (card.id === 'wave') soundEffects.playWave();
                    else if (card.id === 'stomp') soundEffects.playDrum();
                    else soundEffects.playGiggle();
                    audioGuide.unlock();
                    audioGuide.speak(card.label, 'en-IN', { id: `kg-act-${card.id}`, unmute: true });
                    if (next % 3 === 0) {
                      soundEffects.playApplause();
                      onEarnStar(1);
                    }
                  }}
                  className={`kid-press rounded-3xl border-3 p-6 flex flex-col items-center justify-center gap-2 text-center cursor-pointer min-h-[175px] transition-transform ${card.bg} ${
                    active ? 'ring-4 ring-emerald-400 scale-[1.03]' : ''
                  }`}
                >
                  <span className={`text-6xl sm:text-7xl ${active ? 'animate-bounce' : ''}`} aria-hidden="true">
                    {card.emoji}
                  </span>
                  <span className="font-display text-xl font-bold text-slate-900 dark:text-white leading-tight">
                    {card.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
