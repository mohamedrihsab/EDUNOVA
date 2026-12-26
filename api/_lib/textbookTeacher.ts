import {
  CLASS1_CHAPTERS,
  getClass1ActivitiesForChapter,
  getClass1ChapterById,
  getClass1QuestionsForChapter,
  getClass1SubjectById,
  getClass1UnitById,
  type CanonicalChapter,
} from '../../src/data/class1Canonical.ts';
import { CHAPTERS } from '../../src/data/curriculum.ts';
import { LESSONS } from '../../src/data/lessons.ts';
import type { ChapterRecord, StructuredLesson } from '../../src/types/edunova.ts';

export interface TextbookTeacherInput {
  question: string;
  chapterId?: string;
  board: string;
  grade: number;
  subject: string;
  chapter: string;
  topic: string;
  currentSlideText?: string;
  language: 'en-IN' | 'ml-IN' | 'hi-IN' | 'en-ml';
  mode: string;
  fallbackReason: string;
  groundingStatus?: string;
  sourceReferences?: string[];
}

export interface TextbookTeacherResponse {
  response_type: string;
  title: string;
  spoken_text: string;
  display_text: string;
  explanation_steps: string[];
  board_note?: string;
  suggested_next_action: string;
  follow_up_question?: string;
  language: 'en-IN' | 'ml-IN' | 'hi-IN' | 'en-ml';
  grade_level: number;
  grounding_status: string;
  source_references: string[];
  model: string;
  source_mode: 'textbook_offline';
  model_label: string;
  fallback_reason: string;
  live_available: false;
  matched_chapter_id?: string;
}

