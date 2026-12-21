import type { QuestionRecord } from '../types/edunova';

export const CORE_QUESTIONS: QuestionRecord[] = [
  // Sample Question 1 — Math Equivalent Fractions (Understanding Fractions 5-question core quiz)
  {
    id: 'q-frac-1',
    sourceType: 'original_authored',
    verificationStatus: 'reviewed_demo',
    grade: 6,
    subjectId: 'math',
    subject: 'Mathematics',
    chapterId: 'math-fractions',
    chapter: 'Understanding Fractions',
    topic: 'Equivalent Fractions',
    questionType: 'single_choice',
    difficulty: 'easy',
    cognitiveLevel: 'understand',
    marks: 1,
    question: 'Which fraction is equivalent to 3/4?',
    options: [
      { id: 'a', text: '4/5' },
      { id: 'b', text: '6/8' },
      { id: 'c', text: '3/8' },
      { id: 'd', text: '5/6' },
    ],
    correctOptionId: 'b',
    explanation: 'Multiply both the numerator and denominator of 3/4 by 2: 3 × 2 = 6 and 4 × 2 = 8. Therefore 3/4 = 6/8.',
    hint: 'Try multiplying both the top and bottom numbers by 2.',
    commonMistake: 'Multiplying only the denominator (getting 3/8).',
    conceptTag: 'equivalence',
  },
  // Sample Question 2 — Math Addition of Fractions
  {
    id: 'q-frac-2',
    sourceType: 'original_authored',
    verificationStatus: 'reviewed_demo',
    grade: 6,
    subjectId: 'math',
    subject: 'Mathematics',
    chapterId: 'math-fractions',
    chapter: 'Understanding Fractions',
    topic: 'Addition of Fractions',
    questionType: 'fraction',
    difficulty: 'easy',
    cognitiveLevel: 'apply',
    marks: 2,
    question: 'Anu ate 2/8 of a cake and her brother ate 3/8. What fraction of the cake did they eat together?',
    correctText: '5/8',
    correctFraction: { numerator: 5, denominator: 8 },
    explanation: 'Both fractions share the same denominator (8), so add the numerators: 2/8 + 3/8 = 5/8.',
    hint: 'Keep the denominator 8 unchanged and add the numerators 2 and 3.',
    commonMistake: 'Adding the denominators together to write 5/16.',
    conceptTag: 'fraction-addition',
  },
  {
    id: 'q-frac-3',
    sourceType: 'original_authored',
    verificationStatus: 'reviewed_demo',
    grade: 6,
    subjectId: 'math',
    subject: 'Mathematics',
    chapterId: 'math-fractions',
    chapter: 'Understanding Fractions',
    topic: 'Equivalent Fractions',
    questionType: 'single_choice',
    difficulty: 'easy',
    cognitiveLevel: 'understand',
    marks: 1,
    question: 'Which fraction is equivalent to 1/2?',
    options: [
      { id: 'a', text: '1/3' },
      { id: 'b', text: '2/4' },
      { id: 'c', text: '2/5' },
      { id: 'd', text: '3/8' },
    ],
    correctOptionId: 'b',
    explanation: 'Multiplying both numerator and denominator of 1/2 by 2 gives 2/4.',
    hint: 'Which option has a numerator that is exactly half of its denominator?',
    commonMistake: 'Choosing 2/5 because both numbers are small.',
    conceptTag: 'equivalence',
  },
  {
    id: 'q-frac-4',
    sourceType: 'original_authored',
    verificationStatus: 'reviewed_demo',
    grade: 6,
    subjectId: 'math',
    subject: 'Mathematics',
    chapterId: 'math-fractions',
    chapter: 'Understanding Fractions',
    topic: 'Comparing Fractions',
    questionType: 'single_choice',
    difficulty: 'medium',
    cognitiveLevel: 'analyze',
    marks: 2,
    question: 'Which fraction is greater: 2/3 or 1/2?',
    options: [
      { id: 'a', text: '2/3' },
      { id: 'b', text: '1/2' },
      { id: 'c', text: 'They are equal' },
      { id: 'd', text: 'Cannot be compared' },
    ],
    correctOptionId: 'a',
    explanation: 'Convert both to denominator 6: 2/3 = 4/6 and 1/2 = 3/6. Since 4/6 > 3/6, 2/3 is greater.',
    hint: 'Rewrite both fractions with denominator 6 to compare fairly.',
    commonMistake: 'Comparing only numerators or assuming bigger denominator means bigger fraction.',
    conceptTag: 'fraction-comparison',
  },
  {
    id: 'q-frac-5',
    sourceType: 'original_authored',
    verificationStatus: 'reviewed_demo',
    grade: 6,
    subjectId: 'math',
    subject: 'Mathematics',
    chapterId: 'math-fractions',
    chapter: 'Understanding Fractions',
    topic: 'Equivalent Fractions',
    questionType: 'single_choice',
    difficulty: 'medium',
    cognitiveLevel: 'apply',
    marks: 2,
    question: 'Find the missing numerator: 2/5 = ?/15',
    options: [
      { id: 'a', text: '4' },
      { id: 'b', text: '5' },
      { id: 'c', text: '6' },
      { id: 'd', text: '12' },
    ],
    correctOptionId: 'c',
    explanation: 'The denominator 5 was multiplied by 3 to get 15. Multiply the numerator 2 by 3 to get 6.',
    hint: 'Ask yourself: 5 times what equals 15?',
    commonMistake: 'Adding 10 to the numerator instead of multiplying by 3.',
    conceptTag: 'equivalence',
  },
  // Sample Question 3 — Math Area
  {
    id: 'q-area-1',
    sourceType: 'original_authored',
    verificationStatus: 'reviewed_demo',
    grade: 6,
    subjectId: 'math',
    subject: 'Mathematics',
    chapterId: 'math-area',
    chapter: 'Perimeter and Area',
    topic: 'Area',
    questionType: 'numerical',
    difficulty: 'easy',
    cognitiveLevel: 'apply',
    marks: 2,
    question: 'A rectangular garden is 12 metres long and 5 metres wide. Find its area in square metres.',
    correctText: '60',
    explanation: 'Area = Length × Width = 12 × 5 = 60 square metres.',
    hint: 'Multiply the length by the width.',
    commonMistake: 'Finding perimeter 2(12 + 5) = 34 instead of area.',
    conceptTag: 'area',
  },
  // Sample Question 4 — Science Water Cycle MCQ
  {
    id: 'q-wc-1',
    sourceType: 'original_authored',
    verificationStatus: 'reviewed_demo',
    grade: 6,
    subjectId: 'science',
    subject: 'Science',
    chapterId: 'sci-water-cycle',
    chapter: 'The Water Cycle',
    topic: 'Water Cycle',
    questionType: 'single_choice',
    difficulty: 'easy',
    cognitiveLevel: 'remember',
    marks: 1,
    question: 'What is the process in which liquid water changes into water vapour?',
    options: [
      { id: 'a', text: 'Condensation' },
      { id: 'b', text: 'Evaporation' },
      { id: 'c', text: 'Freezing' },
      { id: 'd', text: 'Melting' },
    ],
    correctOptionId: 'b',
    explanation: 'Evaporation occurs when liquid water absorbs heat and changes into water vapour.',
    hint: 'Think of wet clothes drying under warm sunlight.',
    commonMistake: 'Confusing evaporation with condensation.',
    conceptTag: 'water-cycle',
  },
  // Sample Question 5 — Science Water Cycle Sequence
  {
    id: 'q-wc-2',
    sourceType: 'original_authored',
    verificationStatus: 'reviewed_demo',
    grade: 6,
    subjectId: 'science',
    subject: 'Science',
    chapterId: 'sci-water-cycle',
    chapter: 'The Water Cycle',
    topic: 'Water Cycle',
    questionType: 'single_choice',
    difficulty: 'medium',
    cognitiveLevel: 'understand',
    marks: 2,
    question: 'Which sequence shows the common order of stages in the water cycle starting with evaporation?',
    options: [
      { id: 'a', text: 'Evaporation → Precipitation → Condensation → Collection' },
      { id: 'b', text: 'Evaporation → Condensation → Precipitation → Collection' },
      { id: 'c', text: 'Collection → Evaporation → Precipitation → Condensation' },
      { id: 'd', text: 'Condensation → Collection → Evaporation → Precipitation' },
    ],
    correctOptionId: 'b',
    explanation: 'A common path is Evaporation → Condensation → Precipitation → Collection. The cycle is continuous and water can also follow other pathways.',
    hint: 'Clouds must form before rain can fall!',
    commonMistake: 'Placing precipitation before condensation.',
    conceptTag: 'water-cycle',
  },
  // Sample Question 6 — Solar System
  {
    id: 'q-sol-1',
    sourceType: 'original_authored',
    verificationStatus: 'reviewed_demo',
    grade: 6,
    subjectId: 'science',
    subject: 'Science',
    chapterId: 'sci-solar',
    chapter: 'Exploring the Solar System',
    topic: 'Solar System',
    questionType: 'single_choice',
    difficulty: 'easy',
    cognitiveLevel: 'understand',
    marks: 1,
    question: 'Why do we experience day and night on Earth?',
    options: [
      { id: 'a', text: 'The Sun turns off at night' },
      { id: 'b', text: 'Earth rotates on its axis' },
      { id: 'c', text: 'The Moon blocks the Sun every evening' },
      { id: 'd', text: 'Earth stops moving every 12 hours' },
    ],
    correctOptionId: 'b',
    explanation: 'We experience day and night because Earth rotates on its axis. The side facing the Sun has daylight; the side facing away has night.',
    hint: 'Think of spinning a globe in front of a torch light.',
    commonMistake: 'Confusing rotation (24 hours) with revolution around the Sun (365 days).',
    conceptTag: 'solar-system',
  },
  // Sample Question 7 — English Nouns
  {
    id: 'q-eng-1',
    sourceType: 'original_authored',
    verificationStatus: 'reviewed_demo',
    grade: 6,
    subjectId: 'english',
    subject: 'English',
    chapterId: 'eng-nouns',
    chapter: 'Nouns and Pronouns',
    topic: 'Nouns',
    questionType: 'single_choice',
    difficulty: 'easy',
    cognitiveLevel: 'understand',
    marks: 1,
    question: 'Which group lists ALL the common nouns in: "The children played football in the park."?',
    options: [
      { id: 'a', text: 'children, played, park' },
      { id: 'b', text: 'children, football, park' },
      { id: 'c', text: 'The, football, in' },
      { id: 'd', text: 'played, football, the' },
    ],
    correctOptionId: 'b',
    explanation: 'Common nouns name general people, things, or places: children, football, and park. "played" is a verb.',
    hint: 'Eliminate verbs (action words) and articles (the).',
    commonMistake: 'Including the action word "played" as a noun.',
    conceptTag: 'nouns',
  },
  // Sample Question 8 — English Pronouns
  {
    id: 'q-eng-2',
    sourceType: 'original_authored',
    verificationStatus: 'reviewed_demo',
    grade: 6,
    subjectId: 'english',
    subject: 'English',
    chapterId: 'eng-nouns',
    chapter: 'Nouns and Pronouns',
    topic: 'Pronouns',
    questionType: 'fill_blank',
    difficulty: 'easy',
    cognitiveLevel: 'apply',
    marks: 1,
    question: 'Meera is reading a book. ____ is enjoying the story.',
    correctText: 'She',
    explanation: 'The pronoun "She" replaces the proper noun "Meera" as the subject of the sentence.',
    hint: 'Use a subject pronoun referring to Meera.',
    commonMistake: 'Using object pronoun "Her" instead of subject pronoun "She".',
    conceptTag: 'pronouns',
  },
  // Sample Question 9 — Geography Directions
  {
    id: 'q-soc-1',
    sourceType: 'original_authored',
    verificationStatus: 'reviewed_demo',
    grade: 6,
    subjectId: 'social',
    subject: 'Social Science',
    chapterId: 'soc-maps',
    chapter: 'Understanding Maps',
    topic: 'Directions',
    questionType: 'single_choice',
    difficulty: 'easy',
    cognitiveLevel: 'remember',
    marks: 1,
    question: 'On a standard map with north at the top, which direction is on the right?',
    options: [
      { id: 'a', text: 'South' },
      { id: 'b', text: 'North' },
      { id: 'c', text: 'West' },
      { id: 'd', text: 'East' },
    ],
    correctOptionId: 'd',
    explanation: 'When north is at the top of a map, east is on the right, west is on the left, and south is at the bottom.',
    hint: 'Remember clockwise: North → East → South → West.',
    commonMistake: 'Swapping East and West.',
    conceptTag: 'directions',
  },
  // Sample Question 10 — Logical Reasoning Pattern
  {
    id: 'q-pat-1',
    sourceType: 'original_authored',
    verificationStatus: 'reviewed_demo',
    grade: 6,
    subjectId: 'math',
    subject: 'Mathematics',
    chapterId: 'math-area',
    chapter: 'Perimeter and Area',
    topic: 'Number Pattern',
    questionType: 'numerical',
    difficulty: 'easy',
    cognitiveLevel: 'apply',
    marks: 1,
    question: 'Using the rule of adding 4 each time, find the next number: 4, 8, 12, 16, __',
    correctText: '20',
    explanation: '16 + 4 = 20.',
    hint: 'Add 4 to the last given number.',
    commonMistake: 'Multiplying instead of adding 4.',
    conceptTag: 'patterns',
  },
  // Sample Question 11 — Plants
  {
    id: 'q-pl-1',
    sourceType: 'original_authored',
    verificationStatus: 'reviewed_demo',
    grade: 6,
    subjectId: 'science',
    subject: 'Science',
    chapterId: 'sci-plants',
    chapter: 'Parts of a Plant',
    topic: 'Plants',
    questionType: 'fill_blank',
    difficulty: 'easy',
    cognitiveLevel: 'remember',
    marks: 1,
    question: 'Which part of a plant usually absorbs water from the soil?',
    correctText: 'Roots',
    explanation: 'Roots anchor the plant and absorb water and dissolved minerals from the soil.',
    hint: 'This part usually grows underground.',
    commonMistake: 'Naming leaves instead of roots.',
    conceptTag: 'plants',
  },
  // Sample Question 12 — Decimal Numbers
  {
    id: 'q-dec-1',
    sourceType: 'original_authored',
    verificationStatus: 'reviewed_demo',
    grade: 6,
    subjectId: 'math',
    subject: 'Mathematics',
    chapterId: 'math-decimals',
    chapter: 'Decimal Numbers',
    topic: 'Decimal Numbers',
    questionType: 'numerical',
    difficulty: 'easy',
    cognitiveLevel: 'apply',
    marks: 2,
    question: 'A notebook costs ₹24.50 and a pencil costs ₹5.50. What is their total cost in rupees?',
    correctText: '30',
    explanation: '24.50 + 5.50 = 30.00 rupees.',
    hint: '50 paise + 50 paise = 1 rupee.',
    commonMistake: 'Writing 29.100 instead of carrying 1 rupee.',
    conceptTag: 'decimals',
  },
];

