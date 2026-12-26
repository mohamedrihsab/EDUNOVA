import type { AudioLangCode, CanonicalChapter, Class1SubjectCode } from './class1Canonical.ts';

export type ChapterSceneKey =
  | 'shapes'
  | 'counting_pond'
  | 'walk_trail'
  | 'birthday'
  | 'spring_garden'
  | 'shelf_order'
  | 'balance_scale'
  | 'coins_market'
  | 'clock_day'
  | 'dolls_rows'
  | 'bar_chart'
  | 'sky_draw'
  | 'house_square'
  | 'mouse_lab'
  | 'colours_rainbow'
  | 'left_right'
  | 'sorting_baskets'
  | 'shadow_forest'
  | 'word_rain'
  | 'ten_frame'
  | 'vehicle_bus'
  | 'jungle_ride'
  | 'cat_play'
  | 'elephant'
  | 'alphabet_train'
  | 'rain_team'
  | 'birds_fly'
  | 'robot_lab'
  | 'blue_shoes'
  | 'family_home'
  | 'fish_pond'
  | 'dog_park'
  | 'gazelle_meadow'
  | 'magic_book'
  | 'school_march'
  | 'kids_park'
  | 'food_plate'
  | 'honey_bee'
  | 'eid_gift'
  | 'flower_bloom'
  | 'kite_sky'
  | 'boat_festival'
  | 'toy_shop'
  | 'nest_tree'
  | 'kitchen_feast'
  | 'veggie_boat'
  | 'turtle_pond'
  | 'fruit_basket'
  | 'butterfly_garden'
  | 'malayalam_letters'
  | 'sparkler_night'
  | 'balloon_fest';

export type ActivityGameId =
  | 'count_tenframe'
  | 'balance_compare'
  | 'shape_builder'
  | 'pattern_seq'
  | 'sort_baskets'
  | 'order_sequence'
  | 'shadow_match'
  | 'memory_match'
  | 'ict_explorer'
  | 'left_right_path'
  | 'phonics_en'
  | 'aksharamala_ml'
  | 'arabic_letters'
  | 'clock_studio'
  | 'coins_studio'
  | 'chart_bars'
  | 'addition_story'
  | 'abacus_tens'
  | 'colour_mixing'
  | 'daily_routine'
  | 'syllable_rhyme'
  | 'ml_word_builder'
  | 'ar_word_joiner'
  | 'memory_pairs'
  | 'skip_count_hop'
  | 'listen_tap'
  | 'balloon_pop_math'
  | 'body_parts_tap'
  | 'weather_dress'
  | 'animal_sounds'
  | 'number_trace_count'
  | 'fruit_shop_cashier'
  | 'opposite_pairs'
  | 'traffic_safety'
  | 'shape_detective'
  | 'music_xylophone';

export type ColoringTemplateId =
  | 'house'
  | 'butterfly'
  | 'fish'
  | 'kite'
  | 'flower'
  | 'boat'
  | 'robot'
  | 'mango'
  | 'balloon'
  | 'cat'
  | 'sun_cloud'
  | 'bus'
  | 'apple_tree'
  | 'umbrella'
  | 'cupcake'
  | 'star_moon'
  | 'elephant'
  | 'coconut_tree'
  | 'peacock'
  | 'train'
  | 'lantern'
  | 'clock';

export interface SceneCallout {
  id: string;
  label: string;
  subLabel?: string;
  speech: string;
  lang: AudioLangCode;
}

export interface SortItem {
  id: string;
  label: string;
  subLabel?: string;
  group: 'a' | 'b';
  icon: string;
  color: string;
}

export interface SortGroupSpec {
  title: string;
  groupA: { label: string; color: string; hint: string };
  groupB: { label: string; color: string; hint: string };
  items: SortItem[];
}

export interface SequenceItem {
  id: string;
  label: string;
  subLabel?: string;
  speech: string;
  color: string;
}

export interface SequenceSpec {
  title: string;
  instruction: string;
  lang: AudioLangCode;
  dir: 'ltr' | 'rtl';
  items: SequenceItem[];
}

export interface PaletteSpec {
  id: string;
  from: string;
  to: string;
  accent: string;
  border: string;
  badgeBg: string;
  badgeText: string;
  darkFrom: string;
  darkTo: string;
}

export interface ChapterVisualBlueprint {
  chapterId: string;
  sceneKey: ChapterSceneKey;
  palette: PaletteSpec;
  badgeLabel: string;
  drawingPrompt: string;
  traceText: string;
  coloringTemplate: ColoringTemplateId;
  recommendedMiniGames: ActivityGameId[];
  targetCount: number;
  mathMode: 'count' | 'add' | 'subtract' | 'make10' | 'compare';
  visualCallouts: SceneCallout[];
  sortSpec: SortGroupSpec;
  sequenceSpec: SequenceSpec;
  shadowTargets: { id: string; label: string; shape: string; color: string }[];
}

export const PALETTES: Record<string, PaletteSpec> = {
  sky: {
    id: 'sky',
    from: '#E0F2FE',
    to: '#EEF2FF',
    accent: '#0284C7',
    border: 'border-sky-200 dark:border-sky-900',
    badgeBg: 'bg-sky-100 dark:bg-sky-950/70',
    badgeText: 'text-sky-800 dark:text-sky-200',
    darkFrom: '#0C223B',
    darkTo: '#161E38',
  },
  meadow: {
    id: 'meadow',
    from: '#DCFCE7',
    to: '#ECFCCB',
    accent: '#16A34A',
    border: 'border-emerald-200 dark:border-emerald-900',
    badgeBg: 'bg-emerald-100 dark:bg-emerald-950/70',
    badgeText: 'text-emerald-800 dark:text-emerald-200',
    darkFrom: '#0D2920',
    darkTo: '#14261B',
  },
  sunshine: {
    id: 'sunshine',
    from: '#FEF3C7',
    to: '#FFEDD5',
    accent: '#EA580C',
    border: 'border-amber-200 dark:border-amber-900',
    badgeBg: 'bg-amber-100 dark:bg-amber-950/70',
    badgeText: 'text-amber-800 dark:text-amber-200',
    darkFrom: '#2E1E0C',
    darkTo: '#291810',
  },
  indigo: {
    id: 'indigo',
    from: '#E0E7FF',
    to: '#F3E8FF',
    accent: '#4F46E5',
    border: 'border-indigo-200 dark:border-indigo-900',
    badgeBg: 'bg-indigo-100 dark:bg-indigo-950/70',
    badgeText: 'text-indigo-800 dark:text-indigo-200',
    darkFrom: '#171C3B',
    darkTo: '#23163B',
  },
  coral: {
    id: 'coral',
    from: '#FFE4E6',
    to: '#FEF3C7',
    accent: '#E11D48',
    border: 'border-rose-200 dark:border-rose-900',
    badgeBg: 'bg-rose-100 dark:bg-rose-950/70',
    badgeText: 'text-rose-800 dark:text-rose-200',
    darkFrom: '#301420',
    darkTo: '#2A1D12',
  },
  ocean: {
    id: 'ocean',
    from: '#CFFAFE',
    to: '#E0F2FE',
    accent: '#0891B2',
    border: 'border-cyan-200 dark:border-cyan-900',
    badgeBg: 'bg-cyan-100 dark:bg-cyan-950/70',
    badgeText: 'text-cyan-800 dark:text-cyan-200',
    darkFrom: '#0B2830',
    darkTo: '#0F2236',
  },
};

const EXACT_CHAPTER_MAP: Record<
  string,
  {
    scene: ChapterSceneKey;
    palette: keyof typeof PALETTES;
    coloring: ColoringTemplateId;
    trace: string;
    prompt: string;
    games: ActivityGameId[];
    mathMode?: ChapterVisualBlueprint['mathMode'];
    targetCount?: number;
  }
