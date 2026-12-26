import React, { useEffect, useRef, useState } from 'react';
import { MathDisplay } from './MathDisplay';
import type { BlackboardCommand, BoardStyle } from '../types/edunova';
import { Eraser, PenTool, Trash2, RotateCcw } from 'lucide-react';

interface InteractiveBlackboardProps {
  commands: BlackboardCommand[];
  elapsedMs: number;
  boardStyle: BoardStyle;
  onChangeBoardStyle: (style: BoardStyle) => void;
  extraNote?: string;
  dir?: 'ltr' | 'rtl';
}

const BOARD_STYLES: { id: BoardStyle; label: string; className: string; isLight: boolean }[] = [
  { id: 'chalk', label: 'Chalkboard', className: 'chalk-board text-[#F8FAFC]', isLight: false },
  { id: 'grid', label: 'Grid', className: 'grid-board text-[#F8FAFC]', isLight: false },
  { id: 'white', label: 'Whiteboard', className: 'white-board text-[#172033]', isLight: true },
  { id: 'ruled', label: 'Notebook', className: 'ruled-board text-[#172033]', isLight: true },
];

export const InteractiveBlackboard: React.FC<InteractiveBlackboardProps> = ({
  commands,
  elapsedMs,
  boardStyle,
  onChangeBoardStyle,
  extraNote,
  dir = 'ltr',
}) => {
  const hasArabicText = (txt?: string) => Boolean(txt && /[\u0600-\u06FF]/.test(txt));
  const styleMeta = BOARD_STYLES.find((s) => s.id === boardStyle) || BOARD_STYLES[0];
  const isLight = styleMeta.isLight;

  // Student freehand annotation canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawMode, setDrawMode] = useState<'none' | 'pen' | 'eraser'>('none');
  const [inkColor, setInkColor] = useState<string>('#FDE68A');
  const isDrawingRef = useRef(false);

  useEffect(() => {
    setInkColor(isLight ? '#4F46E5' : '#FDE68A');
  }, [isLight]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (drawMode === 'none') return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    isDrawingRef.current = true;
    const { x, y } = getPointerPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || drawMode === 'none') return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const { x, y } = getPointerPos(e);
    if (drawMode === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 22;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = inkColor;
      ctx.lineWidth = 3;
    }
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const colorForTheme = (hex?: string) => {
    if (!hex) return isLight ? '#172033' : '#F8FAFC';
    if (!isLight) return hex;
    const map: Record<string, string> = {
      '#F8FAFC': '#172033',
      '#E2E8F0': '#334155',
      '#FDE68A': '#B45309',
      '#67E8F9': '#0E7490',
      '#6EE7B7': '#047857',
      '#FCA5A5': '#B91C1C',
    };
    return map[hex.toUpperCase()] || hex;
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-[#151C30]">
      {/* Blackboard Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70">
        <div className="flex items-center gap-1 overflow-x-auto max-w-full pb-0.5 sm:pb-0" role="group" aria-label="Board surface style">
          {BOARD_STYLES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onChangeBoardStyle(s.id)}
              className={`min-h-[34px] px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                boardStyle === s.id
                  ? 'bg-slate-900 text-white dark:bg-indigo-600 dark:text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDrawMode((m) => (m === 'pen' ? 'none' : 'pen'))}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              drawMode === 'pen'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" />
            {drawMode === 'pen' ? 'Drawing' : 'Write'}
          </button>
          <button
            type="button"
            onClick={() => setDrawMode((m) => (m === 'eraser' ? 'none' : 'eraser'))}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              drawMode === 'eraser'
                ? 'bg-amber-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" />
            Erase
          </button>
          <button
            type="button"
            onClick={clearCanvas}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            title="Clear student annotations"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Ink
          </button>
          {drawMode !== 'none' && (
            <button
              type="button"
              onClick={() => setDrawMode('none')}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
              title="Stop drawing"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Normalized Coordinate Stage */}
      <div className={`relative w-full aspect-[16/9.4] min-h-[300px] sm:min-h-[340px] md:min-h-[360px] select-none overflow-hidden transition-colors duration-200 ${styleMeta.className}`}>
        {/* Subtle wooden chalk rail feel for chalkboard */}
        {boardStyle === 'chalk' && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2 bg-gradient-to-b from-amber-900/50 to-amber-950/80" />
        )}

        {/* Commands Layer */}
        <div className="absolute inset-0">
          {commands.map((cmd) => {
            const progress = Math.max(0, Math.min(1, (elapsedMs - cmd.startMs) / Math.max(1, cmd.durationMs)));
            if (progress <= 0) return null;

            const style: React.CSSProperties = {
              position: 'absolute',
              left: `${cmd.x * 100}%`,
              top: `${cmd.y * 100}%`,
              opacity: Math.min(1, progress * 2.2),
              transition: 'opacity 140ms linear',
            };

            if (cmd.action === 'write_text') {
              const full = cmd.text || '';
              const visibleLen = Math.max(1, Math.round(full.length * Math.min(1, progress * 1.15)));
              const lineIsRtl = dir === 'rtl' || hasArabicText(full);
              return (
                <div
                  key={cmd.id}
                  dir={lineIsRtl ? 'rtl' : 'ltr'}
                  style={{
                    ...style,
                    ...(lineIsRtl ? { left: 'auto', right: `${cmd.x * 100}%`, textAlign: 'right' } : {}),
                    color: colorForTheme(cmd.color),
                    fontSize: `clamp(11px, ${(cmd.fontSize || 22) / 10}vw, ${cmd.fontSize || 22}px)`,
                    fontWeight: (cmd.fontSize || 22) >= 26 ? 700 : 500,
                    maxWidth: '84%',
                    lineHeight: 1.32,
                  }}
                >
                  {full.slice(0, visibleLen)}
                </div>
              );
            }

            if (cmd.action === 'underline') {
              return (
                <div
                  key={cmd.id}
                  style={{
                    ...style,
                    width: `${(cmd.width || 0.35) * 100 * progress}%`,
                    height: '3px',
                    borderRadius: '2px',
                    backgroundColor: colorForTheme(cmd.color),
                  }}
                />
              );
            }

            if (cmd.action === 'draw_arrow' && cmd.toX !== undefined && cmd.toY !== undefined) {
              const x1 = cmd.x * 100;
              const y1 = cmd.y * 100;
              const x2 = x1 + (cmd.toX * 100 - x1) * progress;
              const y2 = y1 + (cmd.toY * 100 - y1) * progress;
              const stroke = colorForTheme(cmd.color);
              const markerId = `bb-arrow-${cmd.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
              return (
                <svg
                  key={cmd.id}
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 w-full h-full"
                  aria-hidden="true"
                >
                  <defs>
                    <marker id={markerId} markerWidth="4" markerHeight="4" refX="3" refY="2" orient="auto">
                      <polygon points="0 0, 4 2, 0 4" fill={stroke} />
                    </marker>
                  </defs>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={stroke}
                    strokeWidth="0.9"
                    markerEnd={`url(#${markerId})`}
                  />
                </svg>
              );
            }

            if (cmd.action === 'show_hint') {
              const hintIsRtl = dir === 'rtl' || hasArabicText(cmd.text);
              return (
                <div
                  key={cmd.id}
                  dir={hintIsRtl ? 'rtl' : 'ltr'}
                  style={{
                    ...style,
                    ...(hintIsRtl ? { left: 'auto', right: `${cmd.x * 100}%`, textAlign: 'right' } : {}),
                    maxWidth: '84%',
                    color: colorForTheme(cmd.color),
                  }}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs leading-snug border ${
                    isLight ? 'bg-amber-50 border-amber-200' : 'bg-white/10 border-white/20'
                  }`}
                >
                  {cmd.text}
                </div>
              );
            }

            if (cmd.action === 'write_latex' && cmd.latex) {
              return (
                <div
                  key={cmd.id}
                  style={{
                    ...style,
                    color: colorForTheme(cmd.color),
                    fontSize: 'clamp(16px, 2.2vw, 28px)',
                    transform: `translateY(${(1 - progress) * 6}px)`,
                  }}
                >
                  <MathDisplay latex={cmd.latex} />
                </div>
              );
            }

            if (cmd.action === 'draw_fraction_bar' && cmd.parts) {
              const parts = cmd.parts;
              const hi = cmd.highlighted || 0;
              return (
                <div
                  key={cmd.id}
                  style={{
                    ...style,
                    width: `${(cmd.width || 0.65) * 100}%`,
                    height: `${(cmd.height || 0.12) * 100}%`,
                  }}
                  className="flex items-center gap-3"
                >
                  <div
                    className={`flex-1 h-full flex rounded-lg overflow-hidden border-2 ${
                      isLight ? 'border-slate-700' : 'border-white/75'
                    }`}
                  >
                    {Array.from({ length: parts }).map((_, idx) => {
                      const sliceReveal = progress > idx / parts;
                      const isShaded = idx < hi && sliceReveal;
                      return (
                        <div
                          key={idx}
                          className={`flex-1 h-full flex items-center justify-center text-[11px] sm:text-xs font-mono-num transition-all duration-300 ${
                            idx > 0 ? (isLight ? 'border-l border-slate-500/70' : 'border-l border-white/60') : ''
                          }`}
                          style={{
                            backgroundColor: isShaded ? cmd.color || '#635BFF' : isLight ? '#F8FAFC' : 'rgba(255,255,255,0.06)',
                            color: isShaded ? '#FFFFFF' : isLight ? '#475569' : '#CBD5E1',
                          }}
                        >
                          1/{parts}
                        </div>
                      );
                    })}
                  </div>
                  {cmd.label && (
                    <span
                      className="text-sm sm:text-base font-bold font-mono-num min-w-[60px] text-right"
                      style={{ color: isLight ? '#172033' : '#F8FAFC' }}
                    >
                      {cmd.label}
                    </span>
                  )}
                </div>
              );
            }

            if (cmd.action === 'draw_fraction_circle' && cmd.parts) {
              const parts = cmd.parts;
              const hi = cmd.highlighted || 0;
              const r = 42;
              const cx = 50;
              const cy = 50;
              return (
                <div key={cmd.id} style={{ ...style, transform: 'translate(-50%, -50%)' }} className="flex flex-col items-center gap-1.5">
                  <svg width="112" height="112" viewBox="0 0 100 100" className="drop-shadow-sm" role="img" aria-label={`Fraction circle showing ${hi} of ${parts}`}>
                    {Array.from({ length: parts }).map((_, i) => {
                      const startAngle = (i / parts) * Math.PI * 2 - Math.PI / 2;
                      const endAngle = ((i + 1) / parts) * Math.PI * 2 - Math.PI / 2;
                      const x1 = cx + r * Math.cos(startAngle);
                      const y1 = cy + r * Math.sin(startAngle);
                      const x2 = cx + r * Math.cos(endAngle);
                      const y2 = cy + r * Math.sin(endAngle);
                      const largeArc = 1 / parts > 0.5 ? 1 : 0;
                      const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
                      const filled = i < hi && progress >= i / parts;
                      return (
                        <path
                          key={i}
                          d={d}
                          fill={filled ? cmd.color || '#635BFF' : isLight ? '#E2E8F0' : 'rgba(255,255,255,0.12)'}
                          stroke={isLight ? '#1E293B' : '#F8FAFC'}
                          strokeWidth="1.6"
                        />
                      );
                    })}
                  </svg>
                  {cmd.label && (
                    <span className="text-sm font-bold font-mono-num" style={{ color: isLight ? '#172033' : '#F8FAFC' }}>
                      {cmd.label}
                    </span>
                  )}
                </div>
              );
            }

            if (cmd.action === 'draw_water_cycle') {
              const strokeInk = isLight ? '#1E293B' : '#E2E8F0';
              return (
                <div key={cmd.id} style={{ ...style, width: `${(cmd.width || 0.84) * 100}%`, height: `${(cmd.height || 0.58) * 100}%` }}>
                  <svg viewBox="0 0 600 260" className="w-full h-full" role="img" aria-label="Blackboard water cycle diagram">
                    {/* Sun */}
                    <circle cx="80" cy="52" r="28" fill="#F59E0B" opacity={progress} />
                    {/* Ocean */}
                    <rect x="20" y="195" width="230" height="45" rx="6" fill="#0284C7" opacity={0.88} />
                    <text x="135" y="222" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="600">
                      Collection (Sea / Ocean)
                    </text>
                    {/* Hills / Western Ghats */}
                    <path d="M250 240 L370 110 L460 175 L540 95 L585 240 Z" fill="#10B981" opacity="0.82" />
                    {/* River back */}
                    <path d="M475 185 Q360 205 245 215" fill="none" stroke="#38BDF8" strokeWidth="6" strokeDasharray="10 6" />
                    {/* Evaporation arrows */}
                    <path d="M90 185 Q100 135 130 92" fill="none" stroke="#67E8F9" strokeWidth="3" strokeDasharray="6 5" opacity={progress} />
                    <path d="M150 185 Q160 130 190 92" fill="none" stroke="#67E8F9" strokeWidth="3" strokeDasharray="6 5" opacity={progress} />
                    <text x="135" y="155" textAnchor="middle" fill={isLight ? '#0369A1' : '#BAE6FD'} fontSize="12" fontWeight="600">
                      1. Evaporation ↑
                    </text>
                    {/* Clouds (Condensation) */}
                    <g opacity={Math.min(1, progress * 1.4)}>
                      <ellipse cx="260" cy="60" rx="45" ry="20" fill="#CBD5E1" />
                      <ellipse cx="290" cy="52" rx="36" ry="20" fill="#E2E8F0" />
                      <text x="275" y="28" textAnchor="middle" fill={strokeInk} fontSize="12" fontWeight="600">
                        2. Condensation (Clouds)
                      </text>
                    </g>
                    {/* Dark rain cloud + Precipitation */}
                    <g opacity={progress > 0.45 ? 1 : 0}>
                      <ellipse cx="470" cy="60" rx="52" ry="22" fill="#64748B" />
                      <ellipse cx="495" cy="50" rx="36" ry="18" fill="#94A3B8" />
                      <line x1="445" y1="88" x2="435" y2="128" stroke="#60A5FA" strokeWidth="2.5" />
                      <line x1="470" y1="88" x2="460" y2="132" stroke="#60A5FA" strokeWidth="2.5" />
                      <line x1="495" y1="88" x2="485" y2="128" stroke="#60A5FA" strokeWidth="2.5" />
                      <text x="470" y="28" textAnchor="middle" fill={strokeInk} fontSize="12" fontWeight="600">
                        3. Precipitation (Rain)
                      </text>
                    </g>
                    <text x="360" y="226" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="600">
                      4. Rivers return water
                    </text>
                  </svg>
                </div>
              );
            }

            if (cmd.action === 'draw_decimal_grid') {
              const shaded = cmd.highlighted || 0;
              return (
                <div key={cmd.id} style={{ ...style, width: `${(cmd.width || 0.36) * 100}%`, height: `${(cmd.height || 0.56) * 100}%` }} className="flex flex-col items-center gap-1.5">
                  <div className="grid grid-cols-10 gap-px sm:gap-[2px] w-full flex-1 p-0.5 sm:p-1 rounded-md border border-white/40 bg-black/15">
                    {Array.from({ length: 100 }).map((_, idx) => {
                      const active = idx < shaded && progress >= idx / 100;
                      return (
                        <div
                          key={idx}
                          className="rounded-[1px] transition-colors"
                          style={{
                            backgroundColor: active ? cmd.color || '#06B6D4' : isLight ? '#E2E8F0' : 'rgba(255,255,255,0.12)',
                          }}
                        />
                      );
                    })}
                  </div>
                  {cmd.label && (
                    <span className="text-xs sm:text-sm font-bold font-mono-num" style={{ color: isLight ? '#172033' : '#F8FAFC' }}>
                      {cmd.label}
                    </span>
                  )}
                </div>
              );
            }

            if (cmd.action === 'draw_rectangle_area') {
              const cols = cmd.parts || 6;
              const rows = cmd.highlighted || 4;
              return (
                <div key={cmd.id} style={{ ...style, width: `${(cmd.width || 0.44) * 100}%`, height: `${(cmd.height || 0.48) * 100}%` }} className="flex flex-col items-center gap-1.5">
                  <div
                    className="w-full flex-1 grid gap-[2px] p-1 rounded-lg border-2"
                    style={{
                      borderColor: isLight ? '#B45309' : '#FDE68A',
                      gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                      gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
                    }}
                  >
                    {Array.from({ length: cols * rows }).map((_, idx) => (
                      <div
                        key={idx}
                        style={{
                          backgroundColor: progress > idx / (cols * rows) ? cmd.color || '#10B981' : 'rgba(255,255,255,0.08)',
                          opacity: 0.85,
                        }}
                        className="rounded-[2px]"
                      />
                    ))}
                  </div>
                  {cmd.label && (
                    <span className="text-xs font-semibold font-mono-num" style={{ color: isLight ? '#172033' : '#F8FAFC' }}>
                      {cmd.label} · {cols * rows} sq. units
                    </span>
                  )}
                </div>
              );
            }

            if (cmd.action === 'draw_compass') {
              const ink = isLight ? '#1E293B' : '#F8FAFC';
              return (
                <div key={cmd.id} style={{ ...style, width: `${(cmd.width || 0.68) * 100}%`, height: `${(cmd.height || 0.64) * 100}%` }}>
                  <svg viewBox="0 0 260 220" className="w-full h-full" role="img" aria-label="Blackboard compass rose diagram">
                    <circle cx="130" cy="110" r="78" fill="none" stroke={ink} strokeWidth="2" opacity={0.45 * progress} />
                    <line x1="130" y1="24" x2="130" y2="196" stroke="#38BDF8" strokeWidth="2.5" opacity={progress} />
                    <line x1="44" y1="110" x2="216" y2="110" stroke="#F59E0B" strokeWidth="2.5" opacity={progress} />
                    <polygon points="130,30 122,52 138,52" fill="#EF4444" opacity={progress} />
                    <text x="130" y="18" textAnchor="middle" fill="#EF4444" fontSize="14" fontWeight="700">North (N)</text>
                    <text x="130" y="213" textAnchor="middle" fill={ink} fontSize="13" fontWeight="600">South (S)</text>
                    <text x="226" y="114" textAnchor="start" fill="#F59E0B" fontSize="13" fontWeight="700">East</text>
                    <text x="34" y="114" textAnchor="end" fill="#67E8F9" fontSize="13" fontWeight="700">West</text>
                    <text x="188" y="55" textAnchor="middle" fill={ink} fontSize="11">NE</text>
                    <text x="72" y="55" textAnchor="middle" fill={ink} fontSize="11">NW</text>
                    <text x="188" y="172" textAnchor="middle" fill={ink} fontSize="11">SE</text>
                    <text x="72" y="172" textAnchor="middle" fill={ink} fontSize="11">SW</text>
                  </svg>
                </div>
              );
            }

            if (cmd.action === 'draw_plant_diagram') {
              const ink = isLight ? '#1E293B' : '#F8FAFC';
              return (
                <div key={cmd.id} style={{ ...style, width: `${(cmd.width || 0.84) * 100}%`, height: `${(cmd.height || 0.66) * 100}%` }}>
                  <svg viewBox="0 0 560 260" className="w-full h-full" role="img" aria-label="Blackboard plant anatomy diagram">
                    <rect x="20" y="188" width="520" height="58" rx="6" fill="#78350F" opacity={0.65} />
                    <line x1="250" y1="190" x2="250" y2="62" stroke="#10B981" strokeWidth="10" strokeLinecap="round" opacity={progress} />
                    <path d="M250 192 Q218 214 195 232 M250 192 Q284 218 310 232 M250 192 L248 238" stroke="#D97706" strokeWidth="4" fill="none" opacity={progress} />
                    <ellipse cx="204" cy="128" rx="38" ry="16" transform="rotate(-22 204 128)" fill="#22C55E" opacity={progress} />
                    <ellipse cx="296" cy="116" rx="38" ry="16" transform="rotate(20 296 116)" fill="#22C55E" opacity={progress} />
                    <circle cx="250" cy="54" r="18" fill="#F59E0B" opacity={progress} />
                    <circle cx="250" cy="54" r="7" fill="#78350F" opacity={progress} />
                    <text x="370" y="58" fill="#FDE68A" fontSize="14" fontWeight="600">Flower → Reproduction & Seeds</text>
                    <text x="370" y="120" fill="#6EE7B7" fontSize="14" fontWeight="600">Leaves → Make food (sunlight)</text>
                    <text x="370" y="164" fill="#67E8F9" fontSize="14" fontWeight="600">Stem → Transports water upward</text>
                    <text x="370" y="220" fill={ink} fontSize="14" fontWeight="600">Roots → Absorb water & minerals</text>
                  </svg>
                </div>
              );
            }

            if (cmd.action === 'draw_circuit_diagram') {
              const ink = isLight ? '#1E293B' : '#F8FAFC';
              return (
                <div key={cmd.id} style={{ ...style, width: `${(cmd.width || 0.84) * 100}%`, height: `${(cmd.height || 0.64) * 100}%` }}>
                  <svg viewBox="0 0 560 240" className="w-full h-full" role="img" aria-label="Blackboard electric circuit diagram">
                    <rect x="80" y="50" width="400" height="145" rx="18" fill="none" stroke="#06B6D4" strokeWidth="6" opacity={progress} />
                    <rect x="64" y="96" width="32" height="52" rx="6" fill="#0F766E" stroke={ink} strokeWidth="2" />
                    <text x="115" y="126" fill={ink} fontSize="14" fontWeight="600">Battery (+ / −)</text>
                    <circle cx="280" cy="50" r="26" fill="#FBBF24" opacity={0.95 * progress} />
                    <text x="280" y="55" textAnchor="middle" fill="#1E293B" fontSize="12" fontWeight="700">Bulb</text>
                    <rect x="235" y="182" width="90" height="24" rx="5" fill="#10B981" />
                    <text x="280" y="198" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">Switch CLOSED</text>
                    <text x="280" y="128" textAnchor="middle" fill="#67E8F9" fontSize="14" fontWeight="600">Complete closed loop → Current flows!</text>
                  </svg>
                </div>
              );
            }

            if (cmd.action === 'draw_planet_orbits') {
              const ink = isLight ? '#1E293B' : '#F8FAFC';
              const planets = [
                { name: 'Me', r: 44, c: '#9CA3AF', sz: 4 },
                { name: 'Ve', r: 64, c: '#EAB308', sz: 6 },
                { name: 'Ea', r: 86, c: '#3B82F6', sz: 7 },
                { name: 'Ma', r: 108, c: '#EF4444', sz: 5 },
                { name: 'Ju', r: 140, c: '#D97706', sz: 12 },
                { name: 'Sa', r: 172, c: '#FDE047', sz: 10 },
                { name: 'Ur', r: 202, c: '#38BDF8', sz: 7 },
                { name: 'Ne', r: 228, c: '#6366F1', sz: 7 },
              ];
              return (
                <div key={cmd.id} style={{ ...style, width: `${(cmd.width || 0.84) * 100}%`, height: `${(cmd.height || 0.62) * 100}%` }}>
                  <svg viewBox="0 0 560 220" className="w-full h-full" role="img" aria-label="Blackboard solar system diagram">
                    <circle cx="52" cy="110" r="24" fill="#F59E0B" />
                    <text x="52" y="114" textAnchor="middle" fill="#1E293B" fontSize="10" fontWeight="700">Sun</text>
                    {planets.map((p, i) => {
                      const cx = 52 + p.r * 2.0;
                      const show = progress > i * 0.08;
                      return (
                        <g key={p.name} opacity={show ? 1 : 0}>
                          <line x1="76" y1="110" x2={cx} y2="110" stroke="rgba(148,163,184,0.22)" strokeDasharray="4 4" />
                          <circle cx={cx} cy="110" r={p.sz} fill={p.c} />
                          <text x={cx} y={i % 2 === 0 ? 84 : 142} textAnchor="middle" fill={ink} fontSize="11" fontWeight="600">
                            {p.name}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              );
            }

            return null;
          })}

        </div>

        {/* Freehand Annotation Canvas */}
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className={`absolute inset-0 w-full h-full touch-none ${
            drawMode === 'none' ? 'pointer-events-none' : 'pointer-events-auto cursor-crosshair'
          }`}
        />
      </div>

      {/* Dedicated Board Note strip BELOW the stage so it never overlaps board writing */}
      {extraNote && (
        <div
          dir={hasArabicText(extraNote) ? 'rtl' : 'ltr'}
          className={`px-4 py-2.5 border-t text-xs leading-relaxed ${
            isLight
              ? 'border-indigo-200 bg-indigo-50 text-indigo-950'
              : 'border-indigo-900/60 bg-indigo-950/60 text-indigo-100'
          }`}
        >
          <span className="font-semibold">Ms. Ananya&apos;s Board Note: </span>
          {extraNote}
        </div>
      )}
    </div>
  );
};
