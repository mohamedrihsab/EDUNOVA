import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { ChapterSceneKey, ChapterVisualBlueprint } from '../../data/class1Visuals';
import type { AudioLangCode } from '../../data/class1Canonical';
import { audioGuide } from '../../services/audioGuideService';

interface HotspotInfo {
  label: string;
  speech: string;
  lang: AudioLangCode;
}

interface SceneArtProps {
  sceneKey: ChapterSceneKey;
  accent: string;
  lang: AudioLangCode;
  dir: 'ltr' | 'rtl';
  onTap?: (spot: HotspotInfo) => void;
}

const SkyBackdrop: React.FC<{ top: string; bottom: string; night?: boolean }> = ({
  top,
  bottom,
  night = false,
}) => (
  <>
    <defs>
      <linearGradient id={`sky-${top.replace('#', '')}-${bottom.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={top} />
        <stop offset="100%" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="600" height="240" fill={`url(#sky-${top.replace('#', '')}-${bottom.replace('#', '')})`} />
    {night ? (
      <>
        <path d="M515 44 A24 24 0 1 0 538 78 A18 18 0 1 1 515 44 Z" fill="#FDE68A" />
        {[
          [70, 38], [140, 62], [220, 30], [310, 52], [400, 34], [460, 74], [190, 96],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 2 === 0 ? 3 : 2} fill="#FEF9C3" />
        ))}
      </>
    ) : (
      <>
        <circle cx="520" cy="48" r="28" fill="#FDE047" />
        <circle cx="520" cy="48" r="36" fill="#FEF08A" opacity="0.45" />
        <g fill="#FFFFFF" opacity="0.88">
          <ellipse cx="115" cy="50" rx="34" ry="14" />
          <ellipse cx="140" cy="44" rx="22" ry="13" />
          <ellipse cx="96" cy="54" rx="18" ry="10" />
          <ellipse cx="365" cy="42" rx="28" ry="12" />
          <ellipse cx="390" cy="37" rx="20" ry="11" />
        </g>
      </>
    )}
  </>
);

const GreenHills: React.FC<{ water?: boolean }> = ({ water = false }) => (
  <>
    <path d="M0 176 Q140 132 300 170 T600 162 L600 240 L0 240 Z" fill="#86EFAC" />
    <path d="M0 192 Q180 160 360 194 T600 184 L600 240 L0 240 Z" fill={water ? '#38BDF8' : '#4ADE80'} />
    {water && (
      <g stroke="#E0F2FE" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.75">
        <path d="M40 212 Q65 206 90 212" />
        <path d="M230 220 Q260 214 290 220" />
        <path d="M430 210 Q460 204 490 210" />
      </g>
    )}
  </>
);

