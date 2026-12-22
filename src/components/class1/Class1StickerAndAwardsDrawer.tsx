import React, { useState } from 'react';
import { Award, Palette, Sparkles, Trash2, X, Flame, Lock } from 'lucide-react';
import {
  CLASS1_STICKERS,
  deleteArtworkFromGallery,
  loadStudentRewards,
  type StudentRewardsState,
} from '../../services/class1RewardsStore';
import { audioGuide } from '../../services/audioGuideService';

interface Class1StickerAndAwardsDrawerProps {
  open: boolean;
  onClose: () => void;
  studentId: string;
  studentName: string;
  totalStars: number;
  masteredCount: number;
}

export const Class1StickerAndAwardsDrawer: React.FC<Class1StickerAndAwardsDrawerProps> = ({
  open,
  onClose,
  studentId,
  studentName,
  totalStars,
  masteredCount,
}) => {
  const [tab, setTab] = useState<'stickers' | 'gallery'>('stickers');
  const [rewards, setRewards] = useState<StudentRewardsState>(() => loadStudentRewards(studentId));
  const [category, setCategory] = useState<'all' | 'math' | 'language' | 'kerala' | 'arabic' | 'creator'>('all');

  if (!open) return null;

  const unlockedSet = new Set(rewards.unlockedStickers);
  const filtered = CLASS1_STICKERS.filter((s) => category === 'all' || s.category === category);
  const unlockedCount = rewards.unlockedStickers.filter((id) =>
    CLASS1_STICKERS.some((s) => s.id === id),
  ).length;

  const handleDeleteArt = (artId: string) => {
    const next = deleteArtworkFromGallery(studentId, artId);
    setRewards(next);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Class 1 Sticker Book and Art Gallery"
    >
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] shadow-2xl overflow-hidden animate-fade-up">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-amber-50 via-rose-50 to-indigo-50 dark:from-slate-900 dark:via-[#151C30] dark:to-indigo-950/40">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-sm">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {studentName}&apos;s Sticker Album &amp; Art Wall
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-mono-num">
                {unlockedCount}/{CLASS1_STICKERS.length} stickers · {rewards.artworks.length} drawings · {totalStars} stars · {masteredCount} mastered
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-800 text-xs font-bold text-amber-800 dark:text-amber-300 font-mono-num">
              <Flame className="h-4 w-4 text-orange-500" />
              {rewards.streakDays}d streak
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sticker book"
              className="h-9 w-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Daily Progress Bar */}
        <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Today&apos;s Play Goal: <span className="font-mono-num text-emerald-700 dark:text-emerald-400">{Math.min(3, rewards.todayActivities)}/3</span> activities
          </div>
          <div className="flex-1 max-w-xs h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
              style={{ width: `${Math.min(100, Math.round((rewards.todayActivities / 3) * 100))}%` }}
            />
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
            <button
              type="button"
              onClick={() => setTab('stickers')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                tab === 'stickers' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" /> Stickers ({unlockedCount})
            </button>
            <button
              type="button"
              onClick={() => setTab('gallery')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                tab === 'gallery' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Palette className="h-3.5 w-3.5" /> My Drawings ({rewards.artworks.length})
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {tab === 'stickers' ? (
            <>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', 'All (20)'],
                    ['math', 'Math'],
                    ['language', 'English'],
                    ['kerala', 'Malayalam'],
                    ['arabic', 'Arabic'],
                    ['creator', 'Creator'],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCategory(id)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                      category === id
                        ? 'bg-slate-900 dark:bg-indigo-600 border-slate-900 dark:border-indigo-600 text-white'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {filtered.map((s) => {
                  const unlocked = unlockedSet.has(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        audioGuide.speak(
                          unlocked
                            ? `${s.title}! ${s.subtitle}`
                            : `Locked sticker: ${s.title}. ${s.unlockHint}.`,
                          'en-IN',
                        )
                      }
                      className={`rounded-2xl border-2 p-4 text-center space-y-2 transition-transform active:scale-95 cursor-pointer ${
                        unlocked
                          ? 'bg-white dark:bg-slate-900/70 border-amber-300 dark:border-amber-700 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-900/30 border-dashed border-slate-300 dark:border-slate-700 opacity-70'
                      }`}
                    >
                      <div
                        className="w-16 h-16 mx-auto rounded-full flex items-center justify-center text-white text-2xl font-extrabold shadow-xs"
                        style={{ backgroundColor: unlocked ? s.color : '#94A3B8' }}
                      >
                        {unlocked ? s.icon : <Lock className="h-6 w-6" />}
                      </div>
                      <div className="text-xs font-extrabold text-slate-900 dark:text-white leading-tight">
                        {s.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                        {unlocked ? s.subtitle : s.unlockHint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : rewards.artworks.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 flex items-center justify-center">
                <Palette className="h-8 w-8" />
              </div>
              <div className="text-base font-bold text-slate-900 dark:text-white">
                Your Art Wall is waiting for your first painting!
              </div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Open any chapter, go to Step 4 (Practice &amp; Draw), paint something bright, and tap &ldquo;Save to Gallery&rdquo;.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {rewards.artworks.map((art) => (
                <div
                  key={art.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs"
                >
                  <div className="bg-white p-2 border-b border-slate-100 dark:border-slate-800">
                    <img
                      src={art.dataUrl}
                      alt={`Drawing for ${art.chapterTitle}`}
                      className="w-full h-36 object-contain rounded-lg"
                    />
                  </div>
                  <div className="p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate text-slate-900 dark:text-white">
                        {art.chapterTitle}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono-num">
                        {new Date(art.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteArt(art.id)}
                      aria-label="Delete artwork"
                      className="h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-rose-600 hover:border-rose-300 cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
