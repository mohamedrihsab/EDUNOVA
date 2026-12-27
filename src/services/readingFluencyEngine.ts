/**
 * Free Pronunciation & Reading Fluency Engine (100% Client-Side, Zero Billing)
 *
 * Aligns a student's spoken transcript (from Web Speech API en-IN / ml-IN)
 * against the target sentence/rhyme using Dynamic Programming Levenshtein/LCS
 * word alignment to compute:
 *   - Exact word-by-word status: 'matched' | 'close' | 'missed' | 'extra'
 *   - Accuracy %, WPM (words per minute), and gentle coaching feedback (EN + ML)
 */

export type FluencyWordStatus = 'matched' | 'close' | 'missed' | 'extra';

export interface FluencyWordResult {
  word: string;
  spoken?: string;
  status: FluencyWordStatus;
}

export interface FluencyAnalysis {
  accuracyPct: number;
  matchedCount: number;
  closeCount: number;
  missedCount: number;
  totalTargetWords: number;
  wpm: number;
  wordResults: FluencyWordResult[];
  gradeLabel: 'Super Reader!' | 'Great Progress!' | 'Keep Practicing!' | 'Warm-Up Try';
  tipEn: string;
  tipMl: string;
}

function cleanWord(w: string): string {
  return w
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '')
    .trim();
}

function tokenize(text: string): string[] {
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => cleanWord(t).length > 0);
}

/** Character Levenshtein distance for detecting "almost right" pronunciation matches. */
export function charEditDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i += 1) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

function wordSimilarity(a: string, b: string): 'matched' | 'close' | 'none' {
  const ca = cleanWord(a);
  const cb = cleanWord(b);
  if (!ca || !cb) return 'none';
  if (ca === cb) return 'matched';
  const maxLen = Math.max(ca.length, cb.length);
  const dist = charEditDistance(ca, cb);
  if (maxLen >= 4 && dist <= 1) return 'close';
  if (maxLen >= 6 && dist <= 2) return 'close';
  if (ca.length >= 4 && cb.length >= 4 && (ca.startsWith(cb.slice(0, 4)) || cb.startsWith(ca.slice(0, 4)))) {
    return 'close';
  }
  return 'none';
}

export function analyzeReadingFluency(
  targetText: string,
  spokenText: string,
  elapsedSeconds: number,
): FluencyAnalysis {
  const target = tokenize(targetText);
  const spoken = tokenize(spokenText);

  if (target.length === 0) {
    return {
      accuracyPct: 0,
      matchedCount: 0,
      closeCount: 0,
      missedCount: 0,
      totalTargetWords: 0,
      wpm: 0,
      wordResults: [],
      gradeLabel: 'Warm-Up Try',
      tipEn: 'Pick a sentence or rhyme line to start reading aloud.',
      tipMl: 'വായന തുടങ്ങാൻ ഒരു വാക്യം തിരഞ്ഞെടുക്കുക.',
    };
  }

  const m = target.length;
  const n = spoken.length;
  // DP alignment table scoring matched = +2, close = +1, mismatch/gap = 0
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      const sim = wordSimilarity(target[i], spoken[j]);
      const matchScore = sim === 'matched' ? 2 : sim === 'close' ? 1 : -1;
      dp[i][j] = Math.max(
        dp[i + 1][j],
        dp[i][j + 1],
        dp[i + 1][j + 1] + matchScore,
      );
    }
  }

  const wordResults: FluencyWordResult[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    const sim = wordSimilarity(target[i], spoken[j]);
    const diagScore = sim === 'matched' ? 2 : sim === 'close' ? 1 : -1;
    if (sim !== 'none' && dp[i][j] === dp[i + 1][j + 1] + diagScore) {
      wordResults.push({
        word: target[i],
        spoken: spoken[j],
        status: sim === 'matched' ? 'matched' : 'close',
      });
      i += 1;
      j += 1;
    } else if (dp[i][j] === dp[i + 1][j]) {
      wordResults.push({ word: target[i], status: 'missed' });
      i += 1;
    } else {
      j += 1;
    }
  }
  while (i < m) {
    wordResults.push({ word: target[i], status: 'missed' });
    i += 1;
  }

  const matchedCount = wordResults.filter((r) => r.status === 'matched').length;
  const closeCount = wordResults.filter((r) => r.status === 'close').length;
  const missedCount = wordResults.filter((r) => r.status === 'missed').length;
  const accuracyPct = Math.round(((matchedCount + closeCount * 0.6) / m) * 100);
  const mins = Math.max(0.08, elapsedSeconds / 60);
  const wpm = Math.min(260, Math.round(spoken.length / mins));

  const gradeLabel: FluencyAnalysis['gradeLabel'] =
    accuracyPct >= 88
      ? 'Super Reader!'
      : accuracyPct >= 65
        ? 'Great Progress!'
        : accuracyPct >= 35
          ? 'Keep Practicing!'
          : 'Warm-Up Try';

  const missedWords = wordResults.filter((r) => r.status === 'missed').slice(0, 3).map((r) => r.word);
  const tipEn =
    accuracyPct >= 88
      ? 'Clear, smooth reading! Try a slightly longer sentence next.'
      : missedWords.length > 0
        ? `Listen once and practice these words: ${missedWords.join(', ')}.`
        : 'Speak clearly and steadily—you are doing wonderfully!';

  const tipMl =
    accuracyPct >= 88
      ? 'വളരെ നല്ല വായന! അടുത്തതായി അല്പം കൂടി വലിയ വാക്യം വായിച്ചു നോക്കൂ.'
      : 'ഒരു തവണ കൂടി കേട്ടു നോക്കി പതുക്കെ വായിച്ചു പരിശീലിക്കൂ.';

  return {
    accuracyPct,
    matchedCount,
    closeCount,
    missedCount,
    totalTargetWords: m,
    wpm,
    wordResults,
    gradeLabel,
    tipEn,
    tipMl,
  };
}
