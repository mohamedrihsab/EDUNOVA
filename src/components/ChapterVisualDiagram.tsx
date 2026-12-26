import React, { useState } from 'react';
import type { ChapterRecord } from '../types/edunova';
import { Eye, Sparkles } from 'lucide-react';

interface ChapterVisualDiagramProps {
  chapter: ChapterRecord;
  onSpeak?: (text: string) => void;
}

const WaterCycleDiagram: React.FC<{ onSpeak?: (t: string) => void }> = ({ onSpeak }) => {
  const [stage, setStage] = useState<'evaporation' | 'condensation' | 'precipitation' | 'collection'>('evaporation');
  const details: Record<typeof stage, { title: string; text: string }> = {
    evaporation: { title: '1. Evaporation', text: 'Sunlight warms sea & river water so it rises as invisible water vapour.' },
    condensation: { title: '2. Condensation', text: 'Water vapour cools high in the sky and forms tiny cloud droplets.' },
    precipitation: { title: '3. Precipitation', text: 'Heavy cloud droplets fall back to Earth as rain or monsoon showers.' },
    collection: { title: '4. Collection', text: 'Rainwater gathers into streams, wells, rivers, and flows back to the sea.' },
  };
  const pick = (s: typeof stage) => {
    setStage(s);
    onSpeak?.(details[s].text);
  };
  return (
    <div className="space-y-2.5">
      <svg viewBox="0 0 420 175" className="w-full h-40 rounded-xl bg-sky-50 dark:bg-slate-900 border border-sky-200 dark:border-slate-700" role="img" aria-label="Interactive water cycle diagram">
        <circle cx="52" cy="40" r="22" fill="#F59E0B" />
        {/* Cloud */}
        <g onClick={() => pick('condensation')} className="cursor-pointer">
          <ellipse cx="220" cy="44" rx="46" ry="20" fill={stage === 'condensation' ? '#6366F1' : '#CBD5E1'} />
          <ellipse cx="250" cy="48" rx="34" ry="16" fill={stage === 'condensation' ? '#6366F1' : '#E2E8F0'} />
          <text x="232" y="48" textAnchor="middle" fontSize="10" fontWeight="bold" fill={stage === 'condensation' ? '#FFFFFF' : '#1E293B'}>Clouds</text>
        </g>
        {/* Evaporation arrows */}
        <g onClick={() => pick('evaporation')} className="cursor-pointer">
          <path d="M90 130 Q84 100 105 74" stroke={stage === 'evaporation' ? '#EA580C' : '#0284C7'} strokeWidth="3" fill="none" strokeDasharray="4 3" />
          <rect x="44" y="84" width="94" height="22" rx="6" fill={stage === 'evaporation' ? '#EA580C' : '#FFFFFF'} stroke="#0284C7" />
          <text x="91" y="99" textAnchor="middle" fontSize="10" fontWeight="bold" fill={stage === 'evaporation' ? '#FFFFFF' : '#0369A1'}>1. Evaporation ↑</text>
        </g>
        {/* Precipitation */}
        <g onClick={() => pick('precipitation')} className="cursor-pointer">
          <line x1="255" y1="68" x2="245" y2="115" stroke="#0284C7" strokeWidth="2.5" strokeDasharray="4 3" />
          <line x1="275" y1="68" x2="265" y2="115" stroke="#0284C7" strokeWidth="2.5" strokeDasharray="4 3" />
          <rect x="284" y="76" width="110" height="22" rx="6" fill={stage === 'precipitation' ? '#0284C7' : '#FFFFFF'} stroke="#0284C7" />
          <text x="339" y="91" textAnchor="middle" fontSize="10" fontWeight="bold" fill={stage === 'precipitation' ? '#FFFFFF' : '#0369A1'}>3. Precipitation ↓</text>
        </g>
        {/* Ocean / Collection */}
        <g onClick={() => pick('collection')} className="cursor-pointer">
          <rect x="0" y="135" width="420" height="40" fill={stage === 'collection' ? '#0369A1' : '#38BDF8'} />
          <text x="210" y="159" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#FFFFFF">4. Collection (Rivers, Lakes &amp; Arabian Sea)</text>
        </g>
      </svg>
      <div className="rounded-lg bg-sky-50/80 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 px-3 py-2 text-xs text-slate-800 dark:text-slate-200">
        <strong>{details[stage].title}:</strong> {details[stage].text}
      </div>
    </div>
  );
};

