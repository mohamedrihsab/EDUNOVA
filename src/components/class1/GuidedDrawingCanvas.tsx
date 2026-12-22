import React, { useEffect, useRef, useState } from 'react';
import {
  Brush,
  Download,
  Eraser,
  Palette,
  PenTool,
  RotateCcw,
  Sparkles,
  Stamp,
} from 'lucide-react';
import type { ColoringTemplateId } from '../../data/class1Visuals';
import { audioGuide } from '../../services/audioGuideService';

interface GuidedDrawingCanvasProps {
  chapterTitle: string;
  traceText: string;
  drawingPrompt: string;
  coloringTemplate: ColoringTemplateId;
  dir?: 'ltr' | 'rtl';
  onArtworkProgress?: (strokes: number) => void;
}

type DrawMode = 'trace' | 'colour' | 'free';

const CRAYONS = [
  '#EF4444',
  '#F97316',
  '#FACC15',
  '#16A34A',
  '#0284C7',
  '#4F46E5',
  '#A855F7',
  '#EC4899',
  '#78350F',
  '#0F172A',
];

const STAMPS = ['★', '♥', '✿', '●', '▲', '■', '☀', '♪'];

function drawColoringOutline(
  ctx: CanvasRenderingContext2D,
  template: ColoringTemplateId,
  w: number,
  h: number,
) {
  ctx.save();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.setLineDash([]);

  const cx = w / 2;
  const cy = h / 2;

  switch (template) {
    case 'house':
      ctx.strokeRect(cx - 95, cy - 10, 190, 115);
      ctx.beginPath();
      ctx.moveTo(cx - 115, cy - 10);
      ctx.lineTo(cx, cy - 105);
      ctx.lineTo(cx + 115, cy - 10);
      ctx.closePath();
      ctx.stroke();
      ctx.strokeRect(cx - 24, cy + 40, 48, 65);
      ctx.strokeRect(cx - 72, cy + 16, 36, 36);
      ctx.strokeRect(cx + 36, cy + 16, 36, 36);
      break;
    case 'butterfly':
      ctx.beginPath();
      ctx.ellipse(cx - 58, cy - 24, 52, 38, -0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + 58, cy - 24, 52, 38, 0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx - 46, cy + 36, 38, 30, 0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + 46, cy + 36, 38, 30, -0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy + 6, 12, 54, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'fish':
      ctx.beginPath();
      ctx.ellipse(cx - 12, cy, 90, 52, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 76, cy);
      ctx.lineTo(cx + 124, cy - 42);
      ctx.lineTo(cx + 124, cy + 42);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - 56, cy - 12, 8, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'kite':
      ctx.beginPath();
      ctx.moveTo(cx, cy - 95);
      ctx.lineTo(cx + 74, cy - 12);
      ctx.lineTo(cx, cy + 72);
      ctx.lineTo(cx - 74, cy - 12);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - 95);
      ctx.lineTo(cx, cy + 72);
      ctx.moveTo(cx - 74, cy - 12);
      ctx.lineTo(cx + 74, cy - 12);
      ctx.moveTo(cx, cy + 72);
      ctx.quadraticCurveTo(cx - 42, cy + 102, cx + 12, cy + 122);
      ctx.stroke();
      break;
    case 'flower':
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 52, cy - 16 + Math.sin(a) * 52, 30, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx, cy - 16, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy + 62);
      ctx.lineTo(cx, cy + 124);
      ctx.stroke();
      break;
    case 'boat':
      ctx.beginPath();
      ctx.moveTo(cx - 115, cy + 16);
      ctx.lineTo(cx + 115, cy + 16);
      ctx.lineTo(cx + 80, cy + 76);
      ctx.lineTo(cx - 80, cy + 76);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy + 16);
      ctx.lineTo(cx, cy - 88);
      ctx.lineTo(cx + 74, cy + 2);
      ctx.closePath();
      ctx.stroke();
      break;
    case 'robot':
      ctx.strokeRect(cx - 44, cy - 88, 88, 62);
      ctx.strokeRect(cx - 60, cy - 16, 120, 82);
      ctx.strokeRect(cx - 94, cy - 6, 30, 18);
      ctx.strokeRect(cx + 64, cy - 6, 30, 18);
      ctx.strokeRect(cx - 38, cy + 66, 26, 44);
      ctx.strokeRect(cx + 12, cy + 66, 26, 44);
      ctx.beginPath();
      ctx.arc(cx - 18, cy - 58, 10, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy - 58, 10, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'balloon':
      ctx.beginPath();
      ctx.ellipse(cx, cy - 22, 62, 78, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy + 56);
      ctx.quadraticCurveTo(cx - 24, cy + 88, cx + 8, cy + 120);
      ctx.stroke();
      break;
    case 'cat':
      ctx.beginPath();
      ctx.arc(cx, cy + 6, 66, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 52, cy - 32);
      ctx.lineTo(cx - 44, cy - 88);
      ctx.lineTo(cx - 10, cy - 56);
      ctx.moveTo(cx + 52, cy - 32);
      ctx.lineTo(cx + 44, cy - 88);
      ctx.lineTo(cx + 10, cy - 56);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - 24, cy - 6, 8, 0, Math.PI * 2);
      ctx.arc(cx + 24, cy - 6, 8, 0, Math.PI * 2);
      ctx.stroke();
      break;
    default:
      // mango
      ctx.beginPath();
      ctx.ellipse(cx, cy + 6, 64, 84, -0.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + 38, cy - 72, 34, 14, -0.5, 0, Math.PI * 2);
      ctx.stroke();
      break;
  }

  ctx.restore();
}

