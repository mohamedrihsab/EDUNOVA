/**
 * Syllabus-free Kindergarten (KG) Early Childhood Development Content.
 * Designed for joyful play, listening, rhythm, vocabulary, and curiosity (ages 3–5).
 */

export interface KgPhonicsCard {
  letter: string;
  soundLabel: string;
  word: string;
  spoken: string;
  emoji: string;
  color: string;
}

export interface KgWordCard {
  id: string;
  label: string;
  helper?: string;
  meaning?: string;
  emoji: string;
  group: string;
  spoken: string;
  lang: 'en-IN' | 'ml-IN';
}

export interface KgMalayalamVowel {
  letter: string;
  phonetic: string;
  word: string;
  meaning: string;
  emoji: string;
  color: string;
}

export interface KgRhymeCard {
  id: string;
  title: string;
  lines: string[];
  emoji: string;
  color: string;
}

export interface KgShapeCard {
  id: string;
  name: string;
  everyday: string;
  sides: string;
  color: string;
}

export interface KgColorMix {
  id: string;
  first: string;
  firstHex: string;
  second: string;
  secondHex: string;
  result: string;
  resultHex: string;
  example: string;
  emoji: string;
}

export interface KgDailyPlanBlock {
  day: string;
  english: string;
  malayalam: string;
  maths: string;
  fun: string;
}