const PlantDiagram: React.FC<{ onSpeak?: (t: string) => void }> = ({ onSpeak }) => {
  const [part, setPart] = useState<'flower' | 'leaf' | 'stem' | 'roots'>('leaf');
  const info: Record<typeof part, string> = {
    flower: 'Flower helps the plant make seeds and fruit.',
    leaf: 'Green Leaf prepares food using sunlight, air, and water (photosynthesis).',
    stem: 'Stem holds the plant upright and carries water from roots to leaves.',
    roots: 'Roots anchor the plant in soil and absorb water & minerals.',
  };
  const pick = (p: typeof part) => {
    setPart(p);
    onSpeak?.(info[p]);
  };
  return (
    <div className="space-y-2.5">
      <svg viewBox="0 0 360 170" className="w-full h-40 rounded-xl bg-emerald-50/70 dark:bg-slate-900 border border-emerald-200 dark:border-slate-700" role="img" aria-label="Interactive plant parts diagram">
        <rect x="0" y="128" width="360" height="42" fill="#92400E" opacity="0.25" />
        {/* Stem */}
        <rect x="175" y="54" width="10" height="76" rx="4" fill={part === 'stem' ? '#047857' : '#10B981'} className="cursor-pointer" onClick={() => pick('stem')} />
        {/* Leaves */}
        <ellipse cx="150" cy="86" rx="24" ry="11" transform="rotate(-18 150 86)" fill={part === 'leaf' ? '#15803D' : '#22C55E'} className="cursor-pointer" onClick={() => pick('leaf')} />
        <ellipse cx="212" cy="78" rx="24" ry="11" transform="rotate(18 212 78)" fill={part === 'leaf' ? '#15803D' : '#22C55E'} className="cursor-pointer" onClick={() => pick('leaf')} />
        {/* Flower */}
        <g className="cursor-pointer" onClick={() => pick('flower')}>
          <circle cx="180" cy="40" r="16" fill={part === 'flower' ? '#DB2777' : '#F472B6'} />
          <circle cx="180" cy="40" r="7" fill="#FACC15" />
        </g>
        {/* Roots */}
        <g stroke={part === 'roots' ? '#B45309' : '#78350F'} strokeWidth="3" fill="none" className="cursor-pointer" onClick={() => pick('roots')}>
          <path d="M180 130 Q165 148 145 158" />
          <path d="M180 130 Q180 150 180 162" />
          <path d="M180 130 Q196 148 215 158" />
        </g>
        <text x="275" y="42" fontSize="11" fontWeight="bold" fill="#0F172A" className="cursor-pointer" onClick={() => pick('flower')}>Flower</text>
        <text x="275" y="78" fontSize="11" fontWeight="bold" fill="#0F172A" className="cursor-pointer" onClick={() => pick('leaf')}>Leaf</text>
        <text x="275" y="110" fontSize="11" fontWeight="bold" fill="#0F172A" className="cursor-pointer" onClick={() => pick('stem')}>Stem</text>
        <text x="275" y="152" fontSize="11" fontWeight="bold" fill="#0F172A" className="cursor-pointer" onClick={() => pick('roots')}>Roots</text>
      </svg>
      <div className="rounded-lg bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-3 py-2 text-xs text-slate-800 dark:text-slate-200">
        <strong className="capitalize">{part}:</strong> {info[part]}
      </div>
    </div>
  );
};

