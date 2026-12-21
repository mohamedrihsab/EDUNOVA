import { CHAPTERS, INITIAL_FLASHCARDS } from '../data/curriculum';
import { LESSONS } from '../data/lessons';
import type { AssessmentAttempt, ChapterRecord, RouteView, StudentProfile } from '../types/edunova';

export interface LearningFlowStep {
  id: 'study' | 'lesson' | 'play' | 'quiz' | 'revision';
  number: number;
  label: string;
  shortLabel: string;
  done: boolean;
  targetView: RouteView;
}

export interface ChapterFlowSummary {
  steps: LearningFlowStep[];
  completedCount: number;
  totalSteps: number;
  percent: number;
  nextStep: LearningFlowStep;
  primaryLessonId?: string;
}

export function getChapterLearningFlow(
  chapter: ChapterRecord,
  params: {
    exploredChapters: string[];
    completedLessons: string[];
    completedPlayChapters: string[];
    attempts: AssessmentAttempt[];
    reviewedCardsCount?: number;
  },
): ChapterFlowSummary {
  const chapterLessons = LESSONS.filter((l) => l.chapterId === chapter.id);
  const primaryLessonId = chapter.topics.find((t) => t.lessonId)?.lessonId || chapterLessons[0]?.lessonId;

  const studyDone = params.exploredChapters.includes(chapter.id);
  const lessonDone =
    chapterLessons.some((l) => params.completedLessons.includes(l.lessonId)) ||
    (primaryLessonId ? params.completedLessons.includes(primaryLessonId) : false);
  const playDone = params.completedPlayChapters.includes(chapter.id);
  const quizDone = params.attempts.some((a) => a.chapterId === chapter.id);
  const hasFlashcards = INITIAL_FLASHCARDS.some((f) => f.chapterId === chapter.id);
  const revisionDone = (params.reviewedCardsCount || 0) > 0 && quizDone && hasFlashcards;

  const steps: LearningFlowStep[] = [
    { id: 'study', number: 1, label: 'Study Guide & Visuals', shortLabel: '1. Study', done: studyDone, targetView: 'subjects' },
    { id: 'lesson', number: 2, label: 'AI Class Teacher', shortLabel: '2. AI Class', done: lessonDone, targetView: 'classroom' },
    { id: 'play', number: 3, label: 'Play & Learn Game', shortLabel: '3. Play', done: playDone, targetView: 'playground' },
    { id: 'quiz', number: 4, label: 'Chapter Quiz', shortLabel: '4. Quiz', done: quizDone, targetView: 'assessments' },
    { id: 'revision', number: 5, label: 'Flashcard Review', shortLabel: '5. Revise', done: revisionDone, targetView: 'revision' },
  ];

  const completedCount = steps.filter((s) => s.done).length;
  const nextStep = steps.find((s) => !s.done) || steps[steps.length - 1];

  return {
    steps,
    completedCount,
    totalSteps: steps.length,
    percent: Math.round((completedCount / steps.length) * 100),
    nextStep,
    primaryLessonId,
  };
}

export function getHeroChapterForStudent(
  student: StudentProfile,
  exploredChapters: string[],
  completedLessons: string[],
  completedPlayChapters: string[],
  attempts: AssessmentAttempt[],
): ChapterRecord {
  const gradeChapters = CHAPTERS.filter((c) => c.grade === student.grade);
  const pool = gradeChapters.length > 0 ? gradeChapters : CHAPTERS;

  for (const ch of pool) {
    const flow = getChapterLearningFlow(ch, {
      exploredChapters,
      completedLessons,
      completedPlayChapters,
      attempts,
    });
    if (flow.completedCount < flow.totalSteps) {
      return ch;
    }
  }
  return pool[0];
}