export const KG_ENGLISH_ALPHABET: KgPhonicsCard[] = [
  { letter: 'A', soundLabel: 'a-a', word: 'Apple', spoken: 'A for Apple!', emoji: '🍎', color: 'bg-rose-100 border-rose-300 text-rose-900 dark:bg-rose-950/60 dark:border-rose-700 dark:text-rose-100' },
  { letter: 'B', soundLabel: 'buh', word: 'Ball', spoken: 'B for Ball!', emoji: '⚽', color: 'bg-sky-100 border-sky-300 text-sky-900 dark:bg-sky-950/60 dark:border-sky-700 dark:text-sky-100' },
  { letter: 'C', soundLabel: 'kuh', word: 'Cat', spoken: 'C for Cat! Meow!', emoji: '🐱', color: 'bg-amber-100 border-amber-300 text-amber-900 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-100' },
  { letter: 'D', soundLabel: 'duh', word: 'Duck', spoken: 'D for Duck! Quack!', emoji: '🦆', color: 'bg-yellow-100 border-yellow-300 text-yellow-900 dark:bg-yellow-950/60 dark:border-yellow-700 dark:text-yellow-100' },
  { letter: 'E', soundLabel: 'eh', word: 'Elephant', spoken: 'E for Elephant!', emoji: '🐘', color: 'bg-indigo-100 border-indigo-300 text-indigo-900 dark:bg-indigo-950/60 dark:border-indigo-700 dark:text-indigo-100' },
  { letter: 'F', soundLabel: 'fuh', word: 'Fish', spoken: 'F for Fish!', emoji: '🐟', color: 'bg-cyan-100 border-cyan-300 text-cyan-900 dark:bg-cyan-950/60 dark:border-cyan-700 dark:text-cyan-100' },
  { letter: 'G', soundLabel: 'guh', word: 'Grapes', spoken: 'G for Grapes!', emoji: '🍇', color: 'bg-violet-100 border-violet-300 text-violet-900 dark:bg-violet-950/60 dark:border-violet-700 dark:text-violet-100' },
  { letter: 'H', soundLabel: 'huh', word: 'House', spoken: 'H for House!', emoji: '🏠', color: 'bg-orange-100 border-orange-300 text-orange-900 dark:bg-orange-950/60 dark:border-orange-700 dark:text-orange-100' },
  { letter: 'I', soundLabel: 'ih', word: 'Ice Cream', spoken: 'I for Ice Cream!', emoji: '🍦', color: 'bg-pink-100 border-pink-300 text-pink-900 dark:bg-pink-950/60 dark:border-pink-700 dark:text-pink-100' },
  { letter: 'J', soundLabel: 'juh', word: 'Juice', spoken: 'J for Juice!', emoji: '🧃', color: 'bg-amber-100 border-amber-300 text-amber-900 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-100' },
  { letter: 'K', soundLabel: 'kuh', word: 'Kite', spoken: 'K for Kite!', emoji: '🪁', color: 'bg-teal-100 border-teal-300 text-teal-900 dark:bg-teal-950/60 dark:border-teal-700 dark:text-teal-100' },
  { letter: 'L', soundLabel: 'luh', word: 'Lion', spoken: 'L for Lion! Roar!', emoji: '🦁', color: 'bg-yellow-100 border-yellow-300 text-yellow-900 dark:bg-yellow-950/60 dark:border-yellow-700 dark:text-yellow-100' },
  { letter: 'M', soundLabel: 'muh', word: 'Mango', spoken: 'M for Mango!', emoji: '🥭', color: 'bg-amber-100 border-amber-300 text-amber-900 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-100' },
  { letter: 'N', soundLabel: 'nuh', word: 'Nest', spoken: 'N for Nest!', emoji: '🪺', color: 'bg-emerald-100 border-emerald-300 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-700 dark:text-emerald-100' },
  { letter: 'O', soundLabel: 'ah', word: 'Orange', spoken: 'O for Orange!', emoji: '🍊', color: 'bg-orange-100 border-orange-300 text-orange-900 dark:bg-orange-950/60 dark:border-orange-700 dark:text-orange-100' },
  { letter: 'P', soundLabel: 'puh', word: 'Parrot', spoken: 'P for Parrot!', emoji: '🦜', color: 'bg-green-100 border-green-300 text-green-900 dark:bg-green-950/60 dark:border-green-700 dark:text-green-100' },
  { letter: 'Q', soundLabel: 'kwuh', word: 'Queen', spoken: 'Q for Queen!', emoji: '👑', color: 'bg-fuchsia-100 border-fuchsia-300 text-fuchsia-900 dark:bg-fuchsia-950/60 dark:border-fuchsia-700 dark:text-fuchsia-100' },
  { letter: 'R', soundLabel: 'ruh', word: 'Rainbow', spoken: 'R for Rainbow!', emoji: '🌈', color: 'bg-sky-100 border-sky-300 text-sky-900 dark:bg-sky-950/60 dark:border-sky-700 dark:text-sky-100' },
  { letter: 'S', soundLabel: 'sss', word: 'Sun', spoken: 'S for Sun!', emoji: '☀️', color: 'bg-yellow-100 border-yellow-300 text-yellow-900 dark:bg-yellow-950/60 dark:border-yellow-700 dark:text-yellow-100' },
  { letter: 'T', soundLabel: 'tuh', word: 'Tree', spoken: 'T for Tree!', emoji: '🌳', color: 'bg-emerald-100 border-emerald-300 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-700 dark:text-emerald-100' },
  { letter: 'U', soundLabel: 'uh', word: 'Umbrella', spoken: 'U for Umbrella!', emoji: '☂️', color: 'bg-violet-100 border-violet-300 text-violet-900 dark:bg-violet-950/60 dark:border-violet-700 dark:text-violet-100' },
  { letter: 'V', soundLabel: 'vuh', word: 'Van', spoken: 'V for Van!', emoji: '🚐', color: 'bg-sky-100 border-sky-300 text-sky-900 dark:bg-sky-950/60 dark:border-sky-700 dark:text-sky-100' },
  { letter: 'W', soundLabel: 'wuh', word: 'Watermelon', spoken: 'W for Watermelon!', emoji: '🍉', color: 'bg-rose-100 border-rose-300 text-rose-900 dark:bg-rose-950/60 dark:border-rose-700 dark:text-rose-100' },
  { letter: 'X', soundLabel: 'ks', word: 'Xylophone', spoken: 'X for Xylophone!', emoji: '🎶', color: 'bg-indigo-100 border-indigo-300 text-indigo-900 dark:bg-indigo-950/60 dark:border-indigo-700 dark:text-indigo-100' },
  { letter: 'Y', soundLabel: 'yuh', word: 'Yacht', spoken: 'Y for Yacht!', emoji: '⛵', color: 'bg-teal-100 border-teal-300 text-teal-900 dark:bg-teal-950/60 dark:border-teal-700 dark:text-teal-100' },
  { letter: 'Z', soundLabel: 'zzz', word: 'Zebra', spoken: 'Z for Zebra!', emoji: '🦓', color: 'bg-slate-100 border-slate-300 text-slate-900 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100' },
];