> = {
  // ── MATH (11) ──
  'scert-c1-maths-vol2-a-u1-c1': {
    scene: 'shapes',
    palette: 'indigo',
    coloring: 'house',
    trace: '△ ○ □ ▭',
    prompt: 'Trace Triangle, Circle, Square, and Rectangle, then draw a cheerful shape house!',
    games: ['shape_builder', 'pattern_seq', 'sort_baskets'],
    targetCount: 4,
  },
  'scert-c1-maths-vol2-a-u2-c1': {
    scene: 'counting_pond',
    palette: 'meadow',
    coloring: 'fish',
    trace: '1 2 3 4 5',
    prompt: 'Trace numbers 1 to 5 and draw 5 friendly fish swimming in the pond.',
    games: ['count_tenframe', 'order_sequence', 'memory_match'],
    mathMode: 'count',
    targetCount: 5,
  },
  'scert-c1-maths-vol2-a-u3-c1': {
    scene: 'walk_trail',
    palette: 'sunshine',
    coloring: 'kite',
    trace: '6 7 8 9 10',
    prompt: 'Trace stepping-stone numbers 6 to 10 and draw a windy walking path!',
    games: ['order_sequence', 'count_tenframe', 'left_right_path'],
    mathMode: 'add',
    targetCount: 7,
  },
  'scert-c1-maths-vol2-a-u4-c1': {
    scene: 'birthday',
    palette: 'coral',
    coloring: 'balloon',
    trace: '1 2 3 + 2',
    prompt: 'Draw Aami’s birthday cake with 6 candles and colour 3 party balloons!',
    games: ['count_tenframe', 'clock_studio', 'pattern_seq'],
    mathMode: 'add',
    targetCount: 6,
  },
  'scert-c1-maths-vol2-a-u5-c1': {
    scene: 'spring_garden',
    palette: 'meadow',
    coloring: 'flower',
    trace: '10 = 6 + 4',
    prompt: 'Trace 10 = 6 + 4 and draw a bright spring flower garden with 10 petals.',
    games: ['count_tenframe', 'pattern_seq', 'sort_baskets'],
    mathMode: 'make10',
    targetCount: 10,
  },
  'scert-c1-maths-vol2-b-u1-c1': {
    scene: 'shelf_order',
    palette: 'sky',
    coloring: 'house',
    trace: '1st 2nd 3rd',
    prompt: 'Draw a 3-shelf cupboard and place a ball on the top, a book in the middle, and a shoe on the bottom.',
    games: ['order_sequence', 'left_right_path', 'sort_baskets'],
    mathMode: 'count',
    targetCount: 6,
  },
  'scert-c1-maths-vol2-b-u2-c1': {
    scene: 'balance_scale',
    palette: 'sunshine',
    coloring: 'mango',
    trace: '8 > 5',
    prompt: 'Draw a seesaw balance with 5 mangoes on one side and 3 mangoes on the other.',
    games: ['balance_compare', 'count_tenframe', 'sort_baskets'],
    mathMode: 'compare',
    targetCount: 8,
  },
  'scert-c1-maths-vol2-b-u3-c1': {
    scene: 'coins_market',
    palette: 'sunshine',
    coloring: 'mango',
    trace: '₹1 ₹2 ₹5 ₹10',
    prompt: 'Trace the Indian rupee coins ₹1, ₹2, ₹5, and ₹10 inside circles!',
    games: ['coins_studio', 'count_tenframe', 'balance_compare'],
    mathMode: 'add',
    targetCount: 10,
  },
  'scert-c1-maths-vol2-b-u4-c1': {
    scene: 'clock_day',
    palette: 'sky',
    coloring: 'balloon',
    trace: '9:00  12:00',
    prompt: 'Draw a round clock face with hands pointing to 9 o’clock morning school time.',
    games: ['clock_studio', 'order_sequence', 'pattern_seq'],
    mathMode: 'count',
    targetCount: 12,
  },
  'scert-c1-maths-vol2-b-u5-c1': {
    scene: 'dolls_rows',
    palette: 'coral',
    coloring: 'butterfly',
    trace: '10 + 10 = 20',
    prompt: 'Draw two neat rows of 5 dolls and count them all together!',
    games: ['count_tenframe', 'pattern_seq', 'memory_match'],
    mathMode: 'add',
    targetCount: 10,
  },
  'scert-c1-maths-vol2-b-u6-c1': {
    scene: 'bar_chart',
    palette: 'indigo',
    coloring: 'kite',
    trace: '▮ ▮▮ ▮▮▮',
    prompt: 'Draw a simple picture bar chart showing your 3 favourite fruits.',
    games: ['chart_bars', 'sort_baskets', 'balance_compare'],
    mathMode: 'compare',
    targetCount: 9,
  },

  // ── ICT — KALIPETTI (15) ──
  'scert-c1-ict-u1-c1': {
    scene: 'sky_draw',
    palette: 'sky',
    coloring: 'kite',
    trace: '☀ ☁ 🐦',
    prompt: 'Draw a bright sky with a glowing sun, puffy clouds, and 2 flying birds!',
    games: ['ict_explorer', 'shape_builder', 'shadow_match'],
  },
  'scert-c1-ict-u1-c2': {
    scene: 'house_square',
    palette: 'indigo',
    coloring: 'house',
    trace: '□ △ ▭',
    prompt: 'Draw a house using a square wall, triangle roof, and rectangle door!',
    games: ['shape_builder', 'ict_explorer', 'pattern_seq'],
  },
  'scert-c1-ict-u1-c3': {
    scene: 'mouse_lab',
    palette: 'ocean',
    coloring: 'robot',
    trace: 'CLICK!',
    prompt: 'Trace and colour the computer mouse: blue left button, green right button, yellow scroll wheel!',
    games: ['ict_explorer', 'left_right_path', 'shadow_match'],
  },
  'scert-c1-ict-u1-c4': {
    scene: 'colours_rainbow',
    palette: 'coral',
    coloring: 'butterfly',
    trace: 'ROYGBIV',
    prompt: 'Paint a bright rainbow arc with 7 happy colours across the sky!',
    games: ['pattern_seq', 'sort_baskets', 'ict_explorer'],
  },
  'scert-c1-ict-u2-c1': {
    scene: 'ten_frame',
    palette: 'sunshine',
    coloring: 'balloon',
    trace: '1 2 3 4 5',
    prompt: 'Count the objects and colour each balloon a different cheerful shade!',
    games: ['count_tenframe', 'chart_bars', 'ict_explorer'],
    mathMode: 'count',
    targetCount: 8,
  },
  'scert-c1-ict-u2-c2': {
    scene: 'left_right',
    palette: 'ocean',
    coloring: 'boat',
    trace: '← L   R →',
    prompt: 'Trace the left arrow ← and right arrow → then draw a boat sailing right!',
    games: ['left_right_path', 'ict_explorer', 'order_sequence'],
  },
  'scert-c1-ict-u2-c3': {
    scene: 'sorting_baskets',
    palette: 'meadow',
    coloring: 'mango',
    trace: 'A | B',
    prompt: 'Draw 2 baskets: put round fruits on the left and leafy veggies on the right.',
    games: ['sort_baskets', 'chart_bars', 'shadow_match'],
  },
  'scert-c1-ict-u2-c4': {
    scene: 'shadow_forest',
    palette: 'indigo',
    coloring: 'cat',
    trace: '○ ◇ ☆',
    prompt: 'Draw a secret animal outline and ask your parent to guess its shadow!',
    games: ['shadow_match', 'memory_match', 'ict_explorer'],
  },
  'scert-c1-ict-u2-c5': {
    scene: 'flower_bloom',
    palette: 'coral',
    coloring: 'flower',
    trace: 'RED BLUE',
    prompt: 'Colour the big flower petals with red, yellow, blue, and green!',
    games: ['colour_mixing', 'shape_detective', 'ict_explorer'],
  },
  'scert-c1-ict-u2-c6': {
    scene: 'word_rain',
    palette: 'sky',
    coloring: 'kite',
    trace: 'CAT SUN FUN',
    prompt: 'Draw raindrops and write one short word inside each big raindrop!',
    games: ['phonics_en', 'opposite_pairs', 'memory_match'],
  },
  'scert-c1-ict-u3-c1': {
    scene: 'ten_frame',
    palette: 'indigo',
    coloring: 'balloon',
    trace: '• • • • •',
    prompt: 'Draw groups of glowing dots and count how many dots you see in each box.',
    games: ['number_trace_count', 'count_tenframe', 'chart_bars'],
    mathMode: 'count',
    targetCount: 6,
  },
  'scert-c1-ict-u3-c2': {
    scene: 'fruit_basket',
    palette: 'sunshine',
    coloring: 'mango',
    trace: '4 + 3 = 7',
    prompt: 'Draw 4 yellow mangoes and 3 green apples together in one basket.',
    games: ['fruit_shop_cashier', 'balloon_pop_math', 'sort_baskets'],
    mathMode: 'add',
    targetCount: 7,
  },
  'scert-c1-ict-u3-c3': {
    scene: 'bird_subtract' as ChapterSceneKey, // mapped properly below
    palette: 'meadow',
    coloring: 'balloon',
    trace: '7 − 2 = 5',
    prompt: 'Draw 7 balloons, cross out 2 that flew away, and count how many remain!',
    games: ['balloon_pop_math', 'count_tenframe', 'order_sequence'],
    mathMode: 'subtract',
    targetCount: 7,
  },
  'scert-c1-ict-u3-c4': {
    scene: 'ten_frame',
    palette: 'ocean',
    coloring: 'flower',
    trace: '6 + __ = 10',
    prompt: 'Fill in a 10-box grid with 6 stars and draw 4 more circles to reach 10!',
    games: ['count_tenframe', 'skip_count_hop', 'pattern_seq'],
    mathMode: 'make10',
    targetCount: 10,
  },
  'scert-c1-ict-u3-c5': {
    scene: 'sparkler_night',
    palette: 'indigo',
    coloring: 'butterfly',
    trace: 'SHADOW?',
    prompt: 'Draw your hand outline or a butterfly silhouette and colour it dark indigo.',
    games: ['shadow_match', 'number_trace_count', 'music_xylophone'],
  },

  // ── ENGLISH (12) ──
  'scert-c1-eng-vol2-u1-c1': {
    scene: 'vehicle_bus',
    palette: 'sunshine',
    coloring: 'boat',
    trace: 'BUS CAR',
    prompt: 'Trace BUS and draw a smiling yellow school bus with round black wheels!',
    games: ['phonics_en', 'sort_baskets', 'shadow_match'],
  },
  'scert-c1-eng-vol2-u1-c2': {
    scene: 'walk_trail',
    palette: 'sky',
    coloring: 'balloon',
    trace: 'STOP GO',
    prompt: 'Draw a bright red, yellow, and green traffic signal beside the road.',
    games: ['traffic_safety', 'left_right_path', 'phonics_en'],
  },
  'scert-c1-eng-vol2-u2-c1': {
    scene: 'jungle_ride',
    palette: 'meadow',
    coloring: 'flower',
    trace: 'TREE LEAF',
    prompt: 'Draw a big green leafy tree with a friendly bird perched on a branch.',
    games: ['animal_sounds', 'phonics_en', 'sort_baskets'],
  },
  'scert-c1-eng-vol2-u2-c2': {
    scene: 'gazelle_meadow',
    palette: 'meadow',
    coloring: 'butterfly',
    trace: 'LION DEER',
    prompt: 'Draw a sunny forest path with tall grass, a flower, and a hopping bunny.',
    games: ['animal_sounds', 'opposite_pairs', 'memory_match'],
  },
  'scert-c1-eng-vol2-u3-c1': {
    scene: 'cat_play',
    palette: 'coral',
    coloring: 'cat',
    trace: 'CAT MEOW',
    prompt: 'Trace CAT and colour a cute orange tabby kitten playing with a yarn ball.',
    games: ['phonics_en', 'memory_match', 'shadow_match'],
  },
  'scert-c1-eng-vol2-u3-c2': {
    scene: 'elephant',
    palette: 'ocean',
    coloring: 'cat',
    trace: 'BIG SMALL',
    prompt: 'Draw Mothy the baby elephant spraying sparkling blue water from its trunk!',
    games: ['balance_compare', 'phonics_en', 'shadow_match'],
  },
  'scert-c1-eng-vol2-u4-c1': {
    scene: 'alphabet_train',
    palette: 'indigo',
    coloring: 'kite',
    trace: 'A B C D E',
    prompt: 'Trace letters A, B, C, D, and E neatly along the dotted alphabet lines!',
    games: ['order_sequence', 'phonics_en', 'memory_match'],
  },
  'scert-c1-eng-honeybees-u1-c1': {
    scene: 'rain_team',
    palette: 'ocean',
    coloring: 'boat',
    trace: 'RAIN DROP',
    prompt: 'Draw a happy blue umbrella under a rain cloud with falling sparkling drops!',
    games: ['phonics_en', 'order_sequence', 'pattern_seq'],
  },
  'scert-c1-eng-honeybees-u1-c2': {
    scene: 'birds_fly',
    palette: 'sky',
    coloring: 'butterfly',
    trace: 'FLY HIGH',
    prompt: 'Draw two flapping birds and a bright butterfly soaring in the sky!',
    games: ['sort_baskets', 'shadow_match', 'phonics_en'],
  },
  'scert-c1-eng-honeybees-u2-c1': {
    scene: 'robot_lab',
    palette: 'indigo',
    coloring: 'robot',
    trace: 'ROBO 123',
    prompt: 'Build and colour Robo the Robot using squares, rectangles, and glowing eyes!',
    games: ['shape_builder', 'ict_explorer', 'phonics_en'],
  },
  'scert-c1-eng-honeybees-u2-c2': {
    scene: 'robot_lab',
    palette: 'sky',
    coloring: 'robot',
    trace: 'HEAD ARM',
    prompt: 'Draw your own friendly helper robot and give it two antenna stars!',
    games: ['shape_builder', 'shadow_match', 'memory_match'],
  },
  'scert-c1-eng-honeybees-u2-c3': {
    scene: 'blue_shoes',
    palette: 'sky',
    coloring: 'house',
    trace: 'BLUE SHOE',
    prompt: 'Draw a matching pair of shiny blue shoes with wavy shoelaces!',
    games: ['pattern_seq', 'phonics_en', 'memory_match'],
  },

  // ── ARABIC (18) — RTL ──
  'scert-c1-arabic-vol2-u1-c1': {
    scene: 'family_home',
    palette: 'coral',
    coloring: 'house',
    trace: 'أُ مِّ ي',
    prompt: 'تتبّع كلمة أُمِّي ثم ارسم بيتاً سعيداً وقلباً جميلاً! (Trace Ummi and draw a happy home!)',
    games: ['arabic_letters', 'memory_match', 'sort_baskets'],
  },
  'scert-c1-arabic-vol2-u1-c2': {
    scene: 'flower_bloom',
    palette: 'sunshine',
    coloring: 'flower',
    trace: 'مَا أَجْمَلَ',
    prompt: 'ارسم زهرة ملونة وشمساً مشرقة في السماء. (Draw a bright flower and smiling sun.)',
    games: ['arabic_letters', 'pattern_seq', 'memory_match'],
  },
  'scert-c1-arabic-vol2-u1-c3': {
    scene: 'family_home',
    palette: 'meadow',
    coloring: 'house',
    trace: 'أ ب ت ث',
    prompt: 'تتبّع الحروف الأولى أ ب ت ث بخط واضح. (Trace the first Arabic letters clearly.)',
    games: ['arabic_letters', 'order_sequence', 'memory_match'],
  },
  'scert-c1-arabic-vol2-u2-c1': {
    scene: 'dog_park',
    palette: 'sunshine',
    coloring: 'cat',
    trace: 'كَلْب ب',
    prompt: 'ارسم كلباً صغيراً مرحاً وتتبع حرف الباء (ب). (Draw a playful pup and trace ب.)',
    games: ['arabic_letters', 'shadow_match', 'memory_match'],
  },
  'scert-c1-arabic-vol2-u2-c2': {
    scene: 'fish_pond',
    palette: 'ocean',
    coloring: 'fish',
    trace: 'سَمَك س',
    prompt: 'لوّن سمكةً تسبح في الماء وتتبع حرف السين (س). (Colour a fish swimming in blue water.)',
    games: ['arabic_letters', 'count_tenframe', 'shadow_match'],
    targetCount: 5,
  },
  'scert-c1-arabic-vol2-u2-c3': {
    scene: 'cat_play',
    palette: 'coral',
    coloring: 'cat',
    trace: 'قِطّ ق',
    prompt: 'تتبّع حرف القاف (ق) وارسم قطة لطيفة بشاربين. (Trace ق and draw a cute cat!)',
    games: ['arabic_letters', 'memory_match', 'sort_baskets'],
  },
  'scert-c1-arabic-vol2-u3-c1': {
    scene: 'school_march',
    palette: 'sunshine',
    coloring: 'kite',
    trace: 'فَوْز ف',
    prompt: 'ارسم كأس فوزٍ ذهبياً وعلم احتفال ملون. (Draw a golden trophy and victory flag.)',
    games: ['arabic_letters', 'order_sequence', 'pattern_seq'],
  },
  'scert-c1-arabic-vol2-u3-c2': {
    scene: 'gazelle_meadow',
    palette: 'meadow',
    coloring: 'butterfly',
    trace: 'ظَبْي ظ',
    prompt: 'تتبّع حرف الظاء (ظ) وارسم مرجاً أخضر جميلاً. (Trace ظ and draw a green meadow.)',
    games: ['arabic_letters', 'shadow_match', 'sort_baskets'],
  },
  'scert-c1-arabic-vol2-u3-c3': {
    scene: 'magic_book',
    palette: 'indigo',
    coloring: 'house',
    trace: 'كِتَاب ك',
    prompt: 'ارسم كتابك المفضل وتتبّع حرف الكاف (ك). (Draw your favourite book and trace ك.)',
    games: ['arabic_letters', 'memory_match', 'order_sequence'],
  },
  'scert-c1-arabic-vol2-u4-c1': {
    scene: 'school_march',
    palette: 'sky',
    coloring: 'balloon',
    trace: 'جَاهِز ج',
    prompt: 'ارسم حقيبة مدرسية وقلم رصاص وتتبّع حرف الجيم (ج). (Draw a school bag and trace ج.)',
    games: ['arabic_letters', 'sort_baskets', 'memory_match'],
  },
  'scert-c1-arabic-vol2-u4-c2': {
    scene: 'walk_trail',
    palette: 'ocean',
    coloring: 'kite',
    trace: 'سِيرُوا ر',
    prompt: 'تتبّع حرف الراء (ر) وارسم طريقاً مستقيماً بأشجار. (Trace ر and draw a tree-lined path.)',
    games: ['arabic_letters', 'left_right_path', 'order_sequence'],
  },
  'scert-c1-arabic-vol2-u4-c3': {
    scene: 'kids_park',
    palette: 'meadow',
    coloring: 'flower',
    trace: 'حَدِيقَة ح',
    prompt: 'ارسم أرجوحةً وزهوراً في حديقة الأطفال الجميلة. (Draw a swing and flowers in the park.)',
    games: ['arabic_letters', 'sort_baskets', 'count_tenframe'],
    targetCount: 6,
  },
  'scert-c1-arabic-vol2-u5-c1': {
    scene: 'food_plate',
    palette: 'sunshine',
    coloring: 'mango',
    trace: 'طَعَام ط',
    prompt: 'ارسم طبقاً من الفواكه الطازجة وتتبّع حرف الطاء (ط). (Draw a plate of healthy fruits.)',
    games: ['arabic_letters', 'sort_baskets', 'memory_match'],
  },
  'scert-c1-arabic-vol2-u5-c2': {
    scene: 'honey_bee',
    palette: 'sunshine',
    coloring: 'butterfly',
    trace: 'نَحْلَة ن',
    prompt: 'ارسم نحلةً صفراء وسوداء تطير فوق الزهرة. (Draw a busy bee over a flower.)',
    games: ['arabic_letters', 'shadow_match', 'pattern_seq'],
  },
  'scert-c1-arabic-vol2-u5-c3': {
    scene: 'butterfly_garden',
    palette: 'meadow',
    coloring: 'butterfly',
    trace: 'جَمِيلَة م',
    prompt: 'ارسم فراشةً وزهرتين في حديقة جميلة. (Draw a butterfly and two garden flowers.)',
    games: ['arabic_letters', 'pattern_seq', 'count_tenframe'],
    targetCount: 7,
  },
  'scert-c1-arabic-vol2-u6-c1': {
    scene: 'eid_gift',
    palette: 'coral',
    coloring: 'balloon',
    trace: 'هَدِيَّة ه',
    prompt: 'ارسم صندوق هديةٍ بشريطةٍ حمراء جميلة! (Draw a gift box wrapped with a ribbon!)',
    games: ['arabic_letters', 'shape_builder', 'memory_match'],
  },
  'scert-c1-arabic-vol2-u6-c2': {
    scene: 'eid_gift',
    palette: 'indigo',
    coloring: 'house',
    trace: 'مَلَابِس ل',
    prompt: 'لوّن قميصاً جميلاً للعيد وتتبّع حرف اللام (ل). (Colour festive clothes and trace ل.)',
    games: ['arabic_letters', 'sort_baskets', 'pattern_seq'],
  },
  'scert-c1-arabic-vol2-u6-c3': {
    scene: 'eid_gift',
    palette: 'sunshine',
    coloring: 'balloon',
    trace: 'عِيد ع',
    prompt: 'ارسم هلالاً وفوانيس ملونة للاحتفال بالعيد! (Draw a crescent moon and bright lanterns!)',
    games: ['arabic_letters', 'count_tenframe', 'order_sequence'],
    targetCount: 8,
  },
};

