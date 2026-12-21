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

export function selectPreferredIndianFemaleVoice(
  voices: SpeechSynthesisVoice[],
  preferredLang = 'en-IN',
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const lower = (s: string) => s.toLowerCase();

  // Priority 1: Exact locale female voice hints (Neerja, Veena, Heera, Priya, Aditi, Kavya, Lekha)
  const femaleHints = ['neerja', 'heera', 'veena', 'priya', 'aditi', 'kavya', 'lekha', 'female', 'woman', 'sangeeta', 'kalpana'];

  const byLang = voices.filter((v) => lower(v.lang).startsWith(lower(preferredLang).slice(0, 2)));
  const exactLocale = voices.filter((v) => lower(v.lang) === lower(preferredLang) || lower(v.lang).replace('_', '-') === lower(preferredLang));

  const exactFemale = exactLocale.find((v) => femaleHints.some((h) => lower(v.name).includes(h)));
  if (exactFemale) return exactFemale;
  if (exactLocale.length > 0) return exactLocale[0];

  const langFemale = byLang.find((v) => femaleHints.some((h) => lower(v.name).includes(h)));
  if (langFemale) return langFemale;

  const enIndian = voices.find((v) => lower(v.lang).includes('in') && lower(v.lang).includes('en'));
  if (enIndian) return enIndian;

  return voices.find((v) => lower(v.name).includes('female')) || voices[0];
}