export const KG_ENGLISH_WORDS: KgWordCard[] = [
  { id: 'en-a1', label: 'Cat', emoji: '🐱', group: 'Animals', spoken: 'Cat! A cute cat says meow.', lang: 'en-IN' },
  { id: 'en-a2', label: 'Dog', emoji: '🐶', group: 'Animals', spoken: 'Dog! A happy dog says woof woof.', lang: 'en-IN' },
  { id: 'en-a3', label: 'Cow', emoji: '🐄', group: 'Animals', spoken: 'Cow! The gentle cow says moo.', lang: 'en-IN' },
  { id: 'en-a4', label: 'Bird', emoji: '🐦', group: 'Animals', spoken: 'Bird! Little bird says chirp chirp.', lang: 'en-IN' },
  { id: 'en-f1', label: 'Apple', emoji: '🍎', group: 'Fruits', spoken: 'Sweet crunchy red apple!', lang: 'en-IN' },
  { id: 'en-f2', label: 'Banana', emoji: '🍌', group: 'Fruits', spoken: 'Yummy yellow banana!', lang: 'en-IN' },
  { id: 'en-f3', label: 'Mango', emoji: '🥭', group: 'Fruits', spoken: 'Juicy golden mango!', lang: 'en-IN' },
  { id: 'en-f4', label: 'Grapes', emoji: '🍇', group: 'Fruits', spoken: 'Little sweet grapes!', lang: 'en-IN' },
  { id: 'en-m1', label: 'Please', emoji: '🙏', group: 'Magic Words', spoken: 'Please! A kind magic word when we ask.', lang: 'en-IN' },
  { id: 'en-m2', label: 'Thank You', emoji: '💛', group: 'Magic Words', spoken: 'Thank you! We say it with a big smile.', lang: 'en-IN' },
  { id: 'en-m3', label: 'Sorry', emoji: '🤗', group: 'Magic Words', spoken: 'Sorry! A gentle hug word.', lang: 'en-IN' },
  { id: 'en-m4', label: 'Share', emoji: '🤝', group: 'Magic Words', spoken: 'Share! Playing together is more fun.', lang: 'en-IN' },
];

export const KG_ENGLISH_RHYMES: KgRhymeCard[] = [
  {
    id: 'twinkle',
    title: 'Twinkle Twinkle',
    emoji: '⭐',
    color: 'bg-amber-50 border-amber-300 dark:bg-amber-950/40 dark:border-amber-700',
    lines: [
      'Twinkle, twinkle, little star,',
      'How I wonder what you are!',
      'Up above the world so high,',
      'Like a diamond in the sky.',
    ],
  },
  {
    id: 'clap',
    title: 'If You Are Happy',
    emoji: '👏',
    color: 'bg-sky-50 border-sky-300 dark:bg-sky-950/40 dark:border-sky-700',
    lines: [
      'If you are happy and you know it, clap your hands!',
      'If you are happy and you know it, stomp your feet!',
      'If you are happy and you know it, shout hooray!',
      'Smile real big and wave hello today!',
    ],
  },
  {
    id: 'rain',
    title: 'Rain Rain Go Away',
    emoji: '🌧️',
    color: 'bg-teal-50 border-teal-300 dark:bg-teal-950/40 dark:border-teal-700',
    lines: [
      'Rain, rain, go away,',
      'Come again another day!',
      'Little children want to play,',
      'Rain, rain, go away!',
    ],
  },
  {
    id: 'baa',
    title: 'Baa Baa Black Sheep',
    emoji: '🐑',
    color: 'bg-emerald-50 border-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-700',
    lines: [
      'Baa, baa, black sheep, have you any wool?',
      'Yes sir, yes sir, three bags full!',
      'One for the master, one for the dame,',
      'And one for the little child who lives down the lane!',
    ],
  },
];