// Fix the one temporary key above
EXACT_CHAPTER_MAP['scert-c1-ict-u3-c3'].scene = 'birds_fly';

function resolveMalayalamBlueprint(ch: CanonicalChapter): {
  scene: ChapterSceneKey;
  palette: keyof typeof PALETTES;
  coloring: ColoringTemplateId;
  trace: string;
  prompt: string;
  games: ActivityGameId[];
  targetCount?: number;
} {
  const t = ch.title;
  const id = ch.id;
  if (id.includes('u1-c1') || t.includes('പറവ')) {
    return {
      scene: 'birds_fly',
      palette: 'sky',
      coloring: 'butterfly',
      trace: 'പ റ വ',
      prompt: '‘പ റ വ’ എന്ന് വരച്ച് പഠിക്കൂ. നീലാകാശത്ത് പറക്കുന്ന രണ്ട് പക്ഷികളെ വരയ്ക്കാം!',
      games: ['aksharamala_ml', 'sort_baskets', 'shadow_match'],
    };
  }
  if (t.includes('മുട്ട')) {
    return {
      scene: 'nest_tree',
      palette: 'sunshine',
      coloring: 'balloon',
      trace: 'മു ട്ട',
      prompt: 'ഒരു കൂട്ടിൽ കിടക്കുന്ന 3 ചെറിയ മുട്ടകളും പക്ഷിക്കൂടും വരയ്ക്കൂ.',
      games: ['aksharamala_ml', 'shape_builder', 'count_tenframe'],
      targetCount: 3,
    };
  }
  if (t.includes('പൂവ്') || t.includes('നിറം')) {
    return {
      scene: 'flower_bloom',
      palette: 'coral',
      coloring: 'flower',
      trace: 'പൂ വ്',
      prompt: 'മനോഹരമായ ഒരു പൂവും അഞ്ച് വർണ്ണദളങ്ങളും വരച്ച് നിറം നൽകൂ!',
      games: ['aksharamala_ml', 'pattern_seq', 'memory_match'],
    };
  }
  if (t.includes('പട്ടം') || t.includes('മാനത്ത്')) {
    return {
      scene: 'kite_sky',
      palette: 'sky',
      coloring: 'kite',
      trace: 'പ ട്ടം',
      prompt: 'ആകാശത്ത് പറക്കുന്ന വാലുള്ള ഒരു കളർ പട്ടം വരയ്ക്കാം!',
      games: ['aksharamala_ml', 'shape_builder', 'left_right_path'],
    };
  }
  if (t.includes('ആർപ്പോ') || t.includes('കളി')) {
    return {
      scene: 'boat_festival',
      palette: 'ocean',
      coloring: 'boat',
      trace: 'വ ള്ളം',
      prompt: 'ഓണാഘോഷത്തിന്റെ ഒരു മനോഹര വള്ളം പുഴയിൽ തുഴയുന്നത് വരയ്ക്കൂ!',
      games: ['aksharamala_ml', 'order_sequence', 'pattern_seq'],
    };
  }
  if (t.includes('കളിപ്പാട്ട')) {
    return {
      scene: 'toy_shop',
      palette: 'sunshine',
      coloring: 'robot',
      trace: 'ക ളി',
      prompt: 'നിങ്ങളുടെ ഇഷ്ടപ്പെട്ട കളിപ്പാട്ടം (പന്ത്, കാർ, അല്ലെങ്കിൽ റോബോട്ട്) വരയ്ക്കൂ!',
      games: ['aksharamala_ml', 'sort_baskets', 'memory_match'],
    };
  }
  if (t.includes('പിറന്നാൾ') || t.includes('സമ്മാന')) {
    return {
      scene: 'birthday',
      palette: 'coral',
      coloring: 'balloon',
      trace: 'കേ ക്',
      prompt: 'മെഴുകുതിരി കത്തിച്ച പിറന്നാൾ കേക്കും സമ്മാനപ്പെട്ടിയിലൂടെ റിബണും വരയ്ക്കൂ!',
      games: ['aksharamala_ml', 'count_tenframe', 'pattern_seq'],
      targetCount: 5,
    };
  }
  if (t.includes('വിരലടയാള') || t.includes('വരച്ചു')) {
    return {
      scene: 'colours_rainbow',
      palette: 'indigo',
      coloring: 'butterfly',
      trace: 'അ ആ ഇ',
      prompt: 'നിങ്ങളുടെ വിരലടയാളം പോലെ വർണ്ണവൃത്തങ്ങൾ കൊണ്ട് ഒരു പൂമ്പാറ്റയെ നിർമ്മിക്കാം!',
      games: ['aksharamala_ml', 'pattern_seq', 'shape_builder'],
    };
  }
  if (t.includes('മണ്ണിലും') || t.includes('കൂടു') || t.includes('കൂട്')) {
    return {
      scene: 'nest_tree',
      palette: 'meadow',
      coloring: 'house',
      trace: 'മ രം',
      prompt: 'പച്ച ഇലകളുള്ള ഒരു വലിയ മരവും ശിഖരത്തിൽ ഒരു പക്ഷിക്കൂടും വരയ്ക്കൂ!',
      games: ['aksharamala_ml', 'sort_baskets', 'shadow_match'],
    };
  }
  if (t.includes('പാലപ്പം') || t.includes('കാക്ക') || t.includes('സദ്യ') || t.includes('പാവയ്ക്ക') || t.includes('വട')) {
    return {
      scene: 'kitchen_feast',
      palette: 'sunshine',
      coloring: 'mango',
      trace: 'അ പ്പം',
      prompt: 'ഒരു വാഴയിലയിൽ രുചിയുള്ള പാലപ്പവും പഴവും സദ്യ വിഭവങ്ങളും വരയ്ക്കാം!',
      games: ['aksharamala_ml', 'sort_baskets', 'memory_match'],
    };
  }
  if (t.includes('മഴ') || t.includes('പെയ്')) {
    return {
      scene: 'rain_team',
      palette: 'ocean',
      coloring: 'boat',
      trace: 'മ ഴ',
      prompt: 'കാർമേഘത്തിൽ നിന്ന് പെയ്യുന്ന മഴത്തുള്ളികളും ഒരു കടലാസ് തോണിയും വരയ്ക്കൂ!',
      games: ['aksharamala_ml', 'order_sequence', 'pattern_seq'],
    };
  }
  if (t.includes('ആമ')) {
    return {
      scene: 'turtle_pond',
      palette: 'meadow',
      coloring: 'fish',
      trace: 'ആ മ',
      prompt: 'കുളക്കരയിലൂടെ സാവധാനം നടക്കുന്ന ഒരു കുഞ്ഞൻ ആമയെ വരയ്ക്കാം!',
      games: ['aksharamala_ml', 'shadow_match', 'shape_builder'],
    };
  }
  if (t.includes('സ്വാദ്') || t.includes('വാഴ') || t.includes('പഴങ്ങൾ')) {
    return {
      scene: 'fruit_basket',
      palette: 'sunshine',
      coloring: 'mango',
      trace: 'പ ഴം',
      prompt: 'മധുരമുള്ള മാമ്പഴവും വാഴപ്പഴവും നിറച്ച ഒരു പഴക്കൂട വരച്ച് നിറം നൽകൂ!',
      games: ['aksharamala_ml', 'sort_baskets', 'count_tenframe'],
      targetCount: 6,
    };
  }
  if (t.includes('പൂച്ച')) {
    return {
      scene: 'cat_play',
      palette: 'coral',
      coloring: 'cat',
      trace: 'പൂ ച്ച',
      prompt: '‘പൂച്ച’ എന്ന് എഴുതി ഒരു കുഞ്ഞു പൂച്ചക്കുട്ടിയെ വരയ്ക്കാം!',
      games: ['aksharamala_ml', 'shadow_match', 'memory_match'],
    };
  }
  if (t.includes('പൂമ്പാറ്റ')) {
    return {
      scene: 'butterfly_garden',
      palette: 'meadow',
      coloring: 'butterfly',
      trace: 'പൂ മ്പാ റ്റ',
      prompt: 'ചിറകിൽ വർണ്ണപ്പൊട്ടുകളുള്ള ഒരു പൂമ്പാറ്റയെ പൂവിനു മുകളിൽ വരയ്ക്കൂ!',
      games: ['aksharamala_ml', 'pattern_seq', 'count_tenframe'],
      targetCount: 8,
    };
  }
  if (t.includes('അക്ഷരമാല')) {
    return {
      scene: 'malayalam_letters',
      palette: 'indigo',
      coloring: 'kite',
      trace: 'അ ആ ഇ ഈ',
      prompt: 'സ്വരാക്ഷരങ്ങൾ അ, ആ, ഇ, ഈ വൃത്തിയായി വരച്ച് ഉച്ചരിക്കൂ!',
      games: ['aksharamala_ml', 'order_sequence', 'memory_match'],
    };
  }
  if (t.includes('വീട്') || t.includes('കേക്')) {
    return {
      scene: 'house_square',
      palette: 'coral',
      coloring: 'house',
      trace: 'വീ ട്',
      prompt: 'ജനലും വാതിലും പൂന്തോട്ടവുമുള്ള ഒരു സ്വപ്ന വീട് വരയ്ക്കാം!',
      games: ['shape_builder', 'aksharamala_ml', 'memory_match'],
    };
  }
  if (t.includes('പച്ചക്കറി')) {
    return {
      scene: 'veggie_boat',
      palette: 'meadow',
      coloring: 'boat',
      trace: 'തോ ണി',
      prompt: 'കാരറ്റും തക്കാളിയും നിറച്ച ഒരു പച്ചക്കറിത്തോണി വരയ്ക്കൂ!',
      games: ['sort_baskets', 'aksharamala_ml', 'count_tenframe'],
      targetCount: 6,
    };
  }
  if (t.includes('വണ്ടി') || t.includes('വിമാന')) {
    return {
      scene: 'vehicle_bus',
      palette: 'sky',
      coloring: 'kite',
      trace: 'വ ണ്ടി',
      prompt: 'ചക്രങ്ങളുള്ള ഒരു പോം പോം വണ്ടിയോ പറക്കുന്ന തുമ്പിവിമാനമോ വരയ്ക്കാം!',
      games: ['aksharamala_ml', 'left_right_path', 'shadow_match'],
    };
  }
  if (t.includes('പൂത്തിരി') || t.includes('അദ്ഭുത')) {
    return {
      scene: 'sparkler_night',
      palette: 'indigo',
      coloring: 'flower',
      trace: 'പൂ ത്തി രി',
      prompt: 'രാത്രി ആകാശത്ത് തിളങ്ങുന്ന വർണ്ണനക്ഷത്രങ്ങളും പൂത്തിരിയും വരയ്ക്കൂ!',
      games: ['aksharamala_ml', 'pattern_seq', 'count_tenframe'],
      targetCount: 7,
    };
  }
  if (t.includes('ബലൂൺ')) {
    return {
      scene: 'balloon_fest',
      palette: 'coral',
      coloring: 'balloon',
      trace: 'ബ ലൂ ൺ',
      prompt: 'ആകാശത്ത് പറക്കുന്ന 6 വർണ്ണബലൂണുകൾ വരച്ച് എണ്ണം കുറിക്കൂ!',
      games: ['aksharamala_ml', 'count_tenframe', 'pattern_seq'],
      targetCount: 6,
    };
  }
  return {
    scene: 'kids_park',
    palette: 'meadow',
    coloring: 'flower',
    trace: 'അ ആ ഇ ക',
    prompt: `‘${ch.title}’ പാഠത്തിൽ നിന്ന് ഇഷ്ടമുള്ള ഒരു ചിത്രം വരച്ച് നിറം നൽകൂ!`,
    games: ['aksharamala_ml', 'memory_match', 'order_sequence'],
  };
}

