import React, { useEffect, useState } from 'react';
import { CheckCircle2, Search, Volume2 } from 'lucide-react';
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
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: shape house">
          <SkyBackdrop top="#BAE6FD" bottom="#E0E7FF" />
          <GreenHills />
          {/* Left side playful shapes */}
          <g className="cursor-pointer" onClick={tap('Circle', 'Circle! Round and smooth with no corners.')}>
            <circle cx="96" cy="96" r="28" fill="#0EA5E9" stroke="#0369A1" strokeWidth="3" />
            <text x="96" y="100" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#FFFFFF">Circle</text>
          </g>
          <g className="cursor-pointer" onClick={tap('Rectangle', 'Rectangle! Two long sides and two short sides.')}>
            <rect x="44" y="156" width="104" height="52" rx="4" fill="#EC4899" stroke="#BE185D" strokeWidth="3" />
            <text x="96" y="186" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#FFFFFF">▭ Rectangle</text>
          </g>
          {/* Interactive Shape House — every piece matches its exact geometric shape */}
          <g className="cursor-pointer" onClick={tap('Triangle Roof', 'Triangle! A triangle has three straight sides and three corners.')}>
            <polygon points="222,96 300,32 378,96" fill="#EF4444" stroke="#B91C1C" strokeWidth="4" strokeLinejoin="round" />
            <text x="300" y="84" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#FFFFFF">△ Triangle</text>
          </g>
          <g className="cursor-pointer" onClick={tap('Square Wall', 'Square! A square has four equal straight sides.')}>
            <rect x="240" y="96" width="120" height="120" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="4" />
          </g>
          <g className="cursor-pointer" onClick={tap('Rectangle Door', 'Rectangle! Two long sides and two short sides.')}>
            <rect x="282" y="156" width="36" height="60" rx="4" fill="#4F46E5" stroke="#312E81" strokeWidth="3" />
            <circle cx="310" cy="188" r="3.5" fill="#FDE047" />
          </g>
          <g className="cursor-pointer" onClick={tap('Circle Window', 'Circle! Round and smooth with no corners.')}>
            <circle cx="264" cy="128" r="16" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />
            <line x1="248" y1="128" x2="280" y2="128" stroke="#FFFFFF" strokeWidth="2.5" />
            <line x1="264" y1="112" x2="264" y2="144" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
          <g className="cursor-pointer" onClick={tap('Square Window', 'Square window with four equal sides.')}>
            <rect x="316" y="114" width="28" height="28" rx="3" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />
            <line x1="330" y1="114" x2="330" y2="142" stroke="#FFFFFF" strokeWidth="2.5" />
            <line x1="316" y1="128" x2="344" y2="128" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
          {/* Right side playful shapes */}
          <g className="cursor-pointer" onClick={tap('Triangle', 'Triangle! Three straight sides and three corners.')}>
            <polygon points="468,122 500,66 532,122" fill="#A855F7" stroke="#7E22CE" strokeWidth="3" strokeLinejoin="round" />
            <text x="500" y="114" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#FFFFFF">Triangle</text>
          </g>
          <g className="cursor-pointer" onClick={tap('Square', 'Square! Four equal straight sides and four corners.')}>
            <rect x="468" y="148" width="64" height="64" rx="4" fill="#10B981" stroke="#047857" strokeWidth="3" />
            <text x="500" y="184" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#FFFFFF">□ Square</text>
          </g>
        </svg>
      );

    case 'house_square':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: geometric town blocks">
          <SkyBackdrop top="#E0E7FF" bottom="#DBEAFE" />
          <rect x="0" y="198" width="600" height="42" fill="#94A3B8" />
          <line x1="0" y1="219" x2="600" y2="219" stroke="#FDE047" strokeWidth="4" strokeDasharray="24 18" />
          {/* Tall rectangle tower */}
          <g className="cursor-pointer" onClick={tap('Rectangle Tower', 'A tall rectangle building with glowing square windows!')}>
            <rect x="85" y="72" width="88" height="126" rx="6" fill="#4F46E5" stroke="#312E81" strokeWidth="3" />
            {[94, 126, 158].map((y) => (
              <React.Fragment key={y}>
                <rect x="103" y={y} width="20" height="20" rx="3" fill="#FEF08A" />
                <rect x="135" y={y} width="20" height="20" rx="3" fill="#FEF08A" />
              </React.Fragment>
            ))}
          </g>
          {/* True equal-sided square cottage (96x96) */}
          <g className="cursor-pointer" onClick={tap('Square House', 'A cosy square house with four equal sides topped by an orange triangle roof!')}>
            <polygon points="232,102 296,46 360,102" fill="#F97316" stroke="#C2410C" strokeWidth="3" strokeLinejoin="round" />
            <rect x="248" y="102" width="96" height="96" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
            <rect x="282" y="152" width="28" height="46" rx="4" fill="#0EA5E9" />
            <circle cx="296" cy="82" r="9" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
          </g>
          {/* Dome & arches building */}
          <g className="cursor-pointer" onClick={tap('Half-Circle Dome', 'Look at the half-circle dome on top of a rectangle wall!')}>
            <path d="M418 128 A48 44 0 0 1 514 128 Z" fill="#10B981" stroke="#047857" strokeWidth="3" />
            <rect x="418" y="128" width="96" height="70" rx="4" fill="#DCFCE7" stroke="#16A34A" strokeWidth="3" />
            <rect x="448" y="154" width="36" height="44" rx="18" fill="#15803D" />
          </g>
        </svg>
      );

    case 'counting_pond':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: counting pond">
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
            <g key={f.n} className="cursor-pointer" onClick={tap(`Fish ${f.n}`, `Fish number ${f.n}!`)}>
              <polygon points={`${f.x - 18},${f.y} ${f.x - 32},${f.y - 11} ${f.x - 32},${f.y + 11}`} fill={f.c} />
              <ellipse cx={f.x} cy={f.y} rx="20" ry="12" fill={f.c} />
              <circle cx={f.x + 10} cy={f.y - 3} r="3" fill="#FFFFFF" />
              <circle cx={f.x + 11} cy={f.y - 3} r="1.5" fill="#0F172A" />
              <text x={f.x - 3} y={f.y + 4} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#FFFFFF">{f.n}</text>
            </g>
          ))}
          <g fill="#FFFFFF" opacity="0.75">
            <circle cx="170" cy="182" r="4" />
            <circle cx="350" cy="178" r="5" />
            <circle cx="430" cy="184" r="3" />
          </g>
        </svg>
      );

    case 'fish_pond':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: bright coral reef fish">
          <rect x="0" y="0" width="600" height="240" fill="#0EA5E9" />
          <rect x="0" y="0" width="600" height="100" fill="#38BDF8" opacity="0.55" />
          <path d="M0 205 Q150 185 300 208 T600 198 L600 240 L0 240 Z" fill="#FDE68A" />
          {/* Seaweed */}
          {[70, 96, 495, 528].map((x, i) => (
            <path key={x} d={`M${x} 214 Q${x + (i % 2 ? 12 : -12)} 165 ${x} 120`} stroke="#15803D" strokeWidth="10" fill="none" strokeLinecap="round" className="cursor-pointer" onClick={tap('Seaweed', 'Green seaweed sways gently under the water!')} />
          ))}
          {/* 3 big reef fish */}
          {[
            { x: 195, y: 92, c: '#F97316', name: lang === 'ar-SA' ? 'سَمَك بُرْتُقَالِيّ' : 'Orange Fish', sp: lang === 'ar-SA' ? 'سَمَكٌ يَسْبَحُ فِي الْمَاء!' : 'A bright orange fish swims fast!' },
            { x: 325, y: 148, c: '#EC4899', name: lang === 'ar-SA' ? 'سَمَك وَرْدِيّ' : 'Pink Fish', sp: lang === 'ar-SA' ? 'سَمَكَةٌ وَرْدِيَّةٌ جَمِيلَة!' : 'Pink fish blows shiny bubbles!' },
            { x: 410, y: 74, c: '#FACC15', name: lang === 'ar-SA' ? 'سَمَك أَصْفَر' : 'Yellow Fish', sp: lang === 'ar-SA' ? 'سَمَكَةٌ صَفْرَاءُ سَعِيدَة!' : 'Yellow fish swims near the sunbeams!' },
          ].map((f) => (
            <g key={f.name} className="cursor-pointer" onClick={tap(f.name, f.sp)}>
              <polygon points={`${f.x - 24},${f.y} ${f.x - 46},${f.y - 16} ${f.x - 46},${f.y + 16}`} fill={f.c} />
              <ellipse cx={f.x} cy={f.y} rx="30" ry="18" fill={f.c} stroke="#FFFFFF" strokeWidth="2.5" />
              <circle cx={f.x + 14} cy={f.y - 4} r="4.5" fill="#FFFFFF" />
              <circle cx={f.x + 15.5} cy={f.y - 4} r="2.2" fill="#0F172A" />
            </g>
          ))}
          {/* Starfish on sand */}
          <polygon points="300,204 306,216 319,217 309,225 312,237 300,230 288,237 291,225 281,217 294,216" fill="#F43F5E" className="cursor-pointer" onClick={tap('Starfish', 'A happy pink starfish resting on the golden sand!')} />
          <g fill="#E0F2FE" opacity="0.8">
            <circle cx="240" cy="54" r="6" />
            <circle cx="258" cy="36" r="4" />
            <circle cx="380" cy="112" r="7" />
          </g>
        </svg>
      );

    case 'turtle_pond':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: turtle and duck pond">
          <SkyBackdrop top="#DCFCE7" bottom="#E0F2FE" />
          <GreenHills water />
          {/* Reeds */}
          <g stroke="#166534" strokeWidth="5" strokeLinecap="round">
            <line x1="58" y1="205" x2="48" y2="112" />
            <line x1="72" y1="205" x2="78" y2="128" />
            <line x1="538" y1="205" x2="528" y2="116" />
            <line x1="552" y1="205" x2="558" y2="132" />
          </g>
          {/* Big Lotus */}
          <g className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'താമര (Lotus)' : 'Lotus', lang === 'ml-IN' ? 'കുളത്തിൽ വിരിഞ്ഞ പിങ്ക് താമര!' : 'A lovely pink lotus blooming on a green pad!')}>
            <ellipse cx="145" cy="196" rx="44" ry="13" fill="#16A34A" />
            <ellipse cx="145" cy="184" rx="18" ry="10" fill="#F472B6" />
            <ellipse cx="132" cy="186" rx="12" ry="8" fill="#FB7185" />
            <ellipse cx="158" cy="186" rx="12" ry="8" fill="#FB7185" />
          </g>
          {/* Friendly Turtle */}
          <g className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'ആമ (Turtle)' : 'Turtle', lang === 'ml-IN' ? 'ആമ കുളക്കരയിലൂടെ സാവധാനം നടക്കുന്നു!' : 'The gentle turtle carries a strong green shell!', lang === 'ml-IN' ? 'ml-IN' : lang)}>
            <ellipse cx="295" cy="164" rx="48" ry="26" fill="#15803D" stroke="#052E16" strokeWidth="3" />
            <ellipse cx="295" cy="160" rx="30" ry="16" fill="#22C55E" />
            <circle cx="352" cy="154" r="15" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" />
            <circle cx="357" cy="150" r="3" fill="#0F172A" />
            <rect x="262" y="182" width="16" height="14" rx="5" fill="#4ADE80" />
            <rect x="310" y="182" width="16" height="14" rx="5" fill="#4ADE80" />
          </g>
          {/* Little yellow duck */}
          <g className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'താറാവ് (Duck)' : 'Duck', lang === 'ml-IN' ? 'ക്വാക്ക് ക്വാക്ക്! കുഞ്ഞൻ താറാവ് നീന്തുന്നു!' : 'Quack quack! A sunny yellow duck glides across the pond!')}>
            <ellipse cx="458" cy="176" rx="28" ry="17" fill="#FACC15" />
            <circle cx="476" cy="156" r="14" fill="#FDE047" />
            <circle cx="481" cy="153" r="2.5" fill="#0F172A" />
            <polygon points="489,154 503,158 489,162" fill="#F97316" />
          </g>
        </svg>
      );

    case 'birthday':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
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
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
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
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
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
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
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
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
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
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
          <SkyBackdrop top="#E0E7FF" bottom="#DBEAFE" />
          <rect x="0" y="204" width="600" height="36" fill="#CBD5E1" />
          <g transform="translate(235,28)">
            {/* Antenna */}
            <line x1="65" y1="-2" x2="65" y2="20" stroke="#475569" strokeWidth="5" />
            <circle cx="65" cy="-2" r="8" fill="#EF4444" className="cursor-pointer" onClick={tap('Antenna', 'Beep boop! My glowing red antenna receives messages!')} />
            {/* True square head (70x70) */}
            <rect x="30" y="20" width="70" height="70" rx="10" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="4" className="cursor-pointer" onClick={tap('Head', 'Robo’s square head has four equal sides and two bright round eyes!')} />
            <circle cx="48" cy="48" r="10" fill="#FFFFFF" />
            <circle cx="82" cy="48" r="10" fill="#FFFFFF" />
            <circle cx="48" cy="48" r="5" fill="#0F172A" />
            <circle cx="82" cy="48" r="5" fill="#0F172A" />
            <rect x="46" y="69" width="38" height="8" rx="4" fill="#FEF08A" />
            {/* Rectangle body (102x68) */}
            <rect x="14" y="94" width="102" height="68" rx="12" fill="#4F46E5" stroke="#312E81" strokeWidth="4" className="cursor-pointer" onClick={tap('Body', 'Strong rectangle body with rainbow buttons!')} />
            <circle cx="45" cy="128" r="9" fill="#EF4444" />
            <circle cx="65" cy="128" r="9" fill="#FACC15" />
            <circle cx="85" cy="128" r="9" fill="#22C55E" />
            {/* Arms */}
            <rect x="-18" y="102" width="28" height="16" rx="8" fill="#94A3B8" className="cursor-pointer" onClick={tap('Arms', 'Robo waves hello with both arms!')} />
            <rect x="120" y="102" width="28" height="16" rx="8" fill="#94A3B8" />
            {/* Legs */}
            <rect x="34" y="162" width="22" height="28" rx="6" fill="#64748B" />
            <rect x="74" y="162" width="22" height="28" rx="6" fill="#64748B" />
          </g>
        </svg>
      );

    case 'kite_sky':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: soaring kite">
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

    case 'sky_draw':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: sky drawing studio">
          <SkyBackdrop top="#38BDF8" bottom="#FEF9C3" />
          {/* Paint canvas frame */}
          <rect x="44" y="20" width="512" height="198" rx="18" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeDasharray="14 8" opacity="0.8" />
          {/* Smiling sun */}
          <g className="cursor-pointer" onClick={tap('Bright Sun', 'Tap the bright yellow sun you painted in the sky!')}>
            <circle cx="135" cy="90" r="36" fill="#FDE047" stroke="#F59E0B" strokeWidth="4" />
            <circle cx="122" cy="84" r="4" fill="#78350F" />
            <circle cx="148" cy="84" r="4" fill="#78350F" />
            <path d="M122 98 Q135 110 148 98" stroke="#78350F" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </g>
          {/* Floating puffy cloud */}
          <g className="cursor-pointer" onClick={tap('Puffy Cloud', 'Soft white clouds drift across our drawing canvas!')}>
            <ellipse cx="320" cy="108" rx="52" ry="24" fill="#FFFFFF" />
            <ellipse cx="285" cy="118" rx="34" ry="18" fill="#FFFFFF" />
            <ellipse cx="356" cy="118" rx="36" ry="19" fill="#FFFFFF" />
          </g>
          {/* Flying bird */}
          <g className="cursor-pointer" onClick={tap('Sky Bird', 'Draw two curved wings to make a bird fly!')}>
            <path d="M435 152 Q455 124 472 150 Q488 124 508 152" stroke="#1E3A8A" strokeWidth="7" fill="none" strokeLinecap="round" />
          </g>
          {/* Paintbrush */}
          <g className="cursor-pointer" onClick={tap('Paintbrush', 'Use the mouse to paint clouds, birds, and stars!')} transform="rotate(-22 250 175)">
            <rect x="175" y="168" width="130" height="16" rx="6" fill="#F97316" />
            <rect x="305" y="166" width="20" height="20" rx="3" fill="#CBD5E1" />
            <polygon points="325,166 355,176 325,186" fill="#EC4899" />
          </g>
        </svg>
      );

    case 'birds_fly':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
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
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: rainy day umbrella">
          <SkyBackdrop top="#94A3B8" bottom="#DBEAFE" />
          {/* Dark fluffy rain cloud */}
          <g fill="#475569" className="cursor-pointer" onClick={tap('Rain Cloud', 'Cool grey clouds carry tiny drops of rain!')}>
            <ellipse cx="265" cy="58" rx="70" ry="28" />
            <ellipse cx="325" cy="64" rx="58" ry="25" />
            <ellipse cx="215" cy="68" rx="46" ry="22" />
          </g>
          {[180, 220, 260, 300, 340, 380].map((x, i) => (
            <line key={i} x1={x} y1={94 + (i % 2) * 14} x2={x - 10} y2={122 + (i % 2) * 14} stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
          ))}
          <g className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'കുട (Umbrella)' : 'Umbrella', lang === 'ml-IN' ? 'മഴയത്ത് നമ്മളെ നനയാതെ കാക്കുന്ന കുട!' : 'A colourful umbrella keeps us dry in the rain!')}>
            <path d="M210 174 A90 66 0 0 1 390 174 Z" fill="#EF4444" />
            <path d="M250 174 A50 66 0 0 1 350 174 Z" fill="#FACC15" />
            <line x1="300" y1="174" x2="300" y2="216" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
            <path d="M300 216 Q300 228 286 226" stroke="#1E293B" strokeWidth="6" fill="none" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'word_rain':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: falling word raindrops">
          <SkyBackdrop top="#CBD5E1" bottom="#E0F2FE" />
          <ellipse cx="300" cy="216" rx="220" ry="18" fill="#7DD3FC" opacity="0.7" />
          {[
            { x: 105, y: 112, w: 'CAT', c: '#EF4444' },
            { x: 205, y: 76, w: 'SUN', c: '#F59E0B' },
            { x: 300, y: 132, w: 'FUN', c: '#10B981' },
            { x: 395, y: 80, w: 'BUS', c: '#0284C7' },
            { x: 495, y: 120, w: 'CUP', c: '#8B5CF6' },
          ].map((d) => (
            <g key={d.w} className="cursor-pointer" onClick={tap(d.w, `Read the falling raindrop word: ${d.w}!`)}>
              <path d={`M${d.x} ${d.y - 42} Q${d.x + 34} ${d.y + 4} ${d.x} ${d.y + 28} Q${d.x - 34} ${d.y + 4} ${d.x} ${d.y - 42} Z`} fill={d.c} stroke="#FFFFFF" strokeWidth="3" />
              <text x={d.x} y={d.y + 8} textAnchor="middle" fontSize="15" fontWeight="bold" fill="#FFFFFF">{d.w}</text>
            </g>
          ))}
        </svg>
      );

    case 'butterfly_garden':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: butterfly garden">
          <SkyBackdrop top="#DCFCE7" bottom="#E0F2FE" />
          <GreenHills />
          {[
            { x: 140, y: 142, c: '#EC4899' },
            { x: 300, y: 130, c: '#F97316' },
            { x: 460, y: 146, c: '#8B5CF6' },
          ].map((fl, i) => (
            <g key={i} className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'പൂവ്' : 'Flower', lang === 'ml-IN' ? 'ഭംഗിയുള്ള പൂവ് ചിരിക്കുന്നു!' : 'A bright smiling garden flower!')}>
              <rect x={fl.x - 4} y={fl.y + 8} width="8" height="72" rx="4" fill="#15803D" />
              {[0, 72, 144, 216, 288].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                return <circle key={deg} cx={fl.x + Math.cos(rad) * 18} cy={fl.y + Math.sin(rad) * 18} r="13" fill={fl.c} />;
              })}
              <circle cx={fl.x} cy={fl.y} r="12" fill="#FDE047" />
            </g>
          ))}
          <g className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'പൂമ്പാറ്റ' : 'Butterfly', lang === 'ml-IN' ? 'വർണ്ണച്ചിറകുള്ള പൂമ്പാറ്റ പൂവിലിരുന്നു!' : 'A colourful butterfly dancing over the flowers!')}>
            <ellipse cx="222" cy="76" rx="22" ry="18" fill="#A855F7" />
            <ellipse cx="258" cy="76" rx="22" ry="18" fill="#EC4899" />
            <circle cx="218" cy="74" r="6" fill="#FDE047" />
            <circle cx="262" cy="74" r="6" fill="#FDE047" />
            <rect x="236" y="62" width="8" height="32" rx="4" fill="#1E293B" />
          </g>
          <g className="cursor-pointer" onClick={tap('Little Butterfly', 'A second sunny butterfly joins the garden dance!')}>
            <ellipse cx="408" cy="86" rx="16" ry="13" fill="#0EA5E9" />
            <ellipse cx="436" cy="86" rx="16" ry="13" fill="#38BDF8" />
            <rect x="419" y="76" width="6" height="22" rx="3" fill="#1E293B" />
          </g>
        </svg>
      );

    case 'flower_bloom':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: blooming flower meadow with watering can">
          <SkyBackdrop top="#FCE7F3" bottom="#FEF3C7" />
          <GreenHills />
          {/* Watering can */}
          <g className="cursor-pointer" onClick={tap('Watering Can', 'Give fresh water so every bud blooms bright and tall!')}>
            <rect x="92" y="102" width="70" height="54" rx="12" fill="#0284C7" />
            <path d="M162 126 L204 102 L208 112 L162 140 Z" fill="#0369A1" />
            <path d="M98 106 Q72 106 76 132 Q80 144 98 142" fill="none" stroke="#0369A1" strokeWidth="8" />
            {[212, 224, 236].map((x, i) => (
              <circle key={x} cx={x} cy={120 + i * 16} r="4" fill="#38BDF8" />
            ))}
          </g>
          {/* Giant centre blooming rose */}
          <g className="cursor-pointer" onClick={tap(lang === 'ar-SA' ? 'زَهْرَة (Flower)' : lang === 'ml-IN' ? 'പൂവ് (Flower)' : 'Blooming Flower', lang === 'ar-SA' ? 'زَهْرَةٌ جَمِيلَة!' : lang === 'ml-IN' ? 'വിരിയുന്ന ചുവന്ന പൂവ്!' : 'Count the six glowing petals on this blooming flower!')}>
            <rect x="330" y="128" width="12" height="84" rx="5" fill="#15803D" />
            <ellipse cx="312" cy="176" rx="22" ry="10" fill="#22C55E" transform="rotate(-24 312 176)" />
            <ellipse cx="362" cy="168" rx="22" ry="10" fill="#22C55E" transform="rotate(24 362 168)" />
            {[0, 60, 120, 180, 240, 300].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return <circle key={deg} cx={336 + Math.cos(rad) * 28} cy={104 + Math.sin(rad) * 28} r="19" fill="#F43F5E" />;
            })}
            <circle cx="336" cy="104" r="18" fill="#FDE047" />
          </g>
          {/* Small sprout */}
          <g className="cursor-pointer" onClick={tap('New Bud', 'A tiny green bud is ready to open next!')}>
            <rect x="466" y="156" width="8" height="48" rx="4" fill="#16A34A" />
            <circle cx="470" cy="148" r="14" fill="#F472B6" />
          </g>
        </svg>
      );

    case 'honey_bee':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: beehive and honey bees">
          <SkyBackdrop top="#FEF9C3" bottom="#DCFCE7" />
          <GreenHills />
          {/* Tree branch */}
          <path d="M0 54 Q180 44 350 70 L345 92 Q180 68 0 76 Z" fill="#78350F" />
          {/* Golden Honeycomb Hive */}
          <g className="cursor-pointer" onClick={tap('Honeycomb Hive', 'Busy bees store sweet golden honey inside their hive!')}>
            <ellipse cx="220" cy="100" rx="34" ry="14" fill="#F59E0B" />
            <ellipse cx="220" cy="118" rx="44" ry="16" fill="#D97706" />
            <ellipse cx="220" cy="136" rx="40" ry="15" fill="#F59E0B" />
            <ellipse cx="220" cy="152" rx="28" ry="12" fill="#D97706" />
            <circle cx="220" cy="136" r="11" fill="#451A03" />
          </g>
          {/* Buzzing Bees */}
          {[{ x: 356, y: 92 }, { x: 452, y: 128 }].map((b, i) => (
            <g key={i} className="cursor-pointer" onClick={tap('نَحْلَة (Bee)', 'اسْمِي نَحْلَة! أَجْمَعُ الْعَسَلَ مِنَ الزُّهُورِ.', 'ar-SA')}>
              <ellipse cx={b.x} cy={b.y - 16} rx="16" ry="11" fill="#FFFFFF" opacity="0.88" />
              <ellipse cx={b.x} cy={b.y} rx="24" ry="14" fill="#FACC15" stroke="#1E293B" strokeWidth="3" />
              <line x1={b.x - 8} y1={b.y - 13} x2={b.x - 8} y2={b.y + 13} stroke="#1E293B" strokeWidth="5" />
              <line x1={b.x + 6} y1={b.y - 13} x2={b.x + 6} y2={b.y + 13} stroke="#1E293B" strokeWidth="5" />
              <circle cx={b.x + 15} cy={b.y - 3} r="2.5" fill="#1E293B" />
            </g>
          ))}
        </svg>
      );

    case 'kids_park':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: children playground park">
          <SkyBackdrop top="#BAE6FD" bottom="#DCFCE7" />
          <GreenHills />
          {/* Swing set */}
          <g className="cursor-pointer" onClick={tap('Park Swing', 'Push gently and fly back and forth on the swing!')}>
            <line x1="90" y1="84" x2="220" y2="84" stroke="#4F46E5" strokeWidth="8" strokeLinecap="round" />
            <line x1="98" y1="84" x2="72" y2="202" stroke="#4F46E5" strokeWidth="7" strokeLinecap="round" />
            <line x1="212" y1="84" x2="238" y2="202" stroke="#4F46E5" strokeWidth="7" strokeLinecap="round" />
            <line x1="138" y1="84" x2="138" y2="162" stroke="#475569" strokeWidth="2.5" />
            <line x1="174" y1="84" x2="174" y2="162" stroke="#475569" strokeWidth="2.5" />
            <rect x="132" y="160" width="48" height="10" rx="4" fill="#F97316" />
          </g>
          {/* Bright red slide */}
          <g className="cursor-pointer" onClick={tap('Fun Slide', 'Climb up the ladder and zoom down the red slide!')}>
            <rect x="330" y="96" width="12" height="106" fill="#0284C7" />
            <rect x="366" y="96" width="12" height="106" fill="#0284C7" />
            {[118, 142, 166].map((y) => (
              <line key={y} x1="330" y1={y} x2="378" y2={y} stroke="#FDE047" strokeWidth="6" />
            ))}
            <path d="M372 104 Q436 128 486 196" stroke="#EF4444" strokeWidth="18" fill="none" strokeLinecap="round" />
          </g>
          <circle cx="290" cy="192" r="18" fill="#FACC15" stroke="#EA580C" strokeWidth="3" className="cursor-pointer" onClick={tap('Play Ball', 'Kick or bounce the sunny yellow ball with friends!')} />
        </svg>
      );

    case 'spring_garden':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
          <SkyBackdrop top="#DCFCE7" bottom="#FEF9C3" />
          <GreenHills />
          {/* Curved garden stream */}
          <path d="M240 165 Q280 190 250 240 L340 240 Q355 190 295 162 Z" fill="#38BDF8" />
          <path d="M275 180 Q290 198 282 222" stroke="#E0F2FE" strokeWidth="3" fill="none" strokeLinecap="round" />
          {/* Stepping stones */}
          <ellipse cx="295" cy="198" rx="18" ry="8" fill="#CBD5E1" className="cursor-pointer" onClick={tap('Stepping Stone', 'Hop across the smooth garden stones!')} />
          {/* Blooming tulips & bushes */}
          <g className="cursor-pointer" onClick={tap('Tulip Bed', 'Red, pink, and yellow flowers bloom in spring!')}>
            {[80, 120, 160, 420, 460, 500].map((x, i) => (
              <g key={x}>
                <line x1={x} y1="162" x2={x} y2="206" stroke="#15803D" strokeWidth="5" strokeLinecap="round" />
                <ellipse cx={x} cy="158" rx="13" ry="16" fill={['#EF4444', '#F472B6', '#FACC15', '#A855F7', '#F97316', '#EC4899'][i]} />
                <path d={`M${x - 10} 152 L${x - 4} 142 L${x} 150 L${x + 4} 142 L${x + 10} 152`} fill="#FFFFFF" opacity="0.45" />
              </g>
            ))}
          </g>
          {/* Garden Archway */}
          <path d="M225 162 A75 68 0 0 1 375 162" fill="none" stroke="#15803D" strokeWidth="10" className="cursor-pointer" onClick={tap('Spring Arch', 'Welcome to the fresh spring garden!')} />
          {[242, 275, 315, 350].map((x, i) => (
            <circle key={x} cx={x} cy={i === 1 || i === 2 ? 98 : 118} r="7" fill={['#F472B6', '#FDE047', '#FB7185', '#FDE047'][i]} />
          ))}
        </svg>
      );

    case 'cat_play':
    case 'elephant':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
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

    case 'dog_park':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
          <SkyBackdrop top="#BAE6FD" bottom="#DCFCE7" />
          <GreenHills />
          {/* Wooden park fence */}
          <g fill="#B45309">
            {[40, 100, 160, 420, 480, 540].map((x) => (
              <rect key={x} x={x} y="128" width="12" height="58" rx="3" />
            ))}
            <rect x="20" y="140" width="170" height="8" rx="3" />
            <rect x="405" y="140" width="175" height="8" rx="3" />
          </g>
          {/* Friendly puppy */}
          <g className="cursor-pointer" onClick={tap(lang === 'ar-SA' ? 'كَلْب (Dog)' : 'Happy Puppy', lang === 'ar-SA' ? 'كَلْبٌ لَطِيفٌ يَلْعَبُ فِي الْحَدِيقَة!' : 'Woof woof! The happy puppy runs after the ball!')}>
            <ellipse cx="262" cy="166" rx="46" ry="26" fill="#D97706" />
            <path d="M218 158 Q194 134 206 120" stroke="#B45309" strokeWidth="10" fill="none" strokeLinecap="round" />
            <rect x="228" y="182" width="14" height="30" rx="6" fill="#B45309" />
            <rect x="282" y="182" width="14" height="30" rx="6" fill="#B45309" />
            <circle cx="314" cy="128" r="32" fill="#F59E0B" />
            <ellipse cx="286" cy="134" rx="11" ry="22" fill="#92400E" />
            <ellipse cx="342" cy="134" rx="11" ry="22" fill="#92400E" />
            <circle cx="304" cy="122" r="5" fill="#0F172A" />
            <circle cx="326" cy="122" r="5" fill="#0F172A" />
            <ellipse cx="315" cy="136" rx="8" ry="6" fill="#1E293B" />
            <path d="M311 144 Q315 154 319 144" fill="#F43F5E" />
          </g>
          {/* Bone & bouncy ball */}
          <g className="cursor-pointer" onClick={tap('Toy Bone', 'A treat bone for our friendly dog!')}>
            <rect x="385" y="192" width="38" height="10" rx="5" fill="#FEF3C7" stroke="#CBD5E1" strokeWidth="2" />
            <circle cx="385" cy="191" r="7" fill="#FEF3C7" />
            <circle cx="385" cy="203" r="7" fill="#FEF3C7" />
            <circle cx="423" cy="191" r="7" fill="#FEF3C7" />
            <circle cx="423" cy="203" r="7" fill="#FEF3C7" />
          </g>
          <circle cx="152" cy="190" r="22" fill="#EF4444" stroke="#FFFFFF" strokeWidth="3" className="cursor-pointer" onClick={tap('Red Ball', 'Bounce the bright red park ball!')} />
        </svg>
      );

    case 'gazelle_meadow':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
          <SkyBackdrop top="#FEF3C7" bottom="#E0F2FE" />
          <GreenHills />
          {/* Warm acacia-style tree */}
          <rect x="442" y="114" width="20" height="72" rx="6" fill="#78350F" />
          <ellipse cx="452" cy="100" rx="76" ry="30" fill="#16A34A" className="cursor-pointer" onClick={tap('Shade Tree', 'A cool shady tree in the sunny meadow!')} />
          {/* Graceful gazelle */}
          <g className="cursor-pointer" onClick={tap(lang === 'ar-SA' ? 'غَزَال (Gazelle)' : 'Fast Gazelle', lang === 'ar-SA' ? 'غَزَالٌ جَمِيلٌ يَقْفِزُ فِي الْمَرْج!' : 'A gentle gazelle leaps quickly across the green meadow!')}>
            <ellipse cx="268" cy="148" rx="46" ry="22" fill="#F59E0B" />
            <rect x="234" y="162" width="8" height="46" rx="4" fill="#B45309" />
            <rect x="248" y="164" width="8" height="44" rx="4" fill="#D97706" />
            <rect x="288" y="162" width="8" height="46" rx="4" fill="#B45309" />
            <rect x="302" y="164" width="8" height="44" rx="4" fill="#D97706" />
            {/* Neck & head */}
            <path d="M300 138 L322 92 L342 96 L316 146 Z" fill="#F59E0B" />
            <ellipse cx="336" cy="92" rx="20" ry="13" fill="#FBBF24" />
            <path d="M324 82 Q316 56 306 48" stroke="#78350F" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <path d="M332 82 Q328 54 322 46" stroke="#78350F" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <circle cx="342" cy="90" r="3.5" fill="#0F172A" />
            <circle cx="354" cy="94" r="3.5" fill="#1E293B" />
          </g>
          {/* Meadow wildflowers */}
          {[80, 128, 175, 515].map((x, i) => (
            <g key={x}>
              <circle cx={x} cy={196 - (i % 2) * 8} r="7" fill={['#F43F5E', '#FDE047', '#38BDF8', '#A855F7'][i]} />
              <circle cx={x} cy={196 - (i % 2) * 8} r="3" fill="#FFFFFF" />
            </g>
          ))}
        </svg>
      );

    case 'boat_festival':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: Kerala festival snake boat">
          <SkyBackdrop top="#CFFAFE" bottom="#BAE6FD" />
          <GreenHills water />
          {/* Onam Snake Boat (Vallam) */}
          <g className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'ചുണ്ടൻ വള്ളം (Snake Boat)' : 'Festival Boat', lang === 'ml-IN' ? 'ആർപ്പോ ഇർറോ! ഓണത്തിന് പുഴയിൽ തുഴയുന്ന വള്ളം!' : 'A long Kerala festival boat gliding across the water!')}>
            <path d="M85 162 Q108 188 158 188 L430 188 Q486 184 522 106 L532 114 Q492 204 428 206 L158 206 Q98 204 72 168 Z" fill="#78350F" stroke="#451A03" strokeWidth="3.5" />
            {[170, 225, 280, 335, 390].map((x, i) => (
              <g key={x}>
                <circle cx={x} cy="166" r="10" fill={i % 2 === 0 ? '#FFFFFF' : '#FDE047'} />
                <line x1={x} y1="176" x2={x - 14} y2="218" stroke="#D97706" strokeWidth="5" strokeLinecap="round" />
              </g>
            ))}
            <polygon points="108,158 136,110 136,158" fill="#EF4444" />
          </g>
        </svg>
      );

    case 'veggie_boat':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: Kerala vegetable market boat">
          <SkyBackdrop top="#FEF3C7" bottom="#BAE6FD" />
          <GreenHills water />
          <g className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'പച്ചക്കറിത്തോണി (Veggie Boat)' : 'Veggie Boat', lang === 'ml-IN' ? 'കാരറ്റും തക്കാളിയും നിറച്ച പച്ചക്കറിത്തോണി!' : 'A wooden boat carrying fresh farm vegetables!')}>
            <path d="M128 164 Q300 218 472 164 L444 202 Q300 228 156 202 Z" fill="#92400E" stroke="#451A03" strokeWidth="4" />
          </g>
          <circle cx="215" cy="158" r="22" fill="#EF4444" className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'തക്കാളി (Tomato)' : 'Tomato', 'Fresh red tomato!')} />
          <ellipse cx="278" cy="156" rx="28" ry="15" fill="#F97316" className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'കാരറ്റ് (Carrot)' : 'Carrot', 'Crunchy orange carrot!')} />
          <circle cx="342" cy="154" r="23" fill="#22C55E" className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'കാബേജ് (Cabbage)' : 'Cabbage', 'Healthy green cabbage!')} />
          <ellipse cx="400" cy="158" rx="20" ry="16" fill="#7C3AED" className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'വഴുതന (Brinjal)' : 'Brinjal', 'Shiny purple brinjal!')} />
        </svg>
      );

    case 'eid_gift':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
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
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: fruit basket">
          <SkyBackdrop top="#FEF3C7" bottom="#FFEDD5" />
          <rect x="0" y="190" width="600" height="50" fill="#FDBA74" />
          <path d="M160 132 L440 132 L406 206 L194 206 Z" fill="#B45309" stroke="#78350F" strokeWidth="4" />
          <ellipse cx="235" cy="118" rx="30" ry="26" fill="#FACC15" className="cursor-pointer" onClick={tap('Mango', 'Sweet golden mango!')} />
          <circle cx="300" cy="114" r="28" fill="#EF4444" className="cursor-pointer" onClick={tap('Apple', 'Crunchy red apple!')} />
          <circle cx="366" cy="118" r="26" fill="#22C55E" className="cursor-pointer" onClick={tap('Guava', 'Fresh green guava!')} />
          <path d="M210 100 Q260 66 320 96" stroke="#EAB308" strokeWidth="14" fill="none" strokeLinecap="round" className="cursor-pointer" onClick={tap('Banana', 'Healthy yellow banana!')} />
        </svg>
      );

    case 'food_plate':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: healthy meal plate">
          <SkyBackdrop top="#FFEDD5" bottom="#FEF9C3" />
          <rect x="0" y="194" width="600" height="46" fill="#FED7AA" />
          <circle cx="300" cy="126" r="88" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="8" />
          <circle cx="256" cy="110" r="32" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="3" className="cursor-pointer" onClick={tap(lang === 'ar-SA' ? 'طَعَام (Food)' : 'Warm Bread', 'Healthy food gives us energy to learn and play!')} />
          <circle cx="338" cy="102" r="24" fill="#EF4444" className="cursor-pointer" onClick={tap('Red Apple', 'Fresh crunchy fruit after meals!')} />
          <ellipse cx="330" cy="158" rx="32" ry="18" fill="#22C55E" className="cursor-pointer" onClick={tap('Green Veggies', 'Green vegetables keep us strong!')} />
          {/* Juice glass */}
          <g className="cursor-pointer" onClick={tap('Fresh Juice', 'Drink plenty of water and fresh fruit juice!')}>
            <polygon points="448,100 492,100 484,186 456,186" fill="#FDBA74" stroke="#EA580C" strokeWidth="3" />
            <rect x="454" y="122" width="32" height="58" fill="#F97316" />
          </g>
        </svg>
      );

    case 'kitchen_feast':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: Kerala banana leaf feast">
          <SkyBackdrop top="#DCFCE7" bottom="#FEF3C7" />
          {/* Banana leaf */}
          <path d="M58 124 Q300 42 542 124 Q300 222 58 124 Z" fill="#16A34A" stroke="#14532D" strokeWidth="4" />
          <line x1="62" y1="124" x2="538" y2="124" stroke="#86EFAC" strokeWidth="4" />
          {/* Rice mound */}
          <ellipse cx="300" cy="150" rx="56" ry="30" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'ചോറ് (Rice)' : 'Warm Rice', lang === 'ml-IN' ? 'സദ്യയിലെ ചൂട് ചോറും സാമ്പാറും!' : 'Steaming Kerala rice on a green banana leaf!')} />
          {/* Pappadam */}
          <circle cx="176" cy="148" r="28" fill="#FDE68A" stroke="#D97706" strokeWidth="3" className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'പപ്പടം' : 'Pappadam', 'Crispy golden pappadam!')} />
          {/* Curries */}
          <circle cx="235" cy="96" r="18" fill="#EA580C" className="cursor-pointer" onClick={tap('Sambar', 'Yummy warm sambar!')} />
          <circle cx="298" cy="92" r="18" fill="#EAB308" className="cursor-pointer" onClick={tap('Avial', 'Healthy mixed-vegetable avial!')} />
          <circle cx="362" cy="96" r="18" fill="#EC4899" className="cursor-pointer" onClick={tap('Payasam', 'Sweet festive payasam!')} />
          {/* Banana */}
          <path d="M405 162 Q435 120 468 150" stroke="#FACC15" strokeWidth="14" fill="none" strokeLinecap="round" className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'പഴം' : 'Banana', 'Sweet yellow banana!')} />
        </svg>
      );

    case 'balloon_fest':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: colourful balloon festival">
          <SkyBackdrop top="#BAE6FD" bottom="#FCE7F3" />
          {[
            { x: 110, y: 100, c: '#EF4444' },
            { x: 205, y: 78, c: '#F59E0B' },
            { x: 300, y: 112, c: '#10B981' },
            { x: 395, y: 74, c: '#0EA5E9' },
            { x: 490, y: 102, c: '#A855F7' },
          ].map((b, i) => (
            <g key={i} className="cursor-pointer" onClick={tap(`${i + 1}`, lang === 'ml-IN' ? `ബലൂൺ ${i + 1}!` : `Balloon ${i + 1}!`)}>
              <line x1={b.x} y1={b.y + 30} x2={b.x} y2="215" stroke="#64748B" strokeWidth="2.5" />
              <ellipse cx={b.x} cy={b.y} rx="28" ry="34" fill={b.c} />
              <circle cx={b.x - 8} cy={b.y - 11} r="6" fill="#FFFFFF" opacity="0.55" />
              <text x={b.x} y={b.y + 7} textAnchor="middle" fontSize="18" fontWeight="bold" fill="#FFFFFF">{i + 1}</text>
            </g>
          ))}
        </svg>
      );

    case 'sparkler_night':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: sparkling night sky">
          <SkyBackdrop top="#1E1B4B" bottom="#312E81" night />
          {/* Glowing bursts */}
          {[
            { x: 165, y: 98, c: '#FDE047', n: 'Golden Spark' },
            { x: 300, y: 74, c: '#F472B6', n: 'Pink Starburst' },
            { x: 435, y: 110, c: '#38BDF8', n: 'Blue Sparkler' },
          ].map((sp) => (
            <g key={sp.n} className="cursor-pointer" onClick={tap(sp.n, `${sp.n} twinkling in the festival night sky!`)}>
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                return <line key={deg} x1={sp.x} y1={sp.y} x2={sp.x + Math.cos(rad) * 38} y2={sp.y + Math.sin(rad) * 38} stroke={sp.c} strokeWidth="5" strokeLinecap="round" />;
              })}
              <circle cx={sp.x} cy={sp.y} r="10" fill="#FFFFFF" />
            </g>
          ))}
          <rect x="282" y="182" width="36" height="42" rx="6" fill="#D97706" />
        </svg>
      );

    case 'vehicle_bus':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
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
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: alphabet train">
          <SkyBackdrop top="#E0E7FF" bottom="#FCE7F3" />
          <GreenHills />
          {['A', 'B', 'C', 'D', 'E'].map((ch, i) => (
            <g key={ch} className="cursor-pointer" onClick={tap(ch, `${ch} is on the alphabet train!`)}>
              <rect x={68 + i * 96} y="92" width="76" height="86" rx="16" fill={['#EF4444', '#F59E0B', '#10B981', '#0EA5E9', '#4F46E5'][i]} stroke="#FFFFFF" strokeWidth="4" />
              <text x={106 + i * 96} y="148" textAnchor="middle" fontSize="34" fontWeight="bold" fill="#FFFFFF">{ch}</text>
              <circle cx={90 + i * 96} cy="184" r="12" fill="#1E293B" />
              <circle cx={122 + i * 96} cy="184" r="12" fill="#1E293B" />
            </g>
          ))}
        </svg>
      );

    case 'malayalam_letters':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: Malayalam Aksharamala slate">
          <rect x="0" y="0" width="600" height="240" fill="#FEF3C7" />
          {/* Wooden slate chalkboard */}
          <rect x="34" y="24" width="532" height="190" rx="18" fill="#14532D" stroke="#92400E" strokeWidth="10" />
          {[
            { ch: 'അ', w: 'അമ്മ' },
            { ch: 'ആ', w: 'ആന' },
            { ch: 'ഇ', w: 'ഇല' },
            { ch: 'ഈ', w: 'ഈച്ച' },
            { ch: 'ഉ', w: 'ഉറുമ്പ്' },
          ].map((item, i) => (
            <g key={item.ch} className="cursor-pointer" onClick={tap(`${item.ch} — ${item.w}`, `${item.ch}. ${item.w}`, 'ml-IN')}>
              <rect x={58 + i * 98} y="56" width="84" height="122" rx="14" fill="#FFFFFF" opacity="0.14" stroke="#86EFAC" strokeWidth="2.5" />
              <text x={100 + i * 98} y="118" textAnchor="middle" fontSize="36" fontWeight="bold" fill="#FEF9C3">{item.ch}</text>
              <text x={100 + i * 98} y="156" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#BBF7D0">{item.w}</text>
            </g>
          ))}
        </svg>
      );

    case 'magic_book':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: open magic storybook">
          <SkyBackdrop top="#312E81" bottom="#4F46E5" night />
          {/* Floating stars */}
          {[
            { x: 140, y: 66, s: '★', c: '#FDE047' },
            { x: 300, y: 42, s: '✦', c: '#F9A8D4' },
            { x: 460, y: 70, s: '★', c: '#7DD3FC' },
          ].map((st) => (
            <text key={st.x} x={st.x} y={st.y} textAnchor="middle" fontSize="28" fill={st.c}>{st.s}</text>
          ))}
          {/* Open glowing book */}
          <g className="cursor-pointer" onClick={tap(lang === 'ar-SA' ? 'كِتَاب (Book)' : 'Magic Book', lang === 'ar-SA' ? 'كِتَابٌ جَمِيلٌ مَلِيءٌ بِالْقِصَص!' : 'Every open book takes us on a joyful story adventure!')}>
            <path d="M120 112 Q210 92 300 120 Q390 92 480 112 L480 202 Q390 182 300 206 Q210 182 120 202 Z" fill="#FEF9C3" stroke="#F59E0B" strokeWidth="5" />
            <line x1="300" y1="120" x2="300" y2="206" stroke="#D97706" strokeWidth="4" />
            {[140, 158, 176].map((y) => (
              <React.Fragment key={y}>
                <line x1="150" y1={y} x2="270" y2={y} stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
                <line x1="330" y1={y} x2="450" y2={y} stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
              </React.Fragment>
            ))}
          </g>
        </svg>
      );

    case 'bar_chart':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: picture bar chart">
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

    case 'ten_frame':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: ten frame dots">
          <SkyBackdrop top="#FEF3C7" bottom="#E0E7FF" />
          <rect x="90" y="42" width="420" height="156" rx="14" fill="#FFFFFF" stroke="#4F46E5" strokeWidth="5" />
          {Array.from({ length: 10 }).map((_, idx) => {
            const col = idx % 5;
            const row = Math.floor(idx / 5);
            const cx = 132 + col * 84;
            const cy = 82 + row * 76;
            const filled = idx < 7;
            return (
              <g key={idx} className="cursor-pointer" onClick={tap(`Dot ${idx + 1}`, filled ? `Box ${idx + 1} has a bright counter!` : `Box ${idx + 1} is empty — 3 more to make 10!`)}>
                <rect x={cx - 34} y={cy - 30} width="68" height="60" rx="8" fill={filled ? '#FEF9C3' : '#F1F5F9'} stroke="#CBD5E1" strokeWidth="2.5" />
                {filled && <circle cx={cx} cy={cy} r="20" fill={row === 0 ? '#F97316' : '#0EA5E9'} />}
                <text x={cx} y={cy + 6} textAnchor="middle" fontSize="14" fontWeight="bold" fill={filled ? '#FFFFFF' : '#64748B'}>{idx + 1}</text>
              </g>
            );
          })}
        </svg>
      );

    case 'dolls_rows':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive scene: two rows of five dolls">
          <SkyBackdrop top="#FCE7F3" bottom="#E0E7FF" />
          <rect x="44" y="102" width="512" height="14" rx="6" fill="#B45309" />
          <rect x="44" y="192" width="512" height="14" rx="6" fill="#92400E" />
          {[0, 1].map((row) =>
            [0, 1, 2, 3, 4].map((col) => {
              const x = 112 + col * 94;
              const y = row === 0 ? 72 : 162;
              const num = row * 5 + col + 1;
              const dress = ['#EC4899', '#8B5CF6', '#F59E0B', '#10B981', '#0EA5E9'][col];
              return (
                <g key={num} className="cursor-pointer" onClick={tap(`Doll ${num}`, `Doll number ${num}! Two rows of five make ten.`)}>
                  <circle cx={x} cy={y - 16} r="13" fill="#FDBA74" />
                  <polygon points={`${x},${y - 2} ${x - 18},${y + 28} ${x + 18},${y + 28}`} fill={dress} />
                  <text x={x} y={y + 22} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#FFFFFF">{num}</text>
                </g>
              );
            }),
          )}
        </svg>
      );

    case 'shelf_order':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
          <SkyBackdrop top="#FEF3C7" bottom="#E0E7FF" />
          {/* Wooden Shelf Frame */}
          <rect x="75" y="34" width="450" height="178" rx="12" fill="#92400E" />
          <rect x="92" y="50" width="416" height="66" rx="6" fill="#FEF3C7" />
          <rect x="92" y="130" width="416" height="66" rx="6" fill="#FEF3C7" />
          {/* Top Shelf: Size-ordered books */}
          {[
            { x: 120, w: 32, h: 36, c: '#EF4444', n: '1st Small' },
            { x: 170, w: 36, h: 44, c: '#F59E0B', n: '2nd Book' },
            { x: 224, w: 40, h: 52, c: '#10B981', n: '3rd Book' },
            { x: 282, w: 44, h: 58, c: '#0EA5E9', n: '4th Tallest' },
            { x: 362, w: 42, h: 48, c: '#8B5CF6', n: 'Story Book' },
            { x: 422, w: 42, h: 42, c: '#EC4899', n: 'Drawing Book' },
          ].map((b) => (
            <g key={b.n} className="cursor-pointer" onClick={tap(b.n, `${b.n} on the tidy shelf!`)}>
              <rect x={b.x} y={114 - b.h} width={b.w} height={b.h} rx="4" fill={b.c} stroke="#FFFFFF" strokeWidth="2" />
              <rect x={b.x + 6} y={114 - b.h + 10} width={b.w - 12} height="6" rx="2" fill="#FFFFFF" opacity="0.7" />
            </g>
          ))}
          {/* Bottom Shelf: Ordered toy blocks */}
          {[
            { x: 125, r: 22, c: '#06B6D4', lbl: '1st' },
            { x: 220, r: 22, c: '#F97316', lbl: '2nd' },
            { x: 315, r: 22, c: '#22C55E', lbl: '3rd' },
            { x: 410, r: 22, c: '#4F46E5', lbl: '4th' },
          ].map((bl) => (
            <g key={bl.lbl} className="cursor-pointer" onClick={tap(`${bl.lbl} Block`, `This toy box is ${bl.lbl} in order!`)}>
              <rect x={bl.x} y="148" width="52" height="46" rx="8" fill={bl.c} />
              <text x={bl.x + 26} y="177" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#FFFFFF">{bl.lbl}</text>
            </g>
          ))}
        </svg>
      );

    case 'colours_rainbow':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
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
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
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
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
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
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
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

    case 'walk_trail':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
          <SkyBackdrop top="#BAE6FD" bottom="#DCFCE7" />
          <GreenHills />
          {/* Winding footpath */}
          <path d="M260 240 Q230 185 310 156 T345 100 L375 100 Q370 156 355 186 T380 240 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="3" />
          {/* Signpost */}
          <rect x="415" y="110" width="10" height="72" rx="4" fill="#78350F" />
          <polygon points="392,118 468,118 482,132 468,146 392,146" fill="#0284C7" className="cursor-pointer" onClick={tap('Nature Trail', 'Follow the sunny path and spot trees and birds!')} />
          <text x="434" y="137" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#FFFFFF">GO →</text>
          {/* Trees along trail */}
          {[{ x: 112, y: 120 }, { x: 190, y: 102 }, { x: 520, y: 124 }].map((t, i) => (
            <g key={i} className="cursor-pointer" onClick={tap(`Tree ${i + 1}`, `A tall green tree beside the walking trail!`)}>
              <rect x={t.x - 8} y={t.y + 18} width="16" height="58" rx="4" fill="#78350F" />
              <circle cx={t.x} cy={t.y} r="32" fill={i === 1 ? '#15803D' : '#22C55E'} />
            </g>
          ))}
        </svg>
      );

    case 'school_march':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
          <SkyBackdrop top="#BAE6FD" bottom="#FEF3C7" />
          <GreenHills />
          {/* Cheerful school building */}
          <g className="cursor-pointer" onClick={tap('Our School', 'Welcome to our happy school with a waving flag!')}>
            <rect x="195" y="96" width="210" height="106" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="4" />
            <polygon points="180,98 300,48 420,98" fill="#DC2626" />
            <rect x="275" y="140" width="50" height="62" rx="6" fill="#4F46E5" />
            <rect x="218" y="116" width="38" height="32" rx="5" fill="#38BDF8" />
            <rect x="344" y="116" width="38" height="32" rx="5" fill="#38BDF8" />
          </g>
          {/* Flagpole */}
          <line x1="115" y1="74" x2="115" y2="202" stroke="#334155" strokeWidth="6" />
          <g className="cursor-pointer" onClick={tap('School Flag', 'March proudly past the colourful school flag!')}>
            <rect x="118" y="76" width="56" height="12" fill="#F97316" />
            <rect x="118" y="88" width="56" height="12" fill="#FFFFFF" />
            <rect x="118" y="100" width="56" height="12" fill="#16A34A" />
          </g>
          {/* Musical notes */}
          <text x="455" y="88" fontSize="28" fill="#4F46E5" fontWeight="bold" className="cursor-pointer" onClick={tap('Marching Song', 'Left, right, left, right! Let us sing together!')}>♪ ♫</text>
        </svg>
      );

    case 'nest_tree':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
          <SkyBackdrop top="#CFFAFE" bottom="#DCFCE7" />
          {/* Strong branch */}
          <rect x="75" y="30" width="56" height="210" rx="14" fill="#78350F" />
          <path d="M120 120 Q280 112 470 142 L462 162 Q280 138 120 148 Z" fill="#92400E" />
          <circle cx="152" cy="72" r="46" fill="#16A34A" />
          <circle cx="222" cy="60" r="38" fill="#22C55E" />
          {/* Cosy twig nest */}
          <g className="cursor-pointer" onClick={tap(lang === 'ml-IN' ? 'പക്ഷിക്കൂട് (Nest)' : 'Bird Nest', lang === 'ml-IN' ? 'മരക്കൊമ്പിൽ മുട്ടകൾ ഉള്ള സുരക്ഷിതമായ പക്ഷിക്കൂട്!' : 'A warm twig nest holding three safe blue eggs!')}>
            <path d="M245 118 Q310 158 375 118 L360 138 Q310 164 260 138 Z" fill="#B45309" stroke="#78350F" strokeWidth="3" />
            <ellipse cx="286" cy="112" rx="12" ry="15" fill="#7DD3FC" stroke="#0284C7" strokeWidth="2" />
            <ellipse cx="312" cy="108" rx="12" ry="15" fill="#FDE68A" stroke="#CA8A04" strokeWidth="2" />
            <ellipse cx="338" cy="112" rx="12" ry="15" fill="#7DD3FC" stroke="#0284C7" strokeWidth="2" />
          </g>
          {/* Perched mother bird */}
          <g className="cursor-pointer" onClick={tap('Mother Bird', 'Chirp chirp! Mother bird keeps the nest warm.')}>
            <ellipse cx="422" cy="114" rx="26" ry="17" fill="#3B82F6" />
            <circle cx="442" cy="102" r="14" fill="#3B82F6" />
            <circle cx="446" cy="100" r="3" fill="#FFFFFF" />
            <circle cx="447" cy="100" r="1.5" fill="#0F172A" />
            <polygon points="455,100 468,104 455,108" fill="#FACC15" />
          </g>
        </svg>
      );

    case 'toy_shop':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
          <SkyBackdrop top="#FCE7F3" bottom="#E0F2FE" />
          {/* Striped awning */}
          <rect x="70" y="26" width="460" height="36" rx="8" fill="#E11D48" />
          {[116, 208, 300, 392, 484].map((x) => (
            <rect key={x} x={x} y="26" width="46" height="36" fill="#FFFFFF" />
          ))}
          <rect x="70" y="182" width="460" height="18" rx="6" fill="#92400E" />
          {/* Spinning top */}
          <g className="cursor-pointer" onClick={tap('Spinning Top', 'Round and round goes the colourful spinning top!')}>
            <polygon points="150,180 120,126 180,126" fill="#0EA5E9" />
            <rect x="144" y="102" width="12" height="24" rx="4" fill="#FACC15" />
          </g>
          {/* Toy Drum */}
          <g className="cursor-pointer" onClick={tap('Toy Drum', 'Boom boom boom! Play a happy beat on the drum!')}>
            <rect x="242" y="114" width="112" height="68" rx="8" fill="#EF4444" stroke="#991B1B" strokeWidth="3" />
            <ellipse cx="298" cy="114" rx="56" ry="14" fill="#FEF3C7" stroke="#B45309" strokeWidth="3" />
            <path d="M248 134 L274 176 L300 134 L326 176 L350 134" stroke="#FDE047" strokeWidth="4" fill="none" />
          </g>
          {/* Toy Car */}
          <g className="cursor-pointer" onClick={tap('Toy Car', 'Zoom zoom! A tiny bright green toy car!')}>
            <rect x="400" y="142" width="102" height="30" rx="10" fill="#10B981" />
            <rect x="420" y="120" width="54" height="26" rx="8" fill="#34D399" />
            <circle cx="424" cy="174" r="13" fill="#1E293B" />
            <circle cx="478" cy="174" r="13" fill="#1E293B" />
          </g>
        </svg>
      );

    case 'blue_shoes':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
          <SkyBackdrop top="#DBEAFE" bottom="#E0E7FF" />
          <rect x="0" y="190" width="600" height="50" fill="#CBD5E1" />
          {/* Left Blue Shoe */}
          <g className="cursor-pointer" onClick={tap('Left Blue Shoe', 'One bright blue shoe with crisp white laces!')}>
            <path d="M105 162 L155 102 L205 126 L265 148 Q282 154 282 174 L105 174 Z" fill="#2563EB" stroke="#1E3A8A" strokeWidth="4" strokeLinejoin="round" />
            <rect x="102" y="172" width="184" height="16" rx="8" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="3" />
            <line x1="184" y1="120" x2="206" y2="128" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <line x1="196" y1="130" x2="218" y2="138" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          </g>
          {/* Right Blue Shoe */}
          <g className="cursor-pointer" onClick={tap('Right Blue Shoe', 'A matching pair makes two blue shoes ready to run!')}>
            <path d="M335 162 L385 102 L435 126 L495 148 Q512 154 512 174 L335 174 Z" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="4" strokeLinejoin="round" />
            <rect x="332" y="172" width="184" height="16" rx="8" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="3" />
            <line x1="414" y1="120" x2="436" y2="128" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <line x1="426" y1="130" x2="448" y2="138" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          </g>
          <text x="300" y="72" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#1E3A8A">1 Pair = 2 Blue Shoes!</text>
        </svg>
      );

    case 'jungle_ride':
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
          <SkyBackdrop top="#A7F3D0" bottom="#DCFCE7" />
          <GreenHills />
          {/* Tall jungle trees */}
          {[{ x: 75, c: '#15803D' }, { x: 525, c: '#166534' }].map((t) => (
            <g key={t.x}>
              <rect x={t.x - 14} y="92" width="28" height="110" rx="6" fill="#78350F" />
              <circle cx={t.x} cy="80" r="56" fill={t.c} />
            </g>
          ))}
          {/* Hanging vine */}
          <path d="M180 0 Q195 62 230 92" stroke="#15803D" strokeWidth="6" fill="none" strokeLinecap="round" />
          {/* Friendly Lion Cub / Jungle Jeep */}
          <g className="cursor-pointer" onClick={tap('Jungle Jeep', 'Beep beep! Drive gently through the green forest adventure!')}>
            <rect x="195" y="124" width="206" height="58" rx="14" fill="#F97316" stroke="#9A3412" strokeWidth="4" />
            <rect x="225" y="88" width="128" height="40" rx="10" fill="#FDBA74" stroke="#9A3412" strokeWidth="3" />
            <circle cx="242" cy="184" r="24" fill="#1E293B" />
            <circle cx="242" cy="184" r="9" fill="#CBD5E1" />
            <circle cx="358" cy="184" r="24" fill="#1E293B" />
            <circle cx="358" cy="184" r="9" fill="#CBD5E1" />
            <circle cx="395" cy="148" r="8" fill="#FEF08A" />
          </g>
        </svg>
      );

    case 'family_home':
    default:
      return (
        <svg viewBox="0 0 600 240" className="w-full h-full block" role="img" aria-label={`Interactive scene: ${sceneKey.replace(/_/g, " ")}`}>
          <SkyBackdrop top="#BAE6FD" bottom="#DCFCE7" />
          <GreenHills />
          {/* Friendly fruit tree */}
          <rect x="108" y="118" width="24" height="72" rx="6" fill="#78350F" />
          <circle cx="120" cy="96" r="42" fill="#16A34A" className="cursor-pointer" onClick={tap('Green Tree', 'A big shady green tree!')} />
          <circle cx="104" cy="84" r="7" fill="#EF4444" />
          <circle cx="134" cy="104" r="7" fill="#FACC15" />
          {/* Cosy family cottage */}
          <g className="cursor-pointer" onClick={tap(lang === 'ar-SA' ? 'بَيْت (Home)' : lang === 'ml-IN' ? 'വീട് (Home)' : 'Happy Home', lang === 'ar-SA' ? 'بَيْتٌ سَعِيدٌ جَمِيل!' : lang === 'ml-IN' ? 'സന്തോഷം നിറഞ്ഞ മനോഹര വീട്!' : 'A warm, happy family home surrounded by nature!')}>
            <polygon points="236,126 318,62 400,126" fill="#E11D48" stroke="#9F1239" strokeWidth="3" strokeLinejoin="round" />
            <rect x="252" y="126" width="132" height="74" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
            <rect x="302" y="152" width="32" height="48" rx="4" fill="#4F46E5" />
            <circle cx="326" cy="176" r="3" fill="#FDE047" />
            <rect x="266" y="144" width="24" height="24" rx="3" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
            <rect x="346" y="144" width="24" height="24" rx="3" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
          </g>
          {/* Garden flowers */}
          {[
            { x: 472, c: '#EC4899' },
            { x: 515, c: '#A855F7' },
          ].map((fl, i) => (
            <g key={i} className="cursor-pointer" onClick={tap('Garden Flower', 'A smiling flower in the home garden!')}>
              <rect x={fl.x - 4} y="166" width="8" height="36" fill="#15803D" />
              <circle cx={fl.x} cy="156" r="16" fill={fl.c} />
              <circle cx={fl.x} cy="156" r="7" fill="#FDE047" />
            </g>
          ))}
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
  const [activeSpeech, setActiveSpeech] = useState<string | null>(null);
  const [targetIdx, setTargetIdx] = useState(0);
  const [foundCount, setFoundCount] = useState(0);
  const [justFound, setJustFound] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setActiveSpot(null);
    setActiveSpeech(null);
    setTargetIdx(0);
    setFoundCount(0);
    setJustFound(false);
    setExpanded(false);
  }, [blueprint.chapterId]);

  const spotTarget = blueprint.visualCallouts[targetIdx % Math.max(1, blueprint.visualCallouts.length)];

  const handleTap = (spot: HotspotInfo) => {
    setActiveSpot(spot.label);
    setActiveSpeech(spot.speech);
    if (spotTarget && spot.label === spotTarget.label) {
      setJustFound(true);
      setFoundCount((c) => c + 1);
      audioGuide.speak(`You found ${spot.label}! Great eyes!`, 'en-IN', {
        id: `scene-found-${blueprint.chapterId}`,
      });
      setTimeout(() => {
        setJustFound(false);
        setTargetIdx((i) => (i + 1) % Math.max(1, blueprint.visualCallouts.length));
      }, 1100);
      return;
    }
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
      {/* Dedicated header bar OUTSIDE the interactive scene so nothing overlaps the drawing */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 sm:px-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${blueprint.palette.badgeBg} ${blueprint.palette.badgeText}`}>
            {blueprint.badgeLabel}
          </span>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate hidden sm:inline">
            {title}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono-num text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Spotted: {foundCount}
          </span>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-pressed={expanded}
            className="min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer hover:border-indigo-400"
          >
            {expanded ? 'Standard View' : 'Bigger View'}
          </button>
        </div>
      </div>

      {/* Unobstructed interactive SVG stage with generous mobile height */}
      <div
        className={`w-full overflow-x-auto bg-sky-50/40 dark:bg-slate-950/30 transition-all ${
          expanded ? 'p-2 sm:p-3' : 'p-1 sm:p-2'
        }`}
      >
        <div
          className={`w-full mx-auto rounded-xl overflow-hidden ${
            expanded
              ? 'min-w-[520px] sm:min-w-0 h-[280px] sm:h-[360px] lg:h-[400px]'
              : 'min-h-[210px] sm:min-h-[270px] lg:min-h-[300px] aspect-[16/10] sm:aspect-[5/2]'
          }`}
        >
          <SceneArt
            sceneKey={blueprint.sceneKey}
            accent={blueprint.palette.accent}
            lang={lang}
            dir={dir}
            onTap={handleTap}
          />
        </div>
      </div>

      {/* Dedicated live tap-feedback caption bar BELOW the illustration (never overlapping!) */}
      <div className="px-3.5 py-2.5 sm:px-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-[#151C30] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0 flex-1">
          <Volume2 className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
          <div className="text-xs leading-snug min-w-0">
            <span className="font-bold text-slate-900 dark:text-slate-100">
              {activeSpot ? `Heard: ${activeSpot}` : `Tap any picture in "${title}" to hear it!`}
            </span>
            {activeSpeech && activeSpeech !== activeSpot && (
              <p className="text-slate-600 dark:text-slate-300 mt-0.5" dir="auto">
                {activeSpeech}
              </p>
            )}
          </div>
        </div>
        {expanded && (
          <span className="sm:hidden text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
            Swipe sideways to explore →
          </span>
        )}
      </div>

      {blueprint.visualCallouts.length > 0 && (
        <div className="px-3.5 py-3 sm:px-4 space-y-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40">
          {/* Interactive Find-It Challenge Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200">
              {justFound ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span className="text-emerald-700 dark:text-emerald-400">Found it! Awesome job!</span>
                </>
              ) : (
                <>
                  <Search className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <span>Find It:</span>
                  <span className="text-indigo-700 dark:text-indigo-300 font-extrabold">{spotTarget?.label}</span>
                </>
              )}
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Tap the matching word button below
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {blueprint.visualCallouts.map((c) => {
              const isTarget = spotTarget?.label === c.label && !justFound;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleTap({ label: c.label, speech: c.speech, lang: c.lang })}
                  dir={dir}
                  className={`inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    activeSpot === c.label
                      ? 'border-sky-600 bg-sky-600 text-white'
                      : isTarget
                        ? 'border-indigo-400 dark:border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] text-slate-800 dark:text-slate-200 hover:border-sky-400'
                  }`}
                >
                  <Volume2 className="h-3 w-3 shrink-0" />
                  <span>{c.label}</span>
                  {c.subLabel && <span className="opacity-70 font-normal">({c.subLabel})</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

function renderMiniVocabSvg(lower: string): React.ReactNode | null {
  if (/sun|സൂര്യൻ|شَمْس/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <circle cx="24" cy="24" r="10" fill="#FDE047" stroke="#F59E0B" strokeWidth="2.5" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => {
          const r = (d * Math.PI) / 180;
          return <line key={d} x1={24 + Math.cos(r) * 14} y1={24 + Math.sin(r) * 14} x2={24 + Math.cos(r) * 19} y2={24 + Math.sin(r) * 19} stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />;
        })}
      </svg>
    );
  }
  if (/moon|ചന്ദ്രൻ|قَمَر|هِلَال/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <path d="M28 8 A16 16 0 1 0 40 31 A12 12 0 1 1 28 8 Z" fill="#FDE68A" />
      </svg>
    );
  }
  if (/star|നക്ഷത്രം|نَجْم/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <polygon points="24,6 29,18 42,19 32,27 35,40 24,33 13,40 16,27 6,19 19,18" fill="#FDE047" stroke="#F59E0B" strokeWidth="2" />
      </svg>
    );
  }
  if (/flower|പൂവ്|زَهْرَة/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        {[0, 72, 144, 216, 288].map((d) => {
          const r = (d * Math.PI) / 180;
          return <circle key={d} cx={24 + Math.cos(r) * 9} cy={24 + Math.sin(r) * 9} r="7" fill="#F472B6" />;
        })}
        <circle cx="24" cy="24" r="6" fill="#FDE047" />
      </svg>
    );
  }
  if (/tree|മരം|شَجَر/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <rect x="20" y="28" width="8" height="14" rx="2" fill="#92400E" />
        <circle cx="24" cy="19" r="13" fill="#22C55E" />
      </svg>
    );
  }
  if (/house|home|വീട്|بَيْت/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <polygon points="8,24 24,10 40,24" fill="#F43F5E" />
        <rect x="12" y="24" width="24" height="16" rx="2" fill="#FEF3C7" />
        <rect x="20" y="30" width="8" height="10" fill="#4F46E5" />
      </svg>
    );
  }
  if (/cat|പൂച്ച|قِطّ/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <polygon points="12,20 15,8 22,18" fill="#FB923C" />
        <polygon points="26,18 33,8 36,20" fill="#FB923C" />
        <circle cx="24" cy="27" r="13" fill="#FDBA74" />
        <circle cx="19" cy="25" r="2.2" fill="#0F172A" />
        <circle cx="29" cy="25" r="2.2" fill="#0F172A" />
        <polygon points="22,29 26,29 24,32" fill="#EC4899" />
      </svg>
    );
  }
  if (/dog|നായ|كَلْب/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <ellipse cx="11" cy="26" rx="5" ry="10" fill="#92400E" />
        <ellipse cx="37" cy="26" rx="5" ry="10" fill="#92400E" />
        <circle cx="24" cy="24" r="12" fill="#F59E0B" />
        <circle cx="19" cy="22" r="2" fill="#0F172A" />
        <circle cx="29" cy="22" r="2" fill="#0F172A" />
        <ellipse cx="24" cy="28" rx="3.5" ry="2.5" fill="#1E293B" />
      </svg>
    );
  }
  if (/fish|മീൻ|سَمَك/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <polygon points="15,24 6,16 6,32" fill="#F97316" />
        <ellipse cx="26" cy="24" rx="13" ry="8" fill="#FB923C" />
        <circle cx="33" cy="22" r="2" fill="#0F172A" />
      </svg>
    );
  }
  if (/bird|പറവ|പക്ഷി|طَيْر/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <ellipse cx="23" cy="26" rx="12" ry="8" fill="#38BDF8" />
        <path d="M12 22 Q18 10 24 22" stroke="#0284C7" strokeWidth="4" fill="none" strokeLinecap="round" />
        <circle cx="30" cy="24" r="2" fill="#0F172A" />
        <polygon points="34,24 42,26 34,29" fill="#FACC15" />
      </svg>
    );
  }
  if (/butterfly|പൂമ്പാറ്റ/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <ellipse cx="16" cy="23" rx="9" ry="12" fill="#E879F9" />
        <ellipse cx="32" cy="23" rx="9" ry="12" fill="#F472B6" />
        <rect x="22" y="13" width="4" height="22" rx="2" fill="#1E293B" />
      </svg>
    );
  }
  if (/bee|തേനീച്ച|نَحْلَة/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <ellipse cx="24" cy="14" rx="8" ry="6" fill="#FFFFFF" opacity="0.85" />
        <ellipse cx="24" cy="26" rx="12" ry="8" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
        <line x1="20" y1="19" x2="20" y2="33" stroke="#1E293B" strokeWidth="3" />
        <line x1="28" y1="19" x2="28" y2="33" stroke="#1E293B" strokeWidth="3" />
      </svg>
    );
  }
  if (/apple|ആപ്പിൾ/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <line x1="24" y1="12" x2="26" y2="6" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="30" cy="10" rx="5" ry="3" fill="#22C55E" />
        <circle cx="24" cy="27" r="13" fill="#EF4444" />
      </svg>
    );
  }
  if (/mango|മാങ്ങ/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <ellipse cx="24" cy="26" rx="11" ry="14" fill="#FACC15" transform="rotate(-18 24 26)" />
        <ellipse cx="29" cy="12" rx="5" ry="3" fill="#16A34A" />
      </svg>
    );
  }
  if (/banana|പഴം/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <path d="M12 32 Q26 38 36 12" stroke="#FACC15" strokeWidth="9" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (/bus|ബസ്/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <rect x="6" y="14" width="36" height="20" rx="4" fill="#FACC15" />
        <rect x="10" y="18" width="9" height="8" rx="2" fill="#BAE6FD" />
        <rect x="22" y="18" width="9" height="8" rx="2" fill="#BAE6FD" />
        <circle cx="15" cy="35" r="4" fill="#1E293B" />
        <circle cx="33" cy="35" r="4" fill="#1E293B" />
      </svg>
    );
  }
  if (/boat|തോണി|വള്ളം/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <polygon points="24,8 36,26 24,26" fill="#FFFFFF" />
        <path d="M8 28 Q24 40 40 28 L36 34 Q24 42 12 34 Z" fill="#92400E" />
      </svg>
    );
  }
  if (/kite|പട്ടം/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <polygon points="24,6 38,20 24,34 10,20" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" />
        <path d="M24 34 Q18 40 24 44" stroke="#FDE047" strokeWidth="2.5" fill="none" />
      </svg>
    );
  }
  if (/balloon|ബലൂൺ/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <line x1="24" y1="30" x2="24" y2="43" stroke="#FFFFFF" strokeWidth="2" />
        <ellipse cx="24" cy="19" rx="11" ry="13" fill="#EC4899" />
      </svg>
    );
  }
  if (/rain|umbrella|മഴ|കുട/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <path d="M8 26 A16 14 0 0 1 40 26 Z" fill="#EF4444" />
        <line x1="24" y1="26" x2="24" y2="40" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (/book|പുസ്തകം|كِتَاب/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <rect x="10" y="10" width="28" height="28" rx="4" fill="#FDE68A" stroke="#FFFFFF" strokeWidth="2" />
        <rect x="14" y="16" width="20" height="4" rx="2" fill="#4F46E5" />
        <rect x="14" y="24" width="14" height="3" rx="1.5" fill="#4F46E5" opacity="0.7" />
      </svg>
    );
  }
  if (/pencil|pen|പെൻസിൽ|قَلَم/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <g transform="rotate(-35 24 24)">
          <rect x="20" y="8" width="8" height="26" rx="2" fill="#FACC15" />
          <polygon points="20,34 28,34 24,42" fill="#FEF3C7" />
        </g>
      </svg>
    );
  }
  if (/robot|റോബോട്ട്/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <line x1="24" y1="6" x2="24" y2="14" stroke="#FFFFFF" strokeWidth="3" />
        <rect x="10" y="14" width="28" height="22" rx="6" fill="#60A5FA" />
        <circle cx="18" cy="24" r="3" fill="#FFFFFF" />
        <circle cx="30" cy="24" r="3" fill="#FFFFFF" />
      </svg>
    );
  }
  if (/coin|rupee|money|നാണയം|₹/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <circle cx="24" cy="24" r="15" fill="#FACC15" stroke="#FEF08A" strokeWidth="3" />
        <text x="24" y="30" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#78350F">₹</text>
      </svg>
    );
  }
  if (/clock|time|മണി/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <circle cx="24" cy="24" r="15" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3" />
        <line x1="24" y1="24" x2="24" y2="14" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="24" y1="24" x2="32" y2="24" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (/gift|സമ്മാനം|هَدِيَّة/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <rect x="10" y="16" width="28" height="22" rx="4" fill="#F43F5E" />
        <rect x="21" y="16" width="6" height="22" fill="#FDE047" />
        <rect x="10" y="24" width="28" height="5" fill="#FDE047" />
      </svg>
    );
  }
  if (/heart|love|സ്നേഹം/.test(lower)) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <path d="M24 38 C12 30 8 22 10 15 C12 9 20 9 24 16 C28 9 36 9 38 15 C40 22 36 30 24 38 Z" fill="#FB7185" />
      </svg>
    );
  }
  return null;
}

export const VocabPictureEmblem: React.FC<{ term: string; index: number }> = ({ term, index }) => {
  const colors = ['#4F46E5', '#0284C7', '#16A34A', '#EA580C', '#E11D48', '#8B5CF6', '#0D9488'];
  const bg = colors[index % colors.length];
  const lower = term.toLowerCase();
  const icon = renderMiniVocabSvg(lower);
  const glyph = Array.from(term.trim())[0] || '★';
  return (
    <div
      className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-extrabold shadow-xs shrink-0 select-none"
      style={{ backgroundColor: bg }}
      aria-hidden="true"
    >
      {icon || glyph}
    </div>
  );
};