export const KG_MALAYALAM_VOWELS: KgMalayalamVowel[] = [
  { letter: 'അ', phonetic: 'a', word: 'അമ്മ', meaning: 'Mother', emoji: '🤱', color: 'bg-rose-100 border-rose-300 text-rose-950 dark:bg-rose-950/60 dark:border-rose-700 dark:text-rose-100' },
  { letter: 'ആ', phonetic: 'aa', word: 'ആന', meaning: 'Elephant', emoji: '🐘', color: 'bg-sky-100 border-sky-300 text-sky-950 dark:bg-sky-950/60 dark:border-sky-700 dark:text-sky-100' },
  { letter: 'ഇ', phonetic: 'i', word: 'ഇല', meaning: 'Leaf', emoji: '🍃', color: 'bg-emerald-100 border-emerald-300 text-emerald-950 dark:bg-emerald-950/60 dark:border-emerald-700 dark:text-emerald-100' },
  { letter: 'ഈ', phonetic: 'ee', word: 'ഈച്ച', meaning: 'Fly', emoji: '🪰', color: 'bg-teal-100 border-teal-300 text-teal-950 dark:bg-teal-950/60 dark:border-teal-700 dark:text-teal-100' },
  { letter: 'ഉ', phonetic: 'u', word: 'ഉറുമ്പ്', meaning: 'Ant', emoji: '🐜', color: 'bg-amber-100 border-amber-300 text-amber-950 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-100' },
  { letter: 'ഊ', phonetic: 'oo', word: 'ഊഞ്ഞാൽ', meaning: 'Swing', emoji: '🛝', color: 'bg-orange-100 border-orange-300 text-orange-950 dark:bg-orange-950/60 dark:border-orange-700 dark:text-orange-100' },
  { letter: 'എ', phonetic: 'e', word: 'എലി', meaning: 'Mouse', emoji: '🐭', color: 'bg-violet-100 border-violet-300 text-violet-950 dark:bg-violet-950/60 dark:border-violet-700 dark:text-violet-100' },
  { letter: 'ഏ', phonetic: 'ae', word: 'ഏണി', meaning: 'Ladder', emoji: '🪜', color: 'bg-indigo-100 border-indigo-300 text-indigo-950 dark:bg-indigo-950/60 dark:border-indigo-700 dark:text-indigo-100' },
  { letter: 'ഐ', phonetic: 'ai', word: 'ഐസ്', meaning: 'Ice', emoji: '🧊', color: 'bg-cyan-100 border-cyan-300 text-cyan-950 dark:bg-cyan-950/60 dark:border-cyan-700 dark:text-cyan-100' },
  { letter: 'ഒ', phonetic: 'o', word: 'ഒട്ടകം', meaning: 'Camel', emoji: '🐪', color: 'bg-yellow-100 border-yellow-300 text-yellow-950 dark:bg-yellow-950/60 dark:border-yellow-700 dark:text-yellow-100' },
  { letter: 'ഓ', phonetic: 'oo', word: 'ഓണം', meaning: 'Onam Flower', emoji: '🌼', color: 'bg-amber-100 border-amber-300 text-amber-950 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-100' },
  { letter: 'ഔ', phonetic: 'au', word: 'ഔഷധം', meaning: 'Medicine', emoji: '🌿', color: 'bg-green-100 border-green-300 text-green-950 dark:bg-green-950/60 dark:border-green-700 dark:text-green-100' },
];

export const KG_MALAYALAM_WORDS: KgWordCard[] = [
  { id: 'ml-f1', label: 'അമ്മ', helper: 'Amma', meaning: 'Mother', emoji: '🤱', group: 'Family', spoken: 'അമ്മ', lang: 'ml-IN' },
  { id: 'ml-f2', label: 'അച്ഛൻ', helper: 'Achan', meaning: 'Father', emoji: '👨', group: 'Family', spoken: 'അച്ഛൻ', lang: 'ml-IN' },
  { id: 'ml-f3', label: 'അപ്പൂപ്പൻ', helper: 'Appooppan', meaning: 'Grandpa', emoji: '👴', group: 'Family', spoken: 'അപ്പൂപ്പൻ', lang: 'ml-IN' },
  { id: 'ml-f4', label: 'അമ്മൂമ്മ', helper: 'Ammoomma', meaning: 'Grandma', emoji: '👵', group: 'Family', spoken: 'അമ്മൂമ്മ', lang: 'ml-IN' },
  { id: 'ml-a1', label: 'ആന', helper: 'Aana', meaning: 'Elephant', emoji: '🐘', group: 'Animals', spoken: 'ആന', lang: 'ml-IN' },
  { id: 'ml-a2', label: 'പൂച്ച', helper: 'Poocha', meaning: 'Cat', emoji: '🐱', group: 'Animals', spoken: 'പൂച്ച', lang: 'ml-IN' },
  { id: 'ml-a3', label: 'തത്ത', helper: 'Thatha', meaning: 'Parrot', emoji: '🦜', group: 'Animals', spoken: 'തത്ത', lang: 'ml-IN' },
  { id: 'ml-a4', label: 'മീൻ', helper: 'Meen', meaning: 'Fish', emoji: '🐟', group: 'Animals', spoken: 'മീൻ', lang: 'ml-IN' },
  { id: 'ml-n1', label: 'മാങ്ങ', helper: 'Maanga', meaning: 'Mango', emoji: '🥭', group: 'Fruits & Nature', spoken: 'മാങ്ങ', lang: 'ml-IN' },
  { id: 'ml-n2', label: 'പഴം', helper: 'Pazham', meaning: 'Banana', emoji: '🍌', group: 'Fruits & Nature', spoken: 'പഴം', lang: 'ml-IN' },
  { id: 'ml-n3', label: 'താമര', helper: 'Thamara', meaning: 'Lotus', emoji: '🪷', group: 'Fruits & Nature', spoken: 'താമര', lang: 'ml-IN' },
  { id: 'ml-n4', label: 'മഴ', helper: 'Mazha', meaning: 'Rain', emoji: '🌧️', group: 'Fruits & Nature', spoken: 'മഴ', lang: 'ml-IN' },
];

