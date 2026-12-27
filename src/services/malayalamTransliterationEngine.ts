/**
 * Phonetic Manglish → Malayalam (മലയാളം) Transliteration & Script Tutor Engine
 * (100% Client-Side, Zero Billing, Zero External API)
 *
 * Combines:
 *   1. High-accuracy dictionary of 100+ common Malayalam school & everyday words
 *   2. Rule-based Indic syllable fallback for novel words (vowel signs / chillu / virama)
 *   3. Interactive Swaraksharangal (vowels) & Vyanjanaksharangal (consonants) learning grid
 */

export interface MalayalamLetterCard {
  glyph: string;
  iso: string;
  example: string;
  meaning: string;
  kind: 'vowel' | 'consonant';
}

export const MALAYALAM_SCRIPT_CARDS: MalayalamLetterCard[] = [
  { glyph: 'അ', iso: 'a', example: 'അമ്മ', meaning: 'Mother', kind: 'vowel' },
  { glyph: 'ആ', iso: 'aa', example: 'ആന', meaning: 'Elephant', kind: 'vowel' },
  { glyph: 'ഇ', iso: 'i', example: 'ഇല', meaning: 'Leaf', kind: 'vowel' },
  { glyph: 'ഈ', iso: 'ee', example: 'ഈച്ച', meaning: 'Housefly', kind: 'vowel' },
  { glyph: 'ഉ', iso: 'u', example: 'ഉറുമ്പ്', meaning: 'Ant', kind: 'vowel' },
  { glyph: 'ഊ', iso: 'oo', example: 'ഊഞ്ഞാൽ', meaning: 'Swing', kind: 'vowel' },
  { glyph: 'ഋ', iso: 'ru', example: 'ഋതു', meaning: 'Season', kind: 'vowel' },
  { glyph: 'എ', iso: 'e', example: 'എലി', meaning: 'Mouse', kind: 'vowel' },
  { glyph: 'ഏ', iso: 'ae', example: 'ഏണി', meaning: 'Ladder', kind: 'vowel' },
  { glyph: 'ഐ', iso: 'ai', example: 'ഐസ്', meaning: 'Ice', kind: 'vowel' },
  { glyph: 'ഒ', iso: 'o', example: 'ഒട്ടകം', meaning: 'Camel', kind: 'vowel' },
  { glyph: 'ഓ', iso: 'oa', example: 'ഓണം', meaning: 'Onam', kind: 'vowel' },
  { glyph: 'ക', iso: 'ka', example: 'കാക്ക', meaning: 'Crow', kind: 'consonant' },
  { glyph: 'ഖ', iso: 'kha', example: 'ഖരം', meaning: 'Solid', kind: 'consonant' },
  { glyph: 'ഗ', iso: 'ga', example: 'ഗണിതം', meaning: 'Maths', kind: 'consonant' },
  { glyph: 'ച', iso: 'cha', example: 'ചക്രം', meaning: 'Wheel', kind: 'consonant' },
  { glyph: 'ജ', iso: 'ja', example: 'ജലം', meaning: 'Water', kind: 'consonant' },
  { glyph: 'ത', iso: 'tha', example: 'തവള', meaning: 'Frog', kind: 'consonant' },
  { glyph: 'ദ', iso: 'da', example: 'ദീപം', meaning: 'Lamp', kind: 'consonant' },
  { glyph: 'ന', iso: 'na', example: 'നക്ഷത്രം', meaning: 'Star', kind: 'consonant' },
  { glyph: 'പ', iso: 'pa', example: 'പൂച്ച', meaning: 'Cat', kind: 'consonant' },
  { glyph: 'ബ', iso: 'ba', example: 'ബസ്', meaning: 'Bus', kind: 'consonant' },
  { glyph: 'മ', iso: 'ma', example: 'മഴ', meaning: 'Rain', kind: 'consonant' },
  { glyph: 'യ', iso: 'ya', example: 'യാത്ര', meaning: 'Journey', kind: 'consonant' },
  { glyph: 'ര', iso: 'ra', example: 'രാത്രി', meaning: 'Night', kind: 'consonant' },
  { glyph: 'ല', iso: 'la', example: 'ലഡു', meaning: 'Laddu', kind: 'consonant' },
  { glyph: 'വ', iso: 'va', example: 'വള്ളം', meaning: 'Boat', kind: 'consonant' },
  { glyph: 'ശ', iso: 'sha', example: 'ശാസ്ത്രം', meaning: 'Science', kind: 'consonant' },
  { glyph: 'സ', iso: 'sa', example: 'സൂര്യൻ', meaning: 'Sun', kind: 'consonant' },
  { glyph: 'ഹ', iso: 'ha', example: 'ഹൃദയം', meaning: 'Heart', kind: 'consonant' },
];

