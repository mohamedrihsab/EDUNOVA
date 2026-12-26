import React, { useEffect, useState } from 'react';
import { CHAPTERS, SUBJECTS } from '../data/curriculum';
import type { ConceptMasteryRecord, FlashcardRecord } from '../types/edunova';
import { RotateCw, CheckCircle2, Plus, Search, ChevronLeft, ChevronRight } from 'lucide-react';

interface RevisionFlashcardsViewProps {
  studentGrade?: number;
  canSwitchGrade?: boolean;
  flashcards: FlashcardRecord[];
  mastery: ConceptMasteryRecord[];
  onRateCard: (cardId: string, intervalDays: number) => void;
  onAddCard: (card: Omit<FlashcardRecord, 'id' | 'intervalDays' | 'ease' | 'nextReviewDate' | 'reviewsCount'>) => void;
  onPracticeChapter: (chapterId: string) => void;
}

export const RevisionFlashcardsView: React.FC<RevisionFlashcardsViewProps> = ({
  studentGrade = 6,
  canSwitchGrade = false,
  flashcards,
  mastery,
  onRateCard,
  onAddCard,
  onPracticeChapter,
}) => {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showOtherClasses, setShowOtherClasses] = useState(false);
  const [gradeFilter, setGradeFilter] = useState<'all' | 1 | 2 | 3 | 6>(studentGrade as 1 | 2 | 3 | 6);
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newChapterId, setNewChapterId] = useState(
    CHAPTERS.find((c) => c.grade === studentGrade)?.id || 'math-fractions',
  );

  useEffect(() => {
    setGradeFilter(studentGrade as 1 | 2 | 3 | 6);
    setShowOtherClasses(false);
    setIndex(0);
    setFlipped(false);
    const first = CHAPTERS.find((c) => c.grade === studentGrade);
    if (first) setNewChapterId(first.id);
  }, [studentGrade]);

  const effectiveGrade = canSwitchGrade && showOtherClasses ? gradeFilter : studentGrade;
  const gradeChapters = CHAPTERS.filter((c) => c.grade === studentGrade);
  const gradeChapterIds = new Set(gradeChapters.map((c) => c.id));

  const filtered = flashcards.filter((c) => {
    const ch = CHAPTERS.find((chItem) => chItem.id === c.chapterId);
    const matchGrade = effectiveGrade === 'all' || (ch?.grade ?? 6) === effectiveGrade;
    const matchSub = subjectFilter === 'all' || c.subjectId === subjectFilter;
    const matchQuery =
      !search.trim() ||
      c.front.toLowerCase().includes(search.toLowerCase()) ||
      c.back.toLowerCase().includes(search.toLowerCase());
    return matchGrade && matchSub && matchQuery;
  });

  const safeIdx = filtered.length > 0 ? index % filtered.length : 0;
  const card = filtered[safeIdx];
  const scopedMastery =
    canSwitchGrade && showOtherClasses ? mastery : mastery.filter((m) => gradeChapterIds.has(m.chapterId));
  const weakAreas = scopedMastery.filter((m) => m.level === 'Revision recommended' || m.scorePercent < 70);
  const todayStr = new Date().toISOString().slice(0, 10);
  const dueToday = filtered.filter((c) => c.nextReviewDate <= todayStr).length;

  useEffect(() => {
    if (filtered.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setFlipped(false);
        setIndex((i) => (i + 1) % filtered.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setFlipped(false);
        setIndex((i) => (i - 1 + filtered.length) % filtered.length);
      } else if (e.key === ' ' && tag !== 'button') {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filtered.length]);

  const handleRate = (days: number) => {
    if (!card) return;
    onRateCard(card.id, days);
    setFlipped(false);
    setIndex((i) => (i + 1) % Math.max(1, filtered.length));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFront.trim() || !newBack.trim()) return;
    const ch = CHAPTERS.find((c) => c.id === newChapterId) || CHAPTERS[0];
    const sub = SUBJECTS.find((s) => s.id === ch.subjectId);
    onAddCard({
      subjectId: ch.subjectId,
      subject: sub?.name || 'General',
      chapterId: ch.id,
      front: newFront.trim(),
      back: newBack.trim(),
    });
    setNewFront('');
    setNewBack('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Spaced Repetition & Revision
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {filtered.length} Class {effectiveGrade === 'all' ? 'All' : effectiveGrade} flashcards · {dueToday} ready for review · Calm intervals (1, 3, 7, 14 days).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          {showAdd ? 'Close' : 'Add Flashcard'}
        </button>
      </div>

      {/* Grade filter strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        {canSwitchGrade && showOtherClasses ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 1, 2, 3, 6] as const).map((g) => (
              <button
                key={String(g)}
                type="button"
                onClick={() => {
                  setGradeFilter(g);
                  setIndex(0);
                  setFlipped(false);
                }}
                className={`px-3 py-1.5 rounded-lg font-medium border cursor-pointer ${
                  gradeFilter === g
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {g === 'all' ? 'All Classes' : `Class ${g}`}
              </button>
            ))}
          </div>
        ) : (
          <span className="font-semibold text-indigo-700 dark:text-indigo-300">
            Class {studentGrade} Flashcards
          </span>
        )}
        {canSwitchGrade && (
          <label className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showOtherClasses}
              onChange={(e) => {
                const checked = e.target.checked;
                setShowOtherClasses(checked);
                setGradeFilter(checked ? 'all' : (studentGrade as 1 | 2 | 3 | 6));
                setIndex(0);
                setFlipped(false);
              }}
              className="accent-indigo-600"
            />
            Show other classes
          </label>
        )}
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 grid grid-cols-1 md:grid-cols-12 gap-3"
        >
          <select
            value={newChapterId}
            onChange={(e) => setNewChapterId(e.target.value)}
            className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
          >
            {(canSwitchGrade && showOtherClasses ? CHAPTERS : gradeChapters).map((c) => (
              <option key={c.id} value={c.id}>Class {c.grade} · {c.title}</option>
            ))}
          </select>
          <input
            type="text"
            value={newFront}
            onChange={(e) => setNewFront(e.target.value)}
            placeholder="Question / prompt..."
            className="md:col-span-4 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
          />
          <input
            type="text"
            value={newBack}
            onChange={(e) => setNewBack(e.target.value)}
            placeholder="Answer..."
            className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
          />
          <button type="submit" className="md:col-span-2 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 text-white cursor-pointer">
            Save Card
          </button>
        </form>
      )}

      {/* Subject filters + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 w-fit">
          {[{ id: 'all', label: 'All' }, ...SUBJECTS.map((s) => ({ id: s.id, label: s.name }))].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setSubjectFilter(f.id);
                setIndex(0);
                setFlipped(false);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                subjectFilter === f.id
                  ? 'bg-white dark:bg-[#151C30] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-60">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setIndex(0); setFlipped(false); }}
            placeholder="Search flashcards..."
            className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Flashcard Deck */}
        <div className="lg:col-span-7 space-y-4">
          {card ? (
            <>
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="w-full min-h-[260px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-8 flex flex-col items-center justify-center text-center space-y-4 hover:border-indigo-400 transition-colors cursor-pointer"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {card.subject} · Card {safeIdx + 1} of {filtered.length} · Interval {card.intervalDays}d
                </div>
                <div dir="auto" className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100 leading-relaxed max-w-lg">
                  {flipped ? card.back : card.front}
                </div>
                {flipped && card.malayalam && (
                  <div dir="auto" className="text-sm text-cyan-700 dark:text-cyan-400">
                    {card.malayalam}
                  </div>
                )}
                <div className="inline-flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 font-medium pt-2">
                  <RotateCw className="h-3.5 w-3.5" />
                  {flipped ? 'Click or press Space to see question' : 'Click or press Space to reveal answer'}
                </div>
              </button>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => { setFlipped(false); setIndex((i) => (i - 1 + filtered.length) % filtered.length); }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev Card
                </button>
                <button
                  type="button"
                  onClick={() => { setFlipped(false); setIndex((i) => (i + 1) % filtered.length); }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  Next Card <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {flipped && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { label: 'Review tomorrow (1d)', days: 1, cls: 'border-rose-200 text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300' },
                    { label: 'Good (3d)', days: 3, cls: 'border-amber-200 text-amber-700 hover:bg-amber-50 dark:border-amber-900 dark:text-amber-300' },
                    { label: 'Easy (7d)', days: 7, cls: 'border-cyan-200 text-cyan-700 hover:bg-cyan-50 dark:border-cyan-900 dark:text-cyan-300' },
                    { label: 'Confident (14d)', days: 14, cls: 'border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-900 dark:text-emerald-300' },
                  ].map((btn) => (
                    <button
                      key={btn.days}
                      type="button"
                      onClick={() => handleRate(btn.days)}
                      className={`btn-tactile min-h-[44px] py-2.5 px-2 text-xs font-medium rounded-lg border bg-white dark:bg-[#151C30] cursor-pointer ${btn.cls}`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-10 text-center space-y-2.5">
              <p className="text-xs text-slate-500">No flashcards matched your search.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSubjectFilter('all');
                  setIndex(0);
                  setFlipped(false);
                }}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* Adaptive Weak Concepts Queue */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Recommended Revision Topics
          </h2>
          {weakAreas.length === 0 ? (
            <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 py-4">
              <CheckCircle2 className="h-4 w-4" />
              All practiced concepts are currently on track!
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {weakAreas.map((m) => (
                <div key={m.conceptTag} className="py-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{m.label}</span>
                    <span className="font-mono-num text-amber-700 dark:text-amber-400">{m.scorePercent}%</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">{m.recommendation}</p>
                  <button
                    type="button"
                    onClick={() => onPracticeChapter(m.chapterId)}
                    className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    Practice chapter quiz →
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
