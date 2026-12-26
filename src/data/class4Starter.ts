import type { AudioLangCode } from './class1Canonical';

export interface PrimaryStoryWord {
  term: string;
  meaning: string;
  example: string;
  lang: AudioLangCode;
  dir: 'ltr' | 'rtl';
}

export interface PrimaryStoryQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
}

export interface PrimaryStoryChapter {
  id: string;
  grade: 1 | 2 | 3 | 4;
  subjectId: string;
  subjectLabel: string;
  title: string;
  shortSubtitle: string;
  storyText: string;
  languageCode: AudioLangCode;
  dir: 'ltr' | 'rtl';
  secondaryText?: string;
  secondaryLang?: AudioLangCode;
  secondaryLabel?: string;
  words: PrimaryStoryWord[];
  questions: PrimaryStoryQuestion[];
  /** Present for Class 1 canonical SCERT chapters so we launch the full interactive chapter player. */
  canonicalChapterId?: string;
  /** Present when matching an existing animated Class 2-3 lesson. */
  lessonId?: string;
  /** Present when matching an existing primary curriculum chapter ID. */
  curriculumChapterId?: string;
  completed?: boolean;
  starsEarned?: number;
}

export const CLASS4_STARTER_CHAPTERS: PrimaryStoryChapter[] = [
  {
    id: 'c4-math-fractions',
    grade: 4,
    subjectId: 'math',
    subjectLabel: 'Maths',
    title: 'Pizza Fractions & Equal Shares',
    shortSubtitle: 'Halves, quarters, and fair sharing',
    languageCode: 'en-IN',
    dir: 'ltr',
    storyText:
      'Meera and her three friends shared one warm round pizza. First they cut it down the middle into two equal halves. Then they cut each half again to make four equal quarters. Each friend got one quarter, which we write as one over four. Fractions always mean sharing into equal pieces!',
    words: [
      { term: 'Half', meaning: 'One of two equal parts (1/2).', example: 'Half of a mango goes to Maya.', lang: 'en-IN', dir: 'ltr' },
      { term: 'Quarter', meaning: 'One of four equal parts (1/4).', example: 'Four quarters make one whole pizza.', lang: 'en-IN', dir: 'ltr' },
      { term: 'Whole', meaning: 'The full item before cutting.', example: 'One whole roti is complete.', lang: 'en-IN', dir: 'ltr' },
      { term: 'Equal', meaning: 'Exact same size or amount.', example: 'Every friend gets an equal share.', lang: 'en-IN', dir: 'ltr' },
    ],
    questions: [
      {
        id: 'c4-m1-q1',
        question: 'If you cut a pizza into 4 equal slices and eat 1 slice, what fraction did you eat?',
        options: ['One half', 'One quarter', 'One whole', 'Two halves'],
        correctIndex: 1,
        hint: 'Count how many equal slices make the whole pizza — four!',
      },
      {
        id: 'c4-m1-q2',
        question: 'How many halves make one whole apple?',
        options: ['1', '2', '3', '4'],
        correctIndex: 1,
        hint: 'Cut one apple right down the middle.',
      },
      {
        id: 'c4-m1-q3',
        question: 'What must be true about fraction pieces?',
        options: ['They must be red', 'They must be equal in size', 'They must be tiny', 'They must be square'],
        correctIndex: 1,
        hint: 'Fair sharing means every piece is the exact same size.',
      },
    ],
  },
  {
    id: 'c4-math-multiplication',
    grade: 4,
    subjectId: 'math',
    subjectLabel: 'Maths',
    title: 'Mango Market Bundles',
    shortSubtitle: 'Fast counting with times tables',
    languageCode: 'en-IN',
    dir: 'ltr',
    storyText:
      'At Uncle Raju’s mango stall, mangoes sit in neat baskets of six. Instead of counting every single mango one by one, Arjun counts by sixes: six, twelve, eighteen, twenty-four! Four baskets of six mangoes make twenty-four sweet mangoes in a snap.',
    words: [
      { term: 'Bundle', meaning: 'A neat group of items together.', example: 'A bundle of six mangoes.', lang: 'en-IN', dir: 'ltr' },
      { term: 'Multiply', meaning: 'Fast repeated addition of equal groups.', example: '4 times 6 equals 24.', lang: 'en-IN', dir: 'ltr' },
      { term: 'Product', meaning: 'The answer when we multiply.', example: 'The product of 3 and 5 is 15.', lang: 'en-IN', dir: 'ltr' },
    ],
    questions: [
      {
        id: 'c4-m2-q1',
        question: '3 baskets each hold 5 oranges. How many oranges are there in all?',
        options: ['8', '12', '15', '20'],
        correctIndex: 2,
        hint: 'Count by fives three times: 5, 10, 15!',
      },
      {
        id: 'c4-m2-q2',
        question: 'What is 4 × 6?',
        options: ['20', '24', '26', '18'],
        correctIndex: 1,
        hint: 'Add 6 + 6 + 6 + 6.',
      },
    ],
  },
  {
    id: 'c4-eng-river',
    grade: 4,
    subjectId: 'english',
    subjectLabel: 'English',
    title: 'The Paper Boat Journey',
    shortSubtitle: 'Action words and cozy storytelling',
    languageCode: 'en-IN',
    dir: 'ltr',
    storyText:
      'After the warm afternoon rain, Lila folded a bright yellow paper boat. She gently placed it into the sparkling stream beside the garden wall. The little boat bobbed, glided, and sailed past floating lotus leaves toward the wide river. Lila waved goodbye and smiled.',
    words: [
      { term: 'Glided', meaning: 'Moved smoothly and softly across water.', example: 'The paper boat glided past the stones.', lang: 'en-IN', dir: 'ltr' },
      { term: 'Sparkling', meaning: 'Shining brightly with little flashes of light.', example: 'The rain left sparkling puddles.', lang: 'en-IN', dir: 'ltr' },
      { term: 'Folded', meaning: 'Bent paper neatly to make a shape.', example: 'Lila folded a crisp yellow boat.', lang: 'en-IN', dir: 'ltr' },
      { term: 'Stream', meaning: 'A small, gentle flowing river.', example: 'The stream ran past the garden.', lang: 'en-IN', dir: 'ltr' },
    ],
    questions: [
      {
        id: 'c4-e1-q1',
        question: 'What colour was Lila’s paper boat?',
        options: ['Blue', 'Yellow', 'Green', 'Red'],
        correctIndex: 1,
        hint: 'Think of the bright colour of sunshine in the story.',
      },
      {
        id: 'c4-e1-q2',
        question: 'Which word in the story is an action word (verb)?',
        options: ['Garden', 'Sparkling', 'Glided', 'Lotus'],
        correctIndex: 2,
        hint: 'Action words tell us what someone or something did.',
      },
    ],
  },
  {
    id: 'c4-evs-water',
    grade: 4,
    subjectId: 'science',
    subjectLabel: 'Science & Nature',
    title: 'Where Do Clouds Come From?',
    shortSubtitle: 'Sun, water drops, clouds, and rain',
    languageCode: 'en-IN',
    dir: 'ltr',
    storyText:
      'Every sunny morning, warm sunbeams gently lift tiny invisible water drops from ponds, rivers, and wet leaves up into the sky. High up where the air is cool, the drops cuddle together to build fluffy white clouds. When a cloud becomes heavy and cool, down falls happy rain to water our trees and fill our ponds again!',
    words: [
      { term: 'Evaporation', meaning: 'Water rising into the air as tiny invisible drops.', example: 'Warm sun helps puddles dry by evaporation.', lang: 'en-IN', dir: 'ltr' },
      { term: 'Cloud', meaning: 'Lots of tiny cool water drops floating together.', example: 'Fluffy clouds sail across the blue sky.', lang: 'en-IN', dir: 'ltr' },
      { term: 'Rain', meaning: 'Water falling back down from heavy clouds.', example: 'Rain helps green paddy fields grow.', lang: 'en-IN', dir: 'ltr' },
    ],
    questions: [
      {
        id: 'c4-s1-q1',
        question: 'What warms pond water so tiny drops rise into the sky?',
        options: ['The Moon', 'The Sun', 'Big fish', 'Pebbles'],
        correctIndex: 1,
        hint: 'It shines brightly in the daytime sky!',
      },
      {
        id: 'c4-s1-q2',
        question: 'What happens when a cloud gets heavy with water drops?',
        options: ['It turns into sand', 'It falls as rain', 'It stops floating forever', 'It turns purple'],
        correctIndex: 1,
        hint: 'Think about monsoon afternoons in Kerala!',
      },
    ],
  },
  {
    id: 'c4-mal-river',
    grade: 4,
    subjectId: 'malayalam',
    subjectLabel: 'Malayalam',
    title: 'പുഴയും വഞ്ചിയും (River & Boat)',
    shortSubtitle: 'Simple Malayalam nature words',
    languageCode: 'en-IN',
    dir: 'ltr',
    storyText:
      'In Kerala, peaceful backwaters flow past tall green coconut palms and blooming pink lotus flowers. A gentle wooden boat, called a vallam, glides across the cool river while children wave from the shore.',
    secondaryText: 'കേരളത്തിലെ മനോഹരമായ പുഴയിലൂടെ ഒരു ചെറിയ വഞ്ചി ഒഴുകി പോകുന്നു. താമരപ്പൂക്കൾ വിരിഞ്ഞു നിൽക്കുന്നു.',
    secondaryLang: 'ml-IN',
    secondaryLabel: 'മലയാളം',
    words: [
      { term: 'പുഴ (Puzha)', meaning: 'River', example: 'The cool river flows quietly.', lang: 'ml-IN', dir: 'ltr' },
      { term: 'വഞ്ചി (Vanchi)', meaning: 'Boat', example: 'A wooden boat floats on water.', lang: 'ml-IN', dir: 'ltr' },
      { term: 'താമര (Thamara)', meaning: 'Lotus flower', example: 'Pink lotus blooms in the pond.', lang: 'ml-IN', dir: 'ltr' },
    ],
    questions: [
      {
        id: 'c4-ml1-q1',
        question: 'What does “വഞ്ചി (Vanchi)” mean in English?',
        options: ['Tree', 'Boat', 'Cloud', 'Bird'],
        correctIndex: 1,
        hint: 'It floats softly across Kerala’s backwaters!',
      },
    ],
  },
  {
    id: 'c4-ict-safety',
    grade: 4,
    subjectId: 'ict',
    subjectLabel: 'Smart Tech',
    title: 'Kind & Safe Digital Friends',
    shortSubtitle: 'Passwords, breaks, and polite clicks',
    languageCode: 'en-IN',
    dir: 'ltr',
    storyText:
      'Computers and tablets help us read stories, draw, and learn new wonders. A smart Class 4 explorer remembers three golden rules: keep secret passwords only for grown-ups, rest your eyes every twenty minutes, and always ask a parent before chatting online!',
    words: [
      { term: 'Password', meaning: 'A secret key kept safe with grown-ups.', example: 'Never share your password with strangers.', lang: 'en-IN', dir: 'ltr' },
      { term: 'Eye Break', meaning: 'Looking far away to rest your eyes.', example: 'Take a short stretch break after reading.', lang: 'en-IN', dir: 'ltr' },
      { term: 'Kind Click', meaning: 'Using polite words and safe learning apps.', example: 'Be a polite friend on the computer.', lang: 'en-IN', dir: 'ltr' },
    ],
    questions: [
      {
        id: 'c4-i1-q1',
        question: 'Who should you share your secret password with?',
        options: ['Strangers online', 'Only your parents or teacher', 'Every friend at school', 'A pop-up ad'],
        correctIndex: 1,
        hint: 'Only trusted grown-ups need to know your password.',
      },
    ],
  },
];

export const CLASS4_DEMO_STUDENT = {
  id: 'stu-kiran',
  name: 'Kiran Nair',
  preferredName: 'Kiran',
  grade: 4,
  board: 'Kerala State SCERT',
  medium: 'English Medium',
  avatarUrl: '',
  points: 710,
  dailyGoalMinutes: 30,
  voiceEnabled: true,
  aiChatEnabled: true,
  breakReminderMinutes: 20,
};
