/**
 * Smart Study Planner, Pomodoro Focus & Daily Streak Engine (100% Client-Side, Free)
 *
 * Builds a balanced daily revision plan from SM-2 due cards + focus presets,
 * persists streaks/sessions in localStorage, and plays a gentle Web Audio chime.
 */

import type { Sm2CardState } from './masterySpacedRepetitionEngine';

export interface FocusStats {
  streakDays: number;
  lastStudyIso: string | null;
  totalMinutes: number;
  sessionsCompleted: number;
}

export interface StudyPlanBlock {
  id: string;
  title: string;
  minutes: number;
  kind: 'review' | 'practice' | 'reading' | 'break';
  detail: string;
}

const STATS_KEY = 'edunova_focus_stats_v1';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function loadFocusStats(): FocusStats {
  if (typeof window === 'undefined') {
    return { streakDays: 0, lastStudyIso: null, totalMinutes: 0, sessionsCompleted: 0 };
  }
  try {
    const raw = window.localStorage.getItem(STATS_KEY);
    if (!raw) return { streakDays: 0, lastStudyIso: null, totalMinutes: 0, sessionsCompleted: 0 };
    const p = JSON.parse(raw) as Partial<FocusStats>;
    return {
      streakDays: Number(p.streakDays || 0),
      lastStudyIso: typeof p.lastStudyIso === 'string' ? p.lastStudyIso : null,
      totalMinutes: Number(p.totalMinutes || 0),
      sessionsCompleted: Number(p.sessionsCompleted || 0),
    };
  } catch {
    return { streakDays: 0, lastStudyIso: null, totalMinutes: 0, sessionsCompleted: 0 };
  }
}

export function recordFocusSession(minutes: number): FocusStats {
  const current = loadFocusStats();
  const today = todayIso();
  const yday = yesterdayIso();

  let streakDays = current.streakDays;
  if (current.lastStudyIso === today) {
    streakDays = Math.max(1, streakDays);
  } else if (current.lastStudyIso === yday) {
    streakDays += 1;
  } else {
    streakDays = 1;
  }

  const next: FocusStats = {
    streakDays,
    lastStudyIso: today,
    totalMinutes: current.totalMinutes + Math.max(1, Math.round(minutes)),
    sessionsCompleted: current.sessionsCompleted + 1,
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STATS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }
  return next;
}

export function generateDailyStudyPlan(sm2Deck: Sm2CardState[], dailyGoalMinutes = 30): StudyPlanBlock[] {
  const today = todayIso();
  const due = sm2Deck.filter((c) => c.nextReviewIso <= today);
  const weakSubjects = Array.from(
    new Set(
      [...sm2Deck]
        .sort((a, b) => a.masteryProb - b.masteryProb)
        .slice(0, 2)
        .map((c) => c.subject),
    ),
  );

  const reviewMin = Math.max(5, Math.min(15, Math.round(dailyGoalMinutes * 0.3)));
  const practiceMin = Math.max(10, Math.round(dailyGoalMinutes * 0.45));
  const readMin = Math.max(5, dailyGoalMinutes - reviewMin - practiceMin);

  return [
    {
      id: 'blk-review',
      title: `SM-2 Flashcard Review`,
      minutes: reviewMin,
      kind: 'review',
      detail: due.length > 0 ? `Review ${due.length} due card(s) first while memory is fresh.` : 'Refresh your lowest-ease flashcards.',
    },
    {
      id: 'blk-break',
      title: 'Stretch & Water Break',
      minutes: 3,
      kind: 'break',
      detail: 'Look away from the screen, roll your shoulders, and sip water.',
    },
    {
      id: 'blk-practice',
      title: `Focused Problem Solving`,
      minutes: practiceMin,
      kind: 'practice',
      detail: weakSubjects.length > 0 ? `Prioritize ${weakSubjects.join(' & ')} using the Math Solver or Quiz Builder.` : 'Work through 3 step-by-step math or science problems.',
    },
    {
      id: 'blk-reading',
      title: 'Read Aloud & Summarize',
      minutes: readMin,
      kind: 'reading',
      detail: 'Read one key paragraph aloud in the Reading Coach and explain it in your own words.',
    },
  ];
}

export function playGentleFocusChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + idx * 0.16 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.16 + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.16);
      osc.stop(ctx.currentTime + idx * 0.16 + 0.7);
    });
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1500);
  } catch {
    // ignore audio block
  }
}
