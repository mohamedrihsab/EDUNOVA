import React, { useEffect, useState } from 'react';
import { Award, Download, Palette, Printer, Sparkles, Trash2, X, Flame, Lock, Check } from 'lucide-react';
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
  const [tab, setTab] = useState<'stickers' | 'gallery' | 'certificate'>('stickers');
  const [rewards, setRewards] = useState<StudentRewardsState>(() => loadStudentRewards(studentId));
  const [category, setCategory] = useState<'all' | 'math' | 'language' | 'kerala' | 'arabic' | 'creator'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setRewards(loadStudentRewards(studentId));
      setConfirmDeleteId(null);
    }
  }, [open, studentId]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const unlockedSet = new Set(rewards.unlockedStickers);
  const filtered = CLASS1_STICKERS.filter((s) => category === 'all' || s.category === category);
  const unlockedCount = rewards.unlockedStickers.filter((id) =>
    CLASS1_STICKERS.some((s) => s.id === id),
  ).length;

  const handleDeleteArt = (artId: string) => {
    if (confirmDeleteId !== artId) {
      setConfirmDeleteId(artId);
      return;
    }
    const next = deleteArtworkFromGallery(studentId, artId);
    setRewards(next);
    setConfirmDeleteId(null);
  };

  const handleDownloadArt = (dataUrl: string, title: string) => {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'drawing'}.png`;
    a.click();
  };

  const countByCat = (cat: typeof category) =>
    cat === 'all' ? CLASS1_STICKERS.length : CLASS1_STICKERS.filter((s) => s.category === cat).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Class 1 Sticker Book and Art Gallery"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[90dvh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] shadow-2xl overflow-hidden animate-modal-pop">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-amber-50 via-rose-50 to-sky-50 dark:from-slate-900 dark:via-[#151C30] dark:to-sky-950/30">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-11 w-11 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs shrink-0">
              <Award className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white truncate">
                {studentName}&apos;s Sticker Album &amp; Art Wall
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-mono-num">
                {unlockedCount}/{CLASS1_STICKERS.length} stickers · {rewards.artworks.length} drawings · {totalStars} stars · {masteredCount} mastered
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 no-print">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-800 text-xs font-bold text-amber-800 dark:text-amber-300 font-mono-num">
              <Flame className="h-4 w-4 text-orange-500" />
              {rewards.streakDays}d streak
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sticker book"
              className="btn-tactile h-10 w-10 sm:h-11 sm:w-11 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Daily Progress Bar */}
        <div className="no-print px-5 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Today&apos;s play goal:{' '}
            <span className="font-mono-num text-emerald-700 dark:text-emerald-400">
              {Math.min(3, rewards.todayActivities)}/3
            </span>{' '}
            activities
          </div>
          <div className="flex-1 min-w-[100px] max-w-xs h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
              style={{ width: `${Math.min(100, Math.round((rewards.todayActivities / 3) * 100))}%` }}
            />
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
            <button
              type="button"
              onClick={() => setTab('stickers')}
              className={`btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                tab === 'stickers' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" /> Stickers ({unlockedCount})
            </button>
            <button
              type="button"
              onClick={() => setTab('gallery')}
              className={`btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                tab === 'gallery' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Palette className="h-3.5 w-3.5" /> Drawings ({rewards.artworks.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('certificate')}
              className={`btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                tab === 'certificate' ? 'bg-amber-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Award className="h-3.5 w-3.5" /> Certificate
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
                    ['all', 'All'],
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
                    className={`btn-tactile px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer tabular-nums ${
                      category === id
                        ? 'bg-slate-900 dark:bg-indigo-600 border-slate-900 dark:border-indigo-600 text-white'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {lbl} ({countByCat(id)})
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
                      className={`btn-tactile hover-lift rounded-xl border-2 p-4 text-center space-y-2 cursor-pointer ${
                        unlocked
                          ? 'bg-white dark:bg-slate-900/70 border-amber-300 dark:border-amber-700 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-900/30 border-dashed border-slate-300 dark:border-slate-700 opacity-75'
                      }`}
                    >
                      <div
                        className="w-14 h-14 mx-auto rounded-full flex items-center justify-center text-white text-2xl font-extrabold shadow-xs"
                        style={{ backgroundColor: unlocked ? s.color : '#64748B' }}
                        aria-hidden="true"
                      >
                        {unlocked ? s.icon : <Lock className="h-5 w-5" />}
                      </div>
                      <div className="text-xs font-extrabold text-slate-900 dark:text-white leading-tight">
                        {s.title}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug" dir="auto">
                        {unlocked ? s.subtitle : s.unlockHint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : tab === 'gallery' ? (
            rewards.artworks.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-16 h-16 mx-auto rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 flex items-center justify-center">
                  <Palette className="h-8 w-8" />
                </div>
                <div className="text-base font-bold text-slate-900 dark:text-white">
                  Your Art Wall is waiting for your first painting
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                  Open any chapter, go to Step 4 (Practice &amp; Draw), paint something bright, and select &ldquo;Save to Gallery&rdquo;.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {rewards.artworks.map((art) => (
                  <div
                    key={art.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs"
                  >
                    <div className="bg-white p-2 border-b border-slate-100 dark:border-slate-800 aspect-video flex items-center justify-center">
                      <img
                        src={art.dataUrl}
                        alt={`Drawing for ${art.chapterTitle}`}
                        className="w-full h-full object-contain rounded-lg"
                      />
                    </div>
                    <div className="p-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate text-slate-900 dark:text-white">
                          {art.chapterTitle}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono-num">
                          {new Date(art.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleDownloadArt(art.dataUrl, art.chapterTitle)}
                          aria-label={`Download ${art.chapterTitle} drawing`}
                          className="btn-tactile h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-indigo-600 hover:border-indigo-300 cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteArt(art.id)}
                          aria-label={confirmDeleteId === art.id ? 'Confirm delete artwork' : 'Delete artwork'}
                          className={`btn-tactile h-8 px-2 rounded-lg border flex items-center gap-1 text-[11px] font-semibold cursor-pointer ${
                            confirmDeleteId === art.id
                              ? 'bg-rose-600 border-rose-600 text-white'
                              : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 hover:border-rose-300'
                          }`}
                        >
                          {confirmDeleteId === art.id ? (
                            <>
                              <Check className="h-3.5 w-3.5" /> Remove
                            </>
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border-4 border-double border-amber-500 bg-gradient-to-b from-amber-50/70 via-white to-emerald-50/40 dark:from-amber-950/30 dark:via-[#151C30] dark:to-emerald-950/20 p-6 sm:p-10 text-center space-y-4">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-amber-500 text-white shadow-sm">
                  <Award className="h-8 w-8" />
                </div>
                <div className="text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                  SCERT Kerala Class 1 Learning Certificate
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
                  Certificate of Super Learning
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                  Awarded proudly to
                </p>
                <div className="text-2xl sm:text-3xl font-extrabold text-indigo-700 dark:text-indigo-300 border-b-2 border-amber-400 inline-block px-6 pb-1">
                  {studentName}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 max-w-xl mx-auto">
                  <div className="rounded-lg border border-amber-200 dark:border-amber-900 bg-white/90 dark:bg-slate-900/60 p-3">
                    <div className="text-xl font-extrabold font-mono-num text-amber-600">{totalStars}</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">Stars Earned</div>
                  </div>
                  <div className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-white/90 dark:bg-slate-900/60 p-3">
                    <div className="text-xl font-extrabold font-mono-num text-emerald-600">{masteredCount}</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">Chapters Mastered</div>
                  </div>
                  <div className="rounded-lg border border-sky-200 dark:border-sky-900 bg-white/90 dark:bg-slate-900/60 p-3">
                    <div className="text-xl font-extrabold font-mono-num text-sky-600">{unlockedCount}</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">Stickers</div>
                  </div>
                  <div className="rounded-lg border border-rose-200 dark:border-rose-900 bg-white/90 dark:bg-slate-900/60 p-3">
                    <div className="text-xl font-extrabold font-mono-num text-rose-600">{rewards.drawingsSavedTotal}</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">Artworks Saved</div>
                  </div>
                </div>
                <div className="text-xs text-slate-500 font-mono-num pt-2">
                  Issued {new Date().toLocaleDateString()} · EduNova Class 1
                </div>
              </div>
              <div className="flex justify-center no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-tactile inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer"
                >
                  <Printer className="h-4 w-4" /> Print Certificate
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
