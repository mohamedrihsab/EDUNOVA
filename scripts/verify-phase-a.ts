/**
 * Comprehensive Phase A Audit & Verification Suite.
 * Verifies 100% canonical SCERT Kerala Class 1 completeness, multilingual vocab
 * coverage, activity bindings, question quality, grade quarantine, and schema parity.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  ACTIVE_GRADES,
  ARCHIVED_GRADES,
  CLASS_REGISTRY,
  getActiveClasses,
  getArchivedClasses,
  isGradeActive,
  isGradeArchived,
} from '../src/data/archivedGrades.ts';
import {
  APPWRITE_CLASS1_SCHEMA,
  CLASS1_ACTIVITIES,
  CLASS1_CHAPTERS,
  CLASS1_QUESTION_PAPERS,
  CLASS1_QUESTIONS,
  CLASS1_SUBJECTS,
  CLASS1_UNITS,
  getClass1ActivitiesForChapter,
  getClass1CompletenessStats,
  getClass1QuestionsForChapter,
} from '../src/data/class1Canonical.ts';

const assert = (cond: boolean, msg: string) => {
  if (!cond) throw new Error(`PHASE_A_FAIL: ${msg}`);
};

// 1. Grade Quarantine Verification
assert(ACTIVE_GRADES.length === 1 && ACTIVE_GRADES[0] === 1, 'ACTIVE_GRADES must strictly be [1]');
assert(ARCHIVED_GRADES.join(',') === '2,3,6', 'ARCHIVED_GRADES must be [2,3,6]');
assert(isGradeActive(1) === true, 'Class 1 must be active');
assert(!isGradeActive(2) && !isGradeActive(3) && !isGradeActive(6), 'Classes 2/3/6 must not be active');
assert(isGradeArchived(2) && isGradeArchived(3) && isGradeArchived(6), 'Classes 2/3/6 must be archived');
assert(getActiveClasses().length === 1 && getArchivedClasses().length === 3, 'Registry counts mismatch');

// 2. Canonical Subject / Unit / Chapter Verification
assert(CLASS1_SUBJECTS.length === 5, `Expected 5 subjects, got ${CLASS1_SUBJECTS.length}`);
assert(CLASS1_UNITS.length === 43, `Expected 43 units, got ${CLASS1_UNITS.length}`);
assert(CLASS1_CHAPTERS.length === 101, `Expected 101 chapters, got ${CLASS1_CHAPTERS.length}`);
assert(CLASS1_ACTIVITIES.length === 202, `Expected 202 activities (2 per chapter), got ${CLASS1_ACTIVITIES.length}`);
assert(CLASS1_QUESTION_PAPERS.length === 4, `Expected 4 Term-I papers, got ${CLASS1_QUESTION_PAPERS.length}`);

const arabic = CLASS1_SUBJECTS.find((s) => s.id === 'c1-arabic');
const ict = CLASS1_SUBJECTS.find((s) => s.id === 'c1-ict');
const mal = CLASS1_SUBJECTS.find((s) => s.id === 'c1-malayalam');
assert(Boolean(arabic && arabic.dir === 'rtl' && arabic.chapterCount === 18), 'Arabic must be RTL with 18 chapters');
assert(Boolean(ict && ict.chapterCount === 15), 'ICT must be separate subject with 15 chapters');
assert(Boolean(mal && mal.chapterCount === 45), 'Malayalam must have 45 chapters');

// 3. Unique IDs, Audio, Multilingual Vocab, Activities & Questions
const chIds = new Set<string>();
const actIds = new Set<string>();
const qIds = new Set<string>();

for (const ch of CLASS1_CHAPTERS) {
  assert(!chIds.has(ch.id), `Duplicate chapter ID: ${ch.id}`);
  chIds.add(ch.id);

  assert(ch.grade === 1, `Non-Class-1 chapter leaked: ${ch.id}`);
  assert(Boolean(ch.audioScript.trim()), `Missing audioScript: ${ch.id}`);
  assert(Boolean(ch.audioScriptEn.trim()), `Missing audioScriptEn: ${ch.id}`);
  assert(Boolean(ch.audioScriptLocal.trim()), `Missing audioScriptLocal: ${ch.id}`);
  assert(ch.recommendedScene3dId !== 'water_cycle' && (ch.recommendedToolId as string) !== 'decimals', `Class 6 leak in ${ch.id}`);

  for (const v of ch.vocabulary) {
    assert(Boolean(v.malayalam && v.malayalam.trim()), `Missing Malayalam vocab for "${v.term}" in ${ch.id}`);
    assert(Boolean(v.hindi && v.hindi.trim()), `Missing Hindi vocab for "${v.term}" in ${ch.id}`);
  }

  const acts = getClass1ActivitiesForChapter(ch.id);
  assert(acts.length === 2, `Expected 2 activities for ${ch.id}, got ${acts.length}`);
  assert(acts.some((a) => a.stepType === 'play') && acts.some((a) => a.stepType === 'practice'), `Missing play/practice in ${ch.id}`);
  for (const a of acts) {
    assert(!actIds.has(a.id), `Duplicate activity ID: ${a.id}`);
    actIds.add(a.id);
    JSON.parse(a.configJson); // Must be valid JSON
  }

  const qs = getClass1QuestionsForChapter(ch.id);
  assert(qs.length >= 3, `Expected >=3 MCQs for ${ch.id}, got ${qs.length}`);
  for (const q of qs) {
    assert(!qIds.has(q.id), `Duplicate question ID: ${q.id}`);
    qIds.add(q.id);
    assert(q.options.length >= 2, `MCQ has fewer than 2 options: ${q.id}`);
    assert(q.options.some((o) => o.id === q.correctOptionId), `Missing answer key option in ${q.id}`);
  }
}

// 4. Stats & Zero Placeholder Distractors
const stats = getClass1CompletenessStats();
assert(stats.vocabMissingMalayalam === 0, `Missing Malayalam vocab count: ${stats.vocabMissingMalayalam}`);
assert(stats.vocabMissingHindi === 0, `Missing Hindi vocab count: ${stats.vocabMissingHindi}`);
assert(stats.placeholderDistractorCount === 0, `Found placeholder distractors: ${stats.placeholderDistractorCount}`);

// 5. Appwrite Schema JSON Parity
const schemaJson = JSON.parse(readFileSync(resolve(process.cwd(), 'scripts/appwrite-class1-schema.json'), 'utf8'));
assert(schemaJson.collections.length === 12, `Expected 12 collections in JSON schema, got ${schemaJson.collections.length}`);
assert(APPWRITE_CLASS1_SCHEMA.length === 12, `Expected 12 collections in TS schema, got ${APPWRITE_CLASS1_SCHEMA.length}`);
const jsonIds = schemaJson.collections.map((c: { collectionId: string }) => c.collectionId).sort().join(',');
const tsIds = APPWRITE_CLASS1_SCHEMA.map((c) => c.collectionId).sort().join(',');
assert(jsonIds === tsIds, `Schema IDs mismatch between TS (${tsIds}) and JSON (${jsonIds})`);

// Print full Phase A report
const perSubject = CLASS1_SUBJECTS.map((s) => {
  const chs = CLASS1_CHAPTERS.filter((c) => c.subjectId === s.id);
  const vocabCount = chs.reduce((acc, c) => acc + c.vocabulary.length, 0);
  const qCount = CLASS1_QUESTIONS.filter((q) => q.subjectId === s.id).length;
  const actCount = CLASS1_ACTIVITIES.filter((a) => a.subjectId === s.id).length;
  return {
    id: s.id,
    name: s.name,
    dir: s.dir,
    lang: s.languageCode,
    books: s.bookTitles.length,
    units: s.unitCount,
    chapters: s.chapterCount,
    vocab: vocabCount,
    activities: actCount,
    questions: qCount,
  };
});

console.log(
  JSON.stringify(
    {
      status: 'PHASE_A_PASSED',
      stats,
      classesRegistry: CLASS_REGISTRY.map((c) => ({ id: c.id, status: c.status, phase: c.phase })),
      perSubject,
      schemaCollections: schemaJson.collections.length,
    },
    null,
    2,
  ),
);
