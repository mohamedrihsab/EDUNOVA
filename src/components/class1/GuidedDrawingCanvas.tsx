import React, { useEffect, useRef, useState } from 'react';
import {
  Brush,
  Download,
  Eraser,
  Palette,
  PenTool,
  Redo2,
  RotateCcw,
  Save,
  Sparkles,
  Stamp,
  Undo2,
  Grid,
} from 'lucide-react';
import type { ColoringTemplateId } from '../../data/class1Visuals';
import { audioGuide } from '../../services/audioGuideService';

interface GuidedDrawingCanvasProps {
  chapterId?: string;
  chapterTitle: string;
  traceText: string;
  drawingPrompt: string;
  coloringTemplate: ColoringTemplateId;
  dir?: 'ltr' | 'rtl';
  onArtworkProgress?: (strokes: number) => void;
  onSaveToGallery?: (dataUrl: string) => void;
}

type DrawMode = 'trace' | 'colour' | 'free';
type PaperStyle = 'blank' | 'ruled' | 'fourline' | 'grid';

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

const STAMPS = ['★', '♥', '✿', '●', '▲', '■', '☀', '♪', '♦', '☾'];

const ALL_TEMPLATES: { id: ColoringTemplateId; label: string }[] = [
  { id: 'house', label: 'House' },
  { id: 'butterfly', label: 'Butterfly' },
  { id: 'fish', label: 'Fish' },
  { id: 'kite', label: 'Kite' },
  { id: 'flower', label: 'Flower' },
  { id: 'boat', label: 'Boat' },
  { id: 'robot', label: 'Robot' },
  { id: 'mango', label: 'Mango' },
  { id: 'balloon', label: 'Balloon' },
  { id: 'cat', label: 'Cat' },
  { id: 'sun_cloud', label: 'Sun & Cloud' },
  { id: 'bus', label: 'School Bus' },
  { id: 'apple_tree', label: 'Apple Tree' },
  { id: 'umbrella', label: 'Umbrella' },
  { id: 'cupcake', label: 'Cupcake' },
  { id: 'star_moon', label: 'Star & Moon' },
  { id: 'elephant', label: 'Elephant' },
  { id: 'coconut_tree', label: 'Coconut Tree' },
  { id: 'peacock', label: 'Peacock' },
  { id: 'train', label: 'Toy Train' },
  { id: 'lantern', label: 'Lantern' },
  { id: 'clock', label: 'Clock' },
];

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
      ctx.strokeRect(cx - 60, cy - 15, 120, 120);
      ctx.beginPath();
      ctx.moveTo(cx - 78, cy - 15);
      ctx.lineTo(cx, cy - 95);
      ctx.lineTo(cx + 78, cy - 15);
      ctx.closePath();
      ctx.stroke();
      ctx.strokeRect(cx - 16, cy + 49, 32, 56);
      ctx.strokeRect(cx - 46, cy + 8, 26, 26);
      ctx.strokeRect(cx + 20, cy + 8, 26, 26);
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
    case 'sun_cloud':
      ctx.beginPath();
      ctx.arc(cx - 72, cy - 32, 46, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(cx - 72 + Math.cos(a) * 56, cy - 32 + Math.sin(a) * 56);
        ctx.lineTo(cx - 72 + Math.cos(a) * 74, cy - 32 + Math.sin(a) * 74);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx + 40, cy + 28, 36, 0, Math.PI * 2);
      ctx.arc(cx + 84, cy + 32, 28, 0, Math.PI * 2);
      ctx.arc(cx + 8, cy + 34, 26, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'bus':
      ctx.strokeRect(cx - 135, cy - 48, 270, 96);
      ctx.strokeRect(cx - 116, cy - 32, 50, 38);
      ctx.strokeRect(cx - 52, cy - 32, 50, 38);
      ctx.strokeRect(cx + 12, cy - 32, 50, 38);
      ctx.strokeRect(cx + 76, cy - 32, 44, 52);
      ctx.beginPath();
      ctx.arc(cx - 76, cy + 56, 26, 0, Math.PI * 2);
      ctx.arc(cx + 76, cy + 56, 26, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'apple_tree':
      ctx.strokeRect(cx - 20, cy + 26, 40, 88);
      ctx.beginPath();
      ctx.arc(cx, cy - 22, 74, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - 32, cy - 34, 12, 0, Math.PI * 2);
      ctx.arc(cx + 28, cy - 18, 12, 0, Math.PI * 2);
      ctx.arc(cx - 6, cy + 8, 12, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'umbrella':
      ctx.beginPath();
      ctx.arc(cx, cy + 16, 102, Math.PI, 0);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy + 16);
      ctx.lineTo(cx, cy + 92);
      ctx.quadraticCurveTo(cx, cy + 114, cx - 26, cy + 110);
      ctx.stroke();
      break;
    case 'cupcake':
      ctx.beginPath();
      ctx.moveTo(cx - 68, cy + 12);
      ctx.lineTo(cx + 68, cy + 12);
      ctx.lineTo(cx + 46, cy + 92);
      ctx.lineTo(cx - 46, cy + 92);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - 12, 66, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - 86, 16, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'star_moon':
      ctx.beginPath();
      ctx.arc(cx - 64, cy, 56, 0.4, Math.PI * 1.65);
      ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? 58 : 24;
        const px = cx + 72 + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      break;
    case 'elephant':
      ctx.beginPath();
      ctx.ellipse(cx - 12, cy + 12, 76, 54, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 68, cy - 18, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + 46, cy - 22, 24, 34, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 104, cy - 4);
      ctx.quadraticCurveTo(cx + 132, cy + 28, cx + 108, cy + 58);
      ctx.quadraticCurveTo(cx + 96, cy + 68, cx + 90, cy + 54);
      ctx.stroke();
      ctx.strokeRect(cx - 58, cy + 56, 26, 48);
      ctx.strokeRect(cx + 6, cy + 56, 26, 48);
      ctx.beginPath();
      ctx.arc(cx + 76, cy - 28, 5, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'coconut_tree':
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy + 120);
      ctx.quadraticCurveTo(cx - 4, cy + 30, cx + 10, cy - 44);
      ctx.moveTo(cx + 12, cy + 120);
      ctx.quadraticCurveTo(cx + 22, cy + 34, cx + 26, cy - 44);
      ctx.stroke();
      for (const a of [-2.6, -2.0, -1.2, -0.5, 0.25, -3.1]) {
        ctx.beginPath();
        ctx.moveTo(cx + 18, cy - 46);
        ctx.quadraticCurveTo(
          cx + 18 + Math.cos(a) * 62,
          cy - 54 + Math.sin(a) * 58,
          cx + 18 + Math.cos(a) * 106,
          cy - 32 + Math.sin(a) * 74,
        );
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx + 4, cy - 32, 12, 0, Math.PI * 2);
      ctx.arc(cx + 26, cy - 30, 12, 0, Math.PI * 2);
      ctx.arc(cx + 16, cy - 16, 12, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'peacock':
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + (i * Math.PI) / 6;
        ctx.beginPath();
        ctx.ellipse(
          cx + Math.cos(a) * 76,
          cy + 8 + Math.sin(a) * 68,
          18,
          36,
          a + Math.PI / 2,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 90, cy + 8 + Math.sin(a) * 80, 6, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.ellipse(cx, cy + 44, 34, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - 16, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 18, cy - 18);
      ctx.lineTo(cx + 36, cy - 12);
      ctx.lineTo(cx + 18, cy - 6);
      ctx.stroke();
      break;
    case 'train':
      ctx.strokeRect(cx - 126, cy - 12, 86, 62);
      ctx.strokeRect(cx - 110, cy - 58, 54, 46);
      ctx.strokeRect(cx - 48, cy - 52, 20, 40);
      ctx.strokeRect(cx - 26, cy + 4, 72, 46);
      ctx.strokeRect(cx + 58, cy + 4, 72, 46);
      ctx.beginPath();
      ctx.moveTo(cx - 40, cy + 28);
      ctx.lineTo(cx - 26, cy + 28);
      ctx.moveTo(cx + 46, cy + 28);
      ctx.lineTo(cx + 58, cy + 28);
      ctx.stroke();
      for (const wx of [-104, -64, 0, 32, 82, 114]) {
        ctx.beginPath();
        ctx.arc(cx + wx, cy + 64, 15, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    case 'lantern':
      ctx.beginPath();
      ctx.arc(cx, cy - 92, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeRect(cx - 32, cy - 76, 64, 16);
      ctx.beginPath();
      ctx.moveTo(cx - 46, cy - 60);
      ctx.lineTo(cx + 46, cy - 60);
      ctx.lineTo(cx + 62, cy + 12);
      ctx.lineTo(cx + 36, cy + 72);
      ctx.lineTo(cx - 36, cy + 72);
      ctx.lineTo(cx - 62, cy + 12);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - 60);
      ctx.lineTo(cx, cy + 72);
      ctx.stroke();
      ctx.strokeRect(cx - 28, cy + 72, 56, 16);
      break;
    case 'clock':
      ctx.beginPath();
      ctx.arc(cx, cy, 88, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 70, cy + Math.sin(a) * 70);
        ctx.lineTo(cx + Math.cos(a) * 82, cy + Math.sin(a) * 82);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, cy - 52);
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 38, cy + 18);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.stroke();
      break;
    default:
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

function drawPaperLines(ctx: CanvasRenderingContext2D, style: PaperStyle, w: number, h: number) {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  if (style === 'ruled') {
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    for (let y = 50; y < h; y += 50) {
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(w - 20, y);
      ctx.stroke();
    }
  } else if (style === 'fourline') {
    for (let base = 85; base < h; base += 105) {
      ctx.strokeStyle = '#FDA4AF';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(20, base - 42);
      ctx.lineTo(w - 20, base - 42);
      ctx.moveTo(20, base + 22);
      ctx.lineTo(w - 20, base + 22);
      ctx.stroke();
      ctx.strokeStyle = '#93C5FD';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(20, base - 16);
      ctx.lineTo(w - 20, base - 16);
      ctx.moveTo(20, base + 4);
      ctx.lineTo(w - 20, base + 4);
      ctx.stroke();
    }
  } else if (style === 'grid') {
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    for (let x = 34; x < w; x += 34) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 34; y < h; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }
}

export const GuidedDrawingCanvas: React.FC<GuidedDrawingCanvasProps> = ({
  chapterTitle,
  traceText,
  drawingPrompt,
  coloringTemplate,
  dir = 'ltr',
  onArtworkProgress,
  onSaveToGallery,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<DrawMode>('trace');
  const [paper, setPaper] = useState<PaperStyle>('ruled');
  const [activeTemplate, setActiveTemplate] = useState<ColoringTemplateId>(coloringTemplate);
  const [color, setColor] = useState('#4F46E5');
  const [rainbow, setRainbow] = useState(false);
  const [brushSize, setBrushSize] = useState(8);
  const [eraser, setEraser] = useState(false);
  const [selectedStamp, setSelectedStamp] = useState<string | null>(null);
  const [strokeCount, setStrokeCount] = useState(0);
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const historyRef = useRef<string[]>([]);
  const redoRef = useRef<string[]>([]);
  const hueRef = useRef(0);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const syncHistoryFlags = () => {
    setCanUndo(historyRef.current.length > 1);
    setCanRedo(redoRef.current.length > 0);
  };

  const snapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    historyRef.current = [...historyRef.current.slice(-14), canvas.toDataURL('image/png')];
    redoRef.current = [];
    syncHistoryFlags();
  };

  const restoreDataUrl = (url: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = url;
  };

  const resetCanvas = (targetMode: DrawMode, targetTemplate = activeTemplate, targetPaper = paper) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 680;
    const h = 300;
    canvas.width = w;
    canvas.height = h;

    drawPaperLines(ctx, targetPaper, w, h);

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
      drawColoringOutline(ctx, targetTemplate, w, h);
    }

    historyRef.current = [canvas.toDataURL('image/png')];
    redoRef.current = [];
    syncHistoryFlags();
    setStrokeCount(0);
  };

  useEffect(() => {
    setActiveTemplate(coloringTemplate);
  }, [coloringTemplate]);

  useEffect(() => {
    resetCanvas(mode, activeTemplate, paper);
  }, [mode, traceText, activeTemplate, paper]);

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
      snapshot();
      ctx.save();
      ctx.font = 'bold 36px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = rainbow ? `hsl(${hueRef.current}, 85%, 52%)` : color;
      hueRef.current = (hueRef.current + 36) % 360;
      ctx.fillText(selectedStamp, pt.x, pt.y);
      ctx.restore();
      const next = strokeCount + 1;
      setStrokeCount(next);
      onArtworkProgress?.(next);
      return;
    }

    snapshot();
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
    if (eraser) {
      ctx.strokeStyle = '#FFFFFF';
    } else if (rainbow) {
      ctx.strokeStyle = `hsl(${hueRef.current}, 90%, 50%)`;
      hueRef.current = (hueRef.current + 5) % 360;
    } else {
      ctx.strokeStyle = color;
    }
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

  const handleUndo = () => {
    if (historyRef.current.length <= 1) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    redoRef.current = [...redoRef.current, canvas.toDataURL('image/png')];
    const prev = historyRef.current.pop()!;
    restoreDataUrl(prev);
  };

  const handleRedo = () => {
    if (redoRef.current.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    historyRef.current = [...historyRef.current, canvas.toDataURL('image/png')];
    const nextUrl = redoRef.current.pop()!;
    restoreDataUrl(nextUrl);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `edunova-${chapterTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'drawing'}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    audioGuide.speak('Wonderful drawing downloaded!', 'en-IN');
  };

  const handleSaveGallery = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    onSaveToGallery?.(url);
    setSavedToast('Saved to Art Wall! ✓');
    audioGuide.speak('Saved to your personal Art Wall! You earned a shiny sticker!', 'en-IN');
    setTimeout(() => setSavedToast(null), 3000);
  };

  return (
    <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div dir={dir} className="space-y-1 min-w-0 flex-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300">
            <Palette className="h-4 w-4" />
            Deluxe Drawing, Tracing &amp; Colouring Studio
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

      {/* Mode-specific selector bar: 16 coloring pages OR paper style */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        {mode === 'colour' ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-slate-600 dark:text-slate-400">Page:</span>
            <select
              aria-label="Choose coloring page"
              value={activeTemplate}
              onChange={(e) => setActiveTemplate(e.target.value as ColoringTemplateId)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#151C30] text-xs font-semibold cursor-pointer"
            >
              {ALL_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.label}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-400">
              <Grid className="h-3.5 w-3.5" /> Paper:
            </span>
            {([
              ['blank', 'Blank'],
              ['ruled', 'Ruled'],
              ['fourline', '4-Line'],
              ['grid', 'Grid'],
            ] as const).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => setPaper(id)}
                className={`min-h-[40px] sm:min-h-[34px] px-2.5 py-1 rounded-lg border font-semibold cursor-pointer ${
                  paper === id
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-600 dark:text-slate-300'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!canUndo}
            onClick={() => {
              handleUndo();
              syncHistoryFlags();
            }}
            aria-label="Undo last stroke"
            className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-[34px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Undo2 className="h-3.5 w-3.5" /> Undo
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={() => {
              handleRedo();
              syncHistoryFlags();
            }}
            aria-label="Redo stroke"
            className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-[34px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Redo2 className="h-3.5 w-3.5" /> Redo
          </button>
        </div>
      </div>

      {/* Canvas drawing pad */}
      <div className="rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white overflow-hidden shadow-xs">
        <canvas
          ref={canvasRef}
          width={680}
          height={300}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-auto block cursor-crosshair touch-none"
        />
      </div>

      {/* Crayon palette, rainbow brush, brush size & save actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CRAYONS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Choose crayon ${c}`}
              onClick={() => {
                setColor(c);
                setRainbow(false);
                setEraser(false);
              }}
              className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-transform ${
                color === c && !eraser && !rainbow
                  ? 'border-slate-900 dark:border-white scale-110'
                  : 'border-white shadow-xs'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
          <button
            type="button"
            onClick={() => {
              setRainbow((r) => !r);
              setEraser(false);
            }}
            title="Magic Rainbow Brush"
            className={`px-2.5 h-8 rounded-full border-2 text-[11px] font-extrabold text-white cursor-pointer ${
              rainbow ? 'border-slate-900 dark:border-white scale-105' : 'border-white'
            }`}
            style={{
              background: 'linear-gradient(90deg, #EF4444, #F59E0B, #22C55E, #0EA5E9, #8B5CF6)',
            }}
          >
            Magic
          </button>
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
            onClick={() => resetCanvas(mode, activeTemplate, paper)}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          {onSaveToGallery && (
            <button
              type="button"
              onClick={handleSaveGallery}
              className="btn-tactile inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" /> Save to Art Wall
            </button>
          )}
          <button
            type="button"
            onClick={handleDownload}
            className="btn-tactile inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Download PNG
          </button>
        </div>
      </div>

      {/* Fun sticker stamps row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-indigo-100 dark:border-indigo-900/50">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-400 mr-1">
            <Stamp className="h-3.5 w-3.5" /> Stickers:
          </span>
          {STAMPS.map((st, idx) => (
            <button
              key={st}
              type="button"
              aria-label={`Use stamp ${idx + 1} (${st})`}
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
          {savedToast || (strokeCount > 0 ? `Lovely artwork! ${strokeCount} stroke${strokeCount === 1 ? '' : 's'}` : 'Draw with finger, stylus, or mouse!')}
        </span>
      </div>
    </div>
  );
};