// Deterministic exact-arithmetic math question generator (produces additional unique practice items without LLM cost)
export function generateDeterministicFractionQuestions(count = 15): QuestionRecord[] {
  const generated: QuestionRecord[] = [];
  const seeds = [
    [1, 3, 2], [2, 5, 2], [1, 4, 3], [3, 5, 2], [2, 7, 2],
    [1, 6, 2], [3, 8, 2], [4, 5, 2], [2, 3, 3], [1, 5, 4],
    [3, 7, 2], [5, 6, 2], [1, 8, 3], [2, 9, 2], [4, 9, 2],
  ];

  for (let i = 0; i < Math.min(count, seeds.length); i++) {
    const [n, d, k] = seeds[i];
    const eqN = n * k;
    const eqD = d * k;
    generated.push({
      id: `q-gen-frac-${i + 1}`,
      sourceType: 'original_generated',
      verificationStatus: 'reviewed_demo',
      grade: 6,
      subjectId: 'math',
      subject: 'Mathematics',
      chapterId: 'math-fractions',
      chapter: 'Understanding Fractions',
      topic: 'Equivalent Fractions',
      questionType: 'single_choice',
      difficulty: k <= 2 ? 'easy' : 'medium',
      cognitiveLevel: 'apply',
      marks: 1,
      question: `Which fraction is equivalent to ${n}/${d}?`,
      options: [
        { id: 'a', text: `${eqN}/${eqD}` },
        { id: 'b', text: `${n + 1}/${eqD}` },
        { id: 'c', text: `${eqN}/${d + 1}` },
        { id: 'd', text: `${n}/${eqD}` },
      ],
      correctOptionId: 'a',
      explanation: `Multiply both numerator and denominator of ${n}/${d} by ${k}: (${n}×${k})/(${d}×${k}) = ${eqN}/${eqD}.`,
      hint: `Multiply both top and bottom by ${k}.`,
      commonMistake: 'Changing only the denominator without scaling the numerator.',
      conceptTag: 'equivalence',
    });
  }
  return generated;
}

