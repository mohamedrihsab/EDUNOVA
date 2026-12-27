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

export interface KgRhymeWordTiming {
  text: string;
  startSec: number;
  endSec: number;
}

export interface KgRhymeCard {
  id: string;
  title: string;
  lines: string[];
  lineTimings: number[];
  lineEnds?: number[];
  wordTimings?: KgRhymeWordTiming[][];
  emoji: string;
  color: string;
  accentBg: string;
  audioSrc: string;
  audioKind: 'vocals' | 'tune';
  collection?: 'sjp' | 'sung' | 'vintage' | 'classic';
  durationLabel: string;
  credit: string;
  license: string;
  sourceUrl?: string;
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
  { id: 'en-a5', label: 'Elephant', emoji: '🐘', group: 'Animals', spoken: 'Elephant! Big gentle elephant with a long trunk!', lang: 'en-IN' },
  { id: 'en-a6', label: 'Lion', emoji: '🦁', group: 'Animals', spoken: 'Lion! Brave lion says roar!', lang: 'en-IN' },
  // Fruits
  { id: 'en-f1', label: 'Apple', emoji: '🍎', group: 'Fruits', spoken: 'Sweet crunchy red apple!', lang: 'en-IN' },
  { id: 'en-f2', label: 'Banana', emoji: '🍌', group: 'Fruits', spoken: 'Yummy yellow banana!', lang: 'en-IN' },
  { id: 'en-f3', label: 'Mango', emoji: '🥭', group: 'Fruits', spoken: 'Juicy golden mango!', lang: 'en-IN' },
  { id: 'en-f4', label: 'Grapes', emoji: '🍇', group: 'Fruits', spoken: 'Little sweet grapes!', lang: 'en-IN' },
  { id: 'en-f5', label: 'Orange', emoji: '🍊', group: 'Fruits', spoken: 'Orange! Sweet juicy orange!', lang: 'en-IN' },
  { id: 'en-f6', label: 'Watermelon', emoji: '🍉', group: 'Fruits', spoken: 'Watermelon! Cool yummy watermelon!', lang: 'en-IN' },
  // Magic Words
  { id: 'en-m1', label: 'Please', emoji: '🙏', group: 'Magic Words', spoken: 'Please! A kind magic word when we ask.', lang: 'en-IN' },
  { id: 'en-m2', label: 'Thank You', emoji: '💛', group: 'Magic Words', spoken: 'Thank you! We say it with a big smile.', lang: 'en-IN' },
  { id: 'en-m3', label: 'Sorry', emoji: '🤗', group: 'Magic Words', spoken: 'Sorry! A gentle hug word.', lang: 'en-IN' },
  { id: 'en-m4', label: 'Share', emoji: '🤝', group: 'Magic Words', spoken: 'Share! Playing together is more fun.', lang: 'en-IN' },
  { id: 'en-m5', label: 'Hello', emoji: '👋', group: 'Magic Words', spoken: 'Hello! Say hello with a big happy wave!', lang: 'en-IN' },
  { id: 'en-m6', label: 'Excuse Me', emoji: '😊', group: 'Magic Words', spoken: 'Excuse me! A polite kind magic word.', lang: 'en-IN' },
  // Body Parts
  { id: 'en-b1', label: 'Eyes', emoji: '👀', group: 'Body Parts', spoken: 'Eyes! I see bright colors with my eyes.', lang: 'en-IN' },
  { id: 'en-b2', label: 'Ears', emoji: '👂', group: 'Body Parts', spoken: 'Ears! I hear sweet music with my ears.', lang: 'en-IN' },
  { id: 'en-b3', label: 'Nose', emoji: '👃', group: 'Body Parts', spoken: 'Nose! I smell pretty flowers with my nose.', lang: 'en-IN' },
  { id: 'en-b4', label: 'Hands', emoji: '🙌', group: 'Body Parts', spoken: 'Hands! Clap clap with my happy hands.', lang: 'en-IN' },
  { id: 'en-b5', label: 'Smile', emoji: '😄', group: 'Body Parts', spoken: 'Smile! Show your bright happy smile!', lang: 'en-IN' },
  { id: 'en-b6', label: 'Feet', emoji: '🦶', group: 'Body Parts', spoken: 'Feet! March, jump, and dance with your feet!', lang: 'en-IN' },
  // Vehicles
  { id: 'en-v1', label: 'Bus', emoji: '🚌', group: 'Vehicles', spoken: 'Bus! The wheels on the bus go round and round!', lang: 'en-IN' },
  { id: 'en-v2', label: 'Train', emoji: '🚂', group: 'Vehicles', spoken: 'Train! Choo choo goes the happy train!', lang: 'en-IN' },
  { id: 'en-v3', label: 'Boat', emoji: '⛵', group: 'Vehicles', spoken: 'Boat! Row row row your boat!', lang: 'en-IN' },
  { id: 'en-v4', label: 'Plane', emoji: '✈️', group: 'Vehicles', spoken: 'Plane! Flying high in the blue sky!', lang: 'en-IN' },
  { id: 'en-v5', label: 'Car', emoji: '🚗', group: 'Vehicles', spoken: 'Car! Zoom zoom goes the little car!', lang: 'en-IN' },
  { id: 'en-v6', label: 'Bicycle', emoji: '🚲', group: 'Vehicles', spoken: 'Bicycle! Ring ring goes the bicycle bell!', lang: 'en-IN' },
  // Weather
  { id: 'en-w1', label: 'Sun', emoji: '☀️', group: 'Weather', spoken: 'Sun! Bright warm sunny day!', lang: 'en-IN' },
  { id: 'en-w2', label: 'Rain', emoji: '🌧️', group: 'Weather', spoken: 'Rain! Pitter patter raindrops!', lang: 'en-IN' },
  { id: 'en-w3', label: 'Rainbow', emoji: '🌈', group: 'Weather', spoken: 'Rainbow! Seven pretty colors in the sky!', lang: 'en-IN' },
  { id: 'en-w4', label: 'Moon', emoji: '🌙', group: 'Weather', spoken: 'Moon! Good night sleepy moon!', lang: 'en-IN' },
  { id: 'en-w5', label: 'Cloud', emoji: '☁️', group: 'Weather', spoken: 'Cloud! Soft fluffy clouds float in the sky!', lang: 'en-IN' },
  { id: 'en-w6', label: 'Star', emoji: '⭐', group: 'Weather', spoken: 'Star! Twinkle twinkle little star!', lang: 'en-IN' },
  // Colors
  { id: 'en-c1', label: 'Red', emoji: '🔴', group: 'Colors', spoken: 'Red! Bright red like a crunchy apple!', lang: 'en-IN' },
  { id: 'en-c2', label: 'Blue', emoji: '🔵', group: 'Colors', spoken: 'Blue! Cool blue like the big sky!', lang: 'en-IN' },
  { id: 'en-c3', label: 'Yellow', emoji: '🟡', group: 'Colors', spoken: 'Yellow! Sunny yellow like a banana!', lang: 'en-IN' },
  { id: 'en-c4', label: 'Green', emoji: '🟢', group: 'Colors', spoken: 'Green! Fresh green like a leaf!', lang: 'en-IN' },
  { id: 'en-c5', label: 'Orange', emoji: '🟠', group: 'Colors', spoken: 'Orange! Warm orange like a carrot!', lang: 'en-IN' },
  { id: 'en-c6', label: 'Pink', emoji: '🩷', group: 'Colors', spoken: 'Pink! Pretty pink like a lotus flower!', lang: 'en-IN' },
  // Food & Drinks
  { id: 'en-fd1', label: 'Milk', emoji: '🥛', group: 'Food & Drinks', spoken: 'Milk! Healthy white milk makes us strong!', lang: 'en-IN' },
  { id: 'en-fd2', label: 'Rice', emoji: '🍚', group: 'Food & Drinks', spoken: 'Rice! Warm yummy rice on our plate!', lang: 'en-IN' },
  { id: 'en-fd3', label: 'Bread', emoji: '🍞', group: 'Food & Drinks', spoken: 'Bread! Soft toasted bread for breakfast!', lang: 'en-IN' },
  { id: 'en-fd4', label: 'Egg', emoji: '🥚', group: 'Food & Drinks', spoken: 'Egg! A little egg full of energy!', lang: 'en-IN' },
  { id: 'en-fd5', label: 'Water', emoji: '💧', group: 'Food & Drinks', spoken: 'Water! Cool clean water keeps us happy!', lang: 'en-IN' },
  { id: 'en-fd6', label: 'Ice Cream', emoji: '🍦', group: 'Food & Drinks', spoken: 'Ice Cream! Sweet chilly ice cream treat!', lang: 'en-IN' },
  // Home & Toys
  { id: 'en-h1', label: 'House', emoji: '🏠', group: 'Home & Toys', spoken: 'House! Our cozy happy home!', lang: 'en-IN' },
  { id: 'en-h2', label: 'Bed', emoji: '🛏️', group: 'Home & Toys', spoken: 'Bed! Soft cozy bed for sleepy dreams!', lang: 'en-IN' },
  { id: 'en-h3', label: 'Ball', emoji: '⚽', group: 'Home & Toys', spoken: 'Ball! Bounce and roll the bouncy ball!', lang: 'en-IN' },
  { id: 'en-h4', label: 'Kite', emoji: '🪁', group: 'Home & Toys', spoken: 'Kite! Fly the colorful kite high up!', lang: 'en-IN' },
  { id: 'en-h5', label: 'Book', emoji: '📚', group: 'Home & Toys', spoken: 'Book! Open a storybook and smile!', lang: 'en-IN' },
  { id: 'en-h6', label: 'Drum', emoji: '🥁', group: 'Home & Toys', spoken: 'Drum! Boom boom goes the happy drum!', lang: 'en-IN' },
  // Nature
  { id: 'en-nt1', label: 'Tree', emoji: '🌳', group: 'Nature', spoken: 'Tree! Tall green tree with cool shade!', lang: 'en-IN' },
  { id: 'en-nt2', label: 'Flower', emoji: '🌸', group: 'Nature', spoken: 'Flower! Pretty colorful flower in the garden!', lang: 'en-IN' },
  { id: 'en-nt3', label: 'Leaf', emoji: '🍃', group: 'Nature', spoken: 'Leaf! A little green leaf dancing in the wind!', lang: 'en-IN' },
  { id: 'en-nt4', label: 'River', emoji: '🏞️', group: 'Nature', spoken: 'River! Gentle flowing blue river!', lang: 'en-IN' },
  { id: 'en-nt5', label: 'Mountain', emoji: '⛰️', group: 'Nature', spoken: 'Mountain! Big tall mountain touching the clouds!', lang: 'en-IN' },
  { id: 'en-nt6', label: 'Garden', emoji: '🌻', group: 'Nature', spoken: 'Garden! A sunny garden full of blooms!', lang: 'en-IN' },
  // Birds & Bugs
  { id: 'en-bb1', label: 'Butterfly', emoji: '🦋', group: 'Birds & Bugs', spoken: 'Butterfly! Pretty butterfly flutters its wings!', lang: 'en-IN' },
  { id: 'en-bb2', label: 'Bee', emoji: '🐝', group: 'Birds & Bugs', spoken: 'Bee! Buzz buzz goes the busy honey bee!', lang: 'en-IN' },
  { id: 'en-bb3', label: 'Ant', emoji: '🐜', group: 'Birds & Bugs', spoken: 'Ant! Tiny ant marches in a line!', lang: 'en-IN' },
  { id: 'en-bb4', label: 'Parrot', emoji: '🦜', group: 'Birds & Bugs', spoken: 'Parrot! Green parrot loves to talk!', lang: 'en-IN' },
  { id: 'en-bb5', label: 'Peacock', emoji: '🦚', group: 'Birds & Bugs', spoken: 'Peacock! Dancing peacock with rainbow feathers!', lang: 'en-IN' },
  { id: 'en-bb6', label: 'Owl', emoji: '🦉', group: 'Birds & Bugs', spoken: 'Owl! Wise little owl says hoo hoo!', lang: 'en-IN' },
  // Feelings
  { id: 'en-fl1', label: 'Happy', emoji: '😊', group: 'Feelings', spoken: 'Happy! Yay! I feel sunny and happy!', lang: 'en-IN' },
  { id: 'en-fl2', label: 'Laugh', emoji: '😆', group: 'Feelings', spoken: 'Laugh! Ha ha ha! Laughing is so fun!', lang: 'en-IN' },
  { id: 'en-fl3', label: 'Sleepy', emoji: '😴', group: 'Feelings', spoken: 'Sleepy! Big cozy yawn, time to rest.', lang: 'en-IN' },
  { id: 'en-fl4', label: 'Kind', emoji: '💗', group: 'Feelings', spoken: 'Kind! Sharing and caring with a kind heart!', lang: 'en-IN' },
  { id: 'en-fl5', label: 'Brave', emoji: '🦁', group: 'Feelings', spoken: 'Brave! Stand tall like a brave little lion!', lang: 'en-IN' },
  { id: 'en-fl6', label: 'Calm', emoji: '😌', group: 'Feelings', spoken: 'Calm! Take a slow soft breath and feel calm.', lang: 'en-IN' },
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
 * 24 Crystal-Clear, Loudness-Normalized (-15 LUFS) Nursery Rhymes with EXACT per-line timestamps!
 * - Twinkle & Wheels: Real CC0 / Public Domain sung vocal tracks (trimmed & normalized).
 * - Other 22 classics: Lush multi-instrument marimba + bell + piano + bass + beat arrangements.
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
  {
    id: 'humpty',
    title: 'Humpty Dumpty',
    emoji: '🥚',
    color: 'bg-amber-50 border-amber-300 dark:bg-amber-950/40 dark:border-amber-700',
    accentBg: 'bg-amber-500',
    audioSrc: '/assets/rhymes/humpty.mp3',
    audioKind: 'tune',
    durationLabel: '0:22',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/Humpty_Dumpty',
    lineTimings: [0.81, 5.68, 10.54, 15.41],
    lines: [
      'Humpty Dumpty sat on a wall,',
      'Humpty Dumpty had a great fall!',
      'All the king’s horses and all the king’s men,',
      'Couldn’t put Humpty together again!',
    ],
  },
  {
    id: 'jack_jill',
    title: 'Jack and Jill',
    emoji: '🪣',
    color: 'bg-sky-50 border-sky-300 dark:bg-sky-950/40 dark:border-sky-700',
    accentBg: 'bg-sky-500',
    audioSrc: '/assets/rhymes/jack_jill.mp3',
    audioKind: 'tune',
    durationLabel: '0:22',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/Jack_and_Jill',
    lineTimings: [0.8, 5.6, 10.4, 15.2],
    lines: [
      'Jack and Jill went up the hill,',
      'To fetch a pail of water!',
      'Jack fell down and broke his crown,',
      'And Jill came tumbling after!',
    ],
  },
  {
    id: 'hickory',
    title: 'Hickory Dickory Dock',
    emoji: '🕰️',
    color: 'bg-orange-50 border-orange-300 dark:bg-orange-950/40 dark:border-orange-700',
    accentBg: 'bg-orange-500',
    audioSrc: '/assets/rhymes/hickory.mp3',
    audioKind: 'tune',
    durationLabel: '0:21',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/Hickory_Dickory_Dock',
    lineTimings: [0.79, 5.53, 10.26, 15.0],
    lines: [
      'Hickory, dickory, dock,',
      'The mouse ran up the clock!',
      'The clock struck one, the mouse ran down,',
      'Hickory, dickory, dock!',
    ],
  },
  {
    id: 'buns',
    title: 'Hot Cross Buns',
    emoji: '🧁',
    color: 'bg-rose-50 border-rose-300 dark:bg-rose-950/40 dark:border-rose-700',
    accentBg: 'bg-rose-400',
    audioSrc: '/assets/rhymes/buns.mp3',
    audioKind: 'tune',
    durationLabel: '0:12',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/Hot_Cross_Buns_(song)',
    lineTimings: [1.09, 3.27, 5.45, 7.64],
    lines: [
      'Hot cross buns!',
      'Hot cross buns!',
      'One a penny, two a penny,',
      'Hot cross buns!',
    ],
  },
  {
    id: 'bingo',
    title: 'B-I-N-G-O',
    emoji: '🐶',
    color: 'bg-emerald-50 border-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-700',
    accentBg: 'bg-emerald-500',
    audioSrc: '/assets/rhymes/bingo.mp3',
    audioKind: 'tune',
    durationLabel: '0:22',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/Bingo_(folk_song)',
    lineTimings: [0.97, 4.84, 8.71, 12.58, 16.45],
    lines: [
      'There was a farmer who had a dog,',
      'And Bingo was his name-o!',
      'B - I - N - G - O!',
      'B - I - N - G - O!',
      'And Bingo was his name-o!',
    ],
  },
  {
    id: 'head_shoulders',
    title: 'Head, Shoulders, Knees & Toes',
    emoji: '🙌',
    color: 'bg-pink-50 border-pink-300 dark:bg-pink-950/40 dark:border-pink-700',
    accentBg: 'bg-pink-500',
    audioSrc: '/assets/rhymes/head_shoulders.mp3',
    audioKind: 'tune',
    durationLabel: '0:27',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/Head,_Shoulders,_Knees_and_Toes',
    lineTimings: [1.02, 5.08, 9.15, 13.22, 17.29, 21.36],
    lines: [
      'Head, shoulders, knees and toes,',
      'Knees and toes!',
      'Head, shoulders, knees and toes,',
      'Knees and toes!',
      'Eyes and ears and mouth and nose,',
      'Head, shoulders, knees and toes!',
    ],
  },
  {
    id: 'five_ducks',
    title: 'Five Little Ducks',
    emoji: '🦆',
    color: 'bg-yellow-50 border-yellow-300 dark:bg-yellow-950/40 dark:border-yellow-700',
    accentBg: 'bg-yellow-500',
    audioSrc: '/assets/rhymes/five_ducks.mp3',
    audioKind: 'tune',
    durationLabel: '0:19',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/Five_Little_Ducks',
    lineTimings: [1.02, 5.08, 9.15, 13.22],
    lines: [
      'Five little ducks went swimming one day,',
      'Over the hill and far away!',
      'Mother duck said, “Quack, quack, quack, quack!”',
      'And four little ducks came waddling back!',
    ],
  },
  {
    id: 'muffin_man',
    title: 'The Muffin Man',
    emoji: '🧁',
    color: 'bg-fuchsia-50 border-fuchsia-300 dark:bg-fuchsia-950/40 dark:border-fuchsia-700',
    accentBg: 'bg-fuchsia-400',
    audioSrc: '/assets/rhymes/muffin_man.mp3',
    audioKind: 'tune',
    durationLabel: '0:19',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/The_Muffin_Man',
    lineTimings: [1.0, 5.0, 9.0, 13.0],
    lines: [
      'Oh, do you know the muffin man,',
      'The muffin man, the muffin man?',
      'Oh, do you know the muffin man,',
      'Who lives on Drury Lane?',
    ],
  },
  {
    id: 'are_you_sleeping',
    title: 'Are You Sleeping?',
    emoji: '😴',
    color: 'bg-indigo-50 border-indigo-300 dark:bg-indigo-950/40 dark:border-indigo-700',
    accentBg: 'bg-indigo-500',
    audioSrc: '/assets/rhymes/are_you_sleeping.mp3',
    audioKind: 'tune',
    durationLabel: '0:20',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/Fr%C3%A8re_Jacques',
    lineTimings: [1.07, 5.36, 9.64, 13.93],
    lines: [
      'Are you sleeping, are you sleeping,',
      'Brother John, Brother John?',
      'Morning bells are ringing, morning bells are ringing,',
      'Ding, ding, dong! Ding, ding, dong!',
    ],
  },
  {
    id: 'yankee',
    title: 'Yankee Doodle',
    emoji: '🎩',
    color: 'bg-cyan-50 border-cyan-300 dark:bg-cyan-950/40 dark:border-cyan-700',
    accentBg: 'bg-cyan-500',
    audioSrc: '/assets/rhymes/yankee.mp3',
    audioKind: 'tune',
    durationLabel: '0:18',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/Yankee_Doodle',
    lineTimings: [0.95, 4.76, 8.57, 12.38],
    lines: [
      'Yankee Doodle went to town,',
      'A-riding on a pony!',
      'Stuck a feather in his cap,',
      'And called it macaroni!',
    ],
  },
  {
    id: 'farmer_dell',
    title: 'The Farmer in the Dell',
    emoji: '🌾',
    color: 'bg-lime-50 border-lime-300 dark:bg-lime-950/40 dark:border-lime-700',
    accentBg: 'bg-lime-500',
    audioSrc: '/assets/rhymes/farmer_dell.mp3',
    audioKind: 'tune',
    durationLabel: '0:22',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/The_Farmer_in_the_Dell',
    lineTimings: [0.8, 5.6, 10.4, 15.2],
    lines: [
      'The farmer in the dell,',
      'The farmer in the dell!',
      'Hi-ho, the derry-o,',
      'The farmer in the dell!',
    ],
  },
  {
    id: 'ring_rosie',
    title: 'Ring Around the Rosie',
    emoji: '🌸',
    color: 'bg-rose-50 border-rose-300 dark:bg-rose-950/40 dark:border-rose-700',
    accentBg: 'bg-rose-500',
    audioSrc: '/assets/rhymes/ring_rosie.mp3',
    audioKind: 'tune',
    durationLabel: '0:19',
    credit: 'EduNova Studio Band',
    license: 'Public Domain Melody',
    sourceUrl: 'https://en.wikipedia.org/wiki/Ring_a_Ring_o%27_Roses',
    lineTimings: [1.0, 5.0, 9.0, 13.0],
    lines: [
      'Ring around the rosie,',
      'A pocket full of posies!',
      'Ashes, ashes,',
      'We all fall down!',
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
  {
    id: 'ml-s4',
    title: 'പൂച്ചക്കുട്ടി (Little Kitty)',
    emoji: '🐱',
    bg: 'bg-amber-50 border-amber-300 dark:bg-amber-950/40 dark:border-amber-700',
    lines: ['പൂച്ചക്കുട്ടി പൂച്ചക്കുട്ടി', 'പാലു കുടിക്കും മ്യാവു മ്യാവു', 'ചാടി നടക്കും പൂന്തോട്ടത്തിൽ', 'കളിച്ചു ചിരിക്കും കുഞ്ഞിപ്പൂച്ച!'],
  },
  {
    id: 'ml-s5',
    title: 'തത്തമ്മേ പൂച്ച പൂച്ച (Parrot)',
    emoji: '🦜',
    bg: 'bg-emerald-50 border-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-700',
    lines: ['പച്ച തത്തേ ചൊല്ലിത്തരൂ', 'മധുരം തിന്നാൻ വരുകില്ലേ', 'ചിറകുകൾ വീശി പാടിപ്പറന്ന്', 'മാങ്ങ കൊത്തിത്തിന്നൂല്ലേ!'],
  },
  {
    id: 'ml-s6',
    title: 'കാക്കേ കാക്കേ കൂടെവിടെ (Crow)',
    emoji: '🐦‍⬛',
    bg: 'bg-slate-100 border-slate-300 dark:bg-slate-800/60 dark:border-slate-600',
    lines: ['കാക്കേ കാക്കേ കൂടെവിടെ', 'കൂട്ടിനകത്തൊരു കുഞ്ഞുണ്ടോ', 'കുഞ്ഞിന് തീറ്റ കൊടുക്കാഞ്ഞാൽ', 'കുഞ്ഞ് കിടന്ന് കരഞ്ഞീടും!'],
  },
  {
    id: 'ml-s7',
    title: 'അമ്പിളിമാമാ (Uncle Moon)',
    emoji: '🌙',
    bg: 'bg-indigo-50 border-indigo-300 dark:bg-indigo-950/40 dark:border-indigo-700',
    lines: ['അമ്പിളിമാമാ വന്നിടൂ', 'പാൽപൊഴിച്ച് നിന്നിടൂ', 'നക്ഷത്രങ്ങൾ മിന്നിടും', 'കുഞ്ഞിന് കഥകൾ ചൊല്ലിടൂ!'],
  },
  {
    id: 'ml-s8',
    title: 'കുഞ്ഞുമീൻ (Little Fish)',
    emoji: '🐟',
    bg: 'bg-cyan-50 border-cyan-300 dark:bg-cyan-950/40 dark:border-cyan-700',
    lines: ['നീലക്കടലിൽ നീന്തും മീൻ', 'തുള്ളിച്ചാടി നീന്തും മീൻ', 'ഓളങ്ങളിൽ ഒളിച്ച് കളിച്ച്', 'ചിരിച്ചു നീങ്ങും കുഞ്ഞുമീൻ!'],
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
  { id: 'ml-f5', label: 'ചേട്ടൻ', helper: 'Chettan', meaning: 'Big Brother', emoji: '👦', group: 'Family', spoken: 'ചേട്ടൻ', lang: 'ml-IN' },
  { id: 'ml-f6', label: 'ചേച്ചി', helper: 'Chechi', meaning: 'Big Sister', emoji: '👧', group: 'Family', spoken: 'ചേച്ചി', lang: 'ml-IN' },
  // Animals
  { id: 'ml-a1', label: 'ആന', helper: 'Aana', meaning: 'Elephant', emoji: '🐘', group: 'Animals', spoken: 'ആന', lang: 'ml-IN' },
  { id: 'ml-a2', label: 'പൂച്ച', helper: 'Poocha', meaning: 'Cat', emoji: '🐱', group: 'Animals', spoken: 'പൂച്ച', lang: 'ml-IN' },
  { id: 'ml-a3', label: 'തത്ത', helper: 'Thatha', meaning: 'Parrot', emoji: '🦜', group: 'Animals', spoken: 'തത്ത', lang: 'ml-IN' },
  { id: 'ml-a4', label: 'മീൻ', helper: 'Meen', meaning: 'Fish', emoji: '🐟', group: 'Animals', spoken: 'മീൻ', lang: 'ml-IN' },
  { id: 'ml-a5', label: 'പശു', helper: 'Pashu', meaning: 'Cow', emoji: '🐄', group: 'Animals', spoken: 'പശു', lang: 'ml-IN' },
  { id: 'ml-a6', label: 'നായ', helper: 'Naaya', meaning: 'Dog', emoji: '🐶', group: 'Animals', spoken: 'നായ', lang: 'ml-IN' },
  // Fruits & Nature
  { id: 'ml-n1', label: 'മാങ്ങ', helper: 'Maanga', meaning: 'Mango', emoji: '🥭', group: 'Fruits & Nature', spoken: 'മാങ്ങ', lang: 'ml-IN' },
  { id: 'ml-n2', label: 'പഴം', helper: 'Pazham', meaning: 'Banana', emoji: '🍌', group: 'Fruits & Nature', spoken: 'പഴം', lang: 'ml-IN' },
  { id: 'ml-n3', label: 'താമര', helper: 'Thamara', meaning: 'Lotus', emoji: '🪷', group: 'Fruits & Nature', spoken: 'താമര', lang: 'ml-IN' },
  { id: 'ml-n4', label: 'മഴ', helper: 'Mazha', meaning: 'Rain', emoji: '🌧️', group: 'Fruits & Nature', spoken: 'മഴ', lang: 'ml-IN' },
  { id: 'ml-n5', label: 'തേങ്ങ', helper: 'Thenga', meaning: 'Coconut', emoji: '🥥', group: 'Fruits & Nature', spoken: 'തേങ്ങ', lang: 'ml-IN' },
  { id: 'ml-n6', label: 'ചക്ക', helper: 'Chakka', meaning: 'Jackfruit', emoji: '🍈', group: 'Fruits & Nature', spoken: 'ചക്ക', lang: 'ml-IN' },
  // Colors
  { id: 'ml-c1', label: 'ചുവപ്പ്', helper: 'Chuvappu', meaning: 'Red', emoji: '🔴', group: 'Colors', spoken: 'ചുവപ്പ്', lang: 'ml-IN' },
  { id: 'ml-c2', label: 'നീല', helper: 'Neela', meaning: 'Blue', emoji: '🔵', group: 'Colors', spoken: 'നീല', lang: 'ml-IN' },
  { id: 'ml-c3', label: 'മഞ്ഞ', helper: 'Manja', meaning: 'Yellow', emoji: '🟡', group: 'Colors', spoken: 'മഞ്ഞ', lang: 'ml-IN' },
  { id: 'ml-c4', label: 'പച്ച', helper: 'Pacha', meaning: 'Green', emoji: '🟢', group: 'Colors', spoken: 'പച്ച', lang: 'ml-IN' },
  { id: 'ml-c5', label: 'വെള്ള', helper: 'Vella', meaning: 'White', emoji: '⚪', group: 'Colors', spoken: 'വെള്ള', lang: 'ml-IN' },
  { id: 'ml-c6', label: 'കറുപ്പ്', helper: 'Karuppu', meaning: 'Black', emoji: '⚫', group: 'Colors', spoken: 'കറുപ്പ്', lang: 'ml-IN' },
  // Body Parts
  { id: 'ml-b1', label: 'കണ്ണ്', helper: 'Kannu', meaning: 'Eye', emoji: '👀', group: 'Body Parts', spoken: 'കണ്ണ്', lang: 'ml-IN' },
  { id: 'ml-b2', label: 'മൂക്ക്', helper: 'Mookku', meaning: 'Nose', emoji: '👃', group: 'Body Parts', spoken: 'മൂക്ക്', lang: 'ml-IN' },
  { id: 'ml-b3', label: 'ചെവി', helper: 'Chevi', meaning: 'Ear', emoji: '👂', group: 'Body Parts', spoken: 'ചെവി', lang: 'ml-IN' },
  { id: 'ml-b4', label: 'കൈ', helper: 'Kai', meaning: 'Hand', emoji: '🙌', group: 'Body Parts', spoken: 'കൈ', lang: 'ml-IN' },
  { id: 'ml-b5', label: 'കാൽ', helper: 'Kaal', meaning: 'Leg / Foot', emoji: '🦶', group: 'Body Parts', spoken: 'കാൽ', lang: 'ml-IN' },
  { id: 'ml-b6', label: 'വായ', helper: 'Vaaya', meaning: 'Mouth', emoji: '👄', group: 'Body Parts', spoken: 'വായ', lang: 'ml-IN' },
  // Numbers 1-10
  { id: 'ml-num1', label: 'ഒന്ന്', helper: 'Onnu', meaning: 'One (1)', emoji: '1️⃣', group: 'Numbers', spoken: 'ഒന്ന്', lang: 'ml-IN' },
  { id: 'ml-num2', label: 'രണ്ട്', helper: 'Randu', meaning: 'Two (2)', emoji: '2️⃣', group: 'Numbers', spoken: 'രണ്ട്', lang: 'ml-IN' },
  { id: 'ml-num3', label: 'മൂന്ന്', helper: 'Moonnu', meaning: 'Three (3)', emoji: '3️⃣', group: 'Numbers', spoken: 'മൂന്ന്', lang: 'ml-IN' },
  { id: 'ml-num4', label: 'നാല്', helper: 'Naalu', meaning: 'Four (4)', emoji: '4️⃣', group: 'Numbers', spoken: 'നാല്', lang: 'ml-IN' },
  { id: 'ml-num5', label: 'അഞ്ച്', helper: 'Anchu', meaning: 'Five (5)', emoji: '5️⃣', group: 'Numbers', spoken: 'അഞ്ച്', lang: 'ml-IN' },
  { id: 'ml-num6', label: 'ആറ്', helper: 'Aaru', meaning: 'Six (6)', emoji: '6️⃣', group: 'Numbers', spoken: 'ആറ്', lang: 'ml-IN' },
  { id: 'ml-num7', label: 'ഏഴ്', helper: 'Ezhu', meaning: 'Seven (7)', emoji: '7️⃣', group: 'Numbers', spoken: 'ഏഴ്', lang: 'ml-IN' },
  { id: 'ml-num8', label: 'എട്ട്', helper: 'Ettu', meaning: 'Eight (8)', emoji: '8️⃣', group: 'Numbers', spoken: 'എട്ട്', lang: 'ml-IN' },
  { id: 'ml-num9', label: 'ഒൻപത്', helper: 'Onpathu', meaning: 'Nine (9)', emoji: '9️⃣', group: 'Numbers', spoken: 'ഒൻപത്', lang: 'ml-IN' },
  { id: 'ml-num10', label: 'പത്ത്', helper: 'Pathu', meaning: 'Ten (10)', emoji: '🔟', group: 'Numbers', spoken: 'പത്ത്', lang: 'ml-IN' },
  // Birds & Bugs
  { id: 'ml-bb1', label: 'കാക്ക', helper: 'Kaakka', meaning: 'Crow', emoji: '🐦‍⬛', group: 'Birds & Bugs', spoken: 'കാക്ക', lang: 'ml-IN' },
  { id: 'ml-bb2', label: 'മയിൽ', helper: 'Mayil', meaning: 'Peacock', emoji: '🦚', group: 'Birds & Bugs', spoken: 'മയിൽ', lang: 'ml-IN' },
  { id: 'ml-bb3', label: 'ചിത്രശലഭം', helper: 'Chithrashalabham', meaning: 'Butterfly', emoji: '🦋', group: 'Birds & Bugs', spoken: 'ചിത്രശലഭം', lang: 'ml-IN' },
  { id: 'ml-bb4', label: 'ഉറുമ്പ്', helper: 'Urumbu', meaning: 'Ant', emoji: '🐜', group: 'Birds & Bugs', spoken: 'ഉറുമ്പ്', lang: 'ml-IN' },
  { id: 'ml-bb5', label: 'തേനീച്ച', helper: 'Theneecha', meaning: 'Honey Bee', emoji: '🐝', group: 'Birds & Bugs', spoken: 'തേനീച്ച', lang: 'ml-IN' },
  { id: 'ml-bb6', label: 'കോഴി', helper: 'Kozhi', meaning: 'Hen / Rooster', emoji: '🐓', group: 'Birds & Bugs', spoken: 'കോഴി', lang: 'ml-IN' },
  // Food & Drinks
  { id: 'ml-fd1', label: 'പാൽ', helper: 'Paal', meaning: 'Milk', emoji: '🥛', group: 'Food & Drinks', spoken: 'പാൽ', lang: 'ml-IN' },
  { id: 'ml-fd2', label: 'ചോറ്', helper: 'Choru', meaning: 'Rice', emoji: '🍚', group: 'Food & Drinks', spoken: 'ചോറ്', lang: 'ml-IN' },
  { id: 'ml-fd3', label: 'വെള്ളം', helper: 'Vellam', meaning: 'Water', emoji: '💧', group: 'Food & Drinks', spoken: 'വെള്ളം', lang: 'ml-IN' },
  { id: 'ml-fd4', label: 'അപ്പം', helper: 'Appam', meaning: 'Appam', emoji: '🥞', group: 'Food & Drinks', spoken: 'അപ്പം', lang: 'ml-IN' },
  { id: 'ml-fd5', label: 'ദോശ', helper: 'Dosa', meaning: 'Dosa', emoji: '🫓', group: 'Food & Drinks', spoken: 'ദോശ', lang: 'ml-IN' },
  { id: 'ml-fd6', label: 'മുട്ട', helper: 'Mutta', meaning: 'Egg', emoji: '🥚', group: 'Food & Drinks', spoken: 'മുട്ട', lang: 'ml-IN' },
  // Home & Toys
  { id: 'ml-h1', label: 'വീട്', helper: 'Veedu', meaning: 'House', emoji: '🏠', group: 'Home & Toys', spoken: 'വീട്', lang: 'ml-IN' },
  { id: 'ml-h2', label: 'പുസ്തകം', helper: 'Pusthakam', meaning: 'Book', emoji: '📚', group: 'Home & Toys', spoken: 'പുസ്തകം', lang: 'ml-IN' },
  { id: 'ml-h3', label: 'പന്ത്', helper: 'Panthu', meaning: 'Ball', emoji: '⚽', group: 'Home & Toys', spoken: 'പന്ത്', lang: 'ml-IN' },
  { id: 'ml-h4', label: 'കുട', helper: 'Kuda', meaning: 'Umbrella', emoji: '☂️', group: 'Home & Toys', spoken: 'കുട', lang: 'ml-IN' },
  { id: 'ml-h5', label: 'കസേര', helper: 'Kasera', meaning: 'Chair', emoji: '🪑', group: 'Home & Toys', spoken: 'കസേര', lang: 'ml-IN' },
  { id: 'ml-h6', label: 'പൂന്തോട്ടം', helper: 'Poonthottam', meaning: 'Garden', emoji: '🌻', group: 'Home & Toys', spoken: 'പൂന്തോട്ടം', lang: 'ml-IN' },
  // Vehicles
  { id: 'ml-v1', label: 'കാർ', helper: 'Car', meaning: 'Car', emoji: '🚗', group: 'Vehicles', spoken: 'കാർ', lang: 'ml-IN' },
  { id: 'ml-v2', label: 'ബസ്', helper: 'Bus', meaning: 'Bus', emoji: '🚌', group: 'Vehicles', spoken: 'ബസ്', lang: 'ml-IN' },
  { id: 'ml-v3', label: 'തീവണ്ടി', helper: 'Theevandi', meaning: 'Train', emoji: '🚂', group: 'Vehicles', spoken: 'തീവണ്ടി', lang: 'ml-IN' },
  { id: 'ml-v4', label: 'വള്ളം', helper: 'Vallam', meaning: 'Boat', emoji: '⛵', group: 'Vehicles', spoken: 'വള്ളം', lang: 'ml-IN' },
  { id: 'ml-v5', label: 'വിമാനം', helper: 'Vimanam', meaning: 'Airplane', emoji: '✈️', group: 'Vehicles', spoken: 'വിമാനം', lang: 'ml-IN' },
  { id: 'ml-v6', label: 'സൈക്കിൾ', helper: 'Cycle', meaning: 'Bicycle', emoji: '🚲', group: 'Vehicles', spoken: 'സൈക്കിൾ', lang: 'ml-IN' },
  // Sky & Nature
  { id: 'ml-sn1', label: 'സൂര്യൻ', helper: 'Sooryan', meaning: 'Sun', emoji: '☀️', group: 'Sky & Nature', spoken: 'സൂര്യൻ', lang: 'ml-IN' },
  { id: 'ml-sn2', label: 'ചന്ദ്രൻ', helper: 'Chandran', meaning: 'Moon', emoji: '🌙', group: 'Sky & Nature', spoken: 'ചന്ദ്രൻ', lang: 'ml-IN' },
  { id: 'ml-sn3', label: 'നക്ഷത്രം', helper: 'Nakshathram', meaning: 'Star', emoji: '⭐', group: 'Sky & Nature', spoken: 'നക്ഷത്രം', lang: 'ml-IN' },
  { id: 'ml-sn4', label: 'മരം', helper: 'Maram', meaning: 'Tree', emoji: '🌳', group: 'Sky & Nature', spoken: 'മരം', lang: 'ml-IN' },
  { id: 'ml-sn5', label: 'പൂവ്', helper: 'Poovu', meaning: 'Flower', emoji: '🌸', group: 'Sky & Nature', spoken: 'പൂവ്', lang: 'ml-IN' },
  { id: 'ml-sn6', label: 'കടൽ', helper: 'Kadal', meaning: 'Ocean / Sea', emoji: '🌊', group: 'Sky & Nature', spoken: 'കടൽ', lang: 'ml-IN' },
  // Actions
  { id: 'ml-ac1', label: 'ഓടുക', helper: 'Oduka', meaning: 'Run', emoji: '🏃', group: 'Actions', spoken: 'ഓടുക', lang: 'ml-IN' },
  { id: 'ml-ac2', label: 'ചാടുക', helper: 'Chaaduka', meaning: 'Jump', emoji: '🦘', group: 'Actions', spoken: 'ചാടുക', lang: 'ml-IN' },
  { id: 'ml-ac3', label: 'ചിരിക്കുക', helper: 'Chirikkuka', meaning: 'Laugh / Smile', emoji: '😄', group: 'Actions', spoken: 'ചിരിക്കുക', lang: 'ml-IN' },
  { id: 'ml-ac4', label: 'പാടുക', helper: 'Paaduka', meaning: 'Sing', emoji: '🎤', group: 'Actions', spoken: 'പാടുക', lang: 'ml-IN' },
  { id: 'ml-ac5', label: 'കളിക്കുക', helper: 'Kalikkuka', meaning: 'Play', emoji: '🎈', group: 'Actions', spoken: 'കളിക്കുക', lang: 'ml-IN' },
  { id: 'ml-ac6', label: 'ഉറങ്ങുക', helper: 'Uranguka', meaning: 'Sleep', emoji: '😴', group: 'Actions', spoken: 'ഉറങ്ങുക', lang: 'ml-IN' },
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
