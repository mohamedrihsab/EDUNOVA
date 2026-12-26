import {
  CLASS1_CHAPTERS,
  getClass1SubjectById,
  getClass1UnitById,
  type CanonicalChapter,
  type Class1SubjectCode,
} from './class1Canonical.ts';
import type { BlackboardCommand, LessonBlock, StructuredLesson } from '../types/edunova.ts';

const SUBJECT_SLUG: Record<Class1SubjectCode, string> = {
  'c1-math': 'math',
  'c1-english': 'english',
  'c1-malayalam': 'malayalam',
  'c1-arabic': 'arabic',
  'c1-ict': 'ict',
};

const ARABIC_RE = /[\u0600-\u06FF]/;

export function getClass1LessonIdForChapter(chapterId: string): string {
  return `lesson-c1-canon-${chapterId}`;
}

function truncateBoardLine(text: string, maxLen = 68): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trim()}…`;
}

function splitFirstSentences(text: string, count = 2): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const parts = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  return parts.slice(0, count).join(' ');
}

/**
 * Converts any of the 101 canonical SCERT Kerala Class 1 chapters into a
 * structured, playable, animated blackboard lesson for ClassroomView.
 * Spoken English defaults to Indian English (en-IN), with Malayalam/Arabic
 * script support and RTL board direction preserved for Arabic chapters.
 */
export function buildClass1CanonicalLesson(chapter: CanonicalChapter): StructuredLesson {
  const subjectMeta = getClass1SubjectById(chapter.subjectId);
  const unitMeta = getClass1UnitById(chapter.unitId);
  const subjectId = SUBJECT_SLUG[chapter.subjectId] || 'english';
  const subjectName = subjectMeta?.name || 'Class 1';
  const unitTitle = unitMeta ? `Unit ${unitMeta.unitNumber}: ${unitMeta.title}` : '';
  const isArabic = chapter.languageCode === 'ar-SA' || chapter.dir === 'rtl';
  const isMalayalam = chapter.languageCode === 'ml-IN';

  const storyEn = (chapter.audioScriptEn || chapter.summary || chapter.audioScript || '').trim();
  const introSpoken =
    splitFirstSentences(storyEn, 3) ||
    `Welcome to ${chapter.title}! Let us explore this SCERT Class 1 ${subjectName} chapter together.`;
  const introDisplay =
    truncateBoardLine(splitFirstSentences(storyEn, 1) || chapter.summary || chapter.title, 120);

  // Slide 1 — Welcome & Story Hook
  const slide1Commands: BlackboardCommand[] = [
    {
      id: `${chapter.id}-s1-title`,
      startMs: 180,
      durationMs: 1100,
      action: 'write_text',
      x: 0.08,
      y: 0.08,
      text: truncateBoardLine(chapter.title, 44),
      fontSize: 28,
      color: '#FDE68A',
      teacherGesture: 'write',
    },
    {
      id: `${chapter.id}-s1-line`,
      startMs: 1200,
      durationMs: 700,
      action: 'underline',
      x: 0.08,
      y: 0.21,
      width: 0.54,
      color: '#38BDF8',
      teacherGesture: 'point',
    },
    {
      id: `${chapter.id}-s1-meta`,
      startMs: 1800,
      durationMs: 1100,
      action: 'write_text',
      x: 0.08,
      y: 0.25,
      text: truncateBoardLine(
        `${subjectName}${unitMeta ? ` · Unit ${unitMeta.unitNumber}` : ''} · Ch ${chapter.chapterNumber} · pp. ${chapter.pageRange}`,
        56,
      ),
      fontSize: 16,
      color: '#67E8F9',
      teacherGesture: 'explain',
    },
    {
      id: `${chapter.id}-s1-summary`,
      startMs: 2800,
      durationMs: 1900,
      action: 'write_text',
      x: 0.08,
      y: 0.38,
      text: truncateBoardLine(chapter.summary || introDisplay, 92),
      fontSize: 19,
      color: '#F8FAFC',
      teacherGesture: 'explain',
    },
    {
      id: `${chapter.id}-s1-hint`,
      startMs: 4900,
      durationMs: 1200,
      action: 'show_hint',
      x: 0.08,
      y: 0.72,
      text: isArabic
        ? 'Reading direction: RIGHT ← LEFT · Tap Listen anytime for Indian English or Arabic!'
        : isMalayalam
          ? 'Switch EN / ML above anytime to hear this lesson in Indian English or Malayalam!'
          : 'Tap Ask Ms. Ananya on the side if you want a fun story or simple example!',
      color: '#86EFAC',
      teacherGesture: 'encourage',
    },
  ];

  if (isArabic) {
    slide1Commands.splice(4, 0, {
      id: `${chapter.id}-s1-rtl`,
      startMs: 4200,
      durationMs: 900,
      action: 'draw_arrow',
      x: 0.80,
      y: 0.62,
      toX: 0.16,
      toY: 0.62,
      color: '#67E8F9',
      teacherGesture: 'point',
    });
  }

  const block1: LessonBlock = {
    id: `${chapter.id}-b1`,
    type: 'teacher_introduction',
    title: '1. Story & Welcome',
    spokenText: introSpoken,
    malayalamText: isMalayalam ? chapter.audioScriptLocal || undefined : undefined,
    displayText: introDisplay,
    durationMs: 7500,
    teacherState: 'greeting',
    commands: slide1Commands,
  };

  // Slide 2 — Key Ideas on the Board
  const concepts = chapter.coreConcepts.length > 0
    ? chapter.coreConcepts.slice(0, 3)
    : chapter.learningOutcomes.slice(0, 3);
  const conceptFallback = concepts.length > 0 ? concepts : [chapter.title];

  const slide2Commands: BlackboardCommand[] = [
    {
      id: `${chapter.id}-s2-title`,
      startMs: 180,
      durationMs: 900,
      action: 'write_text',
      x: 0.08,
      y: 0.08,
      text: 'Key Ideas to Remember',
      fontSize: 26,
      color: '#FDE68A',
      teacherGesture: 'write',
    },
    ...conceptFallback.map((concept, idx) => ({
      id: `${chapter.id}-s2-c-${idx}`,
      startMs: 1200 + idx * 1450,
      durationMs: 1300,
      action: 'write_text' as const,
      x: 0.08,
      y: 0.25 + idx * 0.16,
      text: `${idx + 1}. ${truncateBoardLine(concept, 54)}`,
      fontSize: 20,
      color: idx === 0 ? '#67E8F9' : idx === 1 ? '#86EFAC' : '#F8FAFC',
      teacherGesture: 'point' as const,
    })),
    {
      id: `${chapter.id}-s2-hint`,
      startMs: 5600,
      durationMs: 1100,
      action: 'show_hint',
      x: 0.08,
      y: 0.75,
      text: truncateBoardLine(
        unitMeta?.theme ? `Theme: ${unitMeta.theme}` : `Look for these ideas in "${chapter.title}"!`,
        72,
      ),
      color: '#FDE68A',
      teacherGesture: 'encourage',
    },
  ];

  const block2: LessonBlock = {
    id: `${chapter.id}-b2`,
    type: 'concept_explanation',
    title: '2. Key Ideas on the Board',
    spokenText: `Here are the big ideas from ${chapter.title}: ${conceptFallback.join('. ')}. Take a moment to say one of them aloud!`,
    displayText: conceptFallback.join(' · '),
    durationMs: 7500,
    teacherState: 'explaining',
    commands: slide2Commands,
  };

  // Slide 3 — Important Words (Trilingual Gloss where available)
  const vocabList = chapter.vocabulary.slice(0, 3);
  const vocabItems =
    vocabList.length > 0
      ? vocabList
      : [{ term: chapter.title, meaning: chapter.summary || 'Key chapter concept', audioLang: chapter.languageCode }];

  const slide3Commands: BlackboardCommand[] = [
    {
      id: `${chapter.id}-s3-title`,
      startMs: 180,
      durationMs: 900,
      action: 'write_text',
      x: 0.08,
      y: 0.08,
      text: isArabic ? 'New Words (RIGHT ← LEFT)' : 'New Words to Learn',
      fontSize: 26,
      color: '#67E8F9',
      teacherGesture: 'write',
    },
    ...vocabItems.map((v, idx) => {
      const glossParts = [v.meaning];
      if (v.malayalam && !ARABIC_RE.test(v.term)) glossParts.push(v.malayalam);
      const line = `${v.term}  —  ${glossParts.join(' · ')}`;
      return {
        id: `${chapter.id}-s3-v-${idx}`,
        startMs: 1200 + idx * 1450,
        durationMs: 1300,
        action: 'write_text' as const,
        x: 0.08,
        y: 0.27 + idx * 0.19,
        text: truncateBoardLine(line, 58),
        fontSize: ARABIC_RE.test(v.term) ? 22 : 19,
        color: idx === 0 ? '#FDE68A' : idx === 1 ? '#86EFAC' : '#F8FAFC',
        teacherGesture: 'point' as const,
      };
    }),
  ];

  const vocabSpoken = vocabItems
    .map((v) =>
      ARABIC_RE.test(v.term)
        ? `${v.meaning}`
        : `${v.term} means ${v.meaning}`,
    )
    .join('. ');

  const block3: LessonBlock = {
    id: `${chapter.id}-b3`,
    type: 'worked_example',
    title: '3. New Words & Meanings',
    spokenText: `Let us learn the important words in this chapter. ${vocabSpoken}. Try repeating each word softly after me!`,
    displayText: vocabItems.map((v) => `${v.term} = ${v.meaning}`).join(' · '),
    durationMs: 7500,
    teacherState: 'writing',
    commands: slide3Commands,
  };

  // Slide 4 — Practice & Quick Recap
  const outcomes = chapter.learningOutcomes.length > 0
    ? chapter.learningOutcomes.slice(0, 2)
    : conceptFallback.slice(0, 2);
  const tryActivity = chapter.activities[0] || `Open the Play step or ask Ms. Ananya for a mini riddle about ${chapter.title}!`;

  const slide4Commands: BlackboardCommand[] = [
    {
      id: `${chapter.id}-s4-title`,
      startMs: 180,
      durationMs: 900,
      action: 'write_text',
      x: 0.08,
      y: 0.08,
      text: 'Quick Recap & Try It!',
      fontSize: 26,
      color: '#86EFAC',
      teacherGesture: 'encourage',
    },
    ...outcomes.map((o, idx) => ({
      id: `${chapter.id}-s4-o-${idx}`,
      startMs: 1200 + idx * 1350,
      durationMs: 1200,
      action: 'write_text' as const,
      x: 0.08,
      y: 0.26 + idx * 0.18,
      text: `✓ ${truncateBoardLine(o, 56)}`,
      fontSize: 18,
      color: '#F8FAFC',
      teacherGesture: 'point' as const,
    })),
    {
      id: `${chapter.id}-s4-act`,
      startMs: 4100,
      durationMs: 1400,
      action: 'show_hint',
      x: 0.08,
      y: 0.66,
      text: `Try: ${truncateBoardLine(tryActivity, 76)}`,
      color: '#FDE68A',
      teacherGesture: 'encourage',
    },
  ];

  const block4: LessonBlock = {
    id: `${chapter.id}-b4`,
    type: 'summary',
    title: '4. Quick Recap & Practice',
    spokenText: `Wonderful work today! You learned: ${outcomes.join('. ')}. Fun practice to try: ${tryActivity}`,
    displayText: `${outcomes.join(' · ')}`,
    durationMs: 6800,
    teacherState: 'celebrating',
    commands: slide4Commands,
  };

  return {
    schemaVersion: '1.0',
    lessonId: getClass1LessonIdForChapter(chapter.id),
    chapterId: chapter.id,
    canonicalChapterId: chapter.id,
    subjectId,
    grade: 1,
    subject: subjectName,
    chapter: chapter.title,
    topic: chapter.coreConcepts[0] || unitMeta?.title || chapter.title,
    sourceType: 'scert_converted',
    curriculumStatus: 'scert_converted',
    estimatedDurationMinutes: 8,
    learningObjectives:
      chapter.learningOutcomes.length > 0 ? chapter.learningOutcomes.slice(0, 4) : conceptFallback,
    blocks: [block1, block2, block3, block4],
    dir: chapter.dir,
    languageCode: chapter.languageCode,
    unitTitle,
    pageRange: chapter.pageRange,
    recommendedScene3dId: chapter.recommendedScene3dId,
    recommendedScene3dLabel: chapter.recommendedScene3dLabel,
  };
}

export const CLASS1_CANONICAL_LESSONS: StructuredLesson[] = CLASS1_CHAPTERS.map(
  buildClass1CanonicalLesson,
);