export const GuidedDrawingCanvas: React.FC<GuidedDrawingCanvasProps> = ({
  chapterTitle,
  traceText,
  drawingPrompt,
  coloringTemplate,
  dir = 'ltr',
  onArtworkProgress,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<DrawMode>('trace');
  const [color, setColor] = useState('#4F46E5');
  const [brushSize, setBrushSize] = useState(8);
  const [eraser, setEraser] = useState(false);
  const [selectedStamp, setSelectedStamp] = useState<string | null>(null);
  const [strokeCount, setStrokeCount] = useState(0);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const resetCanvas = (targetMode: DrawMode) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 680;
    const h = 300;
    canvas.width = w;
    canvas.height = h;

    // Warm crisp drawing sheet background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    // Subtle lined paper dots for neat Class 1 handwriting
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    for (let y = 60; y < h; y += 60) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(w - 24, y);
      ctx.stroke();
    }

    if (targetMode === 'trace') {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const fontPx = traceText.length > 10 ? 54 : 74;
      ctx.font = `800 ${fontPx}px "Plus Jakarta Sans", "Noto Sans Malayalam", "Noto Naskh Arabic", sans-serif`;
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 7]);
      ctx.strokeText(traceText, w / 2, h / 2);
      ctx.restore();
    } else if (targetMode === 'colour') {
      drawColoringOutline(ctx, coloringTemplate, w, h);
    }

    setStrokeCount(0);
  };

  useEffect(() => {
    resetCanvas(mode);
  }, [mode, traceText, coloringTemplate]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pt = getCoords(e);

    if (selectedStamp && !eraser) {
      ctx.save();
      ctx.font = 'bold 36px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      ctx.fillText(selectedStamp, pt.x, pt.y);
      ctx.restore();
      const next = strokeCount + 1;
      setStrokeCount(next);
      onArtworkProgress?.(next);
      return;
    }

    drawingRef.current = true;
    lastPointRef.current = pt;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPointRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pt = getCoords(e);
    ctx.save();
    ctx.strokeStyle = eraser ? '#FFFFFF' : color;
    ctx.lineWidth = eraser ? brushSize * 2.2 : brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();
    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPointRef.current = null;
    const next = strokeCount + 1;
    setStrokeCount(next);
    onArtworkProgress?.(next);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `edunova-${chapterTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'drawing'}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    audioGuide.speak('Wonderful drawing saved!', 'en-IN');
  };

  return (
    <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div dir={dir} className="space-y-1 min-w-0 flex-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300">
            <Palette className="h-4 w-4" />
            Hands-On Drawing, Tracing &amp; Colouring Studio
          </div>
          <p className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-snug">
            {drawingPrompt}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {([
            { id: 'trace', label: 'Trace', icon: PenTool },
            { id: 'colour', label: 'Colour', icon: Brush },
            { id: 'free', label: 'Free Draw', icon: Sparkles },
          ] as const).map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  setSelectedStamp(null);
                  setEraser(false);
                }}
                className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                  mode === m.id
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-white dark:bg-[#151C30] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Canvas drawing pad */}
      <div className="rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white overflow-hidden shadow-xs">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-auto block cursor-crosshair touch-none"
        />
      </div>

      {/* Crayon palette, stamps & actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CRAYONS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Choose crayon ${c}`}
              onClick={() => {
                setColor(c);
                setEraser(false);
              }}
              className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-transform ${
                color === c && !eraser
                  ? 'border-slate-900 dark:border-white scale-110'
                  : 'border-white shadow-xs'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
          <div className="w-px h-6 bg-slate-300 dark:bg-slate-700 mx-1" />
          {[5, 10, 18].map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setBrushSize(sz)}
              className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer ${
                brushSize === sz
                  ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30]'
              }`}
              aria-label={`Brush size ${sz}`}
            >
              <span
                className="rounded-full bg-slate-800 dark:bg-slate-200 block"
                style={{ width: Math.min(18, sz), height: Math.min(18, sz) }}
              />
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setEraser((v) => !v);
              setSelectedStamp(null);
            }}
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg border text-xs font-semibold cursor-pointer ${
              eraser
                ? 'bg-slate-900 border-slate-900 text-white'
                : 'bg-white dark:bg-[#151C30] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" /> Eraser
          </button>
          <button
            type="button"
            onClick={() => resetCanvas(mode)}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Save Art
          </button>
        </div>
      </div>

      {/* Fun sticker stamps row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-indigo-100 dark:border-indigo-900/50">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-400 mr-1">
            <Stamp className="h-3.5 w-3.5" /> Stickers:
          </span>
          {STAMPS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setSelectedStamp((cur) => (cur === st ? null : st));
                setEraser(false);
              }}
              className={`w-8 h-8 rounded-lg border text-base cursor-pointer ${
                selectedStamp === st
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-800 dark:text-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <span className="text-xs font-mono-num text-emerald-700 dark:text-emerald-400 font-semibold">
          {strokeCount > 0 ? `Lovely artwork! ${strokeCount} stroke${strokeCount === 1 ? '' : 's'}` : 'Use your finger or mouse to draw!'}
        </span>
      </div>
    </div>
  );
};
