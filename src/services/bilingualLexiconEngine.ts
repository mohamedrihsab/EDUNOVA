/**
 * Unified Bilingual Indian English ↔ Malayalam ↔ Hindi Smart Dictionary Engine
 *
 * Indexes real curriculum vocabulary from:
 *   - SCERT Kerala Class 1–12 `CHAPTERS`
 *   - `CLASS1_MALAYALAM_BACKFILL` & `CLASS1_HINDI_BACKFILL`
 *   - KG Malayalam Vowels, Everyday Words & Greetings
 *   - Core Science/Math bilingual reference glossary
 *
 * Supports instant fuzzy search across English terms, meanings, Malayalam script,
 * Hindi script, and subject/grade filtering — zero external API calls required.
 */

import { CHAPTERS } from '../data/curriculum';
import {
  CLASS1_HINDI_BACKFILL,
  CLASS1_MALAYALAM_BACKFILL,
} from '../data/class1MultilingualLexicon';
import {
  KG_MALAYALAM_GREETINGS,
  KG_MALAYALAM_VOWELS,
  KG_MALAYALAM_WORDS,
} from '../data/kgCurriculum';

export interface LexiconEntry {
  id: string;
  english: string;
  meaning: string;
  malayalam: string;
  hindi?: string;
  phonetic?: string;
  category: string;
  gradeLabel: string;
  emoji?: string;
}

const CORE_STEM_ENTRIES: LexiconEntry[] = [
  { id: 'core-fraction', english: 'Fraction', meaning: 'A part of a whole divided into equal pieces.', malayalam: 'ഭിന്നസംഖ്യ', hindi: 'भिन्न', phonetic: 'bhinnasankhya', category: 'Mathematics', gradeLabel: 'Class 3–6' },
  { id: 'core-numerator', english: 'Numerator', meaning: 'The top number of a fraction showing parts taken.', malayalam: 'അംശം', hindi: 'अंश', phonetic: 'amsham', category: 'Mathematics', gradeLabel: 'Class 4–6' },
  { id: 'core-denominator', english: 'Denominator', meaning: 'The bottom number showing total equal parts.', malayalam: 'ഛേദം', hindi: 'हर', phonetic: 'chedam', category: 'Mathematics', gradeLabel: 'Class 4–6' },
  { id: 'core-area', english: 'Area', meaning: 'The flat space covered inside a shape.', malayalam: 'വിസ്തീർണ്ണം', hindi: 'क्षेत्रफल', phonetic: 'vistheernam', category: 'Mathematics', gradeLabel: 'Class 4–8' },
  { id: 'core-perimeter', english: 'Perimeter', meaning: 'The total distance around the boundary of a shape.', malayalam: 'ചുറ്റളവ്', hindi: 'परिमाप', phonetic: 'chuttalavu', category: 'Mathematics', gradeLabel: 'Class 4–8' },
  { id: 'core-photosynthesis', english: 'Photosynthesis', meaning: 'Process by which green plants make food using sunlight.', malayalam: 'പ്രകാശസംശ്ലേഷണം', hindi: 'प्रकाश संश्लेषण', phonetic: 'prakashasamshleshanam', category: 'Science', gradeLabel: 'Class 5–10' },
  { id: 'core-evaporation', english: 'Evaporation', meaning: 'Liquid water changing slowly into water vapour.', malayalam: 'ബാഷ്പീകരണം', hindi: 'वाष्पीकरण', phonetic: 'bashpeekaranam', category: 'Science', gradeLabel: 'Class 3–8' },
  { id: 'core-condensation', english: 'Condensation', meaning: 'Water vapour cooling into tiny liquid droplets.', malayalam: 'സാന്ദ്രീകരണം', hindi: 'संघनन', phonetic: 'saandreekaranam', category: 'Science', gradeLabel: 'Class 3–8' },
  { id: 'core-gravity', english: 'Gravity', meaning: 'The pulling force that draws objects toward Earth.', malayalam: 'ഗുരുത്വാകർഷണം', hindi: 'गुरुत्वाकर्षण', phonetic: 'guruthwaakarshanam', category: 'Science', gradeLabel: 'Class 5–12' },
  { id: 'core-ecosystem', english: 'Ecosystem', meaning: 'Living things and non-living surroundings interacting together.', malayalam: 'ആവാസവ്യവസ്ഥ', hindi: 'पारिस्थितिकी तंत्र', phonetic: 'aavaasavyavastha', category: 'Science', gradeLabel: 'Class 6–12' },
  { id: 'core-equation', english: 'Equation', meaning: 'A math statement showing two expressions are equal.', malayalam: 'സമവാക്യം', hindi: 'समीकरण', phonetic: 'samavaakyam', category: 'Mathematics', gradeLabel: 'Class 6–12' },
  { id: 'core-velocity', english: 'Velocity', meaning: 'Speed of an object in a definite direction.', malayalam: 'പ്രവേഗം', hindi: 'वेग', phonetic: 'pravegam', category: 'Science', gradeLabel: 'Class 8–12' },
  { id: 'core-democracy', english: 'Democracy', meaning: 'Government by the people, through elected representatives.', malayalam: 'ജനാധിപത്യം', hindi: 'लोकतंत्र', phonetic: 'janaadhipathyam', category: 'Social Studies', gradeLabel: 'Class 6–12' },
  { id: 'core-latitude', english: 'Latitude', meaning: 'Imaginary east-west lines measuring distance from the Equator.', malayalam: 'അക്ഷാംശം', hindi: 'अक्षांश', phonetic: 'akshaamsham', category: 'Social Studies', gradeLabel: 'Class 5–10' },
  { id: 'core-longitude', english: 'Longitude', meaning: 'Imaginary north-south lines connecting the poles.', malayalam: 'രേഖാംശം', hindi: 'देशांतर', phonetic: 'rekhaamsham', category: 'Social Studies', gradeLabel: 'Class 5–10' },
];