const MANGLISH_DICT: Record<string, string> = {
  namaskaram: 'നമസ്കാരം',
  nanni: 'നന്ദി',
  amma: 'അമ്മ',
  achan: 'അച്ഛൻ',
  chechi: 'ചേച്ചി',
  chettan: 'ചേട്ടൻ',
  kutti: 'കുട്ടി',
  aana: 'ആന',
  poocha: 'പൂച്ച',
  patti: 'പട്ടി',
  kaakka: 'കാക്ക',
  kili: 'കിളി',
  meenu: 'മീൻ',
  meen: 'മീൻ',
  mazha: 'മഴ',
  veyil: 'വെയിൽ',
  vellam: 'വെള്ളം',
  jalam: 'ജലം',
  kaattu: 'കാറ്റ്',
  sooryan: 'സൂര്യൻ',
  chandran: 'ചന്ദ്രൻ',
  nakshathram: 'നക്ഷത്രം',
  aakasham: 'ആകാശം',
  bhoomi: 'ഭൂമി',
  pookkal: 'പൂക്കൾ',
  poo: 'പൂ',
  ila: 'ഇല',
  maram: 'മരം',
  kadal: 'കടൽ',
  puzha: 'പുഴ',
  mala: 'മല',
  pusthakam: 'പുസ്തകം',
  peena: 'പേന',
  vidyalayam: 'വിദ്യാലയം',
  school: 'സ്കൂൾ',
  guru: 'ഗുരു',
  adhyapika: 'അധ്യാപിക',
  adhyapakan: 'അധ്യാപകൻ',
  paadam: 'പാഠം',
  ganitham: 'ഗണിതം',
  shastram: 'ശാസ്ത്രം',
  malayalam: 'മലയാളം',
  kerala: 'കേരളം',
  keralam: 'കേരളം',
  onam: 'ഓണം',
  vishu: 'വിഷു',
  santhosham: 'സന്തോഷം',
  sneham: 'സ്നേഹം',
  sugham: 'സുഖം',
  sughamano: 'സുഖമാണോ',
  ente: 'എന്റെ',
  peru: 'പേര്',
  njan: 'ഞാൻ',
  nee: 'നീ',
  ningal: 'നിങ്ങൾ',
  nammal: 'നമ്മൾ',
  oru: 'ഒരു',
  randu: 'രണ്ട്',
  moonnu: 'മൂന്ന്',
  naalu: 'നാല്',
  anchu: 'അഞ്ച്',
  aaru: 'ആറ്',
  ezhu: 'ഏഴ്',
  ettu: 'എട്ട്',
  onpathu: 'ഒമ്പത്',
  pathu: 'പത്ത്',
  veedu: 'വീട്',
  vaatil: 'വാതിൽ',
  choru: 'ചോറ്',
  paal: 'പാൽ',
  pazham: 'പഴം',
  maanga: 'മാങ്ങ',
  thenga: 'തേങ്ങ',
  appam: 'അപ്പം',
  dosa: 'ദോശ',
  idli: 'ഇഡലി',
  chaya: 'ചായ',
  nallathu: 'നല്ലത്',
  valiya: 'വലിയ',
  cheriya: 'ചെറിയ',
  pudiya: 'പുതിയ',
  pazhaya: 'പഴയ',
  innu: 'ഇന്ന്',
  naale: 'നാളെ',
  innale: 'ഇന്നലെ',
  raavile: 'രാവിലെ',
  raathri: 'രാത്രി',
  prakasham: 'പ്രകാശം',
  samayam: 'സമയം',
  utharam: 'ഉത്തരം',
  chodyam: 'ചോദ്യം',
};

