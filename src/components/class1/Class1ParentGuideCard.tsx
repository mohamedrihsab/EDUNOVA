import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Printer,
  Volume2,
  Home,
  BookOpen,
  Headphones,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  Target,
} from 'lucide-react';
import type { CanonicalChapter } from '../../data/class1Canonical';
import type { ChapterVisualBlueprint } from '../../data/class1Visuals';
import { audioGuide } from '../../services/audioGuideService';

interface Class1ParentGuideCardProps {
  chapter: CanonicalChapter;
  blueprint: ChapterVisualBlueprint;
}

export const Class1ParentGuideCard: React.FC<Class1ParentGuideCardProps> = ({
  chapter,
  blueprint,
}) => {
  const [open, setOpen] = useState(false);
  const [showAllVocab, setShowAllVocab] = useState(false);
  const [copied, setCopied] = useState(false);
  const voiceSupport = audioGuide.listLanguageSupport();

  const homeActivityBySubject: Record<string, string> = {
    'c1-math': `Gather small household items (spoons, coins, or fruits) and let your child count out ${blueprint.targetCount} items, then compare which group has MORE or LESS.`,
    'c1-english': `Point to 3 things around the room matching "${chapter.title}". Say each word together, clap the syllables, and trace the first letter on paper.`,
    'c1-malayalam': `Read the chapter words aloud together in Malayalam and ask your child to spot one matching object at home or outside today.`,
    'c1-arabic': `Read the right-to-left Arabic words together gently twice. Let your child trace the featured letter with a finger on a tray of rice or paper.`,
    'c1-ict': `Show how to gently hold the mouse or tap safely, then let your child name colours and shapes they see on the screen or in the room.`,
  };

  const homeTip = homeActivityBySubject[chapter.subjectId] || homeActivityBySubject['c1-english'];
  const visibleVocab = showAllVocab ? chapter.vocabulary : chapter.vocabulary.slice(0, 8);

  const handleCopyTip = async () => {
    try {
      await navigator.clipboard.writeText(`${chapter.title} (Class 1 Home Activity): ${homeTip}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] overflow-hidden">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="w-full px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-slate-900/50 cursor-pointer"
      >
        <div className="flex items-center gap-2.5 text-sm font-bold text-slate-800 dark:text-slate-100">
          <Home className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span>Parent &amp; Teacher Companion Guide</span>
          <span className="text-[11px] font-normal text-slate-500 hidden sm:inline">
            Home activity · Outcomes · Vocab sheet · Voice check
          </span>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 text-slate-500" />
        ) : (
          <ChevronDown className="h-4 w-4 text-slate-500" />
        )}
      </button>

      {open && (
        <div className="px-5 pb-5 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300 inline-flex items-center gap-1.5">
                  <Home className="h-3.5 w-3.5" /> 2-minute screen-free home activity
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyTip()}
                  className="no-print btn-tactile inline-flex items-center gap-1 px-2 py-1 rounded border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 cursor-pointer"
                >
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copied ? 'Copied' : 'Copy activity'}
                </button>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {homeTip}
              </p>
            </div>

            <div className="rounded-lg border border-sky-200 dark:border-sky-900 bg-sky-50/50 dark:bg-sky-950/20 p-4 space-y-2">
              <div className="text-xs font-bold text-sky-800 dark:text-sky-300 inline-flex items-center gap-1.5">
                <Headphones className="h-3.5 w-3.5" /> Device voice pack check
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {voiceSupport.map((vs) => (
                  <div
                    key={vs.code}
                    className="flex items-center gap-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-200"
                  >
                    {vs.hasNativeVoice ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                    )}
                    <span className="truncate">{vs.shortLabel}: {vs.hasNativeVoice ? 'Native' : 'Visual'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {chapter.learningOutcomes && chapter.learningOutcomes.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5">
                <Target className="h-3.5 w-3.5 text-indigo-600" />
                Learning goals ({chapter.learningOutcomes.length})
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {chapter.learningOutcomes.map((goal, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="break-words">{goal}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {chapter.vocabulary.length > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 tabular-nums">
                  <BookOpen className="h-3.5 w-3.5 text-indigo-600" />
                  Trilingual vocabulary sheet ({chapter.vocabulary.length} words)
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="no-print btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-semibold cursor-pointer hover:bg-slate-100"
                >
                  <Printer className="h-3.5 w-3.5" /> Print worksheet
                </button>
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Word</th>
                      <th className="px-3 py-2 font-semibold">Meaning</th>
                      <th className="px-3 py-2 font-semibold">Malayalam</th>
                      <th className="px-3 py-2 font-semibold">Hindi</th>
                      <th className="px-3 py-2 font-semibold text-right no-print">Listen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {visibleVocab.map((v, i) => (
                      <tr key={i} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                        <td
                          dir={chapter.dir}
                          className="px-3 py-2.5 font-bold text-slate-900 dark:text-white leading-relaxed"
                          style={{ overflowWrap: 'anywhere' }}
                        >
                          {v.term}
                        </td>
                        <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300 leading-relaxed" style={{ overflowWrap: 'anywhere' }}>
                          {v.meaning}
                        </td>
                        <td className="px-3 py-2.5 font-['Noto_Sans_Malayalam',sans-serif] text-sky-800 dark:text-sky-300 leading-relaxed">
                          {v.malayalam || 'Not listed'}
                        </td>
                        <td className="px-3 py-2.5 font-['Noto_Sans_Devanagari',sans-serif] text-orange-800 dark:text-orange-300 leading-relaxed">
                          {v.hindi || 'Not listed'}
                        </td>
                        <td className="px-3 py-2.5 text-right no-print">
                          <button
                            type="button"
                            aria-label={`Listen to ${v.term}`}
                            onClick={() => audioGuide.speak(v.term, chapter.languageCode, { dir: chapter.dir })}
                            className="btn-tactile inline-flex items-center justify-center h-8 w-8 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 cursor-pointer"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {chapter.vocabulary.length > 8 && (
                <button
                  type="button"
                  onClick={() => setShowAllVocab((v) => !v)}
                  className="no-print text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer tabular-nums"
                >
                  {showAllVocab ? 'Show fewer words' : `Show all ${chapter.vocabulary.length} words`}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
