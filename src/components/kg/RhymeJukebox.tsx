import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  ListMusic,
  Search,
  Shuffle,
  X,
} from 'lucide-react';
import { GENERATED_RHYME_SYNC } from '../../data/generatedRhymeSync';
import { KG_ENGLISH_RHYMES } from '../../data/kgCurriculum';
import { KG_SJP_RHYMES } from '../../data/kgSjpRhymes';
import { KG_SUNG_COLLECTION_RHYMES } from '../../data/kgSungRhymes';
import { KG_VINTAGE_RHYMES } from '../../data/kgVintageRhymes';
import { getFavoriteRhymeIds, toggleFavoriteRhyme } from '../../services/lrcSyncCodec';
import { soundEffects } from '../../services/soundEffectsService';
import { KgRhymePlayer } from './KgRhymePlayer';

interface RhymeJukeboxProps {
  onEarnStar: (count?: number) => void;
}

type RhymeCollection = 'sjp' | 'sung' | 'vintage' | 'classic';

/**
 * Shared 110-song pre-synced karaoke rhymes jukebox used by KG, Class 1, and Class 2.
 */
export const RhymeJukebox: React.FC<RhymeJukeboxProps> = ({ onEarnStar }) => {
  const [rhymeCollection, setRhymeCollection] = useState<RhymeCollection>('sjp');
  const [rhymeIdx, setRhymeIdx] = useState(0);
  const [rhymeQuery, setRhymeQuery] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => getFavoriteRhymeIds());
  const [autoPlayNext, setAutoPlayNext] = useState(false);
  const [autoPlayTrigger, setAutoPlayTrigger] = useState(false);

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

  const switchCollection = (next: RhymeCollection) => {
    soundEffects.playFlip();
    setFavoritesOnly(false);
    setRhymeQuery('');
    setRhymeCollection(next);
    setAutoPlayTrigger(false);
    setRhymeIdx(0);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="inline-flex flex-wrap rounded-2xl bg-slate-100 dark:bg-slate-800/80 p-1 gap-1 border border-[#E8E2D5] dark:border-slate-700">
          <button
            type="button"
            onClick={() => switchCollection('sjp')}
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
            onClick={() => switchCollection('sung')}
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
            onClick={() => switchCollection('vintage')}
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
            onClick={() => switchCollection('classic')}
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
              ? 'Tap the heart on any rhyme card to build your playlist.'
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
  );
};
