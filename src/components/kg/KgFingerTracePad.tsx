import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Sparkles, Star, Volume2 } from 'lucide-react';
import { audioGuide } from '../../services/audioGuideService';
import { soundEffects } from '../../services/soundEffectsService';

export interface KgTraceItem {
  char: string;
  label: string;
  emoji: string;
  speakText?: string;
  lang?: 'en-IN' | 'ml-IN';
}

interface KgFingerTracePadProps {
  title: string;
  items: KgTraceItem[];
  accentBg?: string;
  onComplete: (item: KgTraceItem) => void;
  useMalayalamFont?: boolean;
}

const BRUSH_COLORS = ['#F43F5E', '#F59E0B', '#10B981', '#0EA5E9', '#8B5CF6', '#EC4899'];

/**
 * Reusable giant touch/mouse finger-tracing canvas for KG kids.
 * Displays a big faded guide character/number for joyful tracing with rainbow strokes.
 */
export const KgFingerTracePad: React.FC<KgFingerTracePadProps> = ({
  title,
  items,
  accentBg = 'bg-teal-500 border-teal-600 shadow-[0_4px_0_#0F766E]',
  onComplete,
  useMalayalamFont = false,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [colorIdx, setColorIdx] = useState(0);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [celebrated, setCelebrated] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const activeItem = items[selectedIdx % items.length];

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    setCelebrated(false);
  };

  useEffect(() => {
    clearCanvas();
  }, [selectedIdx]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getPoint(e);
    lastPointRef.current = pt;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = BRUSH_COLORS[colorIdx];
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 13, 0, Math.PI * 2);
      ctx.fill();
    }
    setHasDrawn(true);
    setCelebrated(false);
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !lastPointRef.current) return;

    const pt = getPoint(e);
    ctx.strokeStyle = BRUSH_COLORS[colorIdx];
    ctx.lineWidth = 26;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPointRef.current = pt;
  };

  const endDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (canvasRef.current?.hasPointerCapture(e.pointerId)) {
      canvasRef.current.releasePointerCapture(e.pointerId);
    }
    drawingRef.current = false;
    lastPointRef.current = null;
  };

  const speakItem = (item: KgTraceItem) => {
    audioGuide.unlock();
    audioGuide.speak(item.speakText || item.char, item.lang || 'en-IN', {
      id: `kg-trace-${item.char}`,
      unmute: true,
    });
  };

  const handleDone = () => {
    soundEffects.playApplause();
    soundEffects.playSparkle();
    setCelebrated(true);
    onComplete(activeItem);
    audioGuide.playPraise(activeItem.lang || 'en-IN');
  };

  return (
    <div className="kid-card p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>{activeItem.emoji}</span>
            <span>{title}</span>
          </h3>
          <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">
            Trace the big faded shape with your finger or mouse!
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEffects.playTap();
            speakItem(activeItem);
          }}
          className={`kid-press min-h-[48px] px-4 rounded-2xl border-2 text-white font-display font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer ${accentBg}`}
        >
          <Volume2 className="h-4 w-4" /> Hear {activeItem.char}
        </button>
      </div>

      {/* Character Selector */}
      <div className="grid grid-cols-5 gap-2">
        {items.map((item, idx) => {
          const active = idx === selectedIdx;
          return (
            <button
              key={item.char}
              type="button"
              onClick={() => {
                soundEffects.playFlip();
                setSelectedIdx(idx);
                speakItem(item);
              }}
              className={`kid-press min-h-[60px] rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                active
                  ? 'bg-amber-400 border-amber-500 text-amber-950 shadow-[0_3px_0_#D97706] scale-[1.03]'
                  : 'bg-white dark:bg-[#1E2942] border-[#E8E2D5] dark:border-slate-700 text-slate-800 dark:text-slate-100'
              }`}
            >
              <span
                className={`${
                  useMalayalamFont ? "font-['Noto_Sans_Malayalam',sans-serif]" : 'font-display'
                } text-2xl sm:text-3xl font-bold leading-none`}
              >
                {item.char}
              </span>
              <span className="text-[10px] font-bold opacity-80 truncate max-w-full px-1">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Rainbow Brush Palette */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {BRUSH_COLORS.map((hex, idx) => (
            <button
              key={hex}
              type="button"
              aria-label={`Select color ${idx + 1}`}
              onClick={() => {
                soundEffects.playTap();
                setColorIdx(idx);
              }}
              className={`kid-press h-10 w-10 rounded-full border-3 cursor-pointer transition-transform ${
                colorIdx === idx ? 'border-slate-900 dark:border-white scale-115 shadow-md' : 'border-white shadow-sm'
              }`}
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            soundEffects.playWhoosh();
            clearCanvas();
          }}
          className="kid-press min-h-[44px] px-4 rounded-2xl border-2 border-[#E8E2D5] dark:border-slate-700 bg-white dark:bg-slate-800 font-display font-bold text-xs sm:text-sm text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Eraser className="h-4 w-4" /> Clear
        </button>
      </div>

      {/* Giant Tracing Surface */}
      <div className="relative mx-auto max-w-xl aspect-[4/3] rounded-3xl border-3 border-dashed border-amber-300 dark:border-amber-700 bg-[#FFFDF7] dark:bg-[#0F172A] overflow-hidden touch-none select-none shadow-inner">
        {/* Giant faded guide */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 flex items-center justify-center ${
            useMalayalamFont ? "font-['Noto_Sans_Malayalam',sans-serif]" : 'font-display'
          } text-[180px] sm:text-[230px] font-bold text-slate-200/90 dark:text-slate-700/70 leading-none`}
        >
          {activeItem.char}
        </div>

        {/* Drawing layer */}
        <canvas
          ref={canvasRef}
          width={640}
          height={480}
          onPointerDown={startDraw}
          onPointerMove={moveDraw}
          onPointerUp={endDraw}
          onPointerCancel={endDraw}
          className="relative z-10 h-full w-full cursor-crosshair touch-none"
        />

        {!hasDrawn && (
          <div className="pointer-events-none absolute bottom-3 inset-x-0 z-20 flex justify-center">
            <span className="rounded-full bg-amber-100/95 dark:bg-amber-950/90 border border-amber-300 px-4 py-1 font-display text-xs font-bold text-amber-900 dark:text-amber-200">
              Start drawing right over “{activeItem.char}”!
            </span>
          </div>
        )}
      </div>

      {/* Celebration CTA */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleDone}
          className="kid-press min-h-[54px] px-7 rounded-2xl bg-emerald-500 hover:bg-emerald-400 border-2 border-emerald-600 text-white font-display font-bold text-base shadow-[0_4px_0_#047857] inline-flex items-center gap-2 cursor-pointer"
        >
          <Sparkles className="h-5 w-5" />
          {celebrated ? 'Yay! Earned a Star!' : 'I Traced It!'}
        </button>

        {celebrated && (
          <button
            type="button"
            onClick={() => {
              soundEffects.playFlip();
              setSelectedIdx((i) => (i + 1) % items.length);
            }}
            className="kid-press min-h-[54px] px-6 rounded-2xl bg-amber-400 border-2 border-amber-500 text-amber-950 font-display font-bold text-base shadow-[0_4px_0_#D97706] inline-flex items-center gap-2 cursor-pointer"
          >
            <Star className="h-5 w-5 fill-amber-950/20" />
            Next One!
          </button>
        )}
      </div>
    </div>
  );
};