function buildSortSpec(ch: CanonicalChapter, scene: ChapterSceneKey): SortGroupSpec {
  if (ch.subjectId === 'c1-math' || scene === 'shapes' || scene === 'bar_chart') {
    return {
      title: 'Sort: Round vs Corners',
      groupA: { label: 'Round / Curved', color: '#0284C7', hint: 'No sharp corners' },
      groupB: { label: 'Straight Corners', color: '#4F46E5', hint: 'Has flat sides' },
      items: [
        { id: 'ball', label: 'Circle', subLabel: 'വൃത്തം', group: 'a', icon: '●', color: '#0EA5E9' },
        { id: 'tri', label: 'Triangle', subLabel: 'ത്രികോണം', group: 'b', icon: '▲', color: '#6366F1' },
        { id: 'oval', label: 'Oval Egg', subLabel: 'മുട്ട', group: 'a', icon: '⬭', color: '#06B6D4' },
        { id: 'sq', label: 'Square', subLabel: 'സമചതുരം', group: 'b', icon: '■', color: '#8B5CF6' },
        { id: 'coin', label: 'Coin ₹5', subLabel: 'നാണയം', group: 'a', icon: '◉', color: '#F59E0B' },
        { id: 'rect', label: 'Door', subLabel: 'വാതിൽ', group: 'b', icon: '▬', color: '#EC4899' },
      ],
    };
  }
  if (ch.subjectId === 'c1-arabic') {
    return {
      title: 'صنّف: حَيَوَان أَمْ فَاكِهَة؟ (Animals vs Nature)',
      groupA: { label: 'حَيَوَان (Animals)', color: '#EA580C', hint: 'Living friends' },
      groupB: { label: 'نَبَات / بَيْت (Nature & Things)', color: '#16A34A', hint: 'Flowers & objects' },
      items: [
        { id: 'ar-cat', label: 'قِطّ', subLabel: 'Cat', group: 'a', icon: '🐱', color: '#F97316' },
        { id: 'ar-flw', label: 'زَهْرَة', subLabel: 'Flower', group: 'b', icon: '🌸', color: '#EC4899' },
        { id: 'ar-fsh', label: 'سَمَك', subLabel: 'Fish', group: 'a', icon: '🐟', color: '#0EA5E9' },
        { id: 'ar-bk', label: 'كِتَاب', subLabel: 'Book', group: 'b', icon: '📘', color: '#6366F1' },
        { id: 'ar-bee', label: 'نَحْلَة', subLabel: 'Bee', group: 'a', icon: '🐝', color: '#EAB308' },
        { id: 'ar-hm', label: 'بَيْت', subLabel: 'Home', group: 'b', icon: '🏠', color: '#10B981' },
      ],
    };
  }
  if (ch.subjectId === 'c1-malayalam' || scene === 'fruit_basket' || scene === 'veggie_boat' || scene === 'kitchen_feast') {
    return {
      title: 'തരംതിരിക്കാം: പഴങ്ങൾ vs പച്ചക്കറികൾ',
      groupA: { label: 'പഴങ്ങൾ (Fruits)', color: '#E11D48', hint: 'Sweet treats' },
      groupB: { label: 'പച്ചക്കറികൾ (Veggies)', color: '#16A34A', hint: 'Healthy curry' },
      items: [
        { id: 'ml-mng', label: 'മാമ്പഴം', subLabel: 'Mango', group: 'a', icon: '🥭', color: '#F59E0B' },
        { id: 'ml-crt', label: 'കാരറ്റ്', subLabel: 'Carrot', group: 'b', icon: '🥕', color: '#EA580C' },
        { id: 'ml-ban', label: 'വാഴപ്പഴം', subLabel: 'Banana', group: 'a', icon: '🍌', color: '#EAB308' },
        { id: 'ml-tom', label: 'തക്കാളി', subLabel: 'Tomato', group: 'b', icon: '🍅', color: '#DC2626' },
        { id: 'ml-app', label: 'ആപ്പിൾ', subLabel: 'Apple', group: 'a', icon: '🍎', color: '#EF4444' },
        { id: 'ml-pea', label: 'പയർ', subLabel: 'Peas', group: 'b', icon: '🫛', color: '#22C55E' },
      ],
    };
  }
  if (scene === 'birds_fly') {
    return {
      title: 'Sort: Can Fly vs Walks on Ground',
      groupA: { label: 'Flies in Sky', color: '#0284C7', hint: 'Has wings!' },
      groupB: { label: 'Walks on Land', color: '#16A34A', hint: 'Uses legs!' },
      items: [
        { id: 'sp', label: 'Sparrow', subLabel: 'കുരുവി', group: 'a', icon: '🐦', color: '#0EA5E9' },
        { id: 'cat', label: 'Cat', subLabel: 'പൂച്ച', group: 'b', icon: '🐱', color: '#F97316' },
        { id: 'bf', label: 'Butterfly', subLabel: 'പൂമ്പാറ്റ', group: 'a', icon: '🦋', color: '#A855F7' },
        { id: 'el', label: 'Elephant', subLabel: 'ആന', group: 'b', icon: '🐘', color: '#64748B' },
        { id: 'bee', label: 'Honey Bee', subLabel: 'തേനീച്ച', group: 'a', icon: '🐝', color: '#EAB308' },
        { id: 'dog', label: 'Puppy', subLabel: 'നായ്ക്കുട്ടി', group: 'b', icon: '🐶', color: '#B45309' },
      ],
    };
  }
  if (ch.subjectId === 'c1-ict') {
    return {
      title: 'Sort: Computer Parts vs Drawing Tools',
      groupA: { label: 'Computer Parts', color: '#4F46E5', hint: 'Uses power' },
      groupB: { label: 'Classroom Tools', color: '#EA580C', hint: 'Hold in hand' },
      items: [
        { id: 'mon', label: 'Monitor', subLabel: 'മോണിറ്റർ', group: 'a', icon: '🖥', color: '#4F46E5' },
        { id: 'crn', label: 'Crayon', subLabel: 'ക്രയോൺ', group: 'b', icon: '🖍', color: '#E11D48' },
        { id: 'mse', label: 'Mouse', subLabel: 'മൗസ്', group: 'a', icon: '🖱', color: '#0284C7' },
        { id: 'pnc', label: 'Pencil', subLabel: 'പെൻസിൽ', group: 'b', icon: '✏', color: '#F59E0B' },
        { id: 'kbd', label: 'Keyboard', subLabel: 'കീബോർഡ്', group: 'a', icon: '⌨', color: '#0EA5E9' },
        { id: 'bk', label: 'Notebook', subLabel: 'നോട്ടുബുക്ക്', group: 'b', icon: '📒', color: '#10B981' },
      ],
    };
  }
  return {
    title: 'Sort: Big vs Small',
    groupA: { label: 'Big Things', color: '#4F46E5', hint: 'Tall or large' },
    groupB: { label: 'Small Things', color: '#0D9488', hint: 'Fits in hand' },
    items: [
      { id: 'bus', label: 'School Bus', subLabel: 'ബസ്', group: 'a', icon: '🚌', color: '#F59E0B' },
      { id: 'ant', label: 'Ant', subLabel: 'ഉറുമ്പ്', group: 'b', icon: '🐜', color: '#78350F' },
      { id: 'tr', label: 'Big Tree', subLabel: 'മരം', group: 'a', icon: '🌳', color: '#16A34A' },
      { id: 'fl', label: 'Flower', subLabel: 'പൂവ്', group: 'b', icon: '🌼', color: '#EAB308' },
      { id: 'el2', label: 'Elephant', subLabel: 'ആന', group: 'a', icon: '🐘', color: '#64748B' },
      { id: 'lf', label: 'Seed', subLabel: 'വിത്ത്', group: 'b', icon: '🌱', color: '#22C55E' },
    ],
  };
}

