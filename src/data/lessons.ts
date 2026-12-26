import type { StructuredLesson } from '../types/edunova.ts';
import { PRIMARY_LESSONS } from './primaryLessons.ts';
import { CLASS1_EXTRA_LESSONS } from './class1Lessons.ts';
import { CLASS1_CANONICAL_LESSONS } from './class1LessonAdapter.ts';
import { EXTRA_LESSONS } from './extraLessons.ts';

export const LESSONS: StructuredLesson[] = [
  // ── 1. MATH: UNDERSTANDING FRACTIONS ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-math-fractions-001',
    chapterId: 'math-fractions',
    subjectId: 'math',
    grade: 6,
    subject: 'Mathematics',
    chapter: 'Understanding Fractions',
    topic: 'Equivalent Fractions',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 15,
    learningObjectives: [
      'Understand why fractions with different numbers can show the same amount',
      'Visualize equivalent fractions using divided rectangle bars and circles',
      'Generate equivalent fractions by multiplying numerator and denominator by the same number',
    ],
    blocks: [
      {
        id: 'frac-b1',
        type: 'teacher_introduction',
        title: '1. Welcome & Everyday Hook',
        spokenText:
          'Hello! Welcome back to EduNova classroom. Today we are discovering a wonderful secret about fractions: two completely different-looking fractions can show the exact same amount of a delicious Kerala appam or chocolate bar.',
        malayalamText:
          'നമസ്കാരം! വ്യത്യസ്തമായി കാണപ്പെടുന്ന രണ്ട് ഭിന്നസംഖ്യകൾക്ക് ഒരേ അളവ് എങ്ങനെ കാണിക്കാൻ കഴിയും എന്ന് നമുക്ക് ഇന്ന് മനസ്സിലാക്കാം.',
        hindiText:
          'नमस्ते! आज हम समझेंगे कि अलग-अलग दिखने वाले दो भिन्न भी बिल्कुल एक जैसी मात्रा कैसे दिखा सकते हैं।',
        displayText: 'Different fractions can represent the exact same amount of a whole.',
        durationMs: 7500,
        teacherState: 'greeting',
        commands: [
          { id: 'cmd-1', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.14, text: 'Equivalent Fractions', fontSize: 34, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'cmd-2', startMs: 1800, durationMs: 1100, action: 'underline', x: 0.08, y: 0.21, width: 0.44, color: '#F59E0B', teacherGesture: 'point' },
          { id: 'cmd-3', startMs: 2800, durationMs: 1800, action: 'write_text', x: 0.08, y: 0.32, text: 'Same value, different equal slices!', fontSize: 20, color: '#67E8F9', teacherGesture: 'explain' },
          { id: 'cmd-4', startMs: 4400, durationMs: 1400, action: 'show_hint', x: 0.08, y: 0.48, text: 'Example: Cutting a chocolate bar into 2 pieces vs. 4 pieces.', color: '#FDE68A', teacherGesture: 'encourage' },
        ],
      },
      {
        id: 'frac-b2',
        type: 'blackboard_animation',
        title: '2. Seeing 1/2 = 2/4 = 3/6 Visually',
        spokenText:
          'Look closely at the blackboard. The top bar is cut into 2 equal parts, and 1 part is shaded — that is one half. The second bar shows two quarters. The third bar shows three sixths. All three shaded strips end at the very same line!',
        malayalamText:
          'ബോർഡിലേക്ക് നോക്കൂ. 1/2, 2/4, 3/6 എന്നിവയുടെ നിറം നൽകിയ ഭാഗങ്ങൾക്ക് ഒരേ നീളമാണ്.',
        hindiText:
          'बोर्ड पर देखिए: 1/2, 2/4 और 3/6 सभी के रंगीन हिस्से बिल्कुल एक ही लंबाई के हैं।',
        displayText: 'Equal lengths prove 1/2 = 2/4 = 3/6.',
        durationMs: 10500,
        teacherState: 'writing',
        commands: [
          { id: 'cmd-b2-1', startMs: 200, durationMs: 800, action: 'write_text', x: 0.08, y: 0.10, text: 'Comparing Equal Wholes', fontSize: 26, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'cmd-b2-2', startMs: 1200, durationMs: 1800, action: 'draw_fraction_bar', x: 0.10, y: 0.24, width: 0.68, height: 0.12, parts: 2, highlighted: 1, color: '#635BFF', label: '1/2', teacherGesture: 'point' },
          { id: 'cmd-b2-3', startMs: 3200, durationMs: 1800, action: 'draw_fraction_bar', x: 0.10, y: 0.43, width: 0.68, height: 0.12, parts: 4, highlighted: 2, color: '#06B6D4', label: '2/4', teacherGesture: 'point' },
          { id: 'cmd-b2-4', startMs: 5200, durationMs: 1800, action: 'draw_fraction_bar', x: 0.10, y: 0.62, width: 0.68, height: 0.12, parts: 6, highlighted: 3, color: '#10B981', label: '3/6', teacherGesture: 'point' },
          { id: 'cmd-b2-5', startMs: 7400, durationMs: 1600, action: 'write_latex', x: 0.24, y: 0.82, latex: '\\frac{1}{2} = \\frac{2}{4} = \\frac{3}{6}', color: '#FDE68A', teacherGesture: 'encourage' },
        ],
      },
      {
        id: 'frac-b3',
        type: 'worked_example',
        title: '3. The Multiplication Rule (Worked Example)',
        spokenText:
          'To make an equivalent fraction without drawing every time, multiply both the numerator and the denominator by the same non-zero number. Starting with three quarters, multiply top and bottom by two to get six eighths.',
        malayalamText:
          'അംശത്തെയും ഛേദത്തെയും ഒരേ സംഖ്യ കൊണ്ട് ഗുണിച്ചാൽ തുല്യഭിന്നം ലഭിക്കും. 3×2 = 6, 4×2 = 8.',
        hindiText:
          'अंश और हर दोनों को एक ही संख्या से गुणा करने पर समतुल्य भिन्न मिलता है: 3/4 = 6/8।',
        displayText: 'Multiply both numerator and denominator by 2: 3/4 = 6/8.',
        durationMs: 9500,
        teacherState: 'pointing',
        commands: [
          { id: 'cmd-b3-1', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.10, text: 'Worked Example: Equivalent to 3/4', fontSize: 25, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'cmd-b3-2', startMs: 1600, durationMs: 1500, action: 'write_latex', x: 0.10, y: 0.26, latex: '\\frac{3 \\times 2}{4 \\times 2} = \\frac{6}{8}', color: '#67E8F9', teacherGesture: 'write' },
          { id: 'cmd-b3-3', startMs: 3600, durationMs: 1600, action: 'draw_fraction_circle', x: 0.28, y: 0.62, parts: 4, highlighted: 3, color: '#635BFF', label: '3/4', teacherGesture: 'point' },
          { id: 'cmd-b3-4', startMs: 5600, durationMs: 1600, action: 'draw_fraction_circle', x: 0.64, y: 0.62, parts: 8, highlighted: 6, color: '#F59E0B', label: '6/8', teacherGesture: 'point' },
          { id: 'cmd-b3-5', startMs: 7400, durationMs: 1200, action: 'show_hint', x: 0.08, y: 0.85, text: 'Remember: Never change only the bottom number!', color: '#FCA5A5', teacherGesture: 'encourage' },
        ],
      },
      {
        id: 'frac-b4',
        type: 'interactive_activity',
        title: '4. Try It Yourself — Fraction Builder',
        spokenText:
          'Now it is your turn! Build a fraction equivalent to one half using the interactive bar below the blackboard. Try dividing the bar into 4, 6, or 8 equal slices and shading half of them.',
        displayText: 'Hands-on challenge: Build a fraction equal to 1/2 with a different denominator.',
        durationMs: 7000,
        teacherState: 'encouraging',
        activityType: 'fraction_builder',
        targetFraction: { numerator: 1, denominator: 2 },
        commands: [
          { id: 'cmd-b4-1', startMs: 300, durationMs: 1200, action: 'write_text', x: 0.08, y: 0.16, text: 'Interactive Challenge', fontSize: 28, color: '#FDE68A', teacherGesture: 'ask' },
          { id: 'cmd-b4-2', startMs: 1400, durationMs: 1500, action: 'draw_fraction_bar', x: 0.10, y: 0.34, width: 0.72, height: 0.16, parts: 2, highlighted: 1, color: '#635BFF', label: 'Target: 1/2', teacherGesture: 'point' },
          { id: 'cmd-b4-3', startMs: 3200, durationMs: 1400, action: 'write_text', x: 0.10, y: 0.62, text: 'Use the Fraction Builder panel below to match this exact amount!', fontSize: 19, color: '#E2E8F0', teacherGesture: 'encourage' },
        ],
      },
      {
        id: 'frac-b5',
        type: 'summary',
        title: '5. Quick Summary & Next Step',
        spokenText:
          'Wonderful effort! Remember: equivalent fractions look different on paper, yet they hold the exact same value. You are ready for the quick chapter assessment whenever you feel comfortable.',
        malayalamText: 'മികച്ച പരിശ്രമം! തുല്യഭിന്നങ്ങൾക്ക് ഒരേ മൂല്യമാണെന്ന് എപ്പോഴും ഓർക്കുക.',
        displayText: 'Key takeaway: Multiply numerator & denominator by the same non-zero number.',
        durationMs: 6500,
        teacherState: 'celebrating',
        commands: [
          { id: 'cmd-b5-1', startMs: 200, durationMs: 1100, action: 'write_text', x: 0.08, y: 0.15, text: 'Summary: Understanding Fractions', fontSize: 28, color: '#6EE7B7', teacherGesture: 'encourage' },
          { id: 'cmd-b5-2', startMs: 1400, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.34, text: '• Same amount, different equal subdivisions', fontSize: 20, color: '#F8FAFC' },
          { id: 'cmd-b5-3', startMs: 2800, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.48, text: '• Multiply or divide top and bottom equally', fontSize: 20, color: '#F8FAFC' },
          { id: 'cmd-b5-4', startMs: 4200, durationMs: 1400, action: 'write_latex', x: 0.24, y: 0.68, latex: '\\frac{2}{8} + \\frac{3}{8} = \\frac{5}{8}', color: '#FDE68A' },
        ],
      },
    ],
  },

  // ── 2. MATH: DECIMAL NUMBERS ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-math-decimals-001',
    chapterId: 'math-decimals',
    subjectId: 'math',
    grade: 6,
    subject: 'Mathematics',
    chapter: 'Decimal Numbers',
    topic: 'Tenths, Hundredths & Money',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 12,
    learningObjectives: [
      'Visualize tenths and hundredths on a 10×10 grid',
      'Link decimals directly to rupees and paise',
    ],
    blocks: [
      {
        id: 'dec-b1',
        type: 'blackboard_animation',
        title: '1. Seeing Hundredths on a 10×10 Grid',
        spokenText:
          'When one whole square is divided into 100 tiny equal squares, each tiny square is one hundredth, written as 0.01. Here 35 squares are shaded — that is 35 hundredths, or 0.35, or 35 percent!',
        malayalamText: '100 സമചതുരങ്ങളിൽ 35 എണ്ണം നിറം നൽകിയാൽ അത് 0.35 (35/100) ആണ്.',
        hindiText: '100 बराबर खानों में से 35 रंगे हों, तो वह 0.35 यानी 35/100 कहलाता है।',
        displayText: '35 out of 100 equal squares = 35/100 = 0.35 = 35%.',
        durationMs: 8500,
        teacherState: 'explaining',
        commands: [
          { id: 'dec-c1', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.12, text: 'Decimals: Tenths & Hundredths', fontSize: 27, color: '#F8FAFC' },
          { id: 'dec-c2', startMs: 1200, durationMs: 2400, action: 'draw_decimal_grid', x: 0.10, y: 0.25, width: 0.36, height: 0.56, parts: 100, highlighted: 35, label: '0.35 = 35/100', color: '#06B6D4' },
          { id: 'dec-c3', startMs: 3600, durationMs: 1600, action: 'write_latex', x: 0.52, y: 0.36, latex: '\\frac{35}{100} = 0.35', color: '#FDE68A' },
          { id: 'dec-c4', startMs: 5200, durationMs: 1600, action: 'write_text', x: 0.52, y: 0.54, text: '3 tenths (0.3) + 5 hundredths (0.05)', fontSize: 18, color: '#E2E8F0' },
        ],
      },
      {
        id: 'dec-b2',
        type: 'worked_example',
        title: '2. Indian Rupees & Paise Addition',
        spokenText:
          'Think of money! One rupee has 100 paise. So 50 paise is 0.50 rupees. When adding 24 rupees 50 paise and 5 rupees 50 paise, always line up the decimal points straight underneath each other.',
        displayText: 'Always align decimal points: ₹24.50 + ₹5.50 = ₹30.00.',
        durationMs: 7500,
        teacherState: 'writing',
        commands: [
          { id: 'dec-s1', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.15, text: 'Adding Everyday Currency', fontSize: 27, color: '#6EE7B7' },
          { id: 'dec-s2', startMs: 1500, durationMs: 1500, action: 'write_latex', x: 0.10, y: 0.34, latex: '24.50 + 5.50 = 30.00', color: '#FDE68A' },
          { id: 'dec-s3', startMs: 3500, durationMs: 1400, action: 'show_hint', x: 0.10, y: 0.56, text: '50 paise + 50 paise = 100 paise = ₹1.00 carried over!', color: '#67E8F9' },
        ],
      },
    ],
  },

  // ── 3. MATH: BASIC 3D GEOMETRY ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-math-geometry-001',
    chapterId: 'math-geometry',
    subjectId: 'math',
    grade: 6,
    subject: 'Mathematics',
    chapter: 'Basic 3D Geometry',
    topic: 'Faces, Edges, Vertices & Volume',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 12,
    learningObjectives: ['Count faces, edges, and vertices of solids', 'Compute volume of cubes and cuboids'],
    blocks: [
      {
        id: 'geo-b1',
        type: 'concept_explanation',
        title: '1. Solids Around Us',
        spokenText:
          'Look around your room: a cardboard box is a cuboid, a die is a cube, a steel tumbler is a cylinder, and a cricket ball is a sphere. Every flat face meets another face along an edge, and edges meet at sharp corners called vertices.',
        displayText: 'Cube: 6 faces · 12 edges · 8 vertices. Open the 3D Lab to rotate solids!',
        durationMs: 8000,
        teacherState: 'explaining',
        commands: [
          { id: 'geo-c1', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.14, text: '3D Solid Shapes', fontSize: 28, color: '#F8FAFC' },
          { id: 'geo-c2', startMs: 1600, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.32, text: '• Cube / Cuboid → 6 faces, 12 edges, 8 vertices', fontSize: 20, color: '#67E8F9' },
          { id: 'geo-c3', startMs: 3200, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.46, text: '• Cylinder → 2 flat circular faces, 1 curved face', fontSize: 20, color: '#FDE68A' },
          { id: 'geo-c4', startMs: 4800, durationMs: 1400, action: 'write_latex', x: 0.14, y: 0.66, latex: 'V_{\\text{cuboid}} = l \\times w \\times h', color: '#6EE7B7' },
        ],
      },
    ],
  },

  // ── 4. MATH: PERIMETER AND AREA ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-math-area-001',
    chapterId: 'math-area',
    subjectId: 'math',
    grade: 6,
    subject: 'Mathematics',
    chapter: 'Perimeter and Area',
    topic: 'Boundary vs. Surface',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 12,
    learningObjectives: ['Distinguish perimeter from area visually', 'Apply formulas to rectangular gardens'],
    blocks: [
      {
        id: 'area-b1',
        type: 'blackboard_animation',
        title: '1. Garden Fence vs. Garden Soil',
        spokenText:
          'Imagine a rectangular vegetable garden that is 6 units long and 4 units wide. If you walk all around its outer boundary to build a fence, that distance is the perimeter: 20 units. If you count all square tiles inside the garden, that is the area: 24 square units.',
        malayalamText: 'വേലി കെട്ടാൻ ചുറ്റളവും (Perimeter), നിലത്ത് ടൈൽ പാകാൻ വിസ്തീർണ്ണവും (Area) കാണണം.',
        displayText: 'Perimeter = boundary length (2(l+w)). Area = interior surface (l×w).',
        durationMs: 9000,
        teacherState: 'pointing',
        commands: [
          { id: 'area-c1', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.12, text: 'Perimeter vs. Area (6 m × 4 m)', fontSize: 26, color: '#F8FAFC' },
          { id: 'area-c2', startMs: 1300, durationMs: 2500, action: 'draw_rectangle_area', x: 0.10, y: 0.28, width: 0.44, height: 0.48, parts: 6, highlighted: 4, label: '6 m × 4 m', color: '#10B981' },
          { id: 'area-c3', startMs: 3900, durationMs: 1600, action: 'write_latex', x: 0.58, y: 0.34, latex: 'P = 2(6+4) = 20\\text{ m}', color: '#FDE68A' },
          { id: 'area-c4', startMs: 5600, durationMs: 1600, action: 'write_latex', x: 0.58, y: 0.54, latex: 'A = 6 \\times 4 = 24\\text{ m}^2', color: '#67E8F9' },
        ],
      },
    ],
  },

  // ── 5. SCIENCE: THE WATER CYCLE ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-sci-water-001',
    chapterId: 'sci-water-cycle',
    subjectId: 'science',
    grade: 6,
    subject: 'Science',
    chapter: 'The Water Cycle',
    topic: 'Four Core Stages',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 12,
    learningObjectives: [
      'Trace evaporation, condensation, precipitation, and collection',
      'Explain why clouds release rain over high hills like the Western Ghats',
    ],
    blocks: [
      {
        id: 'wc-b1',
        type: 'blackboard_animation',
        title: '1. Journey of a Raindrop',
        spokenText:
          'Imagine sunlight warming the Arabian Sea near Kochi. Liquid water gently turns into invisible water vapour and rises upward — this is evaporation. High up, the vapour cools and condenses into clouds. Heavy droplets fall as monsoon rain — precipitation — and flow back through rivers to the sea.',
        malayalamText:
          'സൂര്യതാപത്താൽ കടലിലെ വെള്ളം നീരാവിയായി ഉയരുന്നത് ബാഷ്പീകരണമാണ്. തണുത്ത് മേഘങ്ങളാകുന്നത് സാന്ദ്രീകരണം.',
        hindiText: 'धूप से समुद्र का पानी भाप बनकर ऊपर उठता है (वाष्पीकरण), फिर ठंडा होकर बादल बनता है (संघनन)।',
        displayText: 'Evaporation → Condensation → Precipitation → Collection.',
        durationMs: 9500,
        teacherState: 'explaining',
        commands: [
          { id: 'wc-c1', startMs: 200, durationMs: 1100, action: 'write_text', x: 0.08, y: 0.11, text: 'The Continuous Water Cycle', fontSize: 28, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'wc-c2', startMs: 1300, durationMs: 3600, action: 'draw_water_cycle', x: 0.08, y: 0.22, width: 0.84, height: 0.58, teacherGesture: 'point' },
          { id: 'wc-c3', startMs: 5400, durationMs: 1800, action: 'show_hint', x: 0.08, y: 0.85, text: 'Open the 3D Lab to rotate and inspect this cycle interactively!', color: '#67E8F9' },
        ],
      },
      {
        id: 'wc-b2',
        type: 'summary',
        title: '2. Remembering the Cycle',
        spokenText:
          'Water does not have a single starting or ending point. It keeps moving between oceans, clouds, hills, rivers, and soil in an endless loop.',
        displayText: 'The water cycle is continuous — water can also follow other pathways such as transpiration.',
        durationMs: 6000,
        teacherState: 'encouraging',
        commands: [
          { id: 'wc-s1', startMs: 200, durationMs: 1200, action: 'write_text', x: 0.08, y: 0.18, text: '1. Evaporation: Liquid → Vapour', fontSize: 22, color: '#67E8F9' },
          { id: 'wc-s2', startMs: 1400, durationMs: 1200, action: 'write_text', x: 0.08, y: 0.34, text: '2. Condensation: Vapour → Cloud droplets', fontSize: 22, color: '#E2E8F0' },
          { id: 'wc-s3', startMs: 2600, durationMs: 1200, action: 'write_text', x: 0.08, y: 0.50, text: '3. Precipitation: Rain / Snow / Hail', fontSize: 22, color: '#93C5FD' },
          { id: 'wc-s4', startMs: 3800, durationMs: 1200, action: 'write_text', x: 0.08, y: 0.66, text: '4. Collection: Rivers, Lakes & Oceans', fontSize: 22, color: '#6EE7B7' },
        ],
      },
    ],
  },

  // ── 6. SCIENCE: SOLAR SYSTEM ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-sci-solar-001',
    chapterId: 'sci-solar',
    subjectId: 'science',
    grade: 6,
    subject: 'Science',
    chapter: 'Exploring the Solar System',
    topic: 'Planets, Rotation & Revolution',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 12,
    learningObjectives: ['Explain Earth rotation as the reason for day and night', 'Name the eight planets in order'],
    blocks: [
      {
        id: 'sol-b1',
        type: 'blackboard_animation',
        title: '1. Our Sun and Eight Planets',
        spokenText:
          'At the center of our solar system shines the Sun. Eight planets orbit around it: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune. Our Earth is the third planet from the Sun!',
        malayalamText: 'സൂര്യനെ ചുറ്റി എട്ട് ഗ്രഹങ്ങൾ ഭ്രമണപഥത്തിൽ സഞ്ചരിക്കുന്നു.',
        displayText: 'Inner rocky planets: Mercury, Venus, Earth, Mars. Outer giants: Jupiter, Saturn, Uranus, Neptune.',
        durationMs: 8500,
        teacherState: 'explaining',
        commands: [
          { id: 'sol-o1', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.10, text: 'The Solar System (Not to Scale)', fontSize: 26, color: '#FDE68A' },
          { id: 'sol-o2', startMs: 1200, durationMs: 3000, action: 'draw_planet_orbits', x: 0.08, y: 0.22, width: 0.84, height: 0.62 },
        ],
      },
      {
        id: 'sol-b2',
        type: 'concept_explanation',
        title: '2. Why Sunlight Gives Us Day & Night',
        spokenText:
          'Earth spins like a slightly tilted top on its axis once every twenty-four hours. The side facing the Sun enjoys bright daylight, while the opposite side rests in night. Try the Earth Day & Night scene in the 3D Lab next!',
        displayText: 'Earth rotation on its axis produces alternating daylight and night.',
        durationMs: 7500,
        teacherState: 'pointing',
        commands: [
          { id: 'sol-c1', startMs: 200, durationMs: 1200, action: 'write_text', x: 0.08, y: 0.16, text: 'Why Do We Have Day & Night?', fontSize: 28, color: '#FDE68A' },
          { id: 'sol-c2', startMs: 1600, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.34, text: '• Rotation (axis spin): ~24 hours → Day & Night', fontSize: 21, color: '#F8FAFC' },
          { id: 'sol-c3', startMs: 3200, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.50, text: '• Revolution (orbit around Sun): ~365 days → Year', fontSize: 21, color: '#67E8F9' },
        ],
      },
    ],
  },

  // ── 7. SCIENCE: PARTS OF A PLANT ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-sci-plants-001',
    chapterId: 'sci-plants',
    subjectId: 'science',
    grade: 6,
    subject: 'Science',
    chapter: 'Parts of a Plant',
    topic: 'Roots, Stem, Leaves & Flowers',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 10,
    learningObjectives: ['Name the parts of a flowering plant', 'Trace water flow from roots to leaves'],
    blocks: [
      {
        id: 'pl-b1',
        type: 'blackboard_animation',
        title: '1. Teamwork Inside a Flowering Plant',
        spokenText:
          'Every part of a plant has a special job. Roots anchor the plant and absorb water from soil. The stem carries water upward like a busy highway. Green leaves catch sunlight to make food, and flowers help form fruits and seeds.',
        malayalamText: 'വേരുകൾ വെള്ളം വലിച്ചെടുക്കുന്നു. കാണ്ഡം അത് ഇലകളിലേക്ക് എത്തിക്കുന്നു.',
        displayText: 'Soil → Roots → Stem → Leaves (photosynthesis) & Flowers (reproduction).',
        durationMs: 8500,
        teacherState: 'explaining',
        commands: [
          { id: 'pl-c1', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.10, text: 'Parts of a Plant', fontSize: 27, color: '#6EE7B7' },
          { id: 'pl-c2', startMs: 1100, durationMs: 2800, action: 'draw_plant_diagram', x: 0.08, y: 0.22, width: 0.84, height: 0.66 },
        ],
      },
    ],
  },

  // ── 8. SCIENCE: SIMPLE ELECTRIC CIRCUITS ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-sci-circuits-001',
    chapterId: 'sci-circuits',
    subjectId: 'science',
    grade: 6,
    subject: 'Science',
    chapter: 'Simple Electric Circuits',
    topic: 'Open & Closed Loops',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 10,
    learningObjectives: ['Predict when a bulb glows', 'Separate conductors from insulators'],
    blocks: [
      {
        id: 'cir-b1',
        type: 'blackboard_animation',
        title: '1. How a Complete Loop Lights a Bulb',
        spokenText:
          'Electricity needs a complete unbroken circle — a closed circuit — to flow from the battery, through the copper wires and bulb, and back to the battery. When you flip the switch OFF, the circuit opens and the bulb turns off immediately.',
        displayText: 'Closed Circuit = Bulb ON. Open Circuit = Bulb OFF.',
        durationMs: 8500,
        teacherState: 'pointing',
        commands: [
          { id: 'cir-c1', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.10, text: 'Simple Electric Circuit', fontSize: 27, color: '#FDE68A' },
          { id: 'cir-c2', startMs: 1200, durationMs: 2800, action: 'draw_circuit_diagram', x: 0.08, y: 0.22, width: 0.84, height: 0.64 },
        ],
      },
    ],
  },

  // ── 9. ENGLISH: NOUNS AND PRONOUNS ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-eng-nouns-001',
    chapterId: 'eng-nouns',
    subjectId: 'english',
    grade: 6,
    subject: 'English',
    chapter: 'Nouns and Pronouns',
    topic: 'Replacing Repeated Names',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 10,
    learningObjectives: ['Distinguish common and proper nouns', 'Replace nouns smoothly with pronouns'],
    blocks: [
      {
        id: 'eng-b1',
        type: 'concept_explanation',
        title: '1. Common vs. Proper Nouns & Pronouns',
        spokenText:
          'Common nouns name general things like boy, city, or book. Proper nouns name specific ones and always start with a capital letter, like Aarav or Kochi. Pronouns such as He, She, They, and It step in so our sentences never sound repetitive.',
        displayText: 'Meera opened a book. She loved reading it.',
        durationMs: 8000,
        teacherState: 'explaining',
        commands: [
          { id: 'eng-c1', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.14, text: 'Nouns & Pronouns', fontSize: 28, color: '#F8FAFC' },
          { id: 'eng-c2', startMs: 1500, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.34, text: 'Common: children, park, football', fontSize: 22, color: '#67E8F9' },
          { id: 'eng-c3', startMs: 3100, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.49, text: 'Proper: Meera, Kochi, Sunday (Capital!)', fontSize: 22, color: '#FDE68A' },
          { id: 'eng-c4', startMs: 4700, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.64, text: 'Pronouns: He, She, It, We, They', fontSize: 22, color: '#6EE7B7' },
        ],
      },
    ],
  },

  // ── 10. ENGLISH: READING ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-eng-reading-001',
    chapterId: 'eng-reading',
    subjectId: 'english',
    grade: 6,
    subject: 'English',
    chapter: 'Reading and Understanding',
    topic: 'Context Clues & Main Idea',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 8,
    learningObjectives: ['Find main ideas and use context clues'],
    blocks: [
      {
        id: 'read-b1',
        type: 'concept_explanation',
        title: '1. Becoming a Reading Detective',
        spokenText:
          'When you meet a new word while reading, do not skip it immediately. Look at the neighboring words for clues. Those clues help you infer the meaning just like a detective!',
        displayText: 'Clues in the text + careful thinking = smart inference.',
        durationMs: 7000,
        teacherState: 'encouraging',
        commands: [
          { id: 'rd-c1', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.16, text: 'Active Reading Checklist', fontSize: 27, color: '#6EE7B7' },
          { id: 'rd-c2', startMs: 1500, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.36, text: '1. Ask: What is this paragraph mostly about?', fontSize: 21, color: '#F8FAFC' },
          { id: 'rd-c3', startMs: 3000, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.52, text: '2. Spot context clues around unfamiliar words', fontSize: 21, color: '#FDE68A' },
          { id: 'rd-c4', startMs: 4500, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.68, text: '3. Check your answer against a sentence in the text', fontSize: 21, color: '#67E8F9' },
        ],
      },
    ],
  },

  // ── 11. SOCIAL SCIENCE: MAPS ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-soc-maps-001',
    chapterId: 'soc-maps',
    subjectId: 'social',
    grade: 6,
    subject: 'Social Science',
    chapter: 'Understanding Maps',
    topic: 'Compass Rose & Directions',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 10,
    learningObjectives: ['Read cardinal and intermediate directions on north-up maps'],
    blocks: [
      {
        id: 'map-b1',
        type: 'blackboard_animation',
        title: '1. Finding Your Way with a Compass Rose',
        spokenText:
          'On almost every standard map, North points straight up. Moving clockwise: East is on your right, South is at the bottom, and West is on your left. That is why the Arabian Sea lies west of Kerala!',
        displayText: 'Clockwise order: North → East → South → West.',
        durationMs: 8000,
        teacherState: 'pointing',
        commands: [
          { id: 'mp-c1', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.12, text: 'Cardinal & Intermediate Directions', fontSize: 26, color: '#FDE68A' },
          { id: 'mp-c2', startMs: 1300, durationMs: 2500, action: 'draw_compass', x: 0.16, y: 0.24, width: 0.68, height: 0.64 },
        ],
      },
    ],
  },

  // ── 12. SOCIAL SCIENCE: ENVIRONMENT ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-soc-env-001',
    chapterId: 'soc-env',
    subjectId: 'social',
    grade: 6,
    subject: 'Social Science',
    chapter: 'Our Environment',
    topic: 'Protecting Shared Resources',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 8,
    learningObjectives: ['Explain natural vs human-made environment and water conservation'],
    blocks: [
      {
        id: 'env-b1',
        type: 'concept_explanation',
        title: '1. Caring for Rivers, Trees & Groundwater',
        spokenText:
          'Rivers, soil, air, and trees are gifts of our natural environment. Simple everyday habits like rainwater harvesting, planting native saplings, and closing leaking taps keep our neighbourhoods green and healthy.',
        displayText: 'Small daily conservation habits protect shared community resources.',
        durationMs: 7000,
        teacherState: 'encouraging',
        commands: [
          { id: 'ev-c1', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.16, text: 'Protecting Our Environment', fontSize: 28, color: '#6EE7B7' },
          { id: 'ev-c2', startMs: 1500, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.38, text: '• Natural: Rivers, forests, soil, air', fontSize: 22, color: '#67E8F9' },
          { id: 'ev-c3', startMs: 3100, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.54, text: '• Human-made: Roads, bridges, schools', fontSize: 22, color: '#FDE68A' },
        ],
      },
    ],
  },

  // ── 13. MALAYALAM: നാമവും സർവ്വനാമവും ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-mal-nama-001',
    chapterId: 'mal-nama',
    subjectId: 'malayalam',
    grade: 6,
    subject: 'Malayalam',
    chapter: 'നാമവും സർവ്വനാമവും',
    topic: 'നാമപദങ്ങളും സർവ്വനാമങ്ങളും',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 10,
    learningObjectives: ['വാക്യങ്ങളിലെ നാമപദങ്ങളെയും സർവ്വനാമങ്ങളെയും തിരിച്ചറിയുക'],
    blocks: [
      {
        id: 'mal-b1',
        type: 'concept_explanation',
        title: '1. നാമവും സർവ്വനാമവും ലളിതമായി പഠിക്കാം',
        spokenText:
          'ഒരു വ്യക്തിയുടെയോ സ്ഥലത്തിന്റെയോ വസ്തുവിന്റെയോ പേരാണ് നാമം. മീര, പുസ്തകം, കൊച്ചി എന്നിവ നാമങ്ങളാണ്. പേരുകൾ ആവർത്തിക്കാതെ ഉപയോഗിക്കുന്ന അവൾ, അവൻ, അത്, അവർ എന്നിവ സർവ്വനാമങ്ങളാണ്.',
        malayalamText:
          'മീര പുസ്തകം വായിച്ചു. അവൾക്ക് കഥ ഇഷ്ടമായി. — “മീര” നാമം, “അവൾ” സർവ്വനാമം.',
        displayText: 'നാമം = പേര്. സർവ്വനാമം = നാമത്തിന് പകരം ഉപയോഗിക്കുന്ന പദം.',
        durationMs: 8000,
        teacherState: 'explaining',
        commands: [
          { id: 'ml-c1', startMs: 200, durationMs: 1100, action: 'write_text', x: 0.08, y: 0.16, text: 'നാമവും സർവ്വനാമവും', fontSize: 28, color: '#FDE68A' },
          { id: 'ml-c2', startMs: 1600, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.36, text: 'നാമം: മീര, പുസ്തകം, കൊച്ചി', fontSize: 23, color: '#67E8F9' },
          { id: 'ml-c3', startMs: 3300, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.54, text: 'സർവ്വനാമം: അവൻ, അവൾ, അത്, അവർ', fontSize: 23, color: '#6EE7B7' },
        ],
      },
    ],
  },

  // ── 14. HINDI: संज्ञा और सर्वनाम ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-hin-sangya-001',
    chapterId: 'hin-sangya',
    subjectId: 'hindi',
    grade: 6,
    subject: 'Hindi',
    chapter: 'संज्ञा और सर्वनाम',
    topic: 'व्याकरण के मूल तत्व',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 10,
    learningObjectives: ['संज्ञा और सर्वनाम के बीच का अंतर समझना'],
    blocks: [
      {
        id: 'hin-b1',
        type: 'concept_explanation',
        title: '1. संज्ञा और सर्वनाम की पहचान',
        spokenText:
          'किसी व्यक्ति, वस्तु, स्थान या भाव के नाम को संज्ञा कहते हैं, जैसे आरव, किताब और केरल। संज्ञा के स्थान पर आने वाले शब्द — वह, वे, मैं, हम — सर्वनाम कहलाते हैं।',
        hindiText: 'आरव स्कूल गया। वह ध्यान से पढ़ता है। — “आरव” संज्ञा, “वह” सर्वनाम।',
        displayText: 'संज्ञा = नाम वाले शब्द। सर्वनाम = नाम के स्थान पर आने वाले शब्द।',
        durationMs: 8000,
        teacherState: 'explaining',
        commands: [
          { id: 'hn-c1', startMs: 200, durationMs: 1100, action: 'write_text', x: 0.08, y: 0.16, text: 'संज्ञा और सर्वनाम', fontSize: 28, color: '#FDE68A' },
          { id: 'hn-c2', startMs: 1600, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.36, text: 'संज्ञा: आरव, गेंद, भारत, केरल', fontSize: 23, color: '#67E8F9' },
          { id: 'hn-c3', startMs: 3300, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.54, text: 'सर्वनाम: वह, वे, मैं, हम, तुम', fontSize: 23, color: '#6EE7B7' },
        ],
      },
    ],
  },
  ...CLASS1_CANONICAL_LESSONS,
  ...PRIMARY_LESSONS,
  ...CLASS1_EXTRA_LESSONS,
  ...EXTRA_LESSONS,
];