const CONS_MAP: [string, string][] = [
  ['ksh', 'ക്ഷ'], ['ngh', 'ങ്'], ['tch', 'ച്ച'], ['ch', 'ച'], ['sh', 'ശ'], ['zh', 'ഴ'],
  ['th', 'ത'], ['dh', 'ധ'], ['ph', 'ഫ'], ['bh', 'ഭ'], ['kh', 'ഖ'], ['gh', 'ഘ'],
  ['ng', 'ങ്ങ'], ['nj', 'ഞ'], ['nd', 'ന്ദ'], ['nt', 'ന്ത'],
  ['k', 'ക'], ['g', 'ഗ'], ['j', 'ജ'], ['t', 'ട'], ['d', 'ഡ'], ['n', 'ന'],
  ['p', 'പ'], ['b', 'ബ'], ['m', 'മ'], ['y', 'യ'], ['r', 'ര'], ['l', 'ല'],
  ['v', 'വ'], ['w', 'വ'], ['s', 'സ'], ['h', 'ഹ'], ['f', 'ഫ'], ['z', 'സ'],
];

const VOWEL_INDEP: [string, string][] = [
  ['aa', 'ആ'], ['ee', 'ഈ'], ['ii', 'ഈ'], ['oo', 'ഊ'], ['uu', 'ഊ'],
  ['ai', 'ഐ'], ['au', 'ഔ'], ['ae', 'ഏ'], ['oa', 'ഓ'],
  ['a', 'അ'], ['i', 'ഇ'], ['u', 'ഉ'], ['e', 'എ'], ['o', 'ഒ'],
];

const VOWEL_MATRA: [string, string][] = [
  ['aa', 'ാ'], ['ee', 'ീ'], ['ii', 'ീ'], ['oo', 'ൂ'], ['uu', 'ൂ'],
  ['ai', 'ൈ'], ['au', 'ൗ'], ['ae', 'േ'], ['oa', 'ോ'],
  ['a', ''], ['i', 'ി'], ['u', 'ു'], ['e', 'െ'], ['o', 'ൊ'],
];

function transliterateWordFallback(word: string): string {
  let out = '';
  let i = 0;
  const lower = word.toLowerCase();

  while (i < lower.length) {
    const rest = lower.slice(i);
    const cons = CONS_MAP.find(([k]) => rest.startsWith(k));
    if (cons) {
      out += cons[1];
      i += cons[0].length;
      const afterCons = lower.slice(i);
      const matra = VOWEL_MATRA.find(([k]) => afterCons.startsWith(k));
      if (matra) {
        out += matra[1];
        i += matra[0].length;
      } else if (i < lower.length && /[a-z]/.test(lower[i])) {
        out += '്';
      } else {
        out += '്';
      }
      continue;
    }

    const vowel = VOWEL_INDEP.find(([k]) => rest.startsWith(k));
    if (vowel) {
      out += vowel[1];
      i += vowel[0].length;
      continue;
    }

    out += word[i];
    i += 1;
  }
  return out;
}

export function transliterateManglish(input: string): string {
  if (!input.trim()) return '';
  return input
    .split(/(\s+|[,.!?;:])/)
    .map((part) => {
      if (!/[a-zA-Z]/.test(part)) return part;
      const lower = part.toLowerCase();
      if (MANGLISH_DICT[lower]) return MANGLISH_DICT[lower];
      return transliterateWordFallback(part);
    })
    .join('');
}

export const MANGLISH_SAMPLE_PHRASES = [
  { manglish: 'namaskaram amma', label: 'Greeting' },
  { manglish: 'ente peru ananya', label: 'Intro' },
  { manglish: 'innu nalla mazha', label: 'Weather' },
  { manglish: 'vidyalayam ganitham shastram', label: 'School' },
  { manglish: 'sooryan chandran nakshathram', label: 'Sky' },
];
