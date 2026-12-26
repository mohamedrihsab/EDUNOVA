/**
 * Converts mathematical notation and LaTeX fragments into natural spoken
 * Indian English so text-to-speech never reads raw backslashes aloud.
 */
export function normalizeForSpeech(text: string): string {
  const numberWords: Record<string, string> = {
    '1': 'one',
    '2': 'two',
    '3': 'three',
    '4': 'four',
    '5': 'five',
    '6': 'six',
    '7': 'seven',
    '8': 'eight',
    '9': 'nine',
    '10': 'ten',
    '12': 'twelve',
  };

  const denominatorWords: Record<string, string> = {
    '2': 'half',
    '3': 'third',
    '4': 'quarter',
    '5': 'fifth',
    '6': 'sixth',
    '8': 'eighth',
    '10': 'tenth',
    '12': 'twelfth',
  };

  return text
    .replace(/\\frac\{(\d+)\}\{(\d+)\}/g, (_m, n: string, d: string) => {
      const numWord = numberWords[n] || n;
      const denBase = denominatorWords[d] || `${d}th`;
      const denWord = n === '1' ? denBase : `${denBase}s`;
      return `${numWord} ${denWord}`;
    })
    .replace(/\b(\d+)\/(\d+)\b/g, (_m, n: string, d: string) => {
      if (d === '2' && n === '1') return 'one half';
      if (d === '4' && n === '1') return 'one quarter';
      if (d === '4' && n === '3') return 'three quarters';
      const denBase = denominatorWords[d];
      if (!denBase) return `${n} over ${d}`;
      return `${n} ${n === '1' ? denBase : `${denBase}s`}`;
    })
    .replace(/\\times|×/g, ' multiplied by ')
    .replace(/\\div|÷/g, ' divided by ')
    .replace(/\\sqrt\{([^}]+)\}|√(\d+)/g, (_m, a?: string, b?: string) => `the square root of ${a || b}`)
    .replace(/x\^2|x²/g, 'x squared')
    .replace(/=/g, ' equals ')
    .replace(/₹\s*(\d+(?:\.\d+)?)/g, '$1 rupees')
    .replace(/[\\{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const INDIAN_ENGLISH_NAME_HINTS = [
  'neerja',
  'heera',
  'veena',
  'priya',
  'aditi',
  'kavya',
  'lekha',
  'sangeeta',
  'kalpana',
  'kajal',
  'isha',
  'ananya',
  'swara',
  'shruti',
  'ravi',
  'prabhat',
  'rishi',
  'india',
  'indian',
];

const FEMALE_VOICE_HINTS = [
  'neerja',
  'heera',
  'veena',
  'priya',
  'aditi',
  'kavya',
  'lekha',
  'sangeeta',
  'kalpana',
  'kajal',
  'isha',
  'ananya',
  'swara',
  'shruti',
  'samantha',
  'karen',
  'moira',
  'serena',
  'tessa',
  'aria',
  'jenny',
  'sonia',
  'libby',
  'zira',
  'susan',
  'hazel',
  'emma',
  'google uk english female',
  'google us english',
  'female',
  'woman',
];

function normLang(lang: string): string {
  return lang.toLowerCase().replace(/_/g, '-').trim();
}

export function isIndianEnglishVoice(voice: Pick<SpeechSynthesisVoice, 'lang' | 'name'> | null | undefined): boolean {
  if (!voice) return false;
  const lang = normLang(voice.lang || '');
  const name = (voice.name || '').toLowerCase();
  if (lang === 'en-in' || lang.startsWith('en-in-')) return true;
  if (lang.startsWith('en') && INDIAN_ENGLISH_NAME_HINTS.some((h) => name.includes(h))) return true;
  return false;
}

export function selectPreferredIndianFemaleVoice(
  voices: SpeechSynthesisVoice[],
  preferredLang = 'en-IN',
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const lower = (s: string) => s.toLowerCase();
  const target = normLang(preferredLang);

  // For English: prefer authentic Indian English first, then silently pick the
  // warmest clear English voice so children always hear friendly audio.
  if (target.startsWith('en')) {
    const exactEnIn = voices.filter((v) => {
      const vl = normLang(v.lang || '');
      return vl === 'en-in' || vl.startsWith('en-in-');
    });
    const exactFemale = exactEnIn.find((v) => FEMALE_VOICE_HINTS.some((h) => lower(v.name).includes(h)));
    if (exactFemale) return exactFemale;
    if (exactEnIn.length > 0) return exactEnIn[0];

    const namedIndianEn = voices.filter((v) => isIndianEnglishVoice(v));
    const namedFemale = namedIndianEn.find((v) => FEMALE_VOICE_HINTS.some((h) => lower(v.name).includes(h)));
    if (namedFemale) return namedFemale;
    if (namedIndianEn.length > 0) return namedIndianEn[0];

    // Friendly UK English fallback (closest clear syllable cadence to Indian English)
    const enGb = voices.filter((v) => normLang(v.lang || '').startsWith('en-gb'));
    const gbFemale = enGb.find((v) => FEMALE_VOICE_HINTS.some((h) => lower(v.name).includes(h)));
    if (gbFemale) return gbFemale;
    if (enGb.length > 0) return enGb[0];

    // Warm natural US/AU/other English fallback
    const anyEn = voices.filter((v) => normLang(v.lang || '').startsWith('en'));
    const enFemale = anyEn.find((v) => FEMALE_VOICE_HINTS.some((h) => lower(v.name).includes(h)));
    if (enFemale) return enFemale;
    if (anyEn.length > 0) return anyEn[0];

    return voices[0];
  }

  // Priority 1: Exact locale female voice hints
  const targetPrefix = target.slice(0, 2);
  const exactLocale = voices.filter((v) => {
    const vl = normLang(v.lang || '');
    return vl === target || vl.startsWith(`${target}-`);
  });

  const exactFemale = exactLocale.find((v) => FEMALE_VOICE_HINTS.some((h) => lower(v.name).includes(h)));
  if (exactFemale) return exactFemale;
  if (exactLocale.length > 0) return exactLocale[0];

  const byLang = voices.filter((v) => normLang(v.lang || '').startsWith(targetPrefix));
  const langFemale = byLang.find((v) => FEMALE_VOICE_HINTS.some((h) => lower(v.name).includes(h)));
  if (langFemale) return langFemale;
  if (byLang.length > 0) return byLang[0];

  return null;
}