export const KG_SHAPES: KgShapeCard[] = [
  { id: 'circle', name: 'Circle', everyday: 'Like a round ball or sun!', sides: 'No corners — smooth & round', color: '#F43F5E' },
  { id: 'square', name: 'Square', everyday: 'Like a window or biscuit!', sides: '4 equal straight sides', color: '#0EA5E9' },
  { id: 'triangle', name: 'Triangle', everyday: 'Like a roof or samosa!', sides: '3 straight sides & 3 points', color: '#10B981' },
  { id: 'star', name: 'Star', everyday: 'Shines brightly in the night sky!', sides: '5 sparkly points', color: '#F59E0B' },
  { id: 'heart', name: 'Heart', everyday: 'Means love & warm hugs!', sides: 'Soft curved top & point below', color: '#EC4899' },
  { id: 'oval', name: 'Oval', everyday: 'Like a yummy egg or balloon!', sides: 'Long stretched circle', color: '#8B5CF6' },
];

export const KG_COLOR_MIXES: KgColorMix[] = [
  { id: 'orange', first: 'Red', firstHex: '#EF4444', second: 'Yellow', secondHex: '#FACC15', result: 'Orange', resultHex: '#F97316', example: 'Like a sweet orange!', emoji: '🍊' },
  { id: 'green', first: 'Blue', firstHex: '#3B82F6', second: 'Yellow', secondHex: '#FACC15', result: 'Green', resultHex: '#22C55E', example: 'Like fresh green leaves!', emoji: '🍃' },
  { id: 'purple', first: 'Red', firstHex: '#EF4444', second: 'Blue', secondHex: '#3B82F6', result: 'Purple', resultHex: '#A855F7', example: 'Like juicy purple grapes!', emoji: '🍇' },
  { id: 'pink', first: 'Red', firstHex: '#EF4444', second: 'White', secondHex: '#FFFFFF', result: 'Pink', resultHex: '#F472B6', example: 'Like a pretty lotus!', emoji: '🪷' },
];

/**
 * Gentle, syllabus-free Daily Play Plan (15–20 mins total, parent-guided).
 * Displayed inside Grown-Ups Corner so parents have a clear developmental rhythm.
 */
export const KG_WEEKLY_PLAY_PLAN: KgDailyPlanBlock[] = [
  { day: 'Monday', english: 'A–E Phonics & Apple/Ball words', malayalam: 'അ, ആ, ഇ sound play', maths: 'Count 1–3 mangoes together', fun: 'Rainbow Xylophone' },
  { day: 'Tuesday', english: 'F–J Sounds & Animals', malayalam: 'Family words (അമ്മ, അച്ഛൻ)', maths: 'Circle & Square hunt', fun: 'Bubble Pop Garden' },
  { day: 'Wednesday', english: 'Magic Words (Please, Thank You)', malayalam: 'ഈ, ഉ, ഊ vowel cards', maths: 'Red + Yellow = Orange!', fun: 'Crayon Coloring' },
  { day: 'Thursday', english: 'K–P Sounds & Fruits', malayalam: 'Animals (ആന, പൂച്ച, തത്ത)', maths: 'Count 1–6 ladybugs', fun: 'Memory Flip Pairs' },
  { day: 'Friday', english: 'Twinkle Twinkle Rhythm Clap', malayalam: 'എ, ഏ, ഐ sound match', maths: 'Big vs. Small play', fun: 'Free Sticker Art' },
  { day: 'Weekend', english: 'Q–Z Play & Favourite Rhyme', malayalam: 'ഒ, ഓ, ഔ & Kerala words', maths: 'Count 1–10 & Pattern Train', fun: 'Family Music Time!' },
];