function buildSequenceSpec(ch: CanonicalChapter): SequenceSpec {
  if (ch.subjectId === 'c1-math') {
    const isLarge = ch.id.includes('vol2-b');
    const items = isLarge
      ? ['10', '12', '14', '16', '18', '20'].map((n, i) => ({
          id: `n-${n}`,
          label: n,
          subLabel: `Step ${i + 1}`,
          speech: n,
          color: ['#4F46E5', '#0284C7', '#0891B2', '#0D9488', '#16A34A', '#EA580C'][i],
        }))
      : ['1', '2', '3', '4', '5'].map((n, i) => ({
          id: `n-${n}`,
          label: n,
          subLabel: ['One', 'Two', 'Three', 'Four', 'Five'][i],
          speech: `${n}, ${['one', 'two', 'three', 'four', 'five'][i]}`,
          color: ['#4F46E5', '#0284C7', '#16A34A', '#F59E0B', '#E11D48'][i],
        }));
    return {
      title: isLarge ? 'Build the Even Number Train (10 → 20)' : 'Put Numbers in Order (1 → 5)',
      instruction: 'Tap the cards from smallest to biggest!',
      lang: 'en-IN',
      dir: 'ltr',
      items,
    };
  }
  if (ch.subjectId === 'c1-malayalam') {
    return {
      title: 'അക്ഷരമാല വരിയിൽ ക്രമീകരിക്കാം',
      instruction: 'അ മുതൽ ഊ വരെ ശരിയായ ക്രമത്തിൽ തൊടൂ!',
      lang: 'ml-IN',
      dir: 'ltr',
      items: [
        { id: 'ml-1', label: 'അ', subLabel: 'അമ്മ', speech: 'അ, അമ്മ', color: '#E11D48' },
        { id: 'ml-2', label: 'ആ', subLabel: 'ആന', speech: 'ആ, ആന', color: '#EA580C' },
        { id: 'ml-3', label: 'ഇ', subLabel: 'ഇല', speech: 'ഇ, ഇല', color: '#16A34A' },
        { id: 'ml-4', label: 'ഈ', subLabel: 'ഈച്ച', speech: 'ഈ, ഈച്ച', color: '#0284C7' },
        { id: 'ml-5', label: 'ഉ', subLabel: 'ഉറുമ്പ്', speech: 'ഉ, ഉറുമ്പ്', color: '#4F46E5' },
      ],
    };
  }
  if (ch.subjectId === 'c1-arabic') {
    return {
      title: 'رَتِّبِ الْحُرُوفَ (Order Arabic Letters)',
      instruction: 'اضغط على الحروف بالترتيب من أ إلى ج!',
      lang: 'ar-SA',
      dir: 'rtl',
      items: [
        { id: 'ar-1', label: 'أ', subLabel: 'أَسَد', speech: 'أَلِفْ، أَسَد', color: '#E11D48' },
        { id: 'ar-2', label: 'ب', subLabel: 'بَيْت', speech: 'بَاءْ، بَيْت', color: '#EA580C' },
        { id: 'ar-3', label: 'ت', subLabel: 'تُفَّاح', speech: 'تَاءْ، تُفَّاح', color: '#16A34A' },
        { id: 'ar-4', label: 'ث', subLabel: 'ثَعْلَب', speech: 'ثَاءْ، ثَعْلَب', color: '#0284C7' },
        { id: 'ar-5', label: 'ج', subLabel: 'جَمَل', speech: 'جِيمْ، جَمَل', color: '#4F46E5' },
      ],
    };
  }
  if (ch.subjectId === 'c1-ict') {
    return {
      title: 'Order the Drawing Steps',
      instruction: 'Tap the 4 steps to make a computer picture from start to finish!',
      lang: 'en-IN',
      dir: 'ltr',
      items: [
        { id: 'ic-1', label: '1. Switch On', subLabel: 'Power', speech: 'First, switch on the computer.', color: '#4F46E5' },
        { id: 'ic-2', label: '2. Open Paint', subLabel: 'Tool', speech: 'Second, open the drawing tool.', color: '#0284C7' },
        { id: 'ic-3', label: '3. Draw Shape', subLabel: 'Mouse', speech: 'Third, drag the mouse to draw.', color: '#16A34A' },
        { id: 'ic-4', label: '4. Colour It', subLabel: 'Palette', speech: 'Finally, pick bright colours and save!', color: '#EA580C' },
      ],
    };
  }
  return {
    title: 'Order the Alphabet Train (A → E)',
    instruction: 'Tap the letter cars in order from A to E!',
    lang: 'en-IN',
    dir: 'ltr',
    items: [
      { id: 'en-a', label: 'A', subLabel: 'Apple', speech: 'A is for Apple', color: '#E11D48' },
      { id: 'en-b', label: 'B', subLabel: 'Bus', speech: 'B is for Bus', color: '#EA580C' },
      { id: 'en-c', label: 'C', subLabel: 'Cat', speech: 'C is for Cat', color: '#EAB308' },
      { id: 'en-d', label: 'D', subLabel: 'Duck', speech: 'D is for Duck', color: '#16A34A' },
      { id: 'en-e', label: 'E', subLabel: 'Elephant', speech: 'E is for Elephant', color: '#4F46E5' },
    ],
  };
}

