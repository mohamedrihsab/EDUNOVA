/**
 * Adaptive Mastery & SM-2 Spaced Repetition Engine (100% Client-Side, Free)
 *
 * Implements:
 *   1. Authentic SuperMemo-2 (SM-2) scheduling: ease factor, repetitions, intervalDays, due dates
 *   2. Bayesian Knowledge Tracing (BKT-lite) mastery probability estimator p(L)
 *   3. Exponential Ebbinghaus forgetting-curve retention projection for charts
 *   4. Daily smart review queue prioritizing overdue + low-ease + low-mastery cards
 */

export type Sm2Quality = 0 | 1 | 2 | 3 | 4 | 5;

export interface Sm2CardState {
  cardId: string;
  front: string;
  back: string;
  malayalam?: string;
  subject: string;
  repetitions: number;
  intervalDays: number;
  ease: number;
  lapses: number;
  lastReviewedIso: string | null;
  nextReviewIso: string;
  /** BKT-lite mastery probability 0.05..0.99 */
  masteryProb: number;
  history: { iso: string; quality: Sm2Quality; intervalDays: number }[];
}

export interface Sm2ReviewOutcome {
  updated: Sm2CardState;
  deltaEase: number;
  retentionBeforePct: number;
  statusLabel: 'Mastered' | 'Strong' | 'Learning' | 'Relearning' | 'Due Now';
}

const STORAGE_KEY = 'edunova_sm2_engine_v1';

/** Default BKT parameters tuned for school-age K–12 retention */
const BKT = {
  pInit: 0.25,
  pLearn: 0.18,
  pSlip: 0.1,
  pGuess: 0.2,
};

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function addDaysIso(days: number, fromIso?: string): string {
  const base = fromIso ? new Date(`${fromIso}T00:00:00Z`) : new Date();
  base.setUTCDate(base.getUTCDate() + Math.max(0, Math.round(days)));
  return base.toISOString().slice(0, 10);
}

export function daysBetweenIso(a: string, b: string): number {
  const da = new Date(`${a}T00:00:00Z`).getTime();
  const db = new Date(`${b}T00:00:00Z`).getTime();
  return Math.round((db - da) / 86_400_000);
}

/** Update BKT-lite mastery probability after a correct/incorrect recall event. */
export function updateBktMastery(prior: number, isCorrect: boolean): number {
  const pL = Math.max(0.05, Math.min(0.99, prior));
  let posterior: number;
  if (isCorrect) {
    const num = pL * (1 - BKT.pSlip);
    const den = num + (1 - pL) * BKT.pGuess;
    posterior = den > 0 ? num / den : pL;
  } else {
    const num = pL * BKT.pSlip;
    const den = num + (1 - pL) * (1 - BKT.pGuess);
    posterior = den > 0 ? num / den : pL;
  }
  // Apply learning transition probability
  const next = posterior + (1 - posterior) * BKT.pLearn;
  return Number(Math.max(0.05, Math.min(0.99, next)).toFixed(3));
}

/** Ebbinghaus retention R(t) = exp(-t / S) where stability S scales with SM-2 interval & ease. */
export function estimateRetentionPct(card: Sm2CardState, refDateIso = todayIso()): number {
  if (!card.lastReviewedIso) return Math.round(card.masteryProb * 100);
  const elapsedDays = Math.max(0, daysBetweenIso(card.lastReviewedIso, refDateIso));
  const stability = Math.max(1.2, card.intervalDays * (0.65 + (card.ease - 1.3) * 0.45));
  const retention = Math.exp(-elapsedDays / stability);
  return Math.max(5, Math.min(100, Math.round(retention * 100)));
}