const SceneArt: React.FC<SceneArtProps> = ({ sceneKey, lang, onTap }) => {
  const tap = (label: string, speech?: string, l?: AudioLangCode) => () =>
    onTap?.({ label, speech: speech || label, lang: l || lang });

  switch (sceneKey) {
    case 'shapes':
    case 'house_square':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#BAE6FD" bottom="#E0E7FF" />
          <GreenHills />
          {/* Interactive Shape House */}
          <g className="cursor-pointer" onClick={tap('Triangle Roof', 'Triangle! A triangle has three straight sides and three corners.')}>
            <polygon points="180,108 300,38 420,108" fill="#EF4444" stroke="#B91C1C" strokeWidth="4" strokeLinejoin="round" />
            <text x="300" y="92" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#FFFFFF">△ Triangle</text>
          </g>
          <g className="cursor-pointer" onClick={tap('Square Wall', 'Square! A square has four equal straight sides.')}>
            <rect x="200" y="108" width="200" height="106" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="4" />
          </g>
          <g className="cursor-pointer" onClick={tap('Rectangle Door', 'Rectangle! Two long sides and two short sides.')}>
            <rect x="275" y="144" width="50" height="70" rx="4" fill="#4F46E5" stroke="#312E81" strokeWidth="3" />
            <circle cx="314" cy="180" r="4" fill="#FDE047" />
          </g>
          <g className="cursor-pointer" onClick={tap('Circle Window', 'Circle! Round and smooth with no corners.')}>
            <circle cx="240" cy="146" r="20" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />
            <line x1="220" y1="146" x2="260" y2="146" stroke="#FFFFFF" strokeWidth="2.5" />
            <line x1="240" y1="126" x2="240" y2="166" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
          <g className="cursor-pointer" onClick={tap('Square Window', 'Square window with four equal sides.')}>
            <rect x="342" y="128" width="38" height="38" rx="3" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />
            <line x1="361" y1="128" x2="361" y2="166" stroke="#FFFFFF" strokeWidth="2.5" />
            <line x1="342" y1="147" x2="380" y2="147" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
          {/* Side playful shapes */}
          <circle cx="96" cy="176" r="26" fill="#0EA5E9" className="cursor-pointer" onClick={tap('Circle', 'Circle is round like a ball!')} />
          <polygon points="480,198 512,140 544,198" fill="#A855F7" className="cursor-pointer" onClick={tap('Triangle', 'Triangle has three sides!')} />
        </svg>
      );

    case 'counting_pond':
    case 'fish_pond':
    case 'turtle_pond':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#CFFAFE" bottom="#E0F2FE" />
          <GreenHills water />
          {/* Lotus pads */}
          <ellipse cx="90" cy="196" rx="36" ry="11" fill="#16A34A" />
          <ellipse cx="490" cy="192" rx="40" ry="12" fill="#16A34A" />
          <circle cx="90" cy="186" r="9" fill="#F472B6" className="cursor-pointer" onClick={tap('Lotus Flower', 'Pretty pink lotus flower!')} />
          {/* 5 clickable counting fish */}
          {[
            { x: 145, y: 204, c: '#F97316', n: 1 },
            { x: 235, y: 218, c: '#EAB308', n: 2 },
            { x: 325, y: 200, c: '#EC4899', n: 3 },
            { x: 405, y: 218, c: '#8B5CF6', n: 4 },
            { x: 520, y: 212, c: '#06B6D4', n: 5 },
          ].map((f) => (
            <g key={f.n} className="cursor-pointer" onClick={tap(lang === 'ar-SA' ? `سَمَك ${f.n}` : `Fish ${f.n}`, lang === 'ar-SA' ? `سَمَك! ${f.n}` : `Fish number ${f.n}!`)}>
              <polygon points={`${f.x - 18},${f.y} ${f.x - 32},${f.y - 11} ${f.x - 32},${f.y + 11}`} fill={f.c} />
              <ellipse cx={f.x} cy={f.y} rx="20" ry="12" fill={f.c} />
              <circle cx={f.x + 10} cy={f.y - 3} r="3" fill="#FFFFFF" />
              <circle cx={f.x + 11} cy={f.y - 3} r="1.5" fill="#0F172A" />
              <text x={f.x - 3} y={f.y + 4} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#FFFFFF">{f.n}</text>
            </g>
          ))}
          {sceneKey === 'turtle_pond' && (
            <g className="cursor-pointer" onClick={tap('ആമ (Turtle)', 'ആമ കുളക്കരയിലൂടെ സാവധാനം നടക്കുന്നു!', 'ml-IN')}>
              <ellipse cx="290" cy="162" rx="34" ry="20" fill="#15803D" />
              <ellipse cx="290" cy="162" rx="22" ry="12" fill="#22C55E" />
              <circle cx="328" cy="156" r="11" fill="#4ADE80" />
              <circle cx="332" cy="153" r="2.2" fill="#0F172A" />
              <rect x="268" y="176" width="12" height="10" rx="4" fill="#4ADE80" />
              <rect x="300" y="176" width="12" height="10" rx="4" fill="#4ADE80" />
            </g>
          )}
          {/* Happy bubbles */}
          <g fill="#FFFFFF" opacity="0.75">
            <circle cx="170" cy="182" r="4" />
            <circle cx="350" cy="178" r="5" />
            <circle cx="430" cy="184" r="3" />
          </g>
        </svg>
      );

    case 'birthday':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#FFE4E6" bottom="#FEF3C7" />
          {/* Party bunting */}
          <path d="M0 24 Q150 68 300 28 T600 32" stroke="#64748B" strokeWidth="2" fill="none" />
          {['#EF4444', '#F59E0B', '#10B981', '#0EA5E9', '#8B5CF6', '#EC4899', '#F97316'].map((c, i) => (
            <polygon key={i} points={`${55 + i * 74},${36 + (i % 2) * 10} ${85 + i * 74},${38 + (i % 2) * 10} ${70 + i * 74},${74 + (i % 2) * 10}`} fill={c} />
          ))}
          {/* Table */}
          <rect x="0" y="196" width="600" height="44" fill="#FDBA74" />
          {/* Big birthday cake */}
          <g className="cursor-pointer" onClick={tap('Birthday Cake', 'Happy Birthday! Count the five glowing candles on the cake!')}>
            <rect x="210" y="148" width="180" height="50" rx="10" fill="#F472B6" stroke="#DB2777" strokeWidth="3" />
            <rect x="235" y="114" width="130" height="40" rx="10" fill="#FBCFE8" stroke="#EC4899" strokeWidth="3" />
            <path d="M235 128 Q250 142 265 128 T295 128 T325 128 T365 128" stroke="#FFFFFF" strokeWidth="7" fill="none" strokeLinecap="round" />
            {[255, 277, 300, 322, 344].map((x, i) => (
              <g key={i}>
                <rect x={x - 3} y="88" width="6" height="26" rx="2" fill={['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444'][i]} />
                <ellipse cx={x} cy="82" rx="4" ry="7" fill="#FDE047" />
              </g>
            ))}
          </g>
          {/* Gift box */}
          <g className="cursor-pointer" onClick={tap('Gift Box', 'A colourful gift box tied with a red ribbon!')}>
            <rect x="95" y="148" width="64" height="52" rx="6" fill="#4F46E5" />
            <rect x="121" y="148" width="12" height="52" fill="#FDE047" />
            <rect x="95" y="168" width="64" height="10" fill="#FDE047" />
          </g>
          {/* Balloons */}
          {[
            { x: 455, y: 120, c: '#EF4444' },
            { x: 495, y: 100, c: '#0EA5E9' },
            { x: 530, y: 126, c: '#10B981' },
          ].map((b, i) => (
            <g key={i} className="cursor-pointer" onClick={tap(`Balloon ${i + 1}`, `Balloon number ${i + 1}!`)}>
              <line x1={b.x} y1={b.y + 24} x2={b.x - 10} y2={196} stroke="#64748B" strokeWidth="2" />
              <ellipse cx={b.x} cy={b.y} rx="20" ry="25" fill={b.c} />
              <circle cx={b.x - 6} cy={b.y - 8} r="4" fill="#FFFFFF" opacity="0.6" />
            </g>
          ))}
        </svg>
      );

    case 'coins_market':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#FEF3C7" bottom="#FFEDD5" />
          <rect x="0" y="182" width="600" height="58" fill="#D97706" opacity="0.25" />
          {[
            { x: 115, r: 30, label: '₹1', c: '#CBD5E1', rim: '#64748B', sp: 'One rupee coin.' },
            { x: 225, r: 34, label: '₹2', c: '#E2E8F0', rim: '#475569', sp: 'Two rupee coin.' },
            { x: 345, r: 40, label: '₹5', c: '#FDE047', rim: '#B45309', sp: 'Five rupee golden coin!' },
            { x: 478, r: 46, label: '₹10', c: '#FACC15', rim: '#78350F', sp: 'Ten rupee bi-metal coin!' },
          ].map((cn) => (
            <g key={cn.label} className="cursor-pointer" onClick={tap(cn.label, cn.sp)}>
              <circle cx={cn.x} cy="126" r={cn.r} fill={cn.c} stroke={cn.rim} strokeWidth="6" />
              <circle cx={cn.x} cy="126" r={cn.r - 10} fill="none" stroke={cn.rim} strokeWidth="1.5" strokeDasharray="4 3" />
              <text x={cn.x} y="135" textAnchor="middle" fontSize="24" fontWeight="bold" fill="#1E293B">{cn.label}</text>
            </g>
          ))}
          <text x="300" y="216" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#78350F">Tap any coin to hear its value!</text>
        </svg>
      );

    case 'clock_day':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#E0F2FE" bottom="#FEF9C3" />
          <GreenHills />
          <g className="cursor-pointer" onClick={tap('Clock Face', 'Look at the clock! The short hand shows the hour and the long hand shows minutes.')}>
            <circle cx="300" cy="122" r="78" fill="#FFFFFF" stroke="#4F46E5" strokeWidth="10" />
            {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((num, idx) => {
              const ang = ((idx - 3) * 30 * Math.PI) / 180;
              const nx = 300 + Math.cos(ang) * 58;
              const ny = 122 + Math.sin(ang) * 58;
              return (
                <text key={num} x={nx} y={ny + 5} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#1E293B">
                  {num}
                </text>
              );
            })}
            {/* Hour hand to 9 */}
            <line x1="300" y1="122" x2="258" y2="122" stroke="#1E293B" strokeWidth="7" strokeLinecap="round" />
            {/* Minute hand to 12 */}
            <line x1="300" y1="122" x2="300" y2="70" stroke="#EF4444" strokeWidth="5" strokeLinecap="round" />
            <circle cx="300" cy="122" r="6" fill="#4F46E5" />
          </g>
          <rect x="65" y="102" width="110" height="44" rx="12" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2.5" className="cursor-pointer" onClick={tap('Morning', '9 AM is morning school time!')} />
          <text x="120" y="129" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#713F12">9:00 Morning</text>
          <rect x="426" y="102" width="110" height="44" rx="12" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.5" className="cursor-pointer" onClick={tap('Evening', '4 PM is time to play!')} />
          <text x="481" y="129" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#1E3A8A">4:00 Playtime</text>
        </svg>
      );

    case 'balance_scale':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#FEF3C7" bottom="#E0F2FE" />
          <GreenHills />
          {/* Pivot triangle */}
          <polygon points="270,210 300,152 330,210" fill="#475569" />
          {/* Tilted seesaw beam (left heavier) */}
          <g transform="rotate(-7 300 152)">
            <rect x="115" y="144" width="370" height="14" rx="7" fill="#EA580C" />
            <g className="cursor-pointer" onClick={tap('More — 5 Mangoes', 'Five mangoes! This side is heavier because five is more than three.')}>
              {[0, 1, 2, 3, 4].map((i) => (
                <ellipse key={i} cx={145 + i * 24} cy={128} rx="12" ry="15" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
              ))}
              <text x="193" y="96" textAnchor="middle" fontSize="15" fontWeight="bold" fill="#9A3412">5 (MORE)</text>
            </g>
            <g className="cursor-pointer" onClick={tap('Less — 3 Mangoes', 'Three mangoes! This side goes up because three is less than five.')}>
              {[0, 1, 2].map((i) => (
                <ellipse key={i} cx={395 + i * 26} cy={128} rx="12" ry="15" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
              ))}
              <text x="421" y="96" textAnchor="middle" fontSize="15" fontWeight="bold" fill="#1E40AF">3 (LESS)</text>
            </g>
          </g>
        </svg>
      );

    case 'mouse_lab':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#E0F2FE" bottom="#EEF2FF" />
          {/* Monitor */}
          <g className="cursor-pointer" onClick={tap('Monitor', 'The monitor looks like a TV screen and shows our drawings!')}>
            <rect x="82" y="42" width="230" height="136" rx="14" fill="#1E293B" />
            <rect x="96" y="56" width="202" height="106" rx="6" fill="#38BDF8" />
            <circle cx="155" cy="98" r="18" fill="#FDE047" />
            <polygon points="180,145 230,90 278,145" fill="#16A34A" />
            <rect x="176" y="178" width="42" height="22" fill="#64748B" />
            <rect x="148" y="198" width="98" height="10" rx="5" fill="#475569" />
          </g>
          {/* Mouse closeup */}
          <g transform="translate(390,48)">
            <path d="M55 0 C110 0 118 140 55 148 C-8 140 0 0 55 0 Z" fill="#F8FAFC" stroke="#334155" strokeWidth="4" />
            <path d="M55 2 C14 2 8 60 12 68 L52 68 Z" fill="#3B82F6" className="cursor-pointer" onClick={tap('Left Click', 'Left click! Tap once to pick or draw.')} />
            <path d="M58 2 C98 2 104 60 100 68 L58 68 Z" fill="#10B981" className="cursor-pointer" onClick={tap('Right Click', 'Right click opens a helpful menu!')} />
            <rect x="48" y="20" width="14" height="32" rx="7" fill="#FACC15" stroke="#854D0E" strokeWidth="2.5" className="cursor-pointer" onClick={tap('Scroll Wheel', 'Roll the scroll wheel up and down!')} />
            <text x="28" y="106" fontSize="11" fontWeight="bold" fill="#1D4ED8">Left</text>
            <text x="68" y="106" fontSize="11" fontWeight="bold" fill="#047857">Right</text>
          </g>
        </svg>
      );

    case 'robot_lab':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#E0E7FF" bottom="#DBEAFE" />
          <rect x="0" y="204" width="600" height="36" fill="#CBD5E1" />
          <g transform="translate(235,28)">
            {/* Antenna */}
            <line x1="65" y1="0" x2="65" y2="24" stroke="#475569" strokeWidth="5" />
            <circle cx="65" cy="0" r="8" fill="#EF4444" className="cursor-pointer" onClick={tap('Antenna', 'Beep boop! My glowing red antenna receives messages!')} />
            {/* Head */}
            <rect x="22" y="24" width="86" height="60" rx="14" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="4" className="cursor-pointer" onClick={tap('Head', 'Robo’s square head has two bright round eyes!')} />
            <circle cx="46" cy="50" r="10" fill="#FFFFFF" />
            <circle cx="84" cy="50" r="10" fill="#FFFFFF" />
            <circle cx="46" cy="50" r="5" fill="#0F172A" />
            <circle cx="84" cy="50" r="5" fill="#0F172A" />
            <rect x="46" y="68" width="38" height="8" rx="4" fill="#FEF08A" />
            {/* Body */}
            <rect x="14" y="90" width="102" height="72" rx="12" fill="#4F46E5" stroke="#312E81" strokeWidth="4" className="cursor-pointer" onClick={tap('Body', 'Strong rectangle body with rainbow buttons!')} />
            <circle cx="45" cy="122" r="9" fill="#EF4444" />
            <circle cx="65" cy="122" r="9" fill="#FACC15" />
            <circle cx="85" cy="122" r="9" fill="#22C55E" />
            {/* Arms */}
            <rect x="-18" y="96" width="28" height="16" rx="8" fill="#94A3B8" className="cursor-pointer" onClick={tap('Arms', 'Robo waves hello with both arms!')} />
            <rect x="120" y="96" width="28" height="16" rx="8" fill="#94A3B8" />
            {/* Legs */}
            <rect x="34" y="162" width="22" height="28" rx="6" fill="#64748B" />
            <rect x="74" y="162" width="22" height="28" rx="6" fill="#64748B" />
          </g>
        </svg>
      );

    case 'kite_sky':
    case 'sky_draw':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#7DD3FC" bottom="#E0F2FE" />
          <GreenHills />
          {/* Tail */}
          <path d="M292 146 Q258 175 230 160 T175 190" stroke="#F43F5E" strokeWidth="3.5" fill="none" />
          {[
            [260, 166, '#FACC15'], [220, 164, '#10B981'], [190, 180, '#8B5CF6'],
          ].map(([x, y, c], i) => (
            <polygon key={i} points={`${x},${y} ${(x as number) - 8},${(y as number) - 6} ${(x as number) - 8},${(y as number) + 6}`} fill={c as string} />
          ))}
          {/* Big colourful kite */}
          <g className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'പട്ടം (Kite)' : 'Kite', lang === 'ml-IN' ? 'മാനത്ത് പറക്കുന്ന മനോഹര പട്ടം!' : 'A bright diamond kite soaring high in the sky!')}>
            <polygon points="292,38 352,92 292,146 232,92" fill="#EF4444" stroke="#FFFFFF" strokeWidth="3" />
            <polygon points="292,38 352,92 292,92" fill="#FACC15" />
            <polygon points="292,92 232,92 292,146" fill="#3B82F6" />
            <line x1="292" y1="38" x2="292" y2="146" stroke="#FFFFFF" strokeWidth="3" />
            <line x1="232" y1="92" x2="352" y2="92" stroke="#FFFFFF" strokeWidth="3" />
          </g>
        </svg>
      );

    case 'birds_fly':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#BAE6FD" bottom="#E0F2FE" />
          <GreenHills />
          {[
            { x: 160, y: 88, c: '#EF4444', name: 'Red Bird' },
            { x: 295, y: 66, c: '#3B82F6', name: 'Blue Bird' },
            { x: 420, y: 112, c: '#F59E0B', name: 'Yellow Bird' },
          ].map((b, i) => (
            <g key={i} className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'പറവ' : b.name, lang === 'ml-IN' ? 'പറവ ആകാശത്ത് സന്തോഷത്തോടെ പാറുന്നു!' : `${b.name} is flapping its wings and flying high!`)}>
              <path d={`M${b.x - 28} ${b.y - 10} Q${b.x - 10} ${b.y - 34} ${b.x} ${b.y - 6}`} stroke={b.c} strokeWidth="7" fill="none" strokeLinecap="round" />
              <ellipse cx={b.x} cy={b.y} rx="22" ry="14" fill={b.c} />
              <circle cx={b.x + 14} cy={b.y - 4} r="3" fill="#FFFFFF" />
              <circle cx={b.x + 15} cy={b.y - 4} r="1.5" fill="#0F172A" />
              <polygon points={`${b.x + 21},${b.y - 3} ${b.x + 32},${b.y} ${b.x + 21},${b.y + 4}`} fill="#FACC15" />
            </g>
          ))}
        </svg>
      );

    case 'rain_team':
    case 'word_rain':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#94A3B8" bottom="#DBEAFE" />
          {/* Dark fluffy rain cloud */}
          <g fill="#475569" className="cursor-pointer" onClick={tap('Rain Cloud', 'Cool grey clouds carry tiny drops of rain!')}>
            <ellipse cx="265" cy="58" rx="70" ry="28" />
            <ellipse cx="325" cy="64" rx="58" ry="25" />
            <ellipse cx="215" cy="68" rx="46" ry="22" />
          </g>
          {/* Raindrops */}
          {[180, 220, 260, 300, 340, 380].map((x, i) => (
            <line key={i} x1={x} y1={94 + (i % 2) * 14} x2={x - 10} y2={122 + (i % 2) * 14} stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
          ))}
          {/* Bright umbrella */}
          <g className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'കുട (Umbrella)' : 'Umbrella', lang === 'ml-IN' ? 'മഴയത്ത് നമ്മളെ നനയാതെ കാക്കുന്ന കുട!' : 'A colourful umbrella keeps us dry in the rain!')}>
            <path d="M210 174 A90 66 0 0 1 390 174 Z" fill="#EF4444" />
            <path d="M250 174 A50 66 0 0 1 350 174 Z" fill="#FACC15" />
            <line x1="300" y1="174" x2="300" y2="216" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
            <path d="M300 216 Q300 228 286 226" stroke="#1E293B" strokeWidth="6" fill="none" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'butterfly_garden':
    case 'flower_bloom':
    case 'spring_garden':
    case 'honey_bee':
    case 'kids_park':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#DCFCE7" bottom="#E0F2FE" />
          <GreenHills />
          {/* 3 Big interactive flowers */}
          {[
            { x: 140, y: 140, c: '#EC4899' },
            { x: 300, y: 126, c: '#F97316' },
            { x: 460, y: 144, c: '#8B5CF6' },
          ].map((fl, i) => (
            <g key={i} className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'പൂവ്' : lang === 'ar-SA' ? 'زَهْرَة' : 'Flower', lang === 'ml-IN' ? 'ഭംഗിയുള്ള പൂവ് ചിരിക്കുന്നു!' : lang === 'ar-SA' ? 'زَهْرَةٌ جَمِيلَة!' : 'A bright smiling garden flower!')}>
              <rect x={fl.x - 4} y={fl.y + 8} width="8" height="72" rx="4" fill="#15803D" />
              {[0, 72, 144, 216, 288].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                return <circle key={deg} cx={fl.x + Math.cos(rad) * 18} cy={fl.y + Math.sin(rad) * 18} r="13" fill={fl.c} />;
              })}
              <circle cx={fl.x} cy={fl.y} r="12" fill="#FDE047" />
            </g>
          ))}
          {/* Butterfly or Honey Bee */}
          {sceneKey === 'honey_bee' ? (
            <g className="cursor-pointer" onClick={tap('نَحْلَة (Bee)', 'اسْمِي نَحْلَة! أَجْمَعُ الْعَسَلَ مِنَ الزُّهُورِ.', 'ar-SA')}>
              <ellipse cx="348" cy="74" rx="18" ry="12" fill="#FFFFFF" opacity="0.85" />
              <ellipse cx="348" cy="90" rx="24" ry="14" fill="#FACC15" stroke="#1E293B" strokeWidth="3" />
              <line x1="340" y1="77" x2="340" y2="103" stroke="#1E293B" strokeWidth="5" />
              <line x1="355" y1="77" x2="355" y2="103" stroke="#1E293B" strokeWidth="5" />
              <circle cx="364" cy="86" r="2.5" fill="#1E293B" />
            </g>
          ) : (
            <g className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'പൂമ്പാറ്റ' : 'Butterfly', lang === 'ml-IN' ? 'വർണ്ണച്ചിറകുള്ള പൂമ്പാറ്റ പൂവിലിരുന്നു!' : 'A colourful butterfly dancing over the flowers!')}>
              <ellipse cx="222" cy="78" rx="22" ry="18" fill="#A855F7" />
              <ellipse cx="258" cy="78" rx="22" ry="18" fill="#EC4899" />
              <circle cx="218" cy="76" r="6" fill="#FDE047" />
              <circle cx="262" cy="76" r="6" fill="#FDE047" />
              <rect x="236" y="64" width="8" height="32" rx="4" fill="#1E293B" />
            </g>
          )}
        </svg>
      );

    case 'cat_play':
    case 'dog_park':
    case 'gazelle_meadow':
    case 'elephant':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#FFE4E6" bottom="#FEF3C7" />
          <GreenHills />
          {sceneKey === 'elephant' ? (
            <g className="cursor-pointer" onClick={tap('Mothy the Elephant', 'Elephants are big, gentle friends with a long trunk!')}>
              <ellipse cx="290" cy="146" rx="70" ry="50" fill="#64748B" />
              <circle cx="365" cy="126" r="38" fill="#64748B" />
              <ellipse cx="344" cy="122" rx="22" ry="30" fill="#475569" />
              <path d="M398 134 Q428 148 418 182 Q414 192 404 186" stroke="#64748B" strokeWidth="18" fill="none" strokeLinecap="round" />
              <circle cx="378" cy="116" r="5" fill="#0F172A" />
              <rect x="242" y="182" width="22" height="34" rx="8" fill="#475569" />
              <rect x="312" y="182" width="22" height="34" rx="8" fill="#475569" />
            </g>
          ) : (
            <g className="cursor-pointer" onClick={tap(lang === 'ar-SA' ? 'قِطّ / كَلْب' : lang === 'ml-IN' ? 'പൂച്ച' : 'Playful Pet', lang === 'ar-SA' ? 'أَنَا قِطٌّ صَغِيرٌ لَطِيف!' : lang === 'ml-IN' ? 'പൂച്ചക്കുട്ടി പാൽ കുടിച്ച് കളിക്കുന്നു!' : 'Meow! A friendly playful kitten!')}>
              <polygon points="248,96 266,58 286,92" fill="#F97316" />
              <polygon points="314,92 334,58 352,96" fill="#F97316" />
              <circle cx="300" cy="126" r="46" fill="#FB923C" stroke="#C2410C" strokeWidth="3" />
              <circle cx="282" cy="118" r="7" fill="#0F172A" />
              <circle cx="318" cy="118" r="7" fill="#0F172A" />
              <circle cx="284" cy="116" r="2.5" fill="#FFFFFF" />
              <circle cx="320" cy="116" r="2.5" fill="#FFFFFF" />
              <polygon points="292,130 308,130 300,140" fill="#EC4899" />
              <g stroke="#7C2D12" strokeWidth="2.5" strokeLinecap="round">
                <line x1="252" y1="128" x2="220" y2="122" />
                <line x1="252" y1="138" x2="220" y2="142" />
                <line x1="348" y1="128" x2="380" y2="122" />
                <line x1="348" y1="138" x2="380" y2="142" />
              </g>
              <circle cx="425" cy="184" r="24" fill="#EF4444" stroke="#B91C1C" strokeWidth="3" />
            </g>
          )}
        </svg>
      );

    case 'boat_festival':
    case 'veggie_boat':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#CFFAFE" bottom="#BAE6FD" />
          <GreenHills water />
          <g className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'തോണി (Boat)' : 'Kerala Boat', lang === 'ml-IN' ? 'പുഴയിലൂടെ തുഴയുന്ന മനോഹര തോണി!' : 'A bright boat sailing gently across Kerala backwaters!')}>
            <path d="M135 168 Q300 218 465 168 L440 202 Q300 228 160 202 Z" fill="#92400E" stroke="#451A03" strokeWidth="4" />
            {/* Sail or veggies */}
            {sceneKey === 'veggie_boat' ? (
              <>
                <circle cx="240" cy="170" r="18" fill="#EF4444" />
                <ellipse cx="290" cy="166" rx="22" ry="12" fill="#F97316" />
                <circle cx="342" cy="170" r="17" fill="#22C55E" />
                <ellipse cx="390" cy="168" rx="18" ry="14" fill="#A855F7" />
              </>
            ) : (
              <polygon points="300,64 388,164 300,164" fill="#FDE047" stroke="#CA8A04" strokeWidth="3" />
            )}
          </g>
        </svg>
      );

    case 'eid_gift':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#1E1B4B" bottom="#312E81" night />
          {/* Hanging lanterns */}
          {[140, 260, 410].map((x, i) => (
            <g key={i} className="cursor-pointer" onClick={tap('فَانُوس (Lantern)', 'فوانيس العيد المضيئة الجميلة!', 'ar-SA')}>
              <line x1={x} y1="0" x2={x} y2="68" stroke="#FDE047" strokeWidth="3" />
              <rect x={x - 18} y="68" width="36" height="48" rx="10" fill={['#F59E0B', '#EC4899', '#10B981'][i]} stroke="#FEF08A" strokeWidth="3" />
            </g>
          ))}
          {/* Gift boxes */}
          <g className="cursor-pointer" onClick={tap('هَدِيَّة (Gift)', 'هَدِيَّةٌ جَمِيلَةٌ فِي يَوْمِ الْعِيد!', 'ar-SA')}>
            <rect x="235" y="142" width="130" height="78" rx="10" fill="#E11D48" />
            <rect x="288" y="142" width="24" height="78" fill="#FDE047" />
            <rect x="235" y="172" width="130" height="18" fill="#FDE047" />
          </g>
        </svg>
      );

    case 'fruit_basket':
    case 'food_plate':
    case 'kitchen_feast':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#FEF3C7" bottom="#FFEDD5" />
          <rect x="0" y="190" width="600" height="50" fill="#FDBA74" />
          {/* Basket */}
          <path d="M160 132 L440 132 L406 206 L194 206 Z" fill="#B45309" stroke="#78350F" strokeWidth="4" />
          <ellipse cx="235" cy="118" rx="30" ry="26" fill="#FACC15" className="cursor-pointer" onClick={tap('Mango', 'Sweet golden mango!')} />
          <circle cx="300" cy="114" r="28" fill="#EF4444" className="cursor-pointer" onClick={tap('Apple', 'Crunchy red apple!')} />
          <circle cx="366" cy="118" r="26" fill="#22C55E" className="cursor-pointer" onClick={tap('Guava', 'Fresh green guava!')} />
          <path d="M210 100 Q260 66 320 96" stroke="#EAB308" strokeWidth="14" fill="none" strokeLinecap="round" className="cursor-pointer" onClick={tap('Banana', 'Healthy yellow banana!')} />
        </svg>
      );

    case 'balloon_fest':
    case 'sparkler_night':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top={sceneKey === 'sparkler_night' ? '#1E1B4B' : '#BAE6FD'} bottom={sceneKey === 'sparkler_night' ? '#312E81' : '#FCE7F3'} night={sceneKey === 'sparkler_night'} />
          {[
            { x: 110, y: 100, c: '#EF4444' },
            { x: 205, y: 78, c: '#F59E0B' },
            { x: 300, y: 112, c: '#10B981' },
            { x: 395, y: 74, c: '#0EA5E9' },
            { x: 490, y: 102, c: '#A855F7' },
          ].map((b, i) => (
            <g key={i} className="cursor-pointer" onClick={tap(`${i + 1}`, lang === 'ml-IN' ? `ബലൂൺ ${i + 1}!` : `Balloon ${i + 1}!`)}>
              <line x1={b.x} y1={b.y + 30} x2={b.x} y2="215" stroke={sceneKey === 'sparkler_night' ? '#FDE047' : '#64748B'} strokeWidth="2.5" />
              <ellipse cx={b.x} cy={b.y} rx="28" ry="34" fill={b.c} />
              <circle cx={b.x - 8} cy={b.y - 11} r="6" fill="#FFFFFF" opacity="0.55" />
              <text x={b.x} y={b.y + 7} textAnchor="middle" fontSize="18" fontWeight="bold" fill="#FFFFFF">{i + 1}</text>
            </g>
          ))}
        </svg>
      );

    case 'vehicle_bus':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#BAE6FD" bottom="#E0F2FE" />
          <rect x="0" y="188" width="600" height="52" fill="#475569" />
          <line x1="0" y1="214" x2="600" y2="214" stroke="#FACC15" strokeWidth="5" strokeDasharray="28 20" />
          {/* Friendly School Bus */}
          <g className="cursor-pointer" onClick={tap('School Bus', 'Honk honk! The bright yellow school bus carries friends to school!')}>
            <rect x="130" y="88" width="320" height="96" rx="18" fill="#FACC15" stroke="#B45309" strokeWidth="4" />
            <rect x="155" y="106" width="60" height="40" rx="8" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" />
            <rect x="230" y="106" width="60" height="40" rx="8" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" />
            <rect x="305" y="106" width="60" height="40" rx="8" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" />
            <rect x="380" y="106" width="52" height="52" rx="8" fill="#BAE6FD" stroke="#0284C7" strokeWidth="3" />
            <circle cx="205" cy="186" r="24" fill="#1E293B" />
            <circle cx="205" cy="186" r="10" fill="#CBD5E1" />
            <circle cx="382" cy="186" r="24" fill="#1E293B" />
            <circle cx="382" cy="186" r="10" fill="#CBD5E1" />
          </g>
        </svg>
      );

    case 'alphabet_train':
    case 'malayalam_letters':
    case 'magic_book':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#E0E7FF" bottom="#FCE7F3" />
          <GreenHills />
          {(sceneKey === 'malayalam_letters'
            ? ['അ', 'ആ', 'ഇ', 'ഈ', 'ഉ']
            : ['A', 'B', 'C', 'D', 'E']
          ).map((ch, i) => (
            <g key={ch} className="cursor-pointer" onClick={tap(ch, ch)}>
              <rect x={68 + i * 96} y="92" width="76" height="86" rx="16" fill={['#EF4444', '#F59E0B', '#10B981', '#0EA5E9', '#4F46E5'][i]} stroke="#FFFFFF" strokeWidth="4" />
              <text x={106 + i * 96} y="148" textAnchor="middle" fontSize="34" fontWeight="bold" fill="#FFFFFF">{ch}</text>
              <circle cx={90 + i * 96} cy="184" r="12" fill="#1E293B" />
              <circle cx={122 + i * 96} cy="184" r="12" fill="#1E293B" />
            </g>
          ))}
        </svg>
      );

    case 'bar_chart':
    case 'ten_frame':
    case 'dolls_rows':
    case 'shelf_order':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#E0E7FF" bottom="#F0F9FF" />
          <rect x="75" y="192" width="450" height="8" rx="4" fill="#334155" />
          {[
            { x: 120, h: 66, c: '#EF4444', lbl: '2', name: 'Two Apples' },
            { x: 225, h: 112, c: '#F59E0B', lbl: '4', name: 'Four Mangoes' },
            { x: 330, h: 146, c: '#10B981', lbl: '6', name: 'Six Bananas' },
            { x: 435, h: 88, c: '#0EA5E9', lbl: '3', name: 'Three Oranges' },
          ].map((bar) => (
            <g key={bar.name} className="cursor-pointer" onClick={tap(bar.name, `${bar.name}!`)}>
              <rect x={bar.x} y={192 - bar.h} width="64" height={bar.h} rx="10" fill={bar.c} />
              <text x={bar.x + 32} y={182 - bar.h} textAnchor="middle" fontSize="18" fontWeight="bold" fill="#0F172A">{bar.lbl}</text>
            </g>
          ))}
        </svg>
      );

    case 'colours_rainbow':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#E0F2FE" bottom="#FFFFFF" />
          {[
            { r: 175, c: '#EF4444', n: 'Red' },
            { r: 152, c: '#F97316', n: 'Orange' },
            { r: 129, c: '#FACC15', n: 'Yellow' },
            { r: 106, c: '#22C55E', n: 'Green' },
            { r: 83, c: '#0EA5E9', n: 'Blue' },
            { r: 60, c: '#6366F1', n: 'Indigo' },
          ].map((arc) => (
            <path
              key={arc.n}
              d={`M ${300 - arc.r} 214 A ${arc.r} ${arc.r} 0 0 1 ${300 + arc.r} 214`}
              fill="none"
              stroke={arc.c}
              strokeWidth="22"
              className="cursor-pointer"
              onClick={tap(arc.n, `${arc.n} is a bright rainbow colour!`)}
            />
          ))}
        </svg>
      );

    case 'shadow_forest':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#C7D2FE" bottom="#EEF2FF" />
          <GreenHills />
          {/* Left: colourful star, Right: dark shadow */}
          <g className="cursor-pointer" onClick={tap('Real Object', 'A bright yellow star shines in the sun!')}>
            <polygon points="180,58 198,108 250,108 208,138 224,188 180,156 136,188 152,138 110,108 162,108" fill="#FACC15" stroke="#B45309" strokeWidth="4" />
          </g>
          <text x="300" y="132" textAnchor="middle" fontSize="28" fontWeight="bold" fill="#4F46E5">↔</text>
          <g className="cursor-pointer" onClick={tap('Shadow', 'Every object makes a dark matching shadow!')}>
            <polygon points="420,58 438,108 490,108 448,138 464,188 420,156 376,188 392,138 350,108 402,108" fill="#1E293B" opacity="0.88" />
          </g>
        </svg>
      );

    case 'left_right':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#CFFAFE" bottom="#E0F2FE" />
          <GreenHills />
          <g className="cursor-pointer" onClick={tap('Left Arrow', 'This way is Left!')}>
            <polygon points="90,122 180,68 180,100 270,100 270,144 180,144 180,176" fill="#0284C7" />
            <text x="195" y="128" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#FFFFFF">LEFT</text>
          </g>
          <g className="cursor-pointer" onClick={tap('Right Arrow', 'This way is Right!')}>
            <polygon points="510,122 420,68 420,100 330,100 330,144 420,144 420,176" fill="#16A34A" />
            <text x="405" y="128" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#FFFFFF">RIGHT</text>
          </g>
        </svg>
      );

    case 'sorting_baskets':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#DCFCE7" bottom="#FEF9C3" />
          <rect x="115" y="126" width="150" height="84" rx="14" fill="#EF4444" stroke="#991B1B" strokeWidth="4" />
          <text x="190" y="176" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#FFFFFF">Group A</text>
          <circle cx="165" cy="100" r="22" fill="#FACC15" />
          <circle cx="215" cy="96" r="20" fill="#FB7185" />
          <rect x="335" y="126" width="150" height="84" rx="14" fill="#16A34A" stroke="#166534" strokeWidth="4" />
          <text x="410" y="176" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#FFFFFF">Group B</text>
          <rect x="366" y="76" width="38" height="38" rx="6" fill="#38BDF8" />
          <polygon points="438,114 458,76 478,114" fill="#A855F7" />
        </svg>
      );

    default:
      // Family home / jungle / nest / park / walk trail / toy shop / blue shoes / school march
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block">
          <SkyBackdrop top="#BAE6FD" bottom="#DCFCE7" />
          <GreenHills />
          {/* Friendly tree */}
          <rect x="110" y="118" width="24" height="72" rx="6" fill="#78350F" />
          <circle cx="122" cy="96" r="42" fill="#16A34A" className="cursor-pointer" onClick={tap('Green Tree', 'A big shady green tree!')} />
          <circle cx="106" cy="84" r="7" fill="#EF4444" />
          <circle cx="136" cy="104" r="7" fill="#FACC15" />
          {/* Cosy cottage */}
          <g className="cursor-pointer" onClick={tap(lang === 'ar-SA' ? 'بَيْت (Home)' : lang === 'ml-IN' ? 'വീട് (Home)' : 'Happy Home', lang === 'ar-SA' ? 'بَيْتٌ سَعِيدٌ جَمِيل!' : lang === 'ml-IN' ? 'സന്തോഷം നിറഞ്ഞ മനോഹര വീട്!' : 'A warm, happy home surrounded by nature!')}>
            <polygon points="240,126 320,66 400,126" fill="#E11D48" />
            <rect x="256" y="126" width="128" height="74" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
            <rect x="304" y="152" width="32" height="48" rx="4" fill="#4F46E5" />
            <rect x="270" y="144" width="24" height="24" rx="3" fill="#38BDF8" />
            <rect x="346" y="144" width="24" height="24" rx="3" fill="#38BDF8" />
          </g>
          {/* Garden flower */}
          <circle cx="485" cy="156" r="18" fill="#EC4899" className="cursor-pointer" onClick={tap('Garden Flower', 'A smiling flower in the garden!')} />
          <circle cx="485" cy="156" r="8" fill="#FDE047" />
          <rect x="481" y="172" width="8" height="36" fill="#15803D" />
        </svg>
      );
  }
};