const STOP_WORDS = new Set([
  'the', 'is', 'a', 'an', 'of', 'to', 'in', 'on', 'for', 'and', 'or', 'it', 'this', 'that',
  'what', 'why', 'how', 'can', 'you', 'please', 'tell', 'me', 'about', 'with', 'give',
  'explain', 'simple', 'simply', 'words', 'lesson', 'chapter', 'class', 'child', 'very',
  'short', 'from', 'more', 'help', 'remember', 'does', 'work', 'say', 'mean', 'meaning',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function scoreOverlap(queryTokens: string[], haystack: string): number {
  if (!queryTokens.length || !haystack) return 0;
  const hay = haystack.toLowerCase();
  let score = 0;
  for (const tok of queryTokens) {
    if (hay.includes(tok)) score += 1;
  }
  return score;
}

function cleanSpeech(text: string): string {
  return text
    .replace(/[*_`#>]+/g, ' ')
    .replace(/[\\{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function findClass1Chapter(input: TextbookTeacherInput): CanonicalChapter | undefined {
  if (input.chapterId) {
    const byId = getClass1ChapterById(input.chapterId);
    if (byId) return byId;
  }
  const chTitle = input.chapter.trim().toLowerCase();
  if (chTitle) {
    const exact = CLASS1_CHAPTERS.find((c) => c.title.toLowerCase() === chTitle);
    if (exact) return exact;
    const partial = CLASS1_CHAPTERS.find(
      (c) =>
        c.title.toLowerCase().includes(chTitle) ||
        chTitle.includes(c.title.toLowerCase()),
    );
    if (partial) return partial;
  }
  const tokens = tokenize(`${input.chapter} ${input.topic} ${input.question} ${input.subject}`);
  let best: CanonicalChapter | undefined;
  let bestScore = 0;
  for (const ch of CLASS1_CHAPTERS) {
    const s = scoreOverlap(
      tokens,
      `${ch.title} ${ch.summary} ${ch.coreConcepts.join(' ')} ${ch.learningOutcomes.join(' ')} ${ch.vocabulary.map((v) => `${v.term} ${v.meaning}`).join(' ')}`,
    );
    if (s > bestScore) {
      bestScore = s;
      best = ch;
    }
  }
  return bestScore > 0 ? best : undefined;
}

function findUpperChapter(input: TextbookTeacherInput): ChapterRecord | undefined {
  if (input.chapterId) {
    const byId = CHAPTERS.find((c) => c.id === input.chapterId);
    if (byId) return byId;
  }
  const chTitle = input.chapter.trim().toLowerCase();
  const gradeMatches = CHAPTERS.filter((c) => c.grade === input.grade);
  const pool = gradeMatches.length > 0 ? gradeMatches : CHAPTERS;
  if (chTitle) {
    const exact = pool.find((c) => c.title.toLowerCase() === chTitle);
    if (exact) return exact;
    const partial = pool.find(
      (c) =>
        c.title.toLowerCase().includes(chTitle) ||
        chTitle.includes(c.title.toLowerCase()),
    );
    if (partial) return partial;
  }
  const tokens = tokenize(`${input.chapter} ${input.topic} ${input.question}`);
  let best: ChapterRecord | undefined;
  let bestScore = 0;
  for (const ch of pool) {
    const s = scoreOverlap(
      tokens,
      `${ch.title} ${ch.overview} ${ch.learningObjectives.join(' ')} ${ch.keyVocabulary.map((v) => `${v.term} ${v.meaning}`).join(' ')}`,
    );
    if (s > bestScore) {
      bestScore = s;
      best = ch;
    }
  }
  return bestScore > 0 ? best : pool[0];
}

function findLesson(input: TextbookTeacherInput): StructuredLesson | undefined {
  if (input.chapterId) {
    const byChapter = LESSONS.find((l) => l.chapterId === input.chapterId);
    if (byChapter) return byChapter;
  }
  const chTitle = input.chapter.trim().toLowerCase();
  return LESSONS.find(
    (l) =>
      l.grade === input.grade &&
      (l.chapter.toLowerCase() === chTitle ||
        l.chapter.toLowerCase().includes(chTitle) ||
        l.topic.toLowerCase().includes(input.topic.toLowerCase())),
  );
}

function buildClass1Reply(ch: CanonicalChapter, input: TextbookTeacherInput): TextbookTeacherResponse {
  const unit = getClass1UnitById(ch.unitId);
  const subject = getClass1SubjectById(ch.subjectId);
  const questions = getClass1QuestionsForChapter(ch.id);
  const activities = getClass1ActivitiesForChapter(ch.id);
  const qTokens = tokenize(input.question);
  const mode = (input.mode || 'explain').toLowerCase();

  // Rank vocabulary, questions, and activities against the student's question
  const rankedVocab = [...ch.vocabulary]
    .map((v) => ({ v, score: scoreOverlap(qTokens, `${v.term} ${v.meaning} ${v.malayalam || ''} ${v.hindi || ''}`) }))
    .sort((a, b) => b.score - a.score);
  const topVocab = rankedVocab.slice(0, 3).map((x) => x.v);

  const rankedQs = [...questions]
    .map((q) => ({ q, score: scoreOverlap(qTokens, `${q.prompt} ${q.hint} ${q.explanation}`) }))
    .sort((a, b) => b.score - a.score);
  const topQ = rankedQs[0]?.q;

  const firstAct = activities[0];
  const refLabel = `SCERT Class 1 ${subject?.name || input.subject} · ${unit ? `Unit ${unit.unitNumber}: ${unit.title} · ` : ''}${ch.title} (pp. ${ch.pageRange})`;
  const storyEn = ch.audioScriptEn || ch.summary || ch.audioScript;
  const firstSentence = storyEn.split(/(?<=[.!?])\s+/)[0] || ch.summary;

  let title = `${ch.title} — Textbook Teacher`;
  let display = '';
  let spoken = '';
  let steps: string[] = [];
  let followUp = '';
  let boardNote = '';
  let nextAction = 'Try the Story Audio or Step 3 Play game for this chapter.';

  if (mode === 'malayalam' || input.language === 'ml-IN') {
    const mlTerms = ch.vocabulary
      .filter((v) => v.malayalam)
      .slice(0, 3)
      .map((v) => `${v.term} — ${v.malayalam} (${v.meaning})`);
    const mlIntro =
      ch.languageCode === 'ml-IN' && ch.audioScriptLocal
        ? ch.audioScriptLocal
        : `${ch.title} എന്ന പാഠത്തിന്റെ പ്രധാന ആശയം: ${firstSentence}`;
    title = `${ch.title} · മലയാളം വിശദീകരണം`;
    display = mlIntro;
    spoken =
      ch.languageCode === 'ml-IN' && ch.audioScriptLocal
        ? ch.audioScriptLocal
        : `${firstSentence} ${mlTerms.length ? `പ്രധാന വാക്കുകൾ: ${mlTerms.slice(0, 2).map((t) => t.split('(')[0]).join(', ')}.` : ''}`;
    steps = mlTerms.length > 0 ? mlTerms : ch.learningOutcomes.slice(0, 3);
    followUp = topQ ? `ചെറിയ ചോദ്യം: ${topQ.hint}` : 'ഈ പാഠത്തിലെ ഒരു പുതിയ വാക്ക് ഉറക്കെ വായിച്ചു നോക്കൂ!';
    boardNote = mlTerms[0] || ch.coreConcepts[0] || ch.title;
  } else if (mode === 'hindi' || input.language === 'hi-IN') {
    const hiTerms = ch.vocabulary
      .filter((v) => v.hindi)
      .slice(0, 3)
      .map((v) => `${v.term} — ${v.hindi} (${v.meaning})`);
    title = `${ch.title} · हिन्दी व्याख्या`;
    display = `चलो "${ch.title}" को आसान शब्दों में समझते हैं! ${firstSentence}`;
    spoken = `Chalo ${ch.title} ko aasaan shabdon mein samajhte hain. ${firstSentence}`;
    steps = hiTerms.length > 0 ? hiTerms : ch.learningOutcomes.slice(0, 3);
    followUp = topQ ? `Hint: ${topQ.hint}` : 'Is paath ka ek naya shabd bolkar dekho!';
    boardNote = hiTerms[0] || ch.coreConcepts[0] || ch.title;
  } else if (mode === 'example') {
    title = `Fun Example · ${ch.title}`;
    const v = topVocab[0];
    display = firstAct
      ? `Let us try a real activity from your textbook: ${firstAct.title}. ${firstAct.instruction}`
      : topQ
        ? `Here is a quick riddle from your chapter: ${topQ.prompt}`
        : `Think about "${v?.term || ch.title}": ${v?.meaning || firstSentence}`;
    spoken = cleanSpeech(display);
    steps = [
      ...(topVocab.slice(0, 2).map((item) => `Key word: ${item.term} means ${item.meaning}${item.malayalam ? ` (${item.malayalam})` : ''}`)),
      ...(topQ ? [`Riddle hint: ${topQ.hint}`] : []),
      ...(ch.activities[0] ? [`Try at home: ${ch.activities[0]}`] : []),
    ].slice(0, 4);
    followUp = topQ ? `Can you guess: ${topQ.prompt}` : `Can you spot one thing around your house that matches "${ch.coreConcepts[0] || ch.title}"?`;
    boardNote = firstAct ? `${firstAct.title}: ${firstAct.passCriteria}` : ch.coreConcepts[0] || ch.title;
    nextAction = 'Open Step 3 Play & Interact to practice this with a game.';
  } else if (mode === 'hint' || mode === 'socratic') {
    title = `Gentle Hint · ${ch.title}`;
    display = topQ
      ? `Here is a tiny clue from your textbook: ${topQ.hint}`
      : `Take it one small step at a time: ${firstSentence}`;
    spoken = cleanSpeech(display);
    steps = [
      ...(ch.coreConcepts.slice(0, 2).map((c) => `Remember: ${c}`)),
      ...(topVocab.slice(0, 2).map((v) => `${v.term} → ${v.meaning}`)),
    ].slice(0, 3);
    followUp = topQ ? topQ.prompt : `What is one word you remember from "${ch.title}"?`;
    boardNote = `Clue: ${topQ?.hint || ch.coreConcepts[0] || ch.title}`;
    nextAction = 'Say the answer aloud, then try Step 5 Master Quiz.';
  } else if (mode === 'summary') {
    title = `3 Tiny Points · ${ch.title}`;
    const points =
      ch.learningOutcomes.length >= 2
        ? ch.learningOutcomes.slice(0, 3)
        : [...ch.coreConcepts.slice(0, 2), ...ch.vocabulary.slice(0, 2).map((v) => `${v.term}: ${v.meaning}`)].slice(0, 3);
    display = `Here is your quick Class 1 recap for "${ch.title}": ${points.join('. ')}.`;
    spoken = cleanSpeech(display);
    steps = points;
    followUp = topVocab[0] ? `Can you tell me what "${topVocab[0].term}" means?` : `Which part of "${ch.title}" did you enjoy the most?`;
    boardNote = points.slice(0, 2).join(' · ');
    nextAction = 'Ready for Step 5 Master Quiz?';
  } else if (mode === 'simple') {
    title = `Simple Story · ${ch.title}`;
    const shortStory = storyEn.split(/(?<=[.!?])\s+/).slice(0, 3).join(' ');
    display = shortStory || ch.summary;
    spoken = cleanSpeech(display);
    steps = [
      ...ch.coreConcepts.slice(0, 2).map((c) => `Remember: ${c}`),
      ...(topVocab[0] ? [`New word: ${topVocab[0].term} — ${topVocab[0].meaning}${topVocab[0].malayalam ? ` (Malayalam: ${topVocab[0].malayalam})` : ''}`] : []),
    ];
    followUp = topQ ? `Now try this tiny question: ${topQ.prompt}` : 'Tap Listen above and read one sentence along with me!';
    boardNote = ch.coreConcepts.slice(0, 3).join(' · ') || ch.title;
  } else if (mode === 'why' || mode === 'harder') {
    title = `Let Us Look Closer · ${ch.title}`;
    display = topQ?.explanation
      ? `${firstSentence} Why it matters: ${topQ.explanation}`
      : `${firstSentence} Every time you practice this step, your brain remembers it faster and connects it to the next unit.`;
    spoken = cleanSpeech(display);
    steps = [
      ...(ch.learningOutcomes.slice(0, 2)),
      ...(topQ?.explanation ? [`Explanation: ${topQ.explanation}`] : []),
      ...(ch.activities[0] ? [`Extra challenge: ${ch.activities[0]}`] : []),
    ].slice(0, 4);
    followUp = topQ ? topQ.prompt : `How would you show "${ch.coreConcepts[0] || ch.title}" to a friend?`;
    boardNote = ch.learningOutcomes[0] || ch.coreConcepts[0] || ch.title;
  } else {
    // Default 'explain' — tailor directly to matched question tokens
    const bestVocab = rankedVocab[0]?.score > 0 ? rankedVocab[0].v : undefined;
    const bestQ = rankedQs[0]?.score > 0 ? rankedQs[0].q : undefined;
    const isEnMl = input.language === 'en-ml';

    if (bestVocab) {
      display = `"${bestVocab.term}" means ${bestVocab.meaning}.${
        bestVocab.malayalam && isEnMl ? ` In Malayalam: ${bestVocab.malayalam}.` : ''
      } In this chapter ("${ch.title}"), ${firstSentence}`;
      title = `${bestVocab.term} · Textbook Answer`;
    } else if (bestQ) {
      display = `${bestQ.explanation} ${bestQ.hint ? `Helpful clue: ${bestQ.hint}` : ''}`;
      title = `${ch.title} · Textbook Answer`;
    } else {
      display = `${storyEn.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ')}`;
      if (isEnMl && topVocab[0]?.malayalam) {
        display += ` (Key word: ${topVocab[0].term} = ${topVocab[0].malayalam})`;
      }
      title = `${ch.title} · Textbook Answer`;
    }
    spoken = cleanSpeech(display);
    steps = [
      ...topVocab.slice(0, 2).map((v) => `${v.term}: ${v.meaning}${v.malayalam ? ` (${v.malayalam})` : ''}`),
      ...(ch.coreConcepts.length > 0 ? [`Key idea: ${ch.coreConcepts[0]}`] : []),
      ...(bestQ ? [`Tip: ${bestQ.hint}`] : ch.learningOutcomes[0] ? [`Goal: ${ch.learningOutcomes[0]}`] : []),
    ].slice(0, 4);
    followUp = topQ ? topQ.prompt : `Would you like a fun example or a Malayalam word tip for "${ch.title}"?`;
    boardNote = bestVocab
      ? `${bestVocab.term} = ${bestVocab.meaning}`
      : ch.coreConcepts.slice(0, 2).join(' · ') || ch.title;
  }

  return {
    response_type: mode === 'hint' || mode === 'socratic' ? 'hint' : mode === 'summary' ? 'summary' : 'explanation',
    title,
    spoken_text: spoken,
    display_text: display,
    explanation_steps: steps,
    board_note: boardNote,
    suggested_next_action: nextAction,
    follow_up_question: followUp,
    language: input.language,
    grade_level: 1,
    grounding_status: input.groundingStatus || 'grounded_in_curriculum_index',
    source_references: input.sourceReferences?.length ? input.sourceReferences : [refLabel],
    model: 'textbook-teacher-free',
    source_mode: 'textbook_offline',
    model_label: 'Textbook Teacher (Free · Offline)',
    fallback_reason: input.fallbackReason,
    live_available: false,
    matched_chapter_id: ch.id,
  };
}

function buildUpperReply(
  ch: ChapterRecord | undefined,
  lesson: StructuredLesson | undefined,
  input: TextbookTeacherInput,
): TextbookTeacherResponse {
  const qTokens = tokenize(input.question);
  const mode = (input.mode || 'explain').toLowerCase();
  const titleBase = ch?.title || lesson?.chapter || input.chapter;
  const vocab = ch?.keyVocabulary || [];
  const rankedVocab = [...vocab]
    .map((v) => ({ v, score: scoreOverlap(qTokens, `${v.term} ${v.meaning} ${v.malayalam || ''} ${v.hindi || ''}`) }))
    .sort((a, b) => b.score - a.score);
  const bestVocab = rankedVocab[0]?.score > 0 ? rankedVocab[0].v : vocab[0];
  const workedExamples = ch?.workedExamples || [];
  const bestExample = workedExamples[0];
  const matchedBlock = lesson?.blocks
    .map((b) => ({ b, score: scoreOverlap(qTokens, `${b.title} ${b.displayText} ${b.spokenText}`) }))
    .sort((a, b) => b.score - a.score)[0]?.b;

  const slideText = input.currentSlideText || matchedBlock?.displayText || ch?.overview || '';
  const refLabel = ch
    ? `SCERT Class ${ch.grade} · ${ch.title} (${ch.sourceLabel})`
    : `Class ${input.grade} ${input.subject} · ${titleBase}`;

  let title = `${titleBase} — Textbook Teacher`;
  let display = '';
  let spoken = '';
  let steps: string[] = [];
  let followUp = '';
  let boardNote = '';
  let nextAction = 'Try the interactive worked examples or chapter assessment.';

  if (mode === 'malayalam' || input.language === 'ml-IN') {
    const mlBlock = lesson?.blocks.find((b) => b.malayalamText)?.malayalamText;
    const mlTerms = vocab
      .filter((v) => v.malayalam)
      .slice(0, 3)
      .map((v) => `${v.term} — ${v.malayalam} (${v.meaning})`);
    title = `${titleBase} · മലയാളം`;
    display = mlBlock || `${titleBase}: ${slideText}`;
    spoken = cleanSpeech(mlBlock || slideText);
    steps = mlTerms.length > 0 ? mlTerms : (ch?.learningObjectives || []).slice(0, 3);
    followUp = 'ഈ ആശയം സ്വന്തം വാക്കുകളിൽ ഒരിക്കൽ കൂടി പറഞ്ഞു നോക്കൂ!';
    boardNote = mlTerms[0] || slideText.slice(0, 90);
  } else if (mode === 'hindi' || input.language === 'hi-IN') {
    const hiBlock = lesson?.blocks.find((b) => b.hindiText)?.hindiText;
    const hiTerms = vocab
      .filter((v) => v.hindi)
      .slice(0, 3)
      .map((v) => `${v.term} — ${v.hindi} (${v.meaning})`);
    title = `${titleBase} · हिन्दी`;
    display = hiBlock || `${titleBase}: ${slideText}`;
    spoken = cleanSpeech(hiBlock || slideText);
    steps = hiTerms.length > 0 ? hiTerms : (ch?.learningObjectives || []).slice(0, 3);
    followUp = 'इस अध्याय का एक उदाहरण अपनी कॉपी में लिखकर देखें!';
    boardNote = hiTerms[0] || slideText.slice(0, 90);
  } else if (mode === 'example' && bestExample) {
    title = `Worked Example · ${bestExample.title}`;
    display = `${bestExample.problem} — Answer: ${bestExample.answer}.`;
    spoken = cleanSpeech(`${bestExample.title}. ${bestExample.problem}. ${bestExample.steps.join('. ')}. Answer: ${bestExample.answer}.`);
    steps = [...bestExample.steps, `Final Answer: ${bestExample.answer}`];
    followUp = 'Try changing the numbers in this problem and solving it on paper!';
    boardNote = `${bestExample.title} → ${bestExample.answer}`;
    nextAction = 'Try another problem in the Chapter Assessment.';
  } else if (mode === 'summary') {
    title = `Quick Recap · ${titleBase}`;
    const points = (ch?.learningObjectives || lesson?.learningObjectives || [slideText]).slice(0, 4);
    display = `Key takeaways for "${titleBase}": ${points.join('. ')}.`;
    spoken = cleanSpeech(display);
    steps = points;
    followUp = ch?.commonMistakes?.[0]
      ? `Watch out: ${ch.commonMistakes[0]}`
      : 'Which step feels easiest to explain in your own words?';
    boardNote = points.slice(0, 2).join(' · ');
  } else if (mode === 'hint' || mode === 'socratic') {
    title = `Guided Hint · ${titleBase}`;
    display = ch?.commonMistakes?.[0]
      ? `Helpful hint — watch out for this common slip: ${ch.commonMistakes[0]}`
      : `Focus first on this key idea: ${slideText}`;
    spoken = cleanSpeech(display);
    steps = [
      ...(ch?.learningObjectives.slice(0, 2) || []),
      ...(bestVocab ? [`Remember: ${bestVocab.term} means ${bestVocab.meaning}`] : []),
    ].slice(0, 3);
    followUp = bestExample
      ? `What is your first step to solve: ${bestExample.problem}?`
      : `How would you explain "${input.topic}" using a daily-life example?`;
    boardNote = bestVocab ? `${bestVocab.term} = ${bestVocab.meaning}` : input.topic;
  } else if (mode === 'simple') {
    title = `Simple Explanation · ${titleBase}`;
    display = ch?.realLifeExample
      ? `Think of it like this: ${ch.realLifeExample}. In short: ${slideText}`
      : `In simple words: ${ch?.overview || slideText}`;
    spoken = cleanSpeech(display);
    steps = [
      ...(bestVocab ? [`Key word: ${bestVocab.term} — ${bestVocab.meaning}`] : []),
      ...(ch?.learningObjectives.slice(0, 2) || []),
    ].slice(0, 3);
    followUp = 'Would you like a step-by-step worked example next?';
    boardNote = ch?.realLifeExample || slideText.slice(0, 90);
  } else if (mode === 'why' || mode === 'harder') {
    title = `Why It Works · ${titleBase}`;
    display = bestExample
      ? `${ch?.overview || slideText} Look how it works in "${bestExample.title}": ${bestExample.steps[0] || bestExample.answer}.`
      : `${ch?.overview || slideText}`;
    spoken = cleanSpeech(display);
    steps = [
      ...(ch?.learningObjectives.slice(0, 2) || []),
      ...(ch?.commonMistakes?.[0] ? [`Common mistake to avoid: ${ch.commonMistakes[0]}`] : []),
      ...(ch?.formulas?.[0] ? [`Key rule: ${ch.formulas[0].label}`] : []),
    ].slice(0, 4);
    followUp = 'Can you check where this idea applies outside the classroom?';
    boardNote = ch?.formulas?.[0]?.label || input.topic;
  } else {
    const matchedVocab = rankedVocab[0]?.score > 0 ? rankedVocab[0].v : undefined;
    if (matchedVocab) {
      display = `${matchedVocab.term}: ${matchedVocab.meaning}.${
        matchedVocab.malayalam && input.language === 'en-ml' ? ` (${matchedVocab.malayalam})` : ''
      } ${slideText}`;
      title = `${matchedVocab.term} · Textbook Answer`;
    } else {
      display = matchedBlock?.spokenText || ch?.overview || slideText || `Here are the textbook notes for ${titleBase}.`;
    }
    spoken = cleanSpeech(display);
    steps = [
      ...(matchedVocab ? [`Term: ${matchedVocab.term} — ${matchedVocab.meaning}`] : []),
      ...(ch?.learningObjectives.slice(0, 2) || []),
      ...(bestExample ? [`Example: ${bestExample.problem} → ${bestExample.answer}`] : []),
    ].slice(0, 4);
    followUp = bestVocab
      ? `Try writing one sentence using "${bestVocab.term}".`
      : `Want a worked example or a Malayalam summary for "${titleBase}"?`;
    boardNote = matchedVocab
      ? `${matchedVocab.term} = ${matchedVocab.meaning}`
      : (ch?.learningObjectives[0] || input.topic).slice(0, 90);
  }

  return {
    response_type: mode === 'hint' || mode === 'socratic' ? 'hint' : mode === 'summary' ? 'summary' : 'explanation',
    title,
    spoken_text: spoken,
    display_text: display,
    explanation_steps: steps,
    board_note: boardNote,
    suggested_next_action: nextAction,
    follow_up_question: followUp,
    language: input.language,
    grade_level: input.grade,
    grounding_status: input.groundingStatus || 'grounded_in_curriculum_index',
    source_references: input.sourceReferences?.length ? input.sourceReferences : [refLabel],
    model: 'textbook-teacher-free',
    source_mode: 'textbook_offline',
    model_label: 'Textbook Teacher (Free · Offline)',
    fallback_reason: input.fallbackReason,
    live_available: false,
    matched_chapter_id: ch?.id || lesson?.chapterId,
  };
}

export function buildTextbookTeacherReply(input: TextbookTeacherInput): TextbookTeacherResponse {
  if (input.grade === 1) {
    const c1 = findClass1Chapter(input);
    if (c1) return buildClass1Reply(c1, input);
  }
  const upperCh = findUpperChapter(input);
  const lesson = findLesson(input);
  return buildUpperReply(upperCh, lesson, input);
}