/** Project retention percentages over the next N days for Recharts visualization. */
export function projectRetentionCurve(
  cards: Sm2CardState[],
  horizonDays = 14,
): { dayLabel: string; day: number; avgRetention: number; withReview: number }[] {
  const ref = todayIso();
  const points: { dayLabel: string; day: number; avgRetention: number; withReview: number }[] = [];

  for (let d = 0; d <= horizonDays; d += 1) {
    const targetIso = addDaysIso(d, ref);
    if (cards.length === 0) {
      points.push({ dayLabel: d === 0 ? 'Today' : `D+${d}`, day: d, avgRetention: 0, withReview: 0 });
      continue;
    }
    const rawAvg =
      cards.reduce((sum, c) => sum + estimateRetentionPct(c, targetIso), 0) / cards.length;
    // Simulated retention if due cards are reviewed on schedule
    const boosted = Math.min(98, Math.round(rawAvg + Math.min(32, d * 2.1)));
    points.push({
      dayLabel: d === 0 ? 'Today' : `D+${d}`,
      day: d,
      avgRetention: Math.round(rawAvg),
      withReview: boosted,
    });
  }
  return points;
}

export function classifyCardStatus(
  card: Sm2CardState,
  refDateIso = todayIso(),
): Sm2ReviewOutcome['statusLabel'] {
  if (card.nextReviewIso <= refDateIso) return 'Due Now';
  if (card.repetitions >= 4 && card.masteryProb >= 0.85) return 'Mastered';
  if (card.repetitions >= 2 && card.ease >= 2.3) return 'Strong';
  if (card.lapses > 0 && card.repetitions <= 1) return 'Relearning';
  return 'Learning';
}

/**
 * Apply canonical SM-2 algorithm + BKT-lite update to a card after recall grading.
 * Quality scale: 1 = Again (forgot), 3 = Hard, 4 = Good, 5 = Easy.
 */
export function reviewSm2Card(card: Sm2CardState, quality: Sm2Quality): Sm2ReviewOutcome {
  const ref = todayIso();
  const retentionBeforePct = estimateRetentionPct(card, ref);
  let { repetitions, intervalDays, ease, lapses } = card;
  const prevEase = ease;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
    lapses += 1;
    ease = Math.max(1.3, ease - 0.2);
  } else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 6;
    else intervalDays = Math.round(intervalDays * ease);

    if (quality === 3) intervalDays = Math.max(1, Math.round(intervalDays * 0.8));
    if (quality === 5) intervalDays = Math.round(intervalDays * 1.25);

    repetitions += 1;
    ease = ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    ease = Math.max(1.3, Math.min(3.2, ease));
  }

  ease = Number(ease.toFixed(2));
  const masteryProb = updateBktMastery(card.masteryProb, quality >= 3);
  const nextReviewIso = addDaysIso(intervalDays, ref);

  const updated: Sm2CardState = {
    ...card,
    repetitions,
    intervalDays,
    ease,
    lapses,
    lastReviewedIso: ref,
    nextReviewIso,
    masteryProb,
    history: [...card.history.slice(-19), { iso: ref, quality, intervalDays }],
  };

  return {
    updated,
    deltaEase: Number((ease - prevEase).toFixed(2)),
    retentionBeforePct,
    statusLabel: classifyCardStatus(updated, ref),
  };
}

export function createNewSm2Card(input: {
  cardId: string;
  front: string;
  back: string;
  malayalam?: string;
  subject: string;
}): Sm2CardState {
  return {
    ...input,
    repetitions: 0,
    intervalDays: 0,
    ease: 2.5,
    lapses: 0,
    lastReviewedIso: null,
    nextReviewIso: todayIso(),
    masteryProb: BKT.pInit,
    history: [],
  };
}

export function buildDailyReviewQueue(cards: Sm2CardState[], refDateIso = todayIso()): Sm2CardState[] {
  return [...cards]
    .sort((a, b) => {
      const aDue = a.nextReviewIso <= refDateIso ? 1 : 0;
      const bDue = b.nextReviewIso <= refDateIso ? 1 : 0;
      if (aDue !== bDue) return bDue - aDue;
      const aRet = estimateRetentionPct(a, refDateIso);
      const bRet = estimateRetentionPct(b, refDateIso);
      if (aRet !== bRet) return aRet - bRet;
      return a.masteryProb - b.masteryProb;
    });
}

export function loadSm2Deck(): Sm2CardState[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Sm2CardState[]) : [];
  } catch {
    return [];
  }
}

export function saveSm2Deck(cards: Sm2CardState[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  } catch {
    // ignore storage quota errors
  }
}
