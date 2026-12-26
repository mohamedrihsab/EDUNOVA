import React from 'react';
import { ASSETS } from '../data/curriculum';
import type { TeacherAnimState } from '../types/edunova';
import { Volume2, Pointer, Pencil, Sparkles, HelpCircle, CheckCircle2, MessageSquare } from 'lucide-react';

interface TeacherAvatarProps {
  state: TeacherAnimState;
  isSpeaking: boolean;
  languageLabel: string;
  teacherVoiceName: string;
  enlarged?: boolean;
  onQuickPrompt?: (prompt: string) => void;
  reducedMotion?: boolean;
}

const STATE_META: Record<TeacherAnimState, { label: string; tone: string }> = {
  idle: { label: 'Ready to teach', tone: 'text-slate-600 dark:text-slate-300' },
  greeting: { label: 'Welcoming', tone: 'text-indigo-600 dark:text-indigo-400' },
  explaining: { label: 'Explaining concept', tone: 'text-indigo-600 dark:text-indigo-400' },
  writing: { label: 'Writing on board', tone: 'text-cyan-700 dark:text-cyan-400' },
  pointing: { label: 'Pointing to diagram', tone: 'text-amber-700 dark:text-amber-400' },
  listening: { label: 'Listening', tone: 'text-emerald-700 dark:text-emerald-400' },
  thinking: { label: 'Thinking...', tone: 'text-indigo-600 dark:text-indigo-400' },
  encouraging: { label: 'Encouraging', tone: 'text-emerald-700 dark:text-emerald-400' },
  correcting: { label: 'Guiding gently', tone: 'text-amber-700 dark:text-amber-400' },
  celebrating: { label: 'Celebrating progress', tone: 'text-emerald-700 dark:text-emerald-400' },
  asking: { label: 'Asking a question', tone: 'text-indigo-600 dark:text-indigo-400' },
};

function StateIcon({ state }: { state: TeacherAnimState }) {
  switch (state) {
    case 'writing':
      return <Pencil className="h-3.5 w-3.5" />;
    case 'pointing':
      return <Pointer className="h-3.5 w-3.5" />;
    case 'asking':
      return <HelpCircle className="h-3.5 w-3.5" />;
    case 'celebrating':
    case 'encouraging':
      return <CheckCircle2 className="h-3.5 w-3.5" />;
    case 'listening':
      return <MessageSquare className="h-3.5 w-3.5" />;
    default:
      return <Sparkles className="h-3.5 w-3.5" />;
  }
}

export const TeacherAvatar: React.FC<TeacherAvatarProps> = ({
  state,
  isSpeaking,
  languageLabel,
  teacherVoiceName,
  enlarged = false,
  reducedMotion = false,
}) => {
  const meta = STATE_META[state] || STATE_META.idle;
  const shouldAnimate = !reducedMotion;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] overflow-hidden">
      <div className={`relative w-full overflow-hidden bg-slate-100 dark:bg-slate-900 ${enlarged ? 'aspect-[3/3.4]' : 'aspect-[4/3.6]'}`}>
        <img
          src={ASSETS.teacherAnanya}
          alt="Ms. Ananya — EduNova AI virtual Indian educator portrait"
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover object-top transition-transform duration-500 ${
            shouldAnimate ? 'animate-breathe' : ''
          } ${state === 'pointing' ? 'scale-[1.03] -translate-x-1' : ''}`}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        {/* Clean subtle bottom scrim for legible caption */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent px-4 pt-8 pb-3 text-white">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-sm font-semibold leading-tight">Ms. Ananya</div>
              <div className="text-xs text-slate-200/90 mt-0.5">
                Virtual Educator · {languageLabel}
              </div>
            </div>
            {isSpeaking ? (
              <div className="flex items-end gap-0.5 h-5 px-2 py-1 rounded-md bg-white/15" aria-label="Teacher speaking audio waveform">
                {[0, 0.15, 0.3, 0.1].map((delay, i) => (
                  <span
                    key={i}
                    className={`w-0.5 h-full rounded-full bg-cyan-300 ${shouldAnimate ? 'animate-speak-wave' : ''}`}
                    style={{ animationDelay: `${delay}s` }}
                  />
                ))}
              </div>
            ) : (
              <Volume2 className="h-4 w-4 text-slate-300" aria-hidden="true" />
            )}
          </div>
        </div>
      </div>

      {/* State & Asset Contract metadata — quiet unboxed text */}
      <div className="px-4 py-3 space-y-1.5 border-t border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className={`inline-flex items-center gap-1.5 font-medium ${meta.tone}`}>
            <StateIcon state={state} />
            {meta.label}
          </span>
          <span className="text-slate-500 dark:text-slate-400 truncate max-w-[160px]" title={teacherVoiceName}>
            {teacherVoiceName || 'No native voice'}
          </span>
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
          Illustrated educator · {isSpeaking ? 'Speaking live audio.' : 'Tap Read Aloud to hear narration.'}
        </div>
      </div>
    </div>
  );
};