interface ChapterSceneIllustrationProps {
  blueprint: ChapterVisualBlueprint;
  title: string;
  lang: AudioLangCode;
  dir: 'ltr' | 'rtl';
  compact?: boolean;
}

export const ChapterSceneIllustration: React.FC<ChapterSceneIllustrationProps> = ({
  blueprint,
  title,
  lang,
  dir,
  compact = false,
}) => {
  const [activeSpot, setActiveSpot] = useState<string | null>(null);

  const handleTap = (spot: HotspotInfo) => {
    setActiveSpot(spot.label);
    audioGuide.speak(spot.speech, spot.lang, { id: `scene-${blueprint.chapterId}`, dir });
  };

  if (compact) {
    return (
      <div className="w-full aspect-[5/2] rounded-xl overflow-hidden border border-slate-200/80 dark:border-slate-700/80">
        <SceneArt sceneKey={blueprint.sceneKey} accent={blueprint.palette.accent} lang={lang} dir={dir} />
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border overflow-hidden ${blueprint.palette.border} bg-white dark:bg-[#151C30]`}>
      <div className="relative aspect-[5/2] sm:h-56 w-full overflow-hidden">
        <SceneArt
          sceneKey={blueprint.sceneKey}
          accent={blueprint.palette.accent}
          lang={lang}
          dir={dir}
          onTap={handleTap}
        />
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className={`px-3 py-1 rounded-lg text-[11px] font-bold shadow-xs ${blueprint.palette.badgeBg} ${blueprint.palette.badgeText}`}>
            {blueprint.badgeLabel}
          </span>
        </div>
        <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2 pointer-events-none">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/92 dark:bg-slate-900/90 text-xs font-semibold text-slate-800 dark:text-slate-100 shadow-xs">
            <Volume2 className="h-3.5 w-3.5 text-sky-600 shrink-0" />
            {activeSpot ? `Heard: ${activeSpot}` : `Tap any picture in "${title}" to hear it!`}
          </span>
        </div>
      </div>

      {blueprint.visualCallouts.length > 0 && (
        <div className="px-4 py-3 flex flex-wrap items-center gap-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40">
          {blueprint.visualCallouts.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => handleTap({ label: c.label, speech: c.speech, lang: c.lang })}
              dir={dir}
              className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                activeSpot === c.label
                  ? 'border-sky-600 bg-sky-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-800 dark:text-slate-200 hover:border-sky-400'
              }`}
            >
              <Volume2 className="h-3 w-3 shrink-0" />
              <span>{c.label}</span>
              {c.subLabel && <span className="opacity-70 font-normal">({c.subLabel})</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const VocabPictureEmblem: React.FC<{ term: string; index: number }> = ({ term, index }) => {
  const colors = ['#4F46E5', '#0284C7', '#16A34A', '#EA580C', '#E11D48', '#8B5CF6', '#0D9488'];
  const bg = colors[index % colors.length];
  const glyph = Array.from(term.trim())[0] || '★';
  return (
    <div
      className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-extrabold shadow-xs shrink-0 select-none"
      style={{ backgroundColor: bg }}
      aria-hidden="true"
    >
      {glyph}
    </div>
  );
};