const SHADOW_PRESETS: Record<Class1SubjectCode, { id: string; label: string; shape: string; color: string }[]> = {
  'c1-math': [
    { id: 'circle', label: 'Circle', shape: 'circle', color: '#0284C7' },
    { id: 'triangle', label: 'Triangle', shape: 'triangle', color: '#EA580C' },
    { id: 'square', label: 'Square', shape: 'square', color: '#4F46E5' },
    { id: 'star', label: 'Star', shape: 'star', color: '#EAB308' },
  ],
  'c1-ict': [
    { id: 'house', label: 'House', shape: 'house', color: '#E11D48' },
    { id: 'tree', label: 'Tree', shape: 'tree', color: '#16A34A' },
    { id: 'star', label: 'Star', shape: 'star', color: '#EAB308' },
    { id: 'boat', label: 'Boat', shape: 'boat', color: '#0284C7' },
  ],
  'c1-english': [
    { id: 'cat', label: 'Cat', shape: 'cat', color: '#EA580C' },
    { id: 'fish', label: 'Fish', shape: 'fish', color: '#0EA5E9' },
    { id: 'flower', label: 'Flower', shape: 'flower', color: '#EC4899' },
    { id: 'house', label: 'House', shape: 'house', color: '#4F46E5' },
  ],
  'c1-malayalam': [
    { id: 'fish', label: 'മീൻ (Fish)', shape: 'fish', color: '#0EA5E9' },
    { id: 'flower', label: 'പൂവ് (Flower)', shape: 'flower', color: '#EC4899' },
    { id: 'boat', label: 'തോണി (Boat)', shape: 'boat', color: '#0D9488' },
    { id: 'tree', label: 'മരം (Tree)', shape: 'tree', color: '#16A34A' },
  ],
  'c1-arabic': [
    { id: 'cat', label: 'قِطّ (Cat)', shape: 'cat', color: '#EA580C' },
    { id: 'fish', label: 'سَمَك (Fish)', shape: 'fish', color: '#0EA5E9' },
    { id: 'house', label: 'بَيْت (Home)', shape: 'house', color: '#4F46E5' },
    { id: 'star', label: 'نَجْم (Star)', shape: 'star', color: '#EAB308' },
  ],
};

