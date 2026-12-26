import React from 'react';
import { Award, Palette, Sparkles, Star, Trophy } from 'lucide-react';
import { audioGuide } from '../../services/audioGuideService';
import { soundEffects } from '../../services/soundEffectsService';
import { PipMascot } from './PipMascot';

interface StorybookMyStarsProps {
  studentName: string;
  grade: number;
  points: number;
  completedStoriesCount: number;
  savedArtCount?: number;
  onOpenPlayTab: () => void;
  onOpenStickerBook?: () => void;
}

const STICKER_MILESTONES = [
  { id: 'first-story', title: 'Story Starter', needed: 1, color: 'bg-amber-100 border-amber-300 text-amber-900 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-200', line: 'You opened your first story!' },
  { id: 'five-stars', title: 'Bright Reader', needed: 3, color: 'bg-sky-100 border-sky-300 text-sky-900 dark:bg-sky-950/60 dark:border-sky-700 dark:text-sky-200', line: 'Three stories finished! Wonderful!' },
  { id: 'explorer', title: 'Word Explorer', needed: 6, color: 'bg-emerald-100 border-emerald-300 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-700 dark:text-emerald-200', line: 'Six stories done! Keep going!' },
  { id: 'champion', title: 'Super Star', needed: 10, color: 'bg-violet-100 border-violet-300 text-violet-900 dark:bg-violet-950/60 dark:border-violet-700 dark:text-violet-200', line: 'Ten stories completed! You are a Super Star!' },
];

/**
 * Celebratory "My Stars" tab for Classes 1-4.
 * Kids tap any glowing sticker to hear a chime and Pip cheer!
 */
export const StorybookMyStars: React.FC<StorybookMyStarsProps> = ({
  studentName,
  grade,
  points,
  completedStoriesCount,
  savedArtCount = 0,
  onOpenPlayTab,
  onOpenStickerBook,
}) => {
  const starCount = Math.max(completedStoriesCount * 3, Math.round(points / 25));

  const cheerSticker = (title: string, unlocked: boolean, line: string) => {
    if (unlocked) {
      soundEffects.playFanfare();
      audioGuide.speak(`${title}! ${line}`, 'en-IN', { id: 'sticker-cheer', unmute: true });
    } else {
      soundEffects.playTap();
      audioGuide.speak(`Finish more stories to unlock ${title}!`, 'en-IN', {
        id: 'sticker-locked',
        unmute: true,
      });
    }
  };

  return (
    <div className="space-y-6 animate-fade-up max-w-5xl mx-auto">
      {/* Big Sunny Trophy Hero */}
      <section className="kid-card p-6 sm:p-8 bg-gradient-to-br from-amber-50 via-[#FFFDF7] to-sky-50 dark:from-amber-950/35 dark:via-[#1A233A] dark:to-sky-950/30 border-amber-300 dark:border-amber-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div className="space-y-3">
          <PipMascot
            size="lg"
            message={`Look at your stars, ${studentName}! You are shining in Class ${grade}!`}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 shrink-0">
          <div className="rounded-3xl bg-white dark:bg-[#151C30] border-2 border-amber-300 dark:border-amber-700 p-4 text-center min-w-[120px] shadow-[0_4px_0_#FCD34D] dark:shadow-[0_4px_0_#78350F]">
            <Star className="h-8 w-8 fill-amber-400 text-amber-500 mx-auto" />
            <div className="font-display text-3xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
              {starCount}
            </div>
            <div className="text-xs font-bold text-amber-800 dark:text-amber-300">My Stars</div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#151C30] border-2 border-emerald-300 dark:border-emerald-700 p-4 text-center min-w-[120px] shadow-[0_4px_0_#6EE7B7] dark:shadow-[0_4px_0_#065F46]">
            <Trophy className="h-8 w-8 text-emerald-500 mx-auto" />
            <div className="font-display text-3xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
              {completedStoriesCount}
            </div>
            <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300">Stories Done</div>
          </div>
        </div>
      </section>

      {/* Big Tappable Sticker Badges */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-amber-500" />
          My Stickers
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STICKER_MILESTONES.map((st) => {
            const unlocked = completedStoriesCount >= st.needed;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => cheerSticker(st.title, unlocked, st.line)}
                className={`kid-press rounded-3xl p-5 border-2 text-center flex flex-col items-center gap-3 cursor-pointer ${
                  unlocked
                    ? `${st.color} shadow-[0_4px_0_rgba(0,0,0,0.08)]`
                    : 'bg-slate-100/80 dark:bg-slate-900/60 border-dashed border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                }`}
              >
                <div
                  className={`h-16 w-16 rounded-full flex items-center justify-center ${
                    unlocked ? 'bg-white/90 dark:bg-slate-900/80 shadow-sm' : 'bg-slate-200/80 dark:bg-slate-800'
                  }`}
                >
                  <Award className={`h-9 w-9 ${unlocked ? 'text-amber-500' : 'text-slate-400'}`} />
                </div>
                <div className="font-display text-lg font-bold leading-tight">{st.title}</div>
                <div className="text-xs font-semibold tabular-nums">
                  {unlocked ? 'Tap to cheer!' : `${st.needed} stories`}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Fun Art & Full Sticker Book Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => {
            soundEffects.playTap();
            onOpenPlayTab();
          }}
          className="kid-press kid-card p-5 flex items-center gap-4 text-left cursor-pointer"
        >
          <div className="h-14 w-14 rounded-2xl bg-pink-100 dark:bg-pink-950/60 text-pink-600 dark:text-pink-300 flex items-center justify-center shrink-0">
            <Palette className="h-7 w-7" />
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Draw a Picture
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">
              {savedArtCount > 0 ? `${savedArtCount} saved drawings` : 'Paint with bright crayons!'}
            </p>
          </div>
        </button>

        {onOpenStickerBook && (
          <button
            type="button"
            onClick={() => {
              soundEffects.playFlip();
              onOpenStickerBook();
            }}
            className="kid-press kid-card p-5 flex items-center gap-4 text-left cursor-pointer"
          >
            <div className="h-14 w-14 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
              <Star className="h-7 w-7 fill-current" />
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Open Sticker Book
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                See all your shiny badges &amp; art!
              </p>
            </div>
          </button>
        )}
      </div>
    </div>
  );
};
