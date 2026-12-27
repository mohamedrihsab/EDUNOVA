/**
 * 100% Free Deterministic Rubric Evaluation & Practice Question Engine
 *
 * Works instantaneously with ZERO API keys and ZERO billing, serving as:
 *   1. Fast exact-math & fraction equivalence scorer
 *   2. Keyword + stem + sentence-structure semantic rubric evaluator (EN + Malayalam)
 *   3. Template-driven SCERT practice question generator when online free LLMs are slow/offline
 */

export interface RubricEvaluationResult {
  awarded_marks: number;
  max_marks: number;
  percentage: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  matched_concepts: string[];
  missing_concepts: string[];
  needs_supervisor_review: boolean;
  evaluator_mode: 'free_ai_live' | 'deterministic_rubric';
  provider_label: string;
}

export interface GeneratedQuestionItem {
  question: string;
  options: { id: 'a' | 'b' | 'c' | 'd'; text: string }[];
  correctOptionId: 'a' | 'b' | 'c' | 'd';
  explanation: string;
  hint: string;
}

const STOPWORDS = new Set([
  'the', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had',
  'do', 'does', 'did', 'will', 'would', 'shall', 'should', 'can', 'could', 'may', 'might',
  'a', 'an', 'and', 'or', 'but', 'if', 'then', 'than', 'that', 'this', 'these', 'those',
  'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from', 'as', 'into', 'about', 'it',
  'its', 'they', 'them', 'their', 'we', 'our', 'you', 'your', 'he', 'she', 'his', 'her',
  'also', 'very', 'just', 'only', 'when', 'where', 'how', 'why', 'what', 'which', 'who',
]);

function normalizeTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}/.\s-]/gu, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

function lightStem(word: string): string {
  if (word.length <= 4) return word;
  return word
    .replace(/(ing|tion|sion|ment|ness|able|ible|ies|es|ed|ly|s)$/u, '')
    .trim() || word;
}

function parseNumericOrFraction(raw: string): number | null {
  const cleaned = raw.trim().replace(/,/g, '');
  const fracMatch = cleaned.match(/(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)/);
  if (fracMatch) {
    const n = Number(fracMatch[1]);
    const d = Number(fracMatch[2]);
    if (d !== 0 && Number.isFinite(n) && Number.isFinite(d)) return n / d;
  }
  const numMatch = cleaned.match(/-?\d+(?:\.\d+)?/);
  if (numMatch) {
    const val = Number(numMatch[0]);
    if (Number.isFinite(val)) return val;
  }
  return null;
}

/**
 * Compute Jaccard-weighted concept overlap, numeric/fraction match, and explanation completeness.
 */