const CircuitDiagram: React.FC<{ onSpeak?: (t: string) => void }> = ({ onSpeak }) => {
  const [closed, setClosed] = useState(true);
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Tap the switch to toggle Open vs. Closed Circuit
        </span>
        <button
          type="button"
          onClick={() => {
            const next = !closed;
            setClosed(next);
            onSpeak?.(next ? 'Circuit closed! Electric current flows and the bulb glows.' : 'Circuit open! Path is broken so the bulb stays off.');
          }}
          className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
            closed ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
          }`}
        >
          Switch: {closed ? 'ON (Closed)' : 'OFF (Open)'}
        </button>
      </div>
      <svg viewBox="0 0 380 140" className="w-full h-36 rounded-xl bg-slate-950 border border-slate-800" role="img" aria-label="Interactive electric circuit diagram">
        <rect x="44" y="42" width="44" height="54" rx="6" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
        <text x="66" y="73" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#F8FAFC">+ 1.5V -</text>
        <path d="M88 52 H180" stroke={closed ? '#22C55E' : '#64748B'} strokeWidth="4" />
        {/* Switch gap */}
        {closed ? (
          <line x1="180" y1="52" x2="225" y2="52" stroke="#22C55E" strokeWidth="4" />
        ) : (
          <line x1="180" y1="52" x2="220" y2="30" stroke="#F59E0B" strokeWidth="4" />
        )}
        <path d="M225 52 H310 V96 H88" stroke={closed ? '#22C55E' : '#64748B'} strokeWidth="4" fill="none" />
        <circle cx="310" cy="72" r="22" fill={closed ? '#FDE047' : '#334155'} stroke="#EAB308" strokeWidth="2" />
        <text x="310" y="76" textAnchor="middle" fontSize="11" fontWeight="bold" fill={closed ? '#713F12' : '#CBD5E1'}>
          {closed ? 'GLOW' : 'OFF'}
        </text>
      </svg>
    </div>
  );
};

const SolarOrCompassDiagram: React.FC<{ mode: 'solar' | 'compass'; onSpeak?: (t: string) => void }> = ({ mode, onSpeak }) => {
  const [selected, setSelected] = useState(0);
  const planets = [
    { name: 'Mercury', note: 'Closest planet to the Sun (rocky & fast).' },
    { name: 'Venus', note: 'Hottest planet wrapped in thick clouds.' },
    { name: 'Earth', note: 'Our home planet! Spins every 24 hours for Day & Night.' },
    { name: 'Mars', note: 'The Red Planet explored by satellites like Mangalyaan.' },
  ];
  const dirs = [
    { dir: 'North (Up)', note: 'Himalayas lie to the North of India.' },
    { dir: 'East (Right)', note: 'The Sun rises in the East; Bay of Bengal is to India’s East.' },
    { dir: 'South (Down)', note: 'Indian Ocean and Kanyakumari lie to the South.' },
    { dir: 'West (Left)', note: 'Arabian Sea lies directly West of Kerala.' },
  ];

  if (mode === 'solar') {
    return (
      <div className="space-y-2.5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {planets.map((p, idx) => (
            <button
              key={p.name}
              type="button"
              onClick={() => {
                setSelected(idx);
                onSpeak?.(`${p.name}. ${p.note}`);
              }}
              className={`rounded-xl border p-2.5 text-center cursor-pointer transition-all ${
                selected === idx
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 font-bold'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
              }`}
            >
              <div className="text-xs text-slate-900 dark:text-slate-100">{idx + 1}. {p.name}</div>
            </button>
          ))}
        </div>
        <div className="rounded-lg bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 px-3 py-2 text-xs text-slate-800 dark:text-slate-200">
          <strong>{planets[selected].name}:</strong> {planets[selected].note}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {dirs.map((d, idx) => (
          <button
            key={d.dir}
            type="button"
            onClick={() => {
              setSelected(idx);
              onSpeak?.(`${d.dir}: ${d.note}`);
            }}
            className={`rounded-xl border p-2.5 text-left text-xs cursor-pointer transition-all ${
              selected === idx
                ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 font-bold'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
            }`}
          >
            {d.dir}
          </button>
        ))}
      </div>
      <div className="rounded-lg bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 px-3 py-2 text-xs text-slate-800 dark:text-slate-200">
        <strong>{dirs[selected].dir}:</strong> {dirs[selected].note}
      </div>
    </div>
  );
};

const MathVisualStrip: React.FC<{ chapter: ChapterRecord; onSpeak?: (t: string) => void }> = ({ chapter, onSpeak }) => {
  const [parts, setParts] = useState(4);
  const [shaded, setShaded] = useState(2);
  const [tens, setTens] = useState(3);
  const [ones, setOnes] = useState(4);

  if (chapter.id.includes('fraction') || chapter.id.includes('fairshare')) {
    return (
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            Visual Fraction Bar: {shaded}/{parts}
          </span>
          <div className="flex items-center gap-1.5">
            {[2, 3, 4, 6, 8].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setParts(d);
                  setShaded((s) => Math.min(s, d));
                }}
                className={`px-2 py-0.5 rounded border text-xs font-mono-num cursor-pointer ${
                  parts === d ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-300 dark:border-slate-700'
                }`}
              >
                /{d}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${parts}, minmax(0, 1fr))` }}>
          {Array.from({ length: parts }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                const next = idx + 1 === shaded ? idx : idx + 1;
                setShaded(next);
                onSpeak?.(`${next} out of ${parts} equal parts shaded.`);
              }}
              className={`h-10 rounded-lg border text-xs font-bold cursor-pointer ${
                idx < shaded
                  ? 'bg-indigo-600 text-white border-indigo-700'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
              }`}
            >
              1/{parts}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-700 dark:text-slate-300">
          Visual Bundles &amp; Ones: {tens} Tens + {ones} Ones = {tens * 10 + ones}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTens((t) => (t + 1) % 6 || 1)}
            className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
          >
            +1 Ten
          </button>
          <button
            type="button"
            onClick={() => setOnes((o) => (o + 1) % 10)}
            className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
          >
            +1 One
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {Array.from({ length: tens }).map((_, i) => (
          <div key={`t-${i}`} className="px-2.5 py-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 border border-indigo-300 dark:border-indigo-800 text-xs font-bold text-indigo-800 dark:text-indigo-200">
            10-Bundle
          </div>
        ))}
        {Array.from({ length: ones }).map((_, i) => (
          <div key={`o-${i}`} className="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 flex items-center justify-center text-xs font-bold text-amber-800 dark:text-amber-200">
            1
          </div>
        ))}
      </div>
    </div>
  );
};