const SUBJECT_BADGE: Record<Class1SubjectCode, string> = {
  'c1-math': 'Math Visual Story Lab',
  'c1-english': 'English Illustrated Story',
  'c1-malayalam': 'മലയാളം ചിത്രപാഠം',
  'c1-arabic': 'العربية · درس مصور',
  'c1-ict': 'Kalipetti Creative Studio',
};

export function getChapterVisualBlueprint(chapter: CanonicalChapter): ChapterVisualBlueprint {
  const exact = EXACT_CHAPTER_MAP[chapter.id];
  const resolved =
    exact ||
    (chapter.subjectId === 'c1-malayalam'
      ? resolveMalayalamBlueprint(chapter)
      : {
          scene: 'kids_park' as ChapterSceneKey,
          palette: 'sky' as keyof typeof PALETTES,
          coloring: 'flower' as ColoringTemplateId,
          trace: chapter.title.slice(0, 8),
          prompt: `Draw your favourite picture from "${chapter.title}" and colour it brightly!`,
          games:
            chapter.subjectId === 'c1-arabic'
              ? (['arabic_letters', 'memory_match', 'sort_baskets'] as ActivityGameId[])
              : chapter.subjectId === 'c1-ict'
                ? (['ict_explorer', 'shape_builder', 'shadow_match'] as ActivityGameId[])
                : (['phonics_en', 'memory_match', 'sort_baskets'] as ActivityGameId[]),
        });

  const palette = PALETTES[resolved.palette] || PALETTES.sky;

  const callouts: SceneCallout[] = chapter.vocabulary.slice(0, 4).map((v, idx) => ({
    id: `${chapter.id}-cal-${idx}`,
    label: v.term,
    subLabel: v.meaning,
    speech: `${v.term}. ${v.meaning}`,
    lang: chapter.languageCode,
  }));

  if (callouts.length < 2) {
    chapter.coreConcepts.slice(0, 3).forEach((c, idx) => {
      if (callouts.length < 4) {
        callouts.push({
          id: `${chapter.id}-cc-${idx}`,
          label: c,
          speech: c,
          lang: chapter.languageCode,
        });
      }
    });
  }

  const enrichedGames: ActivityGameId[] = [...resolved.games];
  const bonusPool: Record<Class1SubjectCode, ActivityGameId[]> = {
    'c1-math': ['balloon_pop_math', 'fruit_shop_cashier', 'shape_detective', 'number_trace_count', 'addition_story', 'abacus_tens', 'skip_count_hop'],
    'c1-english': ['weather_dress', 'animal_sounds', 'opposite_pairs', 'body_parts_tap', 'syllable_rhyme', 'traffic_safety', 'music_xylophone'],
    'c1-malayalam': ['ml_word_builder', 'animal_sounds', 'body_parts_tap', 'weather_dress', 'music_xylophone', 'colour_mixing', 'memory_pairs'],
    'c1-arabic': ['ar_word_joiner', 'body_parts_tap', 'opposite_pairs', 'weather_dress', 'number_trace_count', 'colour_mixing', 'memory_pairs'],
    'c1-ict': ['number_trace_count', 'shape_detective', 'traffic_safety', 'music_xylophone', 'colour_mixing', 'balloon_pop_math', 'listen_tap'],
  };
  const pool = bonusPool[chapter.subjectId];
  const seed = chapter.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  for (let i = 0; i < pool.length && enrichedGames.length < 5; i++) {
    const bg = pool[(seed + i) % pool.length];
    if (!enrichedGames.includes(bg)) enrichedGames.push(bg);
  }

  return {
    chapterId: chapter.id,
    sceneKey: resolved.scene,
    palette,
    badgeLabel: SUBJECT_BADGE[chapter.subjectId],
    drawingPrompt: resolved.prompt,
    traceText: resolved.trace,
    coloringTemplate: resolved.coloring,
    recommendedMiniGames: enrichedGames,
    targetCount: resolved.targetCount ?? 6,
    mathMode: resolved.mathMode ?? 'count',
    visualCallouts: callouts,
    sortSpec: buildSortSpec(chapter, resolved.scene),
    sequenceSpec: buildSequenceSpec(chapter),
    shadowTargets: SHADOW_PRESETS[chapter.subjectId],
  };
}
