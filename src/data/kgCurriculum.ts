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
  lineTimings: number[];
  emoji: string;
  color: string;
  accentBg: string;
  audioSrc: string;
  audioKind: 'vocals' | 'tune';
  durationLabel: string;
  credit: string;
  license: string;
  sourceUrl: string;
}

export interface KgAnimalSoundCard {
  id: string;
  name: string;
  soundText: string;
  spoken: string;
  emoji: string;
  color: string;
  action: string;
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

export interface KgStickerBadge {
  id: string;
  label: string;
  emoji: string;
  starsNeeded: number;
  bg: string;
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
  // Animals
  { id: 'en-a1', label: 'Cat', emoji: '🐱', group: 'Animals', spoken: 'Cat! A cute cat says meow.', lang: 'en-IN' },
  { id: 'en-a2', label: 'Dog', emoji: '🐶', group: 'Animals', spoken: 'Dog! A happy dog says woof woof.', lang: 'en-IN' },
  { id: 'en-a3', label: 'Cow', emoji: '🐄', group: 'Animals', spoken: 'Cow! The gentle cow says moo.', lang: 'en-IN' },
  { id: 'en-a4', label: 'Bird', emoji: '🐦', group: 'Animals', spoken: 'Bird! Little bird says chirp chirp.', lang: 'en-IN' },
  // Fruits
  { id: 'en-f1', label: 'Apple', emoji: '🍎', group: 'Fruits', spoken: 'Sweet crunchy red apple!', lang: 'en-IN' },
  { id: 'en-f2', label: 'Banana', emoji: '🍌', group: 'Fruits', spoken: 'Yummy yellow banana!', lang: 'en-IN' },
  { id: 'en-f3', label: 'Mango', emoji: '🥭', group: 'Fruits', spoken: 'Juicy golden mango!', lang: 'en-IN' },
  { id: 'en-f4', label: 'Grapes', emoji: '🍇', group: 'Fruits', spoken: 'Little sweet grapes!', lang: 'en-IN' },
  // Magic Words
  { id: 'en-m1', label: 'Please', emoji: '🙏', group: 'Magic Words', spoken: 'Please! A kind magic word when we ask.', lang: 'en-IN' },
  { id: 'en-m2', label: 'Thank You', emoji: '💛', group: 'Magic Words', spoken: 'Thank you! We say it with a big smile.', lang: 'en-IN' },
  { id: 'en-m3', label: 'Sorry', emoji: '🤗', group: 'Magic Words', spoken: 'Sorry! A gentle hug word.', lang: 'en-IN' },
  { id: 'en-m4', label: 'Share', emoji: '🤝', group: 'Magic Words', spoken: 'Share! Playing together is more fun.', lang: 'en-IN' },
  // Body Parts
  { id: 'en-b1', label: 'Eyes', emoji: '👀', group: 'Body Parts', spoken: 'Eyes! I see bright colors with my eyes.', lang: 'en-IN' },
  { id: 'en-b2', label: 'Ears', emoji: '👂', group: 'Body Parts', spoken: 'Ears! I hear sweet music with my ears.', lang: 'en-IN' },
  { id: 'en-b3', label: 'Nose', emoji: '👃', group: 'Body Parts', spoken: 'Nose! I smell pretty flowers with my nose.', lang: 'en-IN' },
  { id: 'en-b4', label: 'Hands', emoji: '🙌', group: 'Body Parts', spoken: 'Hands! Clap clap with my happy hands.', lang: 'en-IN' },
  // Vehicles
  { id: 'en-v1', label: 'Bus', emoji: '🚌', group: 'Vehicles', spoken: 'Bus! The wheels on the bus go round and round!', lang: 'en-IN' },
  { id: 'en-v2', label: 'Train', emoji: '🚂', group: 'Vehicles', spoken: 'Train! Choo choo goes the happy train!', lang: 'en-IN' },
  { id: 'en-v3', label: 'Boat', emoji: '⛵', group: 'Vehicles', spoken: 'Boat! Row row row your boat!', lang: 'en-IN' },
  { id: 'en-v4', label: 'Plane', emoji: '✈️', group: 'Vehicles', spoken: 'Plane! Flying high in the blue sky!', lang: 'en-IN' },
  // Weather
  { id: 'en-w1', label: 'Sun', emoji: '☀️', group: 'Weather', spoken: 'Sun! Bright warm sunny day!', lang: 'en-IN' },
  { id: 'en-w2', label: 'Rain', emoji: '🌧️', group: 'Weather', spoken: 'Rain! Pitter patter raindrops!', lang: 'en-IN' },
  { id: 'en-w3', label: 'Rainbow', emoji: '🌈', group: 'Weather', spoken: 'Rainbow! Seven pretty colors in the sky!', lang: 'en-IN' },
  { id: 'en-w4', label: 'Moon', emoji: '🌙', group: 'Weather', spoken: 'Moon! Good night sleepy moon!', lang: 'en-IN' },
];

export const KG_ANIMAL_SOUNDS: KgAnimalSoundCard[] = [
  { id: 'lion', name: 'Lion', soundText: 'ROOOAR!', spoken: 'Lion says roar! Can you roar like a lion?', emoji: '🦁', color: 'bg-amber-100 border-amber-300 dark:bg-amber-950/60 dark:border-amber-700', action: 'Stretch your paws!' },
  { id: 'cow', name: 'Cow', soundText: 'MOOO!', spoken: 'Cow says moo moo!', emoji: '🐄', color: 'bg-slate-100 border-slate-300 dark:bg-slate-800 dark:border-slate-600', action: 'Give a happy nod!' },
  { id: 'duck', name: 'Duck', soundText: 'QUACK QUACK!', spoken: 'Duck says quack quack!', emoji: '🦆', color: 'bg-yellow-100 border-yellow-300 dark:bg-yellow-950/60 dark:border-yellow-700', action: 'Flap your wings!' },
  { id: 'cat', name: 'Cat', soundText: 'MEOW!', spoken: 'Cat says meow meow!', emoji: '🐱', color: 'bg-orange-100 border-orange-300 dark:bg-orange-950/60 dark:border-orange-700', action: 'Soft kitty stretch!' },
  { id: 'dog', name: 'Dog', soundText: 'WOOF WOOF!', spoken: 'Dog says woof woof!', emoji: '🐶', color: 'bg-sky-100 border-sky-300 dark:bg-sky-950/60 dark:border-sky-700', action: 'Wag your tail!' },
  { id: 'frog', name: 'Frog', soundText: 'RIBBIT!', spoken: 'Frog says ribbit! Jump jump!', emoji: '🐸', color: 'bg-emerald-100 border-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-700', action: 'Do one big hop!' },
  { id: 'sheep', name: 'Sheep', soundText: 'BAA BAA!', spoken: 'Sheep says baa baa!', emoji: '🐑', color: 'bg-pink-100 border-pink-300 dark:bg-pink-950/60 dark:border-pink-700', action: 'Fluffy wool hug!' },
  { id: 'rooster', name: 'Rooster', soundText: 'COCK-A-DOODLE-DOO!', spoken: 'Rooster says cock-a-doodle-doo! Wake up!', emoji: '🐓', color: 'bg-rose-100 border-rose-300 dark:bg-rose-950/60 dark:border-rose-700', action: 'Good morning stretch!' },
];

export const KG_STORY_HEROES = [
  { id: 'bunny', label: 'Pip the Bunny', emoji: '🐰' },
  { id: 'elephant', label: 'Appu the Elephant', emoji: '🐘' },
  { id: 'kitten', label: 'Mimi the Kitten', emoji: '🐱' },
  { id: 'turtle', label: 'Tulu the Turtle', emoji: '🐢' },
];

export const KG_STORY_PLACES = [
  { id: 'mango', label: 'mango garden', emoji: '🥭' },
  { id: 'beach', label: 'sunny beach', emoji: '🏖️' },
  { id: 'clouds', label: 'rainbow cloud', emoji: '🌈' },
  { id: 'forest', label: 'magic forest', emoji: '🌳' },
];

export const KG_STORY_ACTIONS = [
  { id: 'danced', label: 'danced with butterflies', emoji: '🦋' },
  { id: 'shared', label: 'shared yummy ice cream', emoji: '🍦' },
  { id: 'sang', label: 'sang a sleepy star song', emoji: '⭐' },
  { id: 'flew', label: 'flew a big red kite', emoji: '🪁' },
];

/**
 * 12 Crystal-Clear, Loudness-Normalized (-15 LUFS) Nursery Rhymes with EXACT per-line timestamps!
 * - Twinkle & Wheels: Real CC0 / Public Domain sung vocal tracks (trimmed & normalized).
 * - Other 10 classics: Lush multi-instrument marimba + bell + piano + bass + beat arrangements.
 */
export const KG_ENGLISH_RHYMES: KgRhymeCard[] = [
  {
    id: 'twinkle',
    title: 'Twinkle Twinkle Little Star',
    emoji: '⭐',
    color: 'bg-amber-50 border-amber-300 dark:bg-amber-950/40 dark:border-amber-700',
    accentBg: 'bg-amber-400',
    audioSrc: '/assets/rhymes/twinkle.mp3',
    audioKind: 'vocals',
    durationLabel: '0:28',
    credit: 'Dcoetzee · Wikimedia Commons',
    license: 'CC0 Public Domain',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Twinkle_Twinkle_Little_Star_-_sung_with_full_lyrics.ogg',
    lineTimings: [0.0, 4.9, 9.4, 13.9, 18.5, 23.0],
    lines: [
      'Twinkle, twinkle, little star,',
      'How I wonder what you are!',
      'Up above the world so high,',
      'Like a diamond in the sky.',
      'Twinkle, twinkle, little star,',
      'How I wonder what you are!',
    ],
  },
  {
    id: 'wheels',
    title: 'The Wheels on the Bus',
    emoji: '🚌',
    color: 'bg-sky-50 border-sky-300 dark:bg-sky-950/40 dark:border-sky-700',
    accentBg: 'bg-sky-400',
    audioSrc: '/assets/rhymes/wheels.mp3',
    audioKind: 'vocals',
    durationLabel: '0:34',
    credit: 'Fotenos Family · Internet Archive',
    license: 'Public Domain',
    sourceUrl: 'https://archive.org/details/FotenosFamilyWheelsontheBus',
    lineTimings: [0.0, 5.2, 10.6, 16.0, 21.8, 27.8],
    lines: [
      'The wheels on the bus go round and round,',
      'Round and round, round and round!',
      'The wheels on the bus go round and round,',
      'All through the town!',
      'The horn on the bus goes beep, beep, beep,',
      'The wipers on the bus go swish, swish, swish!',
    ],
  },
  {
    id: 'abc',
    title: 'The Alphabet Song (A–Z)',
    emoji: '🔤',
    color: 'bg-emerald-50 border-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-700',
    accentBg: 'bg-emerald-400',
    audioSrc: '/assets/rhymes/abc.mp3',
    audioKind: 'tune',
    durationLabel: '0:28',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://commons.wikimedia.org/wiki/Alphabet_song',
    lineTimings: [1.07, 5.36, 9.64, 13.93, 18.21, 22.5],
    lines: [
      'A B C D E F G,',
      'H I J K, L M N O P!',
      'Q R S, T U V,',
      'W X, Y and Z!',
      'Now I know my A B Cs,',
      'Next time won’t you sing with me!',
    ],
  },
  {
    id: 'baa',
    title: 'Baa Baa Black Sheep',
    emoji: '🐑',
    color: 'bg-teal-50 border-teal-300 dark:bg-teal-950/40 dark:border-teal-700',
    accentBg: 'bg-teal-500',
    audioSrc: '/assets/rhymes/baa.mp3',
    audioKind: 'tune',
    durationLabel: '0:21',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/Baa,_Baa,_Black_Sheep',
    lineTimings: [1.09, 5.45, 9.82, 14.18],
    lines: [
      'Baa, baa, black sheep, have you any wool?',
      'Yes sir, yes sir, three bags full!',
      'One for the master, and one for the dame,',
      'And one for the little child who lives down the lane!',
    ],
  },
  {
    id: 'old_macdonald',
    title: 'Old MacDonald Had a Farm',
    emoji: '🐄',
    color: 'bg-lime-50 border-lime-300 dark:bg-lime-950/40 dark:border-lime-700',
    accentBg: 'bg-lime-500',
    audioSrc: '/assets/rhymes/old_macdonald.mp3',
    audioKind: 'tune',
    durationLabel: '0:32',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/Old_MacDonald_Had_a_Farm',
    lineTimings: [1.0, 9.0, 16.0, 19.0, 23.0],
    lines: [
      'Old MacDonald had a farm, E-I-E-I-O!',
      'And on that farm he had a cow, E-I-E-I-O!',
      'With a moo-moo here and a moo-moo there,',
      'Here a moo, there a moo, everywhere a moo-moo!',
      'Old MacDonald had a farm, E-I-E-I-O!',
    ],
  },
  {
    id: 'happy',
    title: 'If You Are Happy',
    emoji: '👏',
    color: 'bg-yellow-50 border-yellow-300 dark:bg-yellow-950/40 dark:border-yellow-700',
    accentBg: 'bg-yellow-500',
    audioSrc: '/assets/rhymes/happy.mp3',
    audioKind: 'tune',
    durationLabel: '0:24',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/If_You%27re_Happy_and_You_Know_It',
    lineTimings: [0.97, 6.77, 12.58, 18.39],
    lines: [
      'If you are happy and you know it, clap your hands!',
      'If you are happy and you know it, clap your hands!',
      'If you are happy and you know it, and you really want to show it,',
      'If you are happy and you know it, shout HOORAY!',
    ],
  },
  {
    id: 'rain',
    title: 'Rain Rain Go Away',
    emoji: '🌧️',
    color: 'bg-cyan-50 border-cyan-300 dark:bg-cyan-950/40 dark:border-cyan-700',
    accentBg: 'bg-cyan-500',
    audioSrc: '/assets/rhymes/rain.mp3',
    audioKind: 'tune',
    durationLabel: '0:20',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/Rain_Rain_Go_Away',
    lineTimings: [1.07, 5.36, 9.64, 13.93],
    lines: [
      'Rain, rain, go away,',
      'Come again another day!',
      'Little children want to play,',
      'Rain, rain, go away!',
    ],
  },
  {
    id: 'mary',
    title: 'Mary Had a Little Lamb',
    emoji: '🐑',
    color: 'bg-pink-50 border-pink-300 dark:bg-pink-950/40 dark:border-pink-700',
    accentBg: 'bg-pink-400',
    audioSrc: '/assets/rhymes/mary.mp3',
    audioKind: 'tune',
    durationLabel: '0:27',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/Mary_Had_a_Little_Lamb',
    lineTimings: [1.03, 5.17, 9.31, 13.45, 17.59, 21.72],
    lines: [
      'Mary had a little lamb,',
      'Little lamb, little lamb!',
      'Mary had a little lamb,',
      'Its fleece was white as snow.',
      'And everywhere that Mary went,',
      'The lamb was sure to go!',
    ],
  },
  {
    id: 'spider',
    title: 'Itsy Bitsy Spider',
    emoji: '🕷️',
    color: 'bg-orange-50 border-orange-300 dark:bg-orange-950/40 dark:border-orange-700',
    accentBg: 'bg-orange-400',
    audioSrc: '/assets/rhymes/spider.mp3',
    audioKind: 'tune',
    durationLabel: '0:28',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/Itsy_Bitsy_Spider',
    lineTimings: [1.02, 7.12, 13.22, 19.32],
    lines: [
      'The itsy bitsy spider climbed up the water spout,',
      'Down came the rain and washed the spider out!',
      'Out came the sun and dried up all the rain,',
      'And the itsy bitsy spider climbed up the spout again!',
    ],
  },
  {
    id: 'row',
    title: 'Row, Row, Row Your Boat',
    emoji: '🚣',
    color: 'bg-sky-50 border-sky-300 dark:bg-sky-950/40 dark:border-sky-700',
    accentBg: 'bg-sky-500',
    audioSrc: '/assets/rhymes/row.mp3',
    audioKind: 'tune',
    durationLabel: '0:15',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/Row,_Row,_Row_Your_Boat',
    lineTimings: [1.02, 4.07, 7.12, 10.17],
    lines: [
      'Row, row, row your boat,',
      'Gently down the stream!',
      'Merrily, merrily, merrily, merrily,',
      'Life is but a dream!',
    ],
  },
  {
    id: 'london',
    title: 'London Bridge Is Falling Down',
    emoji: '🌉',
    color: 'bg-indigo-50 border-indigo-300 dark:bg-indigo-950/40 dark:border-indigo-700',
    accentBg: 'bg-indigo-400',
    audioSrc: '/assets/rhymes/london.mp3',
    audioKind: 'tune',
    durationLabel: '0:18',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/London_Bridge_Is_Falling_Down',
    lineTimings: [0.98, 4.92, 8.85, 12.79],
    lines: [
      'London Bridge is falling down,',
      'Falling down, falling down!',
      'London Bridge is falling down,',
      'My fair lady!',
    ],
  },
  {
    id: 'weasel',
    title: 'Pop Goes the Weasel',
    emoji: '🎉',
    color: 'bg-violet-50 border-violet-300 dark:bg-violet-950/40 dark:border-violet-700',
    accentBg: 'bg-violet-400',
    audioSrc: '/assets/rhymes/weasel.mp3',
    audioKind: 'tune',
    durationLabel: '0:14',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/Pop_Goes_the_Weasel',
    lineTimings: [0.94, 3.75, 6.56, 9.84],
    lines: [
      'All around the mulberry bush,',
      'The monkey chased the weasel!',
      'The monkey thought ’twas all in fun,',
      'POP! goes the weasel!',
    ],
  },
];

export const KG_RHYMING_PAIRS = [
  { word: 'Cat', emoji: '🐱', match: 'Hat', matchEmoji: '🎩', wrong: 'Sun', wrongEmoji: '☀️' },
  { word: 'Sun', emoji: '☀️', match: 'Run', matchEmoji: '🏃', wrong: 'Fish', wrongEmoji: '🐟' },
  { word: 'Star', emoji: '⭐', match: 'Car', matchEmoji: '🚗', wrong: 'Tree', wrongEmoji: '🌳' },
  { word: 'Bee', emoji: '🐝', match: 'Tree', matchEmoji: '🌳', wrong: 'Ball', wrongEmoji: '⚽' },
  { word: 'Dog', emoji: '🐶', match: 'Frog', matchEmoji: '🐸', wrong: 'Cup', wrongEmoji: '☕' },
  { word: 'Fox', emoji: '🦊', match: 'Box', matchEmoji: '📦', wrong: 'Moon', wrongEmoji: '🌙' },
];

export const KG_ACTION_CARDS = [
  { id: 'jump', label: 'Jump Up High!', emoji: '🦘', bg: 'bg-amber-100 border-amber-300 dark:bg-amber-950/50 dark:border-amber-700' },
  { id: 'clap', label: 'Clap Your Hands!', emoji: '👏', bg: 'bg-pink-100 border-pink-300 dark:bg-pink-950/50 dark:border-pink-700' },
  { id: 'spin', label: 'Spin Around!', emoji: '🌀', bg: 'bg-sky-100 border-sky-300 dark:bg-sky-950/50 dark:border-sky-700' },
  { id: 'wave', label: 'Wave Hello!', emoji: '👋', bg: 'bg-emerald-100 border-emerald-300 dark:bg-emerald-950/50 dark:border-emerald-700' },
  { id: 'stomp', label: 'Stomp Your Feet!', emoji: '👣', bg: 'bg-violet-100 border-violet-300 dark:bg-violet-950/50 dark:border-violet-700' },
  { id: 'hug', label: 'Give a Big Hug!', emoji: '🤗', bg: 'bg-rose-100 border-rose-300 dark:bg-rose-950/50 dark:border-rose-700' },
];

export const KG_ML_SONGS = [
  {
    id: 'ml-s1',
    title: 'അമ്മ പാട്ട് (Amma Song)',
    emoji: '🤱',
    bg: 'bg-rose-50 border-rose-300 dark:bg-rose-950/40 dark:border-rose-700',
    lines: ['അമ്മ അമ്മ നല്ല അമ്മ', 'സ്നേഹം നിറഞ്ഞ എൻ്റെ അമ്മ', 'കഥകൾ ചൊല്ലും പുന്നാരം', 'ഉമ്മ തരും പൊന്നമ്മ!'],
  },
  {
    id: 'ml-s2',
    title: 'ആനക്കുട്ടി (Baby Elephant)',
    emoji: '🐘',
    bg: 'bg-sky-50 border-sky-300 dark:bg-sky-950/40 dark:border-sky-700',
    lines: ['കുഞ്ഞാനക്കുട്ടി തുമ്പിക്കൈ ആട്ടി', 'തോട്ടിൽ ചാടി കുളിച്ചിടുന്നു', 'വാഴപ്പഴങ്ങൾ വാരിത്തിന്നു', 'തുള്ളിച്ചാടി നടന്നിടുന്നു!'],
  },
  {
    id: 'ml-s3',
    title: 'മഴ മഴ (Mazha Song)',
    emoji: '🌧️',
    bg: 'bg-teal-50 border-teal-300 dark:bg-teal-950/40 dark:border-teal-700',
    lines: ['മഴ മഴ കുട കുട', 'മഴ വന്നാൽ കുളിർ മഴ', 'കടലാസ് തോണി ഒഴുകിപ്പോയ്', 'ചിരിച്ചു നിൽക്കും കുഞ്ഞുങ്ങൾ!'],
  },
];

export const KG_SORT_ROUNDS = [
  {
    title: 'Fruits vs Animals',
    left: { label: 'Fruits', emoji: '🧺', key: 'L' as const },
    right: { label: 'Animals', emoji: '🐾', key: 'R' as const },
    items: [
      { emoji: '🍎', name: 'Apple', bucket: 'L' as const },
      { emoji: '🐘', name: 'Elephant', bucket: 'R' as const },
      { emoji: '🥭', name: 'Mango', bucket: 'L' as const },
      { emoji: '🐱', name: 'Cat', bucket: 'R' as const },
      { emoji: '🍌', name: 'Banana', bucket: 'L' as const },
      { emoji: '🐶', name: 'Dog', bucket: 'R' as const },
    ],
  },
  {
    title: 'Sky vs Ocean',
    left: { label: 'Sky', emoji: '☁️', key: 'L' as const },
    right: { label: 'Ocean', emoji: '🌊', key: 'R' as const },
    items: [
      { emoji: '✈️', name: 'Plane', bucket: 'L' as const },
      { emoji: '🐟', name: 'Fish', bucket: 'R' as const },
      { emoji: '🌈', name: 'Rainbow', bucket: 'L' as const },
      { emoji: '🐙', name: 'Octopus', bucket: 'R' as const },
      { emoji: '🐦', name: 'Bird', bucket: 'L' as const },
      { emoji: '🐳', name: 'Whale', bucket: 'R' as const },
    ],
  },
  {
    title: 'Hot vs Cold',
    left: { label: 'Hot', emoji: '☀️', key: 'L' as const },
    right: { label: 'Cold', emoji: '❄️', key: 'R' as const },
    items: [
      { emoji: '☀️', name: 'Sun', bucket: 'L' as const },
      { emoji: '🍦', name: 'Ice Cream', bucket: 'R' as const },
      { emoji: '🔥', name: 'Campfire', bucket: 'L' as const },
      { emoji: '⛄', name: 'Snowman', bucket: 'R' as const },
      { emoji: '🍵', name: 'Warm Tea', bucket: 'L' as const },
      { emoji: '🧊', name: 'Ice Cube', bucket: 'R' as const },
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
  // Family
  { id: 'ml-f1', label: 'അമ്മ', helper: 'Amma', meaning: 'Mother', emoji: '🤱', group: 'Family', spoken: 'അമ്മ', lang: 'ml-IN' },
  { id: 'ml-f2', label: 'അച്ഛൻ', helper: 'Achan', meaning: 'Father', emoji: '👨', group: 'Family', spoken: 'അച്ഛൻ', lang: 'ml-IN' },
  { id: 'ml-f3', label: 'അപ്പൂപ്പൻ', helper: 'Appooppan', meaning: 'Grandpa', emoji: '👴', group: 'Family', spoken: 'അപ്പൂപ്പൻ', lang: 'ml-IN' },
  { id: 'ml-f4', label: 'അമ്മൂമ്മ', helper: 'Ammoomma', meaning: 'Grandma', emoji: '👵', group: 'Family', spoken: 'അമ്മൂമ്മ', lang: 'ml-IN' },
  // Animals
  { id: 'ml-a1', label: 'ആന', helper: 'Aana', meaning: 'Elephant', emoji: '🐘', group: 'Animals', spoken: 'ആന', lang: 'ml-IN' },
  { id: 'ml-a2', label: 'പൂച്ച', helper: 'Poocha', meaning: 'Cat', emoji: '🐱', group: 'Animals', spoken: 'പൂച്ച', lang: 'ml-IN' },
  { id: 'ml-a3', label: 'തത്ത', helper: 'Thatha', meaning: 'Parrot', emoji: '🦜', group: 'Animals', spoken: 'തത്ത', lang: 'ml-IN' },
  { id: 'ml-a4', label: 'മീൻ', helper: 'Meen', meaning: 'Fish', emoji: '🐟', group: 'Animals', spoken: 'മീൻ', lang: 'ml-IN' },
  // Fruits & Nature
  { id: 'ml-n1', label: 'മാങ്ങ', helper: 'Maanga', meaning: 'Mango', emoji: '🥭', group: 'Fruits & Nature', spoken: 'മാങ്ങ', lang: 'ml-IN' },
  { id: 'ml-n2', label: 'പഴം', helper: 'Pazham', meaning: 'Banana', emoji: '🍌', group: 'Fruits & Nature', spoken: 'പഴം', lang: 'ml-IN' },
  { id: 'ml-n3', label: 'താമര', helper: 'Thamara', meaning: 'Lotus', emoji: '🪷', group: 'Fruits & Nature', spoken: 'താമര', lang: 'ml-IN' },
  { id: 'ml-n4', label: 'മഴ', helper: 'Mazha', meaning: 'Rain', emoji: '🌧️', group: 'Fruits & Nature', spoken: 'മഴ', lang: 'ml-IN' },
  // Colors
  { id: 'ml-c1', label: 'ചുവപ്പ്', helper: 'Chuvappu', meaning: 'Red', emoji: '🔴', group: 'Colors', spoken: 'ചുവപ്പ്', lang: 'ml-IN' },
  { id: 'ml-c2', label: 'നീല', helper: 'Neela', meaning: 'Blue', emoji: '🔵', group: 'Colors', spoken: 'നീല', lang: 'ml-IN' },
  { id: 'ml-c3', label: 'മഞ്ഞ', helper: 'Manja', meaning: 'Yellow', emoji: '🟡', group: 'Colors', spoken: 'മഞ്ഞ', lang: 'ml-IN' },
  { id: 'ml-c4', label: 'പച്ച', helper: 'Pacha', meaning: 'Green', emoji: '🟢', group: 'Colors', spoken: 'പച്ച', lang: 'ml-IN' },
  // Body Parts
  { id: 'ml-b1', label: 'കണ്ണ്', helper: 'Kannu', meaning: 'Eye', emoji: '👀', group: 'Body Parts', spoken: 'കണ്ണ്', lang: 'ml-IN' },
  { id: 'ml-b2', label: 'മൂക്ക്', helper: 'Mookku', meaning: 'Nose', emoji: '👃', group: 'Body Parts', spoken: 'മൂക്ക്', lang: 'ml-IN' },
  { id: 'ml-b3', label: 'ചെവി', helper: 'Chevi', meaning: 'Ear', emoji: '👂', group: 'Body Parts', spoken: 'ചെവി', lang: 'ml-IN' },
  { id: 'ml-b4', label: 'കൈ', helper: 'Kai', meaning: 'Hand', emoji: '🙌', group: 'Body Parts', spoken: 'കൈ', lang: 'ml-IN' },
  // Numbers 1-4
  { id: 'ml-num1', label: 'ഒന്ന്', helper: 'Onnu', meaning: 'One (1)', emoji: '1️⃣', group: 'Numbers', spoken: 'ഒന്ന്', lang: 'ml-IN' },
  { id: 'ml-num2', label: 'രണ്ട്', helper: 'Randu', meaning: 'Two (2)', emoji: '2️⃣', group: 'Numbers', spoken: 'രണ്ട്', lang: 'ml-IN' },
  { id: 'ml-num3', label: 'മൂന്ന്', helper: 'Moonnu', meaning: 'Three (3)', emoji: '3️⃣', group: 'Numbers', spoken: 'മൂന്ന്', lang: 'ml-IN' },
  { id: 'ml-num4', label: 'നാല്', helper: 'Naalu', meaning: 'Four (4)', emoji: '4️⃣', group: 'Numbers', spoken: 'നാല്', lang: 'ml-IN' },
];

export const KG_MALAYALAM_GREETINGS = [
  { id: 'g1', phrase: 'നമസ്കാരം', helper: 'Namaskaram', meaning: 'Hello!', emoji: '🙏', bg: 'bg-amber-100 border-amber-300 dark:bg-amber-950/60 dark:border-amber-700' },
  { id: 'g2', phrase: 'നന്ദി', helper: 'Nandi', meaning: 'Thank you!', emoji: '💛', bg: 'bg-emerald-100 border-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-700' },
  { id: 'g3', phrase: 'സുപ്രഭാതം', helper: 'Suprabhatham', meaning: 'Good Morning!', emoji: '🌅', bg: 'bg-sky-100 border-sky-300 dark:bg-sky-950/60 dark:border-sky-700' },
  { id: 'g4', phrase: 'ശുഭരാത്രി', helper: 'Shubharathri', meaning: 'Good Night!', emoji: '🌙', bg: 'bg-indigo-100 border-indigo-300 dark:bg-indigo-950/60 dark:border-indigo-700' },
  { id: 'g5', phrase: 'സന്തോഷം', helper: 'Santhosham', meaning: 'So Happy!', emoji: '😊', bg: 'bg-pink-100 border-pink-300 dark:bg-pink-950/60 dark:border-pink-700' },
  { id: 'g6', phrase: 'സ്നേഹം', helper: 'Sneham', meaning: 'Love & Hugs!', emoji: '🤗', bg: 'bg-rose-100 border-rose-300 dark:bg-rose-950/60 dark:border-rose-700' },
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

export const KG_DAYS_OF_WEEK = [
  { day: 'Sunday', short: 'Sun', emoji: '☀️', activity: 'Family Fun Day!', color: 'bg-rose-400' },
  { day: 'Monday', short: 'Mon', emoji: '📚', activity: 'Story & ABC Day!', color: 'bg-orange-400' },
  { day: 'Tuesday', short: 'Tue', emoji: '🎨', activity: 'Paint & Color Day!', color: 'bg-amber-400' },
  { day: 'Wednesday', short: 'Wed', emoji: '🎶', activity: 'Rhymes & Music Day!', color: 'bg-emerald-400' },
  { day: 'Thursday', short: 'Thu', emoji: '🧩', activity: 'Puzzle & Shapes Day!', color: 'bg-sky-400' },
  { day: 'Friday', short: 'Fri', emoji: '🌳', activity: 'Nature & Play Day!', color: 'bg-indigo-400' },
  { day: 'Saturday', short: 'Sat', emoji: '🍦', activity: 'Park & Treat Day!', color: 'bg-pink-400' },
];

export const KG_DAY_ROUTINES = [
  { id: 'morning', label: 'Morning', time: '7:00 AM', emoji: '🌅', prompt: 'Good morning! Brush teeth and stretch!', bg: 'bg-amber-100 border-amber-300 dark:bg-amber-950/60 dark:border-amber-700' },
  { id: 'noon', label: 'Afternoon', time: '1:00 PM', emoji: '☀️', prompt: 'Yummy lunch and happy playtime!', bg: 'bg-sky-100 border-sky-300 dark:bg-sky-950/60 dark:border-sky-700' },
  { id: 'evening', label: 'Evening', time: '5:30 PM', emoji: '🌇', prompt: 'Snack time and running outside!', bg: 'bg-orange-100 border-orange-300 dark:bg-orange-950/60 dark:border-orange-700' },
  { id: 'night', label: 'Night', time: '8:30 PM', emoji: '🌙', prompt: 'Bedtime story and sweet dreams!', bg: 'bg-indigo-100 border-indigo-300 dark:bg-indigo-950/60 dark:border-indigo-700' },
];

export const KG_STICKERS: KgStickerBadge[] = [
  { id: 'welcome', label: 'Playroom Pal', emoji: '🌈', starsNeeded: 0, bg: 'bg-sky-100 border-sky-300' },
  { id: 'singer', label: 'Little Singer', emoji: '🎵', starsNeeded: 2, bg: 'bg-pink-100 border-pink-300' },
  { id: 'counter', label: 'Mango Counter', emoji: '🥭', starsNeeded: 5, bg: 'bg-amber-100 border-amber-300' },
  { id: 'artist', label: 'Crayon Star', emoji: '🖍️', starsNeeded: 8, bg: 'bg-emerald-100 border-emerald-300' },
  { id: 'animal', label: 'Animal Friend', emoji: '🐘', starsNeeded: 12, bg: 'bg-teal-100 border-teal-300' },
  { id: 'champion', label: 'Super Explorer', emoji: '👑', starsNeeded: 18, bg: 'bg-violet-100 border-violet-300' },
];

/**
 * Gentle, syllabus-free Daily Play Plan (15–20 mins total, parent-guided).
 * Displayed inside Grown-Ups Corner so parents have a clear developmental rhythm.
 */
export const KG_WEEKLY_PLAY_PLAN: KgDailyPlanBlock[] = [
  { day: 'Monday', english: 'A–E Phonics & Animal Sounds', malayalam: 'അ, ആ, ഇ sound play', maths: 'Count 1–3 mangoes together', fun: 'Rainbow Xylophone & Twinkle' },
  { day: 'Tuesday', english: 'F–J Sounds & Body Parts', malayalam: 'Family words (അമ്മ, അച്ഛൻ)', maths: 'Circle & Square hunt', fun: 'Bubble Pop & Whack-a-Giggle' },
  { day: 'Wednesday', english: 'Magic Words & Wheels on the Bus', malayalam: 'Colors & Greetings (നമസ്കാരം)', maths: 'Red + Yellow = Orange!', fun: 'Crayon Coloring & Dress Pip' },
  { day: 'Thursday', english: 'K–P Sounds & Story Builder', malayalam: 'Animals (ആന, പൂച്ച, തത്ത)', maths: 'More or Less baskets', fun: 'Memory Flip Pairs (8 cards)' },
  { day: 'Friday', english: 'Itsy Bitsy Spider & Alphabet Song', malayalam: 'എ, ഏ, ഐ & Picture Match', maths: 'Big vs. Small & Pattern Train', fun: 'Balloon Breathing & Moods' },
  { day: 'Weekend', english: 'Q–Z Play & Rhymes Jukebox Concert', malayalam: 'ഒ, ഓ, ഔ & Numbers 1–4', maths: 'Count 1–10 & Days of the Week', fun: 'Family Sing-Along!' },
];