export const ChapterVisualDiagram: React.FC<ChapterVisualDiagramProps> = ({ chapter, onSpeak }) => {
  const [selectedVocabIdx, setSelectedVocabIdx] = useState(0);

  let visual: React.ReactNode;
  if (chapter.id.includes('water-cycle') || chapter.id.includes('seasons')) {
    visual = <WaterCycleDiagram onSpeak={onSpeak} />;
  } else if (chapter.id.includes('plant') || chapter.id.includes('wondrous')) {
    visual = <PlantDiagram onSpeak={onSpeak} />;
  } else if (chapter.id.includes('circuit')) {
    visual = <CircuitDiagram onSpeak={onSpeak} />;
  } else if (chapter.id.includes('solar')) {
    visual = <SolarOrCompassDiagram mode="solar" onSpeak={onSpeak} />;
  } else if (chapter.subjectId === 'social') {
    visual = <SolarOrCompassDiagram mode="compass" onSpeak={onSpeak} />;
  } else if (chapter.subjectId === 'math') {
    visual = <MathVisualStrip chapter={chapter} onSpeak={onSpeak} />;
  } else {
    const cards = chapter.keyVocabulary.slice(0, 4);
    const active = cards[selectedVocabIdx] || cards[0];
    visual = active ? (
      <div className="space-y-2.5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {cards.map((v, idx) => (
            <button
              key={v.term}
              type="button"
              onClick={() => {
                setSelectedVocabIdx(idx);
                onSpeak?.(`${v.term}: ${v.meaning}`);
              }}
              className={`rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                selectedVocabIdx === idx
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
              }`}
            >
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{v.term}</div>
              {(v.malayalam || v.hindi) && (
                <div className="text-[11px] text-indigo-600 dark:text-indigo-400 truncate mt-0.5">
                  {v.malayalam || v.hindi}
                </div>
              )}
            </button>
          ))}
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs text-slate-700 dark:text-slate-300">
          <strong>{active.term}:</strong> {active.meaning}
        </div>
      </div>
    ) : null;
  }

  return (
    <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/60 bg-white dark:bg-[#151C30] p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
          <Eye className="h-3.5 w-3.5" />
          Visual Concept Explorer
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
          <Sparkles className="h-3 w-3 text-amber-500" /> Tap elements to explore
        </span>
      </div>
      {visual}
    </div>
  );
};