// Exact rational fraction equivalence checker (no arbitrary eval)
export function parseFraction(input: string): { n: number; d: number } | null {
  const cleaned = input.trim().replace(/\s+/g, '');
  const match = cleaned.match(/^(-?\d+)\/(\d+)$/);
  if (match) {
    const n = Number(match[1]);
    const d = Number(match[2]);
    if (d === 0 || Number.isNaN(n) || Number.isNaN(d)) return null;
    return { n, d };
  }
  const intMatch = cleaned.match(/^(-?\d+)$/);
  if (intMatch) return { n: Number(intMatch[1]), d: 1 };
  return null;
}

export function areFractionsEquivalent(
  a: { n: number; d: number },
  b: { n: number; d: number },
): boolean {
  if (a.d === 0 || b.d === 0) return false;
  return a.n * b.d === b.n * a.d;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function evaluateQuestionResponse(q: QuestionRecord, rawAnswer: string): boolean {
  const answer = (rawAnswer || '').trim();
  if (!answer) return false;

  if (q.questionType === 'single_choice') {
    return answer.toLowerCase() === (q.correctOptionId || '').toLowerCase();
  }
  if (q.questionType === 'fraction' && q.correctFraction) {
    const parsed = parseFraction(answer);
    if (!parsed) return false;
    return areFractionsEquivalent(parsed, {
      n: q.correctFraction.numerator,
      d: q.correctFraction.denominator,
    });
  }
  if (q.questionType === 'numerical') {
    const cleanedUser = parseFloat(answer.replace(/[₹,\s]/g, ''));
    const cleanedTarget = parseFloat((q.correctText || '').replace(/[₹,\s]/g, ''));
    if (Number.isNaN(cleanedUser) || Number.isNaN(cleanedTarget)) return false;
    return Math.abs(cleanedUser - cleanedTarget) < 0.01;
  }
  return answer.toLowerCase() === (q.correctText || '').trim().toLowerCase();
}

export const ALL_QUESTIONS: QuestionRecord[] = [
  ...CORE_QUESTIONS,
  ...generateDeterministicFractionQuestions(15),
];