export function evaluateAnswerDeterministic(input: {
  question: string;
  studentAnswer: string;
  referenceAnswer: string;
  grade: number;
  maxMarks: number;
}): RubricEvaluationResult {
  const maxMarks = Math.max(1, input.maxMarks);
  const stuTrim = input.studentAnswer.trim();
  const refTrim = input.referenceAnswer.trim();

  if (!stuTrim) {
    return {
      awarded_marks: 0,
      max_marks: maxMarks,
      percentage: 0,
      feedback: 'Please write your answer before checking. Even a short attempt earns feedback!',
      strengths: [],
      improvements: ['Write the main idea in one or two clear sentences.'],
      matched_concepts: [],
      missing_concepts: normalizeTokens(refTrim).slice(0, 4),
      needs_supervisor_review: false,
      evaluator_mode: 'deterministic_rubric',
      provider_label: 'EduNova Rubric Engine (Free)',
    };
  }

  const refTokensRaw = Array.from(new Set(normalizeTokens(refTrim)));
  const stuTokensRaw = normalizeTokens(stuTrim);
  const stuStems = new Set(stuTokensRaw.map(lightStem));

  const matchedConcepts: string[] = [];
  const missingConcepts: string[] = [];

  for (const token of refTokensRaw) {
    const stem = lightStem(token);
    const exactMatch = stuTokensRaw.includes(token);
    const stemMatch = stuStems.has(stem);
    const fuzzyPrefix =
      stem.length >= 4 &&
      stuTokensRaw.some((s) => s.startsWith(stem.slice(0, 4)) || token.startsWith(s.slice(0, 4)));

    if (exactMatch || stemMatch || fuzzyPrefix) {
      matchedConcepts.push(token);
    } else {
      missingConcepts.push(token);
    }
  }

  const conceptRatio =
    refTokensRaw.length > 0 ? matchedConcepts.length / refTokensRaw.length : 0.5;

  // Numeric/fraction equivalence check (catches "2/4" matching "1/2" or "0.5"!)
  const refNum = parseNumericOrFraction(refTrim);
  const stuNum = parseNumericOrFraction(stuTrim);
  const hasNumericRef = refNum !== null && refTrim.length <= 24;
  const exactNumericMatch =
    refNum !== null && stuNum !== null && Math.abs(refNum - stuNum) < 1e-4;

  // Completeness bonus for clear explanation vs single-word guess
  const lengthRatio = Math.min(1, stuTokensRaw.length / Math.max(3, Math.min(12, refTokensRaw.length)));
  let scoreRatio = hasNumericRef
    ? exactNumericMatch
      ? 1
      : conceptRatio * 0.45
    : conceptRatio * 0.8 + lengthRatio * 0.2;

  // Exact or near-exact string match
  if (stuTrim.toLowerCase() === refTrim.toLowerCase()) scoreRatio = 1;
  if (exactNumericMatch && scoreRatio < 0.9) scoreRatio = Math.max(scoreRatio, 0.95);

  const clamped = Math.max(0, Math.min(1, scoreRatio));
  const rawMarks = clamped * maxMarks;
  // Round to nearest 0.5 mark like real school rubrics
  const awardedMarks = Math.round(rawMarks * 2) / 2;
  const percentage = Math.round((awardedMarks / maxMarks) * 100);

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (exactNumericMatch) {
    strengths.push('Your numerical or fraction value is mathematically exact.');
  }
  if (matchedConcepts.length > 0) {
    strengths.push(`You included key ideas: ${matchedConcepts.slice(0, 4).join(', ')}.`);
  }
  if (stuTokensRaw.length >= 6) {
    strengths.push('Good effort explaining your reasoning in a full sentence.');
  }

  if (missingConcepts.length > 0 && !exactNumericMatch) {
    improvements.push(`Try adding these important concept words: ${missingConcepts.slice(0, 4).join(', ')}.`);
  }
  if (stuTokensRaw.length < 4 && !hasNumericRef) {
    improvements.push('Expand your answer with one more detail or a real-life example.');
  }
  if (hasNumericRef && !exactNumericMatch) {
    improvements.push('Double-check your calculation step and verify numerator/denominator or units.');
  }

  const feedback =
    percentage >= 85
      ? `Excellent work! You clearly understand this Class ${input.grade} concept.`
      : percentage >= 60
        ? `Good attempt! You captured the core idea—adding one or two missing key terms will make it complete.`
        : percentage >= 35
          ? `You are on the right track! Review the reference answer carefully and mention the missing ideas.`
          : `Nice try—let's revise this concept together and try writing it in your own words again.`;

  return {
    awarded_marks: awardedMarks,
    max_marks: maxMarks,
    percentage,
    feedback,
    strengths,
    improvements,
    matched_concepts: matchedConcepts.slice(0, 8),
    missing_concepts: missingConcepts.slice(0, 8),
    needs_supervisor_review: percentage >= 35 && percentage <= 75 && !hasNumericRef,
    evaluator_mode: 'deterministic_rubric',
    provider_label: 'EduNova Rubric Engine (Free Offline)',
  };
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

/**
 * Generate accurate, original multiple-choice practice questions offline when free LLMs are unavailable.
 */
export function generateQuestionsDeterministic(opts: {
  subject: string;
  chapter: string;
  topic: string;
  grade: number;
  difficulty: 'foundation' | 'easy' | 'medium' | 'hard';
  count: number;
}): GeneratedQuestionItem[] {
  const rng = seededRand(Date.now() + opts.grade * 97 + opts.topic.length * 31);
  const items: GeneratedQuestionItem[] = [];
  const subjLower = `${opts.subject} ${opts.chapter} ${opts.topic}`.toLowerCase();
  const isMath = /math|fraction|number|decimal|ratio|percent|area|angle|equation|algebra|lcm|gcd/.test(subjLower);

  const shuffleOptions = (
    correctText: string,
    distractors: string[],
  ): { options: { id: 'a' | 'b' | 'c' | 'd'; text: string }[]; correctOptionId: 'a' | 'b' | 'c' | 'd' } => {
    const unique = [correctText, ...Array.from(new Set(distractors.filter((d) => d !== correctText)))];
    while (unique.length < 4) unique.push(`${correctText} (${unique.length})`);
    const pool = unique.slice(0, 4);
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const ids: ('a' | 'b' | 'c' | 'd')[] = ['a', 'b', 'c', 'd'];
    const options = pool.map((text, i) => ({ id: ids[i], text }));
    const correctOptionId = ids[pool.indexOf(correctText)];
    return { options, correctOptionId };
  };

  for (let i = 0; i < opts.count; i += 1) {
    if (isMath && /fraction/.test(subjLower)) {
      const den = [2, 3, 4, 5, 6, 8][Math.floor(rng() * 6)];
      const num = 1 + Math.floor(rng() * (den - 1));
      const mul = opts.difficulty === 'hard' ? 4 : opts.difficulty === 'medium' ? 3 : 2;
      const correct = `${num * mul}/${den * mul}`;
      const { options, correctOptionId } = shuffleOptions(correct, [
        `${num + mul}/${den + mul}`,
        `${num * mul}/${den}`,
        `${num}/${den * mul}`,
      ]);
      items.push({
        question: `Which fraction is equivalent to ${num}/${den}?`,
        options,
        correctOptionId,
        explanation: `Multiply both the numerator (${num}) and denominator (${den}) by ${mul}: ${num}×${mul}/${den}×${mul} = ${correct}.`,
        hint: `Remember to multiply top and bottom by the same number (${mul}).`,
      });
    } else if (isMath && /lcm|gcd|hcf|factor/.test(subjLower)) {
      const a = 4 + Math.floor(rng() * 8) * 2;
      const b = 6 + Math.floor(rng() * 6) * 3;
      const g = gcd(a, b);
      const l = (a * b) / g;
      const askLcm = i % 2 === 0;
      const correct = String(askLcm ? l : g);
      const { options, correctOptionId } = shuffleOptions(correct, [
        String(askLcm ? g : l),
        String(a + b),
        String(Math.max(1, (askLcm ? l : g) + 2)),
      ]);
      items.push({
        question: askLcm
          ? `What is the Least Common Multiple (LCM) of ${a} and ${b}?`
          : `What is the Highest Common Factor (GCD/HCF) of ${a} and ${b}?`,
        options,
        correctOptionId,
        explanation: `GCD(${a}, ${b}) = ${g}, and LCM(${a}, ${b}) = (${a} × ${b}) ÷ ${g} = ${l}.`,
        hint: askLcm ? 'List multiples of the larger number until divisible by the smaller.' : 'Find the largest number that divides both evenly.',
      });
    } else if (isMath) {
      const scale = opts.difficulty === 'foundation' ? 10 : opts.difficulty === 'easy' ? 20 : opts.difficulty === 'medium' ? 35 : 50;
      const x = 3 + Math.floor(rng() * scale);
      const y = 2 + Math.floor(rng() * Math.min(12, Math.max(4, Math.floor(scale / 2))));
      if (i % 2 === 0) {
        const area = x * y;
        const perim = 2 * (x + y);
        const { options, correctOptionId } = shuffleOptions(`${area} sq units`, [
          `${perim} sq units`,
          `${x + y} sq units`,
          `${area + y} sq units`,
        ]);
        items.push({
          question: `A rectangle has length ${x} units and breadth ${y} units. What is its area?`,
          options,
          correctOptionId,
          explanation: `Area of a rectangle = length × breadth = ${x} × ${y} = ${area} square units.`,
          hint: 'Multiply length by breadth (do not add the sides!).',
        });
      } else {
        const rhs = x * 2 + y;
        const { options, correctOptionId } = shuffleOptions(`${x}`, [
          `${x + 2}`,
          `${Math.max(1, x - 2)}`,
          `${rhs - y}`,
        ]);
        items.push({
          question: `Solve for n: 2n + ${y} = ${rhs}`,
          options,
          correctOptionId,
          explanation: `Subtract ${y} from both sides: 2n = ${rhs - y}. Divide by 2: n = ${x}.`,
          hint: `First take away ${y} from ${rhs}, then divide by 2.`,
        });
      }
    } else {
      const templates: GeneratedQuestionItem[] = [
        {
          question: `In "${opts.chapter}", what is the best way to verify you truly understand ${opts.topic}?`,
          options: [
            { id: 'a', text: 'Explain it in your own words with one real-life example' },
            { id: 'b', text: 'Read the heading once without practicing' },
            { id: 'c', text: 'Skip the worked examples completely' },
            { id: 'd', text: 'Memorize only the page number' },
          ],
          correctOptionId: 'a',
          explanation: 'Explaining a concept in your own words with an example activates deep understanding and long-term recall.',
          hint: 'Think about how a teacher checks real understanding.',
        },
        {
          question: `When revising "${opts.topic}" (${opts.subject}), which study habit helps you remember it longest?`,
          options: [
            { id: 'a', text: 'Short spaced reviews over several days' },
            { id: 'b', text: 'Cramming once right before bed' },
            { id: 'c', text: 'Ignoring mistakes from quizzes' },
            { id: 'd', text: 'Closing the textbook before summarizing' },
          ],
          correctOptionId: 'a',
          explanation: 'Spaced repetition strengthens memory traces each time you retrieve the idea before forgetting it.',
          hint: 'Think about how athletes train: steady practice over days.',
        },
        {
          question: `What should you do first if a question about "${opts.topic}" feels tricky?`,
          options: [
            { id: 'a', text: 'Break the problem into smaller known clues and check key terms' },
            { id: 'b', text: 'Guess randomly without reading' },
            { id: 'c', text: 'Leave it blank immediately' },
            { id: 'd', text: 'Change the topic right away' },
          ],
          correctOptionId: 'a',
          explanation: 'Breaking a tricky question into smaller clues helps connect what you already know to the solution.',
          hint: 'Identify what is given and what is being asked.',
        },
      ];
      items.push(templates[i % templates.length]);
    }
  }

  return items;
}