let cachedIndex: LexiconEntry[] | null = null;

function buildLexiconIndex(): LexiconEntry[] {
  if (cachedIndex) return cachedIndex;

  const map = new Map<string, LexiconEntry>();
  const addEntry = (entry: LexiconEntry) => {
    const key = entry.english.trim().toLowerCase();
    if (!key) return;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, entry);
      return;
    }
    // Enrich missing fields instead of dropping useful info
    if (!existing.malayalam && entry.malayalam) existing.malayalam = entry.malayalam;
    if (!existing.hindi && entry.hindi) existing.hindi = entry.hindi;
    if (!existing.phonetic && entry.phonetic) existing.phonetic = entry.phonetic;
    if (!existing.emoji && entry.emoji) existing.emoji = entry.emoji;
  };

  for (const e of CORE_STEM_ENTRIES) addEntry(e);

  for (const ch of CHAPTERS) {
    for (const v of ch.keyVocabulary || []) {
      const ml = v.malayalam || CLASS1_MALAYALAM_BACKFILL[v.term] || '';
      const hi = v.hindi || CLASS1_HINDI_BACKFILL[v.term];
      if (!ml && !v.meaning) continue;
      addEntry({
        id: `ch-${ch.id}-${v.term.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        english: v.term,
        meaning: v.meaning,
        malayalam: ml,
        hindi: hi,
        category: ch.subjectId === 'math' ? 'Mathematics' : ch.subjectId === 'science' ? 'Science' : ch.subjectId === 'social' ? 'Social Studies' : ch.subjectId === 'ict' ? 'ICT' : 'Language',
        gradeLabel: `Class ${ch.grade}`,
      });
    }
  }

  for (const [term, ml] of Object.entries(CLASS1_MALAYALAM_BACKFILL)) {
    addEntry({
      id: `ml-bf-${term.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      english: term,
      meaning: `SCERT Kerala core vocabulary term (${term}).`,
      malayalam: ml,
      hindi: CLASS1_HINDI_BACKFILL[term],
      category: 'SCERT Core',
      gradeLabel: 'Class 1',
    });
  }

  for (const v of KG_MALAYALAM_VOWELS) {
    addEntry({
      id: `kg-vowel-${v.letter}`,
      english: v.meaning,
      meaning: `Malayalam vowel ${v.letter} (${v.phonetic}) — example word.`,
      malayalam: `${v.letter} — ${v.word}`,
      phonetic: v.phonetic,
      category: 'Malayalam Basics',
      gradeLabel: 'KG',
      emoji: v.emoji,
    });
  }

  for (const w of KG_MALAYALAM_WORDS) {
    addEntry({
      id: `kg-mlw-${w.id}`,
      english: w.meaning || w.label,
      meaning: w.helper || `Everyday KG word (${w.group}).`,
      malayalam: w.label,
      phonetic: w.helper,
      category: 'Malayalam Basics',
      gradeLabel: 'KG',
      emoji: w.emoji,
    });
  }

  for (const g of KG_MALAYALAM_GREETINGS) {
    addEntry({
      id: `kg-gr-${g.id}`,
      english: g.meaning,
      meaning: `Polite Malayalam greeting (${g.helper}).`,
      malayalam: g.phrase,
      phonetic: g.helper,
      category: 'Greetings',
      gradeLabel: 'KG',
      emoji: g.emoji,
    });
  }

  cachedIndex = Array.from(map.values()).sort((a, b) => a.english.localeCompare(b.english));
  return cachedIndex;
}

export function getLexiconStats(): {
  total: number;
  withMalayalam: number;
  withHindi: number;
  categories: string[];
} {
  const all = buildLexiconIndex();
  const categories = Array.from(new Set(all.map((e) => e.category))).sort();
  return {
    total: all.length,
    withMalayalam: all.filter((e) => Boolean(e.malayalam)).length,
    withHindi: all.filter((e) => Boolean(e.hindi)).length,
    categories,
  };
}

export function searchLexicon(query: string, category = 'all', limit = 60): LexiconEntry[] {
  const all = buildLexiconIndex();
  const q = query.trim().toLowerCase();
  const filteredByCat = category === 'all' ? all : all.filter((e) => e.category === category);
  if (!q) return filteredByCat.slice(0, limit);

  const scored: { entry: LexiconEntry; score: number }[] = [];
  for (const entry of filteredByCat) {
    const en = entry.english.toLowerCase();
    const ml = entry.malayalam.toLowerCase();
    const hi = (entry.hindi || '').toLowerCase();
    const ph = (entry.phonetic || '').toLowerCase();
    const mg = entry.meaning.toLowerCase();

    let score = 0;
    if (en === q || ml === q || ph === q) score = 100;
    else if (en.startsWith(q) || ph.startsWith(q)) score = 75;
    else if (ml.includes(q) || hi.includes(q)) score = 65;
    else if (en.includes(q)) score = 50;
    else if (ph.includes(q)) score = 40;
    else if (mg.includes(q)) score = 20;

    if (score > 0) scored.push({ entry, score });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.entry.english.localeCompare(b.entry.english))
    .slice(0, limit)
    .map((s) => s.entry);
}
