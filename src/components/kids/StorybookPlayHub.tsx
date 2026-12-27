import React, { useState } from 'react';
import {
  ArrowLeft,
  Calculator,
  Gamepad2,
  Music,
  Palette,
  Shapes,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { CanonicalChapter } from '../../data/class1Canonical';
import type { ChapterVisualBlueprint } from '../../data/class1Visuals';
import { KG_ASSETS, STORYBOOK_ASSETS } from '../../data/storybookAssets';
import { soundEffects } from '../../services/soundEffectsService';
import { Class1ActivityDeck } from '../class1/Class1ActivityDeck';
import { GuidedDrawingCanvas } from '../class1/GuidedDrawingCanvas';
import { PipMascot } from './PipMascot';

interface StorybookPlayHubProps {
  studentName: string;
  chapter: CanonicalChapter;
  blueprint: ChapterVisualBlueprint;
  onActivityCompleted: (gameId: string) => void;
  onSaveArt: (dataUrl: string) => void;
  onOpenRhymes?: () => void;
}

type PlayMode = 'menu' | 'games' | 'draw';

/**
 * Bright, chunky "Play" tab for Classes 1-4.
 * Lets young children pick between Fun Learning Games and the Crayon Drawing Pad
 * with zero cluttered toolbars or technical labels.
 */
export const StorybookPlayHub: React.FC<StorybookPlayHubProps> = ({
  studentName,
  chapter,
  blueprint,
  onActivityCompleted,
  onSaveArt,
  onOpenRhymes,
}) => {
  const [mode, setMode] = useState<PlayMode>('menu');

  const openMode = (next: PlayMode) => {
    soundEffects.playFlip();
    setMode(next);
  };

  if (mode === 'draw') {
    return (
      <div className="space-y-4 animate-fade-up">
        <button
          type="button"
          onClick={() => openMode('menu')}
          className="kid-press inline-flex items-center gap-2 min-h-[50px] px-5 rounded-2xl bg-white dark:bg-[#1A233A] border-2 border-[#E8E2D5] dark:border-slate-700 font-display font-semibold text-base shadow-[0_3px_0_#E5DEC9] dark:shadow-[0_3px_0_#0B1120] cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Play
        </button>
        <div className="kid-card p-3 sm:p-5">
          <GuidedDrawingCanvas
            chapterId={chapter.id}
            chapterTitle="My Crayon Pad"
            traceText={blueprint.traceText}
            drawingPrompt="Color a bright picture with crayons and stamps!"
            coloringTemplate={blueprint.coloringTemplate}
            dir={chapter.dir}
            onSaveToGallery={(url) => {
              soundEffects.playFanfare();
              onSaveArt(url);
            }}
          />
        </div>
      </div>
    );
  }

  if (mode === 'games') {
    return (
      <div className="space-y-4 animate-fade-up">
        <button
          type="button"
          onClick={() => openMode('menu')}
          className="kid-press inline-flex items-center gap-2 min-h-[50px] px-5 rounded-2xl bg-white dark:bg-[#1A233A] border-2 border-[#E8E2D5] dark:border-slate-700 font-display font-semibold text-base shadow-[0_3px_0_#E5DEC9] dark:shadow-[0_3px_0_#0B1120] cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Play
        </button>
        <div className="kid-card p-3 sm:p-5">
          <Class1ActivityDeck
            chapter={chapter}
            blueprint={blueprint}
            onActivityCompleted={(gameId) => {
              soundEffects.playCorrect();
              onActivityCompleted(gameId);
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up max-w-5xl mx-auto">
      {/* Play Header */}
      <section className="kid-card p-6 bg-gradient-to-br from-orange-50 via-[#FFFDF7] to-amber-50 dark:from-orange-950/35 dark:via-[#1A233A] dark:to-amber-950/25 border-orange-200 dark:border-orange-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PipMascot
          size="md"
          message={`Play time, ${studentName}! Want to play games or draw with crayons?`}
        />
      </section>

      {/* Big Picture Choice Cards */}
      <div className={`grid grid-cols-1 gap-6 ${onOpenRhymes ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        <button
          type="button"
          onClick={() => openMode('games')}
          className="kid-press group overflow-hidden text-left rounded-3xl border-2 border-amber-300 dark:border-amber-700 bg-white dark:bg-[#1A233A] shadow-[0_6px_0_#FCD34D] dark:shadow-[0_6px_0_#78350F] cursor-pointer flex flex-col"
        >
          <div className="h-52 w-full overflow-hidden bg-amber-100">
            <img
              src={STORYBOOK_ASSETS.worldMathMango}
              alt="Learning games"
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
          <div className="p-6 space-y-3">
            <div className="inline-flex items-center gap-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              <Gamepad2 className="h-7 w-7 text-amber-500" />
              Fun Games
            </div>
            <p className="text-base text-slate-600 dark:text-slate-300">
              Count mangoes, pop balloons, match shapes, play music, and hear animal voices!
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-xs font-bold text-amber-800 dark:text-amber-200">
              <span className="inline-flex items-center gap-1"><Calculator className="h-3.5 w-3.5" /> Numbers</span>
              <span className="inline-flex items-center gap-1"><Shapes className="h-3.5 w-3.5" /> Shapes</span>
              <span className="inline-flex items-center gap-1"><Music className="h-3.5 w-3.5" /> Xylophone</span>
              <span className="inline-flex items-center gap-1"><Volume2 className="h-3.5 w-3.5" /> Sounds</span>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => openMode('draw')}
          className="kid-press group overflow-hidden text-left rounded-3xl border-2 border-pink-300 dark:border-pink-800 bg-white dark:bg-[#1A233A] shadow-[0_6px_0_#F9A8D4] dark:shadow-[0_6px_0_#831843] cursor-pointer flex flex-col"
        >
          <div className="h-52 w-full overflow-hidden bg-pink-100">
            <img
              src={STORYBOOK_ASSETS.worldEvsHills}
              alt="Crayon drawing pad"
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
          <div className="p-6 space-y-3">
            <div className="inline-flex items-center gap-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              <Palette className="h-7 w-7 text-pink-500" />
              Draw &amp; Paint
            </div>
            <p className="text-base text-slate-600 dark:text-slate-300">
              Trace letters, color cute pictures, add sparkly stamps, and save your art!
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-xs font-bold text-pink-800 dark:text-pink-200">
              <span className="inline-flex items-center gap-1"><Sparkles className="h-3.5 w-3.5" /> 22 Coloring Pages &amp; Stamps</span>
            </div>
          </div>
        </button>

        {onOpenRhymes && (
          <button
            type="button"
            onClick={() => {
              soundEffects.playFlip();
              onOpenRhymes();
            }}
            className="kid-press group overflow-hidden text-left rounded-3xl border-2 border-violet-300 dark:border-violet-700 bg-white dark:bg-[#1A233A] shadow-[0_6px_0_#C4B5FD] dark:shadow-[0_6px_0_#4C1D95] cursor-pointer flex flex-col"
          >
            <div className="h-52 w-full overflow-hidden bg-violet-100">
              <img
                src={KG_ASSETS.funCorner}
                alt="Sing rhymes"
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-6 space-y-3">
              <div className="inline-flex items-center gap-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                <Music className="h-7 w-7 text-violet-500" />
                Sing Rhymes
              </div>
              <p className="text-base text-slate-600 dark:text-slate-300">
                Sing along to 110 joyful rhymes with word-by-word karaoke lyrics!
              </p>
              <div className="flex flex-wrap gap-2 pt-1 text-xs font-bold text-violet-800 dark:text-violet-200">
                <span className="inline-flex items-center gap-1"><Music className="h-3.5 w-3.5" /> 110 Songs &amp; Favorites</span>
              </div>
            </div>
          </button>
        )}
      </div>
    </div>
  );
};
