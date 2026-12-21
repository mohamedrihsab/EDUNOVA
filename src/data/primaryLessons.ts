import type { StructuredLesson } from '../types/edunova';

export const PRIMARY_LESSONS: StructuredLesson[] = [
  // ── CLASS 1 MATH ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c1-math-numbers-001',
    chapterId: 'c1-math-numbers',
    subjectId: 'math',
    grade: 1,
    subject: 'Mathematics',
    chapter: 'Numbers 1 to 20 & Making 10',
    topic: 'Friends of 10 & Bundling',
    sourceType: 'original_demo',
    curriculumStatus: 'illustrative_unverified',
    estimatedDurationMinutes: 10,
    learningObjectives: [
      'Count objects cleanly up to 20',
      'Remember number pairs that make 10',
      'Spot repeating patterns and rolling/sliding shapes',
    ],
    blocks: [
      {
        id: 'c1m-b1',
        type: 'teacher_introduction',
        title: '1. Counting Mangoes (1 to 10)',
        spokenText:
          'Hello little explorer! Imagine a sweet basket of mangoes. Let us touch and count each mango carefully from one to ten—never skipping, never counting twice!',
        malayalamText:
          'നമസ്കാരം കൂട്ടുകാരാ! നമുക്ക് മാമ്പഴങ്ങൾ ഒന്നുമുതൽ പത്തുവരെ സാവധാനം എണ്ണി നോക്കാം.',
        hindiText:
          'नमस्ते दोस्त! आइए आमों को धीरे-धीरे एक से दस तक गिनते हैं।',
        displayText: 'Count carefully: one touch, one number name!',
        durationMs: 7000,
        teacherState: 'greeting',
        commands: [
          { id: 'c1m-1', startMs: 200, durationMs: 1200, action: 'write_text', x: 0.08, y: 0.14, text: 'Class 1 · Making 10', fontSize: 32, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c1m-2', startMs: 1400, durationMs: 1000, action: 'underline', x: 0.08, y: 0.21, width: 0.42, color: '#F59E0B', teacherGesture: 'point' },
          { id: 'c1m-3', startMs: 2400, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.34, text: '1  2  3  4  5  6  7  8  9  10', fontSize: 28, color: '#67E8F9', teacherGesture: 'explain' },
          { id: 'c1m-4', startMs: 4200, durationMs: 1400, action: 'show_hint', x: 0.08, y: 0.52, text: 'Tip: Touch each object once as you count!', color: '#FDE68A', teacherGesture: 'encourage' },
        ],
      },
      {
        id: 'c1m-b2',
        type: 'worked_example',
        title: '2. Friends of 10 Pairs',
        spokenText:
          'Look at our fraction bar divided into 10 equal squares. If 6 squares are blue, 4 more make 10! If 7 are coloured, 3 more make 10. These are called Friends of 10.',
        malayalamText:
          '10 ചതുരങ്ങളിൽ 6 എണ്ണം നിറം നൽകിയാൽ, ബാക്കി 4 ചേർന്നാൽ 10 ആകും!',
        hindiText:
          '10 खानों में से 6 नीले हैं, तो 4 और मिलकर 10 बनाते हैं।',
        displayText: 'Friends of 10: 6+4, 7+3, 8+2, 9+1, 5+5.',
        durationMs: 9000,
        teacherState: 'writing',
        commands: [
          { id: 'c1m-5', startMs: 200, durationMs: 800, action: 'write_text', x: 0.08, y: 0.12, text: 'Friends of 10', fontSize: 26, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c1m-6', startMs: 1100, durationMs: 1800, action: 'draw_fraction_bar', x: 0.08, y: 0.25, width: 0.72, height: 0.13, parts: 10, highlighted: 6, color: '#635BFF', label: '6 + 4 = 10', teacherGesture: 'point' },
          { id: 'c1m-7', startMs: 3200, durationMs: 1800, action: 'draw_fraction_bar', x: 0.08, y: 0.45, width: 0.72, height: 0.13, parts: 10, highlighted: 7, color: '#10B981', label: '7 + 3 = 10', teacherGesture: 'point' },
          { id: 'c1m-8', startMs: 5400, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.68, text: '10 + 4 = 14 (1 bundle of ten + 4 ones)', fontSize: 21, color: '#FDE68A', teacherGesture: 'explain' },
        ],
      },
      {
        id: 'c1m-b3',
        type: 'summary',
        title: '3. Quick Check & Summary',
        spokenText:
          'Wonderful job! Remember: 5 + 5 = 10, 6 + 4 = 10, and 1 bundle of 10 plus 3 sticks makes 13. Ready for a playful quiz?',
        displayText: '1 bundle of 10 + extra ones = teen numbers (11–19).',
        durationMs: 6500,
        teacherState: 'celebrating',
        commands: [
          { id: 'c1m-9', startMs: 200, durationMs: 1200, action: 'write_text', x: 0.08, y: 0.18, text: 'Great Counting!', fontSize: 30, color: '#86EFAC', teacherGesture: 'encourage' },
          { id: 'c1m-10', startMs: 1400, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.34, text: '1+9 = 2+8 = 3+7 = 4+6 = 5+5 = 10', fontSize: 22, color: '#F8FAFC', teacherGesture: 'point' },
          { id: 'c1m-11', startMs: 3200, durationMs: 1500, action: 'show_hint', x: 0.08, y: 0.54, text: 'Try the Class 1 Quiz next!', color: '#67E8F9', teacherGesture: 'ask' },
        ],
      },
    ],
  },

  // ── CLASS 1 ENGLISH ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c1-eng-family-001',
    chapterId: 'c1-eng-family',
    subjectId: 'english',
    grade: 1,
    subject: 'English',
    chapter: 'My Family, Greetings & Phonics',
    topic: 'Polite Greetings & CVC Sounds',
    sourceType: 'original_demo',
    curriculumStatus: 'illustrative_unverified',
    estimatedDurationMinutes: 8,
    learningObjectives: [
      'Use polite greeting phrases naturally',
      'Blend 3-letter short vowel words (cat, sun, pot)',
    ],
    blocks: [
      {
        id: 'c1e-b1',
        type: 'teacher_introduction',
        title: '1. Magic Polite Words',
        spokenText:
          'Good morning! When we smile and say Good morning, Please, Thank you, and Sorry, we make everyone around us happy.',
        malayalamText:
          'സുപ്രഭാതം! ദയവായി (Please), നന്ദി (Thank you), ക്ഷമിക്കണം (Sorry) എന്നീ നല്ല വാക്കുകൾ നമുക്ക് പഠിക്കാം.',
        hindiText:
          'सुप्रभात! नमस्ते, कृपया, धन्यवाद और माफ़ कीजिए जैसे मीठे शब्द सबको खुश करते हैं।',
        displayText: 'Good morning · Please · Thank you · Sorry.',
        durationMs: 7000,
        teacherState: 'greeting',
        commands: [
          { id: 'c1e-1', startMs: 200, durationMs: 1200, action: 'write_text', x: 0.08, y: 0.14, text: 'Polite Greetings', fontSize: 32, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c1e-2', startMs: 1400, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.30, text: '• Good morning!   • Please', fontSize: 23, color: '#86EFAC', teacherGesture: 'explain' },
          { id: 'c1e-3', startMs: 3000, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.44, text: '• Thank you!      • Sorry', fontSize: 23, color: '#67E8F9', teacherGesture: 'point' },
        ],
      },
      {
        id: 'c1e-b2',
        type: 'concept_explanation',
        title: '2. Sound It Out: CVC Words',
        spokenText:
          'Let us blend letter sounds slowly! /c/ + /a/ + /t/ says CAT. /s/ + /u/ + /n/ says SUN. /p/ + /o/ + /t/ says POT.',
        displayText: 'Blend sounds together to read short 3-letter words.',
        durationMs: 8000,
        teacherState: 'explaining',
        commands: [
          { id: 'c1e-4', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.14, text: 'Phonics Blending', fontSize: 28, color: '#FDE68A', teacherGesture: 'write' },
          { id: 'c1e-5', startMs: 1400, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.30, text: 'c  +  a  +  t   →   cat', fontSize: 26, color: '#F8FAFC', teacherGesture: 'point' },
          { id: 'c1e-6', startMs: 3100, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.46, text: 's  +  u  +  n   →   sun', fontSize: 26, color: '#67E8F9', teacherGesture: 'point' },
          { id: 'c1e-7', startMs: 4800, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.62, text: 'p  +  o  +  t   →   pot', fontSize: 26, color: '#86EFAC', teacherGesture: 'encourage' },
        ],
      },
    ],
  },

  // ── CLASS 1 EVS & HELPERS ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c1-evs-world-001',
    chapterId: 'c1-sci-surroundings',
    subjectId: 'science',
    grade: 1,
    subject: 'Science',
    chapter: 'My Body, Senses & Clean Habits',
    topic: 'Five Senses & Caring Helpers',
    sourceType: 'original_demo',
    curriculumStatus: 'illustrative_unverified',
    estimatedDurationMinutes: 8,
    learningObjectives: [
      'Name our 5 sense organs and their jobs',
      'Spot living things and helpful community members',
    ],
    blocks: [
      {
        id: 'c1s-b1',
        type: 'teacher_introduction',
        title: '1. Our Five Wonderful Senses',
        spokenText:
          'Your body has five superpowers! Eyes help us see, ears help us hear, nose helps us smell, tongue helps us taste, and skin helps us feel.',
        malayalamText:
          'കണ്ണുകൾ കാണാനും, ചെവികൾ കേൾക്കാനും, മൂക്ക് മണക്കാനും, നാവ് രുചിക്കാനും, ത്വക്ക് സ്പർശിക്കാനും സഹായിക്കുന്നു.',
        displayText: 'Eyes (see) · Ears (hear) · Nose (smell) · Tongue (taste) · Skin (touch).',
        durationMs: 8000,
        teacherState: 'explaining',
        commands: [
          { id: 'c1s-1', startMs: 200, durationMs: 1200, action: 'write_text', x: 0.08, y: 0.14, text: 'My 5 Sense Organs', fontSize: 30, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c1s-2', startMs: 1500, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.30, text: 'Eyes → See     |  Ears → Hear', fontSize: 22, color: '#67E8F9', teacherGesture: 'point' },
          { id: 'c1s-3', startMs: 3100, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.45, text: 'Nose → Smell   |  Tongue → Taste', fontSize: 22, color: '#86EFAC', teacherGesture: 'point' },
          { id: 'c1s-4', startMs: 4700, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.60, text: 'Skin → Feel hot, cold, soft, rough', fontSize: 22, color: '#FDE68A', teacherGesture: 'encourage' },
        ],
      },
      {
        id: 'c1s-b2',
        type: 'blackboard_animation',
        title: '2. Plants Are Living Things Too!',
        spokenText:
          'Even though plants stay in one spot, they grow, drink water through their roots, and make food with sunlight — so plants are living things just like us.',
        displayText: 'Plants grow and need water, air, and sunlight.',
        durationMs: 7500,
        teacherState: 'pointing',
        commands: [
          { id: 'c1s-5', startMs: 200, durationMs: 900, action: 'write_text', x: 0.08, y: 0.09, text: 'Living Thing: A Plant', fontSize: 26, color: '#86EFAC', teacherGesture: 'write' },
          { id: 'c1s-6', startMs: 1200, durationMs: 3500, action: 'draw_plant_diagram', x: 0.25, y: 0.22, width: 0.5, height: 0.65, teacherGesture: 'point' },
        ],
      },
    ],
  },

  // ── CLASS 1 MALAYALAM ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c1-mal-vowels-001',
    chapterId: 'c1-mal-akshara',
    subjectId: 'malayalam',
    grade: 1,
    subject: 'Malayalam',
    chapter: 'സ്വരാക്ഷരങ്ങളും ലളിതപദങ്ങളും',
    topic: 'Vowels (അ–ഔ) & Nature Words',
    sourceType: 'original_demo',
    curriculumStatus: 'illustrative_unverified',
    estimatedDurationMinutes: 8,
    learningObjectives: [
      'Hear short vs. long Malayalam vowels clearly',
      'Read simple starter words with picture meanings',
    ],
    blocks: [
      {
        id: 'c1ml-b1',
        type: 'teacher_introduction',
        title: '1. സ്വരാക്ഷരങ്ങൾ (Malayalam Vowels)',
        spokenText:
          'Let us read Malayalam vowels gently: a as in amma, aa as in aana, i as in ila, ee as in eecha, u as in urumbu.',
        malayalamText:
          'അ - അമ്മ, ആ - ആന, ഇ - ഇല, ഈ - ഈച്ച, ഉ - ഉറുമ്പ്. ഇവ നമുക്ക് ഒരുമിച്ച് വായിക്കാം!',
        displayText: 'അ (അമ്മ) · ആ (ആന) · ഇ (ഇല) · ഉ (ഉറുമ്പ്)',
        durationMs: 7500,
        teacherState: 'greeting',
        commands: [
          { id: 'c1ml-1', startMs: 200, durationMs: 1200, action: 'write_text', x: 0.08, y: 0.14, text: 'സ്വരാക്ഷരങ്ങൾ (Vowels)', fontSize: 30, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c1ml-2', startMs: 1500, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.30, text: 'അ — അമ്മ (Mother)     ആ — ആന (Elephant)', fontSize: 22, color: '#67E8F9', teacherGesture: 'point' },
          { id: 'c1ml-3', startMs: 3100, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.45, text: 'ഇ — ഇല (Leaf)         ഈ — ഈച്ച (Fly)', fontSize: 22, color: '#86EFAC', teacherGesture: 'point' },
          { id: 'c1ml-4', startMs: 4700, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.60, text: 'ഉ — ഉറുമ്പ് (Ant)      ഊ — ഊഞ്ഞാൽ (Swing)', fontSize: 22, color: '#FDE68A', teacherGesture: 'encourage' },
        ],
      },
    ],
  },

  // ── CLASS 1 HINDI ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c1-hin-swar-001',
    chapterId: 'c1-hin-swar',
    subjectId: 'hindi',
    grade: 1,
    subject: 'Hindi',
    chapter: 'स्वरमाला और मीना का परिवार',
    topic: 'Vowels & Two-Letter Words',
    sourceType: 'original_demo',
    curriculumStatus: 'illustrative_unverified',
    estimatedDurationMinutes: 8,
    learningObjectives: [
      'Read core Hindi vowels and simple two-letter words without matra',
    ],
    blocks: [
      {
        id: 'c1hi-b1',
        type: 'teacher_introduction',
        title: '1. स्वर और दो अक्षर वाले शब्द',
        spokenText:
          'Namaste! Let us blend simple Hindi letters to read everyday words: ghar means house, jal means water, and phal means fruit.',
        hindiText:
          'नमस्ते! घ और र मिलकर घर बनता है। ज और ल मिलकर जल, और फ और ल मिलकर फल बनता है।',
        displayText: 'घर (House) · जल (Water) · फल (Fruit) · आम (Mango)',
        durationMs: 7500,
        teacherState: 'greeting',
        commands: [
          { id: 'c1hi-1', startMs: 200, durationMs: 1200, action: 'write_text', x: 0.08, y: 0.14, text: 'हिंदी स्वर और शब्द', fontSize: 30, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c1hi-2', startMs: 1500, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.30, text: 'अ  आ  इ  ई  उ  ऊ  ए  ऐ  ओ  औ', fontSize: 23, color: '#FDE68A', teacherGesture: 'point' },
          { id: 'c1hi-3', startMs: 3200, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.48, text: 'घ + र = घर   |   ज + ल = जल   |   फ + ल = फल', fontSize: 22, color: '#86EFAC', teacherGesture: 'explain' },
          { id: 'c1hi-4', startMs: 4900, durationMs: 1400, action: 'show_hint', x: 0.08, y: 0.66, text: 'Remember the straight top line (शिरोरेखा)!', color: '#67E8F9', teacherGesture: 'encourage' },
        ],
      },
    ],
  },

  // ── CLASS 2 MATH ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c2-math-placevalue-001',
    chapterId: 'c2-math-placevalue',
    subjectId: 'math',
    grade: 2,
    subject: 'Mathematics',
    chapter: 'Counting in Groups & Numbers to 100',
    topic: 'Tens, Ones & Equal Groups',
    sourceType: 'original_demo',
    curriculumStatus: 'illustrative_unverified',
    estimatedDurationMinutes: 11,
    learningObjectives: [
      'Group items into Tens and Ones up to 100',
      'Connect equal groups to repeated addition',
    ],
    blocks: [
      {
        id: 'c2m-b1',
        type: 'teacher_introduction',
        title: '1. Counting Seashells in Bundles of 10',
        spokenText:
          'At the beach, counting 47 loose shells one by one is slow. When we tie them into bundles of 10, we quickly see 4 Tens and 7 Ones — that is 47!',
        malayalamText:
          '47 കക്കകൾ എണ്ണാൻ 10 എണ്ണം വീതം 4 കെട്ടുകളും ബാക്കി 7 എണ്ണവും മാറ്റിയാൽ വേഗത്തിൽ എണ്ണാം.',
        displayText: '47 = 4 Tens (40) + 7 Ones (7).',
        durationMs: 7500,
        teacherState: 'explaining',
        commands: [
          { id: 'c2m-1', startMs: 200, durationMs: 1100, action: 'write_text', x: 0.08, y: 0.14, text: 'Class 2 · Tens & Ones', fontSize: 32, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c2m-2', startMs: 1500, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.30, text: '47  =  4 Tens  +  7 Ones  =  40 + 7', fontSize: 24, color: '#67E8F9', teacherGesture: 'point' },
          { id: 'c2m-3', startMs: 3200, durationMs: 1800, action: 'draw_decimal_grid', x: 0.12, y: 0.44, width: 0.30, height: 0.40, highlighted: 47, color: '#635BFF', label: '47 out of 100', teacherGesture: 'point' },
          { id: 'c2m-4', startMs: 5200, durationMs: 1400, action: 'write_text', x: 0.48, y: 0.56, text: '4 full rows of 10\n+ 7 single squares', fontSize: 20, color: '#FDE68A', teacherGesture: 'encourage' },
        ],
      },
      {
        id: 'c2m-b2',
        type: 'worked_example',
        title: '2. Equal Groups & Fair Sharing',
        spokenText:
          'When 3 plates each hold 4 laddoos, we add 4 + 4 + 4 to get 12. That is 3 groups of 4, which we also write as 3 times 4 equals 12!',
        displayText: '3 equal groups of 4 = 4 + 4 + 4 = 12.',
        durationMs: 7000,
        teacherState: 'writing',
        commands: [
          { id: 'c2m-5', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.16, text: 'Grouping & Sharing', fontSize: 28, color: '#86EFAC', teacherGesture: 'write' },
          { id: 'c2m-6', startMs: 1400, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.34, text: '4 + 4 + 4  =  3 × 4  =  12', fontSize: 26, color: '#F8FAFC', teacherGesture: 'point' },
          { id: 'c2m-7', startMs: 3200, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.54, text: 'Share 12 sweets among 3 friends → 4 each!', fontSize: 21, color: '#FDE68A', teacherGesture: 'encourage' },
        ],
      },
    ],
  },

  // ── CLASS 2 ENGLISH ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c2-eng-stories-001',
    chapterId: 'c2-eng-stories',
    subjectId: 'english',
    grade: 2,
    subject: 'English',
    chapter: 'Everyday Stories, Actions & Harmony',
    topic: 'Action Words & Describing Words',
    sourceType: 'original_demo',
    curriculumStatus: 'illustrative_unverified',
    estimatedDurationMinutes: 8,
    learningObjectives: [
      'Spot verbs (action words) and adjectives (describing words) in short sentences',
    ],
    blocks: [
      {
        id: 'c2e-b1',
        type: 'teacher_introduction',
        title: '1. Verbs & Adjectives in Action',
        spokenText:
          'In the sentence "Diya rides her blue bicycle", the word blue describes the bicycle so it is an adjective, and rides tells what Diya does so it is an action word, or verb!',
        displayText: 'Adjective describes a noun · Verb shows the action.',
        durationMs: 7500,
        teacherState: 'explaining',
        commands: [
          { id: 'c2e-1', startMs: 200, durationMs: 1100, action: 'write_text', x: 0.08, y: 0.14, text: 'Class 2 · Action & Describing Words', fontSize: 28, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c2e-2', startMs: 1500, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.34, text: 'Diya rides her blue bicycle.', fontSize: 26, color: '#FDE68A', teacherGesture: 'point' },
          { id: 'c2e-3', startMs: 3200, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.50, text: '• rides = action word (verb)\n• blue = describing word (adjective)', fontSize: 21, color: '#86EFAC', teacherGesture: 'explain' },
        ],
      },
    ],
  },

  // ── CLASS 2 EVS & SEASONS ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c2-evs-seasons-001',
    chapterId: 'c2-sci-seasons',
    subjectId: 'science',
    grade: 2,
    subject: 'Science',
    chapter: 'Seasons, Water & Animals Around Us',
    topic: 'Seasons, Saving Water & Safety',
    sourceType: 'original_demo',
    curriculumStatus: 'illustrative_unverified',
    estimatedDurationMinutes: 8,
    learningObjectives: [
      'Match India’s three main seasons to daily life',
      'Recall road safety signal meanings',
    ],
    blocks: [
      {
        id: 'c2s-b1',
        type: 'teacher_introduction',
        title: '1. Summer, Monsoon & Winter',
        spokenText:
          'We wear light cotton clothes in hot summer, carry umbrellas during the monsoon rains, and stay cozy in woollen sweaters during winter.',
        displayText: 'Summer (cotton) · Monsoon (umbrella) · Winter (woollen).',
        durationMs: 7000,
        teacherState: 'explaining',
        commands: [
          { id: 'c2s-1', startMs: 200, durationMs: 1100, action: 'write_text', x: 0.08, y: 0.14, text: 'Three Seasons & Rain', fontSize: 30, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c2s-2', startMs: 1400, durationMs: 2600, action: 'draw_water_cycle', x: 0.12, y: 0.25, width: 0.72, height: 0.52, teacherGesture: 'point' },
        ],
      },
    ],
  },

  // ── CLASS 3 MATH: HUNDREDS ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c3-math-hundreds-001',
    chapterId: 'c3-math-hundreds',
    subjectId: 'math',
    grade: 3,
    subject: 'Mathematics',
    chapter: 'House of Hundreds & Double Century',
    topic: '3-Digit Place Value & Mental Jumps',
    sourceType: 'original_demo',
    curriculumStatus: 'illustrative_unverified',
    estimatedDurationMinutes: 12,
    learningObjectives: [
      'Expand 3-digit numbers into Hundreds, Tens, and Ones',
      'Jump mentally to reach 100 and 200',
    ],
    blocks: [
      {
        id: 'c3m1-b1',
        type: 'teacher_introduction',
        title: '1. Welcome to the House of Hundreds',
        spokenText:
          'In Class 3, numbers grow bigger and more exciting! One century is 100, and two centuries — a double century — is 200. Let us break 346 into 300 + 40 + 6.',
        displayText: 'H - T - O: 346 = 300 + 40 + 6.',
        durationMs: 7500,
        teacherState: 'greeting',
        commands: [
          { id: 'c3m1-1', startMs: 200, durationMs: 1200, action: 'write_text', x: 0.08, y: 0.14, text: 'Class 3 · House of Hundreds', fontSize: 30, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c3m1-2', startMs: 1600, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.30, text: '346  =  3 Hundreds + 4 Tens + 6 Ones', fontSize: 23, color: '#67E8F9', teacherGesture: 'point' },
          { id: 'c3m1-3', startMs: 3200, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.48, text: 'Century = 100    |    Double Century = 200', fontSize: 22, color: '#FDE68A', teacherGesture: 'explain' },
          { id: 'c3m1-4', startMs: 4900, durationMs: 1400, action: 'show_hint', x: 0.08, y: 0.65, text: 'Watch out for zeros: 305 = 300 + 0 + 5 (not 35!)', color: '#86EFAC', teacherGesture: 'encourage' },
        ],
      },
    ],
  },

  // ── CLASS 3 MATH: FAIR SHARE & UNITS ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c3-math-fairshare-001',
    chapterId: 'c3-math-fairshare',
    subjectId: 'math',
    grade: 3,
    subject: 'Mathematics',
    chapter: 'Fair Share, Time, Filling & Lifting',
    topic: 'Halves, Quarters & Metric Units',
    sourceType: 'original_demo',
    curriculumStatus: 'illustrative_unverified',
    estimatedDurationMinutes: 12,
    learningObjectives: [
      'Compare 1/2 and 1/4 visually',
      'Recall 1 kg = 1000 g, 1 L = 1000 mL, and 1 hour = 60 min',
    ],
    blocks: [
      {
        id: 'c3m2-b1',
        type: 'blackboard_animation',
        title: '1. Fair Share: 1/2 vs. 1/4',
        spokenText:
          'When two friends share one chapati equally, each gets one half. When four friends share it, each gets one quarter. More equal shares mean smaller pieces!',
        displayText: '1/2 is larger than 1/4 of the same whole.',
        durationMs: 8500,
        teacherState: 'writing',
        commands: [
          { id: 'c3m2-1', startMs: 200, durationMs: 900, action: 'write_text', x: 0.08, y: 0.10, text: 'Fair Share: Equal Parts', fontSize: 28, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c3m2-2', startMs: 1200, durationMs: 1800, action: 'draw_fraction_bar', x: 0.08, y: 0.26, width: 0.72, height: 0.13, parts: 2, highlighted: 1, color: '#635BFF', label: '1/2 (Half)', teacherGesture: 'point' },
          { id: 'c3m2-3', startMs: 3200, durationMs: 1800, action: 'draw_fraction_bar', x: 0.08, y: 0.46, width: 0.72, height: 0.13, parts: 4, highlighted: 1, color: '#06B6D4', label: '1/4 (Quarter)', teacherGesture: 'point' },
          { id: 'c3m2-4', startMs: 5200, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.68, text: '1 kg = 1000 g   ·   1 L = 1000 mL   ·   1 hr = 60 min', fontSize: 20, color: '#FDE68A', teacherGesture: 'explain' },
        ],
      },
    ],
  },

  // ── CLASS 3 ENGLISH: SANTOOR ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c3-eng-santoor-001',
    chapterId: 'c3-eng-santoor',
    subjectId: 'english',
    grade: 3,
    subject: 'English',
    chapter: 'Colours, Paper Boats & Chandrayaan',
    topic: 'Rhyming Poetry & Space Reading',
    sourceType: 'original_demo',
    curriculumStatus: 'illustrative_unverified',
    estimatedDurationMinutes: 10,
    learningObjectives: [
      'Spot rhyming endings in poetry',
      'Read simple factual lines about Chandrayaan and the Moon',
    ],
    blocks: [
      {
        id: 'c3e-b1',
        type: 'teacher_introduction',
        title: '1. Paper Boats & Chandrayaan',
        spokenText:
          'From floating paper boats in a stream to sending India’s Chandrayaan spacecraft to the Moon, reading opens doors to both imagination and science!',
        displayText: 'Rhyming pairs: boat/float · star/far · night/bright.',
        durationMs: 7500,
        teacherState: 'greeting',
        commands: [
          { id: 'c3e-1', startMs: 200, durationMs: 1100, action: 'write_text', x: 0.08, y: 0.14, text: 'Class 3 · Poetry & Chandrayaan', fontSize: 28, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c3e-2', startMs: 1400, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.32, text: 'boat ↔ float    |    star ↔ far    |    night ↔ bright', fontSize: 21, color: '#67E8F9', teacherGesture: 'point' },
          { id: 'c3e-3', startMs: 3200, durationMs: 1800, action: 'draw_planet_orbits', x: 0.56, y: 0.44, width: 0.38, height: 0.44, teacherGesture: 'point' },
          { id: 'c3e-4', startMs: 4200, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.54, text: 'Chandrayaan explored the Moon\n(Earth’s natural satellite).', fontSize: 20, color: '#FDE68A', teacherGesture: 'encourage' },
        ],
      },
    ],
  },

  // ── CLASS 3 EVS: PLANTS & NATURE ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c3-evs-nature-001',
    chapterId: 'c3-sci-wondrous',
    subjectId: 'science',
    grade: 3,
    subject: 'Science',
    chapter: 'Getting to Know Plants & Gifts of Nature',
    topic: 'Herbs, Shrubs, Trees & Directions',
    sourceType: 'original_demo',
    curriculumStatus: 'illustrative_unverified',
    estimatedDurationMinutes: 10,
    learningObjectives: [
      'Classify herbs, shrubs, and trees',
      'Recall the four cardinal directions using the morning Sun',
    ],
    blocks: [
      {
        id: 'c3s-b1',
        type: 'blackboard_animation',
        title: '1. Knowing Plants Around Us',
        spokenText:
          'Look at the plant on our blackboard: roots hold it in soil and drink water, the stem carries it up, leaves cook food in sunlight, and flowers make seeds. Small soft plants are herbs, woody bushes are shrubs, and tall thick plants are trees!',
        displayText: 'Herb (soft stem) · Shrub (woody bush) · Tree (tall trunk).',
        durationMs: 8500,
        teacherState: 'explaining',
        commands: [
          { id: 'c3s-1', startMs: 200, durationMs: 900, action: 'write_text', x: 0.08, y: 0.09, text: 'Class 3 · Herbs, Shrubs & Trees', fontSize: 26, color: '#86EFAC', teacherGesture: 'write' },
          { id: 'c3s-2', startMs: 1200, durationMs: 3200, action: 'draw_plant_diagram', x: 0.08, y: 0.22, width: 0.42, height: 0.65, teacherGesture: 'point' },
          { id: 'c3s-3', startMs: 3400, durationMs: 1800, action: 'write_text', x: 0.54, y: 0.34, text: '• Herb: Mint, Coriander\n• Shrub: Hibiscus, Rose\n• Tree: Mango, Coconut', fontSize: 20, color: '#FDE68A', teacherGesture: 'explain' },
        ],
      },
    ],
  },
];
