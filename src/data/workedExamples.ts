import type { WorkedExampleRecord } from '../types/edunova.ts';

export const CHAPTER_WORKED_EXAMPLES: Record<string, WorkedExampleRecord[]> = {
  'math-fractions': [
    {
      id: 'we-frac-1',
      title: 'Finding an Equivalent Fraction',
      problem: 'Write a fraction equivalent to 3/4 with denominator 12.',
      steps: [
        'Compare the denominators: 4 × 3 = 12.',
        'Multiply the numerator by the same factor 3: 3 × 3 = 9.',
        'Combine numerator and denominator: 9/12.',
      ],
      answer: '9/12 (3/4 = 9/12)',
      conceptTag: 'equivalence',
    },
    {
      id: 'we-frac-2',
      title: 'Adding Like Fractions',
      problem: 'Rani drank 2/7 of a juice bottle in the morning and 3/7 in the afternoon. How much did she drink in total?',
      steps: [
        'Notice both fractions have the same denominator (7).',
        'Add the numerators: 2 + 3 = 5.',
        'Keep the denominator unchanged: 5/7.',
      ],
      answer: '5/7 of the bottle',
      conceptTag: 'fraction-addition',
    },
  ],
  'math-decimals': [
    {
      id: 'we-dec-1',
      title: 'Converting Fraction to Decimal',
      problem: 'Write 35/100 as a decimal and as a percentage.',
      steps: [
        '35/100 means 3 tenths and 5 hundredths.',
        'Place 3 in tenths and 5 in hundredths after the decimal point: 0.35.',
        'Out of 100 equals percent: 35%.',
      ],
      answer: '0.35 (35%)',
      conceptTag: 'decimals',
    },
    {
      id: 'we-dec-2',
      title: 'Aligning Decimal Points in Money',
      problem: 'Find the total cost of a ₹24.50 notebook and a ₹12.75 scale.',
      steps: [
        'Line up the decimal points vertically: 24.50 + 12.75.',
        'Add hundredths & tenths: 0.50 + 0.75 = 1.25 (keep .25, carry 1 rupee).',
        'Add rupees: 24 + 12 + 1 = 37 rupees.',
      ],
      answer: '₹37.25',
      conceptTag: 'decimal-addition',
    },
  ],
  'math-geometry': [
    {
      id: 'we-geo-1',
      title: 'Volume of a Cuboid Box',
      problem: 'A chalk box is 5 cm long, 4 cm wide, and 3 cm high. What is its volume?',
      steps: [
        'Use the cuboid volume formula: V = l × w × h.',
        'Multiply dimensions: 5 × 4 = 20.',
        'Multiply by height: 20 × 3 = 60.',
      ],
      answer: '60 cubic cm (60 cm³)',
      conceptTag: 'volume',
    },
    {
      id: 'we-geo-2',
      title: 'Counting Faces, Edges & Vertices',
      problem: 'How many flat faces, straight edges, and corners does a cube have?',
      steps: [
        'Count top, bottom, and 4 side squares → 6 flat faces.',
        'Count 4 top + 4 bottom + 4 vertical segments → 12 edges.',
        'Count 4 top corners + 4 bottom corners → 8 vertices.',
      ],
      answer: '6 faces, 12 edges, 8 vertices',
      conceptTag: '3d-geometry',
    },
  ],
  'math-area': [
    {
      id: 'we-area-1',
      title: 'Fencing vs. Tiling a Garden',
      problem: 'A rectangular vegetable patch is 8 m long and 5 m wide. Find its fence length (Perimeter) and soil area.',
      steps: [
        'Perimeter (outer fence) = 2 × (l + w) = 2 × (8 + 5) = 2 × 13 = 26 m.',
        'Area (inner space) = l × w = 8 × 5 = 40 m².',
      ],
      answer: 'Perimeter = 26 m, Area = 40 m²',
      conceptTag: 'area-perimeter',
    },
    {
      id: 'we-area-2',
      title: 'Finding a Square Garden Side',
      problem: 'A square prayer mat has Perimeter = 20 m. What is the length of one side?',
      steps: [
        'A square has 4 equal sides: Perimeter = 4 × side.',
        'Divide Perimeter by 4: 20 ÷ 4 = 5.',
      ],
      answer: '5 m per side',
      conceptTag: 'area-perimeter',
    },
  ],
  'sci-water-cycle': [
    {
      id: 'we-wc-1',
      title: 'Tracing Water from Sea to Rain',
      problem: 'Explain what happens to ocean water warmed by morning sunlight over Kerala.',
      steps: [
        'Evaporation: Sunlight heats liquid water into invisible water vapour that rises.',
        'Condensation: Cool air high in the sky turns vapour back into tiny cloud droplets.',
        'Precipitation: Heavy cloud droplets fall as monsoon rain.',
      ],
      answer: 'Evaporation → Condensation → Precipitation → Collection',
      conceptTag: 'water-cycle',
    },
  ],
  'sci-solar': [
    {
      id: 'we-sol-1',
      title: 'Rotation vs. Revolution',
      problem: 'Why do Kochi and New York have day and night at opposite times?',
      steps: [
        'Earth spins once every 24 hours on its tilted axis (Rotation).',
        'Only the half of Earth facing the Sun receives daylight.',
        'As India rotates into daylight, the opposite hemisphere faces away in night.',
      ],
      answer: 'Rotation on Earth’s axis causes the 24-hour day-night cycle.',
      conceptTag: 'solar-system',
    },
  ],
  'sci-plants': [
    {
      id: 'we-plt-1',
      title: 'Plant Transport Roles',
      problem: 'If a potted plant loses all its green leaves, why does its growth slow down?',
      steps: [
        'Roots still absorb water from the soil and the stem carries it upward.',
        'However, green leaves are the food factory using sunlight (photosynthesis).',
        'Without leaves, the plant cannot make fresh sugar food for growth.',
      ],
      answer: 'Leaves prepare the plant’s food using sunlight, air, and water.',
      conceptTag: 'plant-parts',
    },
  ],
  'sci-circuits': [
    {
      id: 'we-cir-1',
      title: 'Troubleshooting an Unlit Bulb',
      problem: 'A circuit has a fresh battery and a working bulb, yet the bulb is dark. What should you check first?',
      steps: [
        'Check if the switch is OPEN — open switches break the closed loop.',
        'Check that wires touch both metal terminals cleanly.',
        'Verify no plastic insulator covers the wire tip touching the battery.',
      ],
      answer: 'Close the switch and check metal-to-metal wire contact for a closed loop.',
      conceptTag: 'circuits',
    },
  ],
  'eng-nouns': [
    {
      id: 'we-engn-1',
      title: 'Replacing Repeated Nouns with Pronouns',
      problem: 'Improve: "Kiran bought a kite. Kiran flew the kite high."',
      steps: [
        'Keep the proper noun "Kiran" in the first sentence.',
        'Replace the second "Kiran" with "He" and "the kite" with "it".',
      ],
      answer: '"Kiran bought a kite. He flew it high."',
      conceptTag: 'pronouns',
    },
  ],
  'eng-reading': [
    {
      id: 'we-engr-1',
      title: 'Using Context Clues',
      problem: 'Passage: "Meera carried an umbrella as dark monsoon clouds rumbled overhead." Why did she bring an umbrella?',
      steps: [
        'Notice the clues: "dark monsoon clouds" and "rumbled".',
        'Infer that rain was about to begin.',
      ],
      answer: 'Because dark clouds showed rain was coming soon.',
      conceptTag: 'inference',
    },
  ],
  'soc-maps': [
    {
      id: 'we-map-1',
      title: 'Reading Directions on an India Map',
      problem: 'If you travel from Nagpur (central India) toward the Arabian Sea, which direction do you head?',
      steps: [
        'Standard maps place North at the top and South at the bottom.',
        'Left on a north-up map is West; Right is East.',
        'The Arabian Sea lies along India’s left (western) coast.',
      ],
      answer: 'West (W)',
      conceptTag: 'directions',
    },
  ],
  'soc-env': [
    {
      id: 'we-env-1',
      title: 'Sorting Home Waste Smartly',
      problem: 'How should a family sort vegetable peels vs. clean plastic bottles?',
      steps: [
        'Vegetable peels are wet/organic waste → green compost bin for garden soil.',
        'Clean plastic bottles are dry recyclable waste → blue recycling bin.',
      ],
      answer: 'Wet compostable waste in Green bin; dry recyclables in Blue bin.',
      conceptTag: 'conservation',
    },
  ],
  'mal-nama': [
    {
      id: 'we-maln-1',
      title: 'നാമവും സർവ്വനാമവും തിരിച്ചറിയൽ',
      problem: '“അരുൺ സ്കൂളിൽ പോയി. അവൻ നല്ലവണ്ണം പഠിച്ചു.” — ഇതിൽ നാമവും സർവ്വനാമവും ഏതൊക്കെ?',
      steps: [
        'ഒരു വ്യക്തിയുടെ പേരായ “അരുൺ”, സ്ഥലമായ “സ്കൂൾ” എന്നിവ നാമങ്ങളാണ്.',
        'അരുൺ എന്ന നാമത്തിന് പകരം വന്ന “അവൻ” സർവ്വനാമമാണ്.',
      ],
      answer: 'നാമം: അരുൺ, സ്കൂൾ · സർവ്വനാമം: അവൻ',
      conceptTag: 'mal-grammar',
    },
  ],
  'mal-vayana': [
    {
      id: 'we-malv-1',
      title: 'പര്യായവും വിപരീതവും വേർതിരിക്കൽ',
      problem: '“ജലം” എന്നതിന്റെ ഒരു പര്യായപദവും “വെളിച്ചം” എന്നതിന്റെ വിപരീതപദവും എഴുതുക.',
      steps: [
        'ഒരേ അർത്ഥമുള്ള വാക്ക് (പര്യായപദം): ജലം = വെള്ളം / നീർ.',
        'എതിർ അർത്ഥമുള്ള വാക്ക് (വിപരീതപദം): വെളിച്ചം × ഇരുട്ട്.',
      ],
      answer: 'ജലം = വെള്ളം · വെളിച്ചം × ഇരുട്ട്',
      conceptTag: 'mal-vocab',
    },
  ],
  'hin-sangya': [
    {
      id: 'we-hins-1',
      title: 'संज्ञा और सर्वनाम की पहचान',
      problem: '“मीरा बगीचे में गई। वह झूला झूल रही है।” — संज्ञा और सर्वनाम चुनिए।',
      steps: [
        '“मीरा” (व्यक्ति का नाम) और “बगीचा” (स्थान) संज्ञा हैं।',
        '“मीरा” के स्थान पर आया शब्द “वह” सर्वनाम है।',
      ],
      answer: 'संज्ञा: मीरा, बगीचा · सर्वनाम: वह',
      conceptTag: 'hin-grammar',
    },
  ],
  'hin-shabd': [
    {
      id: 'we-hinw-1',
      title: 'विलोम और पर्यायवाची अभ्यास',
      problem: '“सूरज” का एक पर्यायवाची शब्द और “ऊपर” का विलोम शब्द लिखिए।',
      steps: [
        'सूरज के समान अर्थ वाले शब्द (पर्यायवाची): सूर्य, रवि, दिनकर।',
        '“ऊपर” का उल्टा अर्थ (विलोम): नीचे।',
      ],
      answer: 'पर्यायवाची: सूर्य (रवि) · विलोम: नीचे',
      conceptTag: 'hin-vocab',
    },
  ],
  'c1-math-numbers': [
    {
      id: 'we-c1mn-1',
      title: 'Making 10 with Mango Bonds',
      problem: 'You have 7 mangoes. How many more mangoes make 10?',
      steps: [
        'Start at 7 and count up to 10: 8, 9, 10.',
        'You counted 3 steps, so 7 + 3 = 10.',
      ],
      answer: '3 more mangoes (7 + 3 = 10)',
      conceptTag: 'c1-making-ten',
    },
    {
      id: 'we-c1mn-2',
      title: 'Tens & Ones Bundle',
      problem: 'What number is 1 bundle of 10 sticks and 4 single sticks?',
      steps: [
        '1 bundle of ten = 10.',
        'Add 4 single sticks: 10 + 4 = 14.',
      ],
      answer: '14 (fourteen)',
      conceptTag: 'c1-counting',
    },
  ],
  'c1-math-add-sub': [
    {
      id: 'we-c1ma-1',
      title: 'Counting Backwards to Subtract',
      problem: '8 birds sit on a tree. 3 fly away. How many stay?',
      steps: [
        'Start at 8.',
        'Count back 3 steps: 7, 6, 5.',
      ],
      answer: '5 birds remain (8 − 3 = 5)',
      conceptTag: 'c1-add-sub',
    },
  ],
  'c1-eng-family': [
    {
      id: 'we-c1ef-1',
      title: 'Blending a 3-Letter Word',
      problem: 'Blend the letter sounds /c/ + /a/ + /t/.',
      steps: [
        'Say the first sound: /c/.',
        'Slide smoothly through /a/ and /t/: c-a-t → cat!',
      ],
      answer: 'cat',
      conceptTag: 'c1-phonics',
    },
  ],
  'c1-sci-surroundings': [
    {
      id: 'we-c1ss-1',
      title: 'Living vs. Non-Living Check',
      problem: 'Is a growing mango sapling living or non-living?',
      steps: [
        'Ask: Does it grow, breathe, and need water?',
        'Yes! A sapling drinks water and grows taller.',
      ],
      answer: 'Living thing',
      conceptTag: 'c1-living',
    },
  ],
  'c1-soc-home': [
    {
      id: 'we-c1sh-1',
      title: 'Community Helper Match',
      problem: 'Who helps put out fires safely in our town?',
      steps: [
        'Match the job to the community helper: fires → firefighter with fire engine.',
      ],
      answer: 'Firefighter',
      conceptTag: 'c1-helpers',
    },
  ],
  'c1-mal-akshara': [
    {
      id: 'we-c1ma1-1',
      title: 'സ്വരാക്ഷര പദങ്ങൾ (Vowel Words)',
      problem: 'അ, ആ എന്നീ സ്വരാക്ഷരങ്ങളിൽ തുടങ്ങുന്ന ഓരോ വാക്ക് പറയുക.',
      steps: [
        'അ → അമ്മ (Amma)',
        'ആ → ആന (Elephant)',
      ],
      answer: 'അ - അമ്മ, ആ - ആന',
      conceptTag: 'c1-mal-swar',
    },
  ],
  'c1-hin-swar': [
    {
      id: 'we-c1hs-1',
      title: 'दो अक्षरों को जोड़ना (Two-Letter Words)',
      problem: 'ज + ल को जोड़कर कौन-सा शब्द बनता है?',
      steps: [
        'पहला अक्षर “ज” बोलें।',
        'दूसरा अक्षर “ल” मिलाएँ: ज-ल = जल (पानी)।',
      ],
      answer: 'जल (Water)',
      conceptTag: 'c1-hin-swar',
    },
  ],
  'c1-scert-ict': [
    {
      id: 'we-c1ict-1',
      title: 'Computer Input vs. Output',
      problem: 'Which device lets you type letters into a computer screen?',
      steps: [
        'A monitor shows pictures (output).',
        'A keyboard has letter keys that send typing into the computer (input).',
      ],
      answer: 'Keyboard',
      conceptTag: 'c1-ict-hardware',
    },
  ],
  'c1-scert-honeybees': [
    {
      id: 'we-c1hb-1',
      title: 'Saying Polite Action Sentences',
      problem: 'Use the action word "hop" in a friendly sentence.',
      steps: [
        'Pick a subject: "The rabbit" or "I".',
        'Add the action word: "I can hop like a rabbit!"',
      ],
      answer: '"I can hop like a rabbit!"',
      conceptTag: 'c1-honeybees-actions',
    },
  ],
  'c1-scert-arabic': [
    {
      id: 'we-c1ar-1',
      title: 'Blending First Arabic Letters',
      problem: 'Name the first three letters of the Arabic alphabet and one word.',
      steps: [
        'أ (Alif) → أرنب (Rabbit)',
        'ب (Ba) → بطة (Duck) · ت (Ta) → تفاح (Apple).',
      ],
      answer: 'Alif (أ), Ba (ب), Ta (ت)',
      conceptTag: 'c1-arabic-letters',
    },
  ],
  'c2-math-placevalue': [
    {
      id: 'we-c2mp-1',
      title: 'Adding 2-Digit Numbers by Tens & Ones',
      problem: 'Add 34 + 25 mentally.',
      steps: [
        'Add tens: 30 + 20 = 50.',
        'Add ones: 4 + 5 = 9.',
        'Combine: 50 + 9 = 59.',
      ],
      answer: '59',
      conceptTag: 'c2-add-sub-2d',
    },
  ],
  'c2-math-shapes-groups': [
    {
      id: 'we-c2ms-1',
      title: 'Counting Equal Groups',
      problem: 'There are 3 baskets with 5 oranges in each. How many oranges altogether?',
      steps: [
        'Skip count by 5s three times: 5, 10, 15.',
        'Check with repeated addition: 5 + 5 + 5 = 15.',
      ],
      answer: '15 oranges',
      conceptTag: 'c2-grouping',
    },
  ],
  'c2-eng-stories': [
    {
      id: 'we-c2es-1',
      title: 'Finding Noun, Verb & Adjective',
      problem: 'In "A blue bird sings sweetly", label bird, blue, and sings.',
      steps: [
        'bird = naming word (noun).',
        'blue = describing word (adjective).',
        'sings = action word (verb).',
      ],
      answer: 'blue (adjective), bird (noun), sings (verb)',
      conceptTag: 'c2-verbs',
    },
  ],
  'c2-sci-seasons': [
    {
      id: 'we-c2ss-1',
      title: 'Matching Clothes to Indian Seasons',
      problem: 'Why do we wear light cotton clothes in Summer and carry umbrellas in Monsoon?',
      steps: [
        'Cotton lets air pass and keeps the body cool in hot weather.',
        'Umbrellas and raincoats keep us dry during monsoon rains.',
      ],
      answer: 'Cotton for hot Summer; umbrellas/raincoats for rainy Monsoon.',
      conceptTag: 'c2-seasons',
    },
  ],
  'c2-soc-town': [
    {
      id: 'we-c2st-1',
      title: 'Road Safety at a Crossing',
      problem: 'What should a pedestrian do before stepping onto a zebra crossing?',
      steps: [
        'Stop at the edge of the pavement.',
        'Look right, look left, and look right again until cars stop.',
      ],
      answer: 'Wait for green walk signal and look right-left-right before crossing.',
      conceptTag: 'c2-town',
    },
  ],
  'c2-mal-vyanjana': [
    {
      id: 'we-c2mv-1',
      title: 'ചിഹ്നം ചേർത്ത് വാക്ക് നിർമ്മാണം',
      problem: '“പ” എന്ന അക്ഷരത്തിൽ “ൂ” ചിഹ്നം ചേർത്താൽ ഏത് ശബ്ദം ലഭിക്കും?',
      steps: [
        'പ + ൂ = പൂ.',
        'പൂവ് (Flower) എന്ന വാക്കിൽ ഈ ശബ്ദമാണ് ഉള്ളത്.',
      ],
      answer: 'പൂ (ഉദാ: പൂവ്)',
      conceptTag: 'c2-mal-words',
    },
  ],
  'c2-hin-matra': [
    {
      id: 'we-c2hm-1',
      title: 'आ और इ मात्रा जोड़कर शब्द बनाना',
      problem: 'क + ि + त + ा + ब को जोड़कर कौन-सा शब्द बनता है?',
      steps: [
        'क + ि = कि (बाएँ से मात्रा)।',
        'त + ा = ता, फिर ब जोड़ें → कि + ता + ब = किताब।',
      ],
      answer: 'किताब (Book)',
      conceptTag: 'c2-hin-matra',
    },
  ],
  'c3-math-hundreds': [
    {
      id: 'we-c3mh-1',
      title: 'Jumping to a Double Century (200)',
      problem: 'A batter has scored 168 runs. How many more runs for 200?',
      steps: [
        'Jump from 168 to 170 (+2).',
        'Jump from 170 to 200 (+30).',
        'Add the jumps: 2 + 30 = 32 runs.',
      ],
      answer: '32 runs',
      conceptTag: 'c3-hundreds',
    },
  ],
  'c3-math-fairshare': [
    {
      id: 'we-c3mf-1',
      title: 'Fair Share Quarters & Metric Units',
      problem: 'Four friends share 1 chocolate bar equally. What fraction does each friend get?',
      steps: [
        'Total equal parts = 4.',
        'Each friend takes 1 equal part = 1/4 (one quarter).',
      ],
      answer: '1/4 (one quarter)',
      conceptTag: 'c3-fair-share',
    },
  ],
  'c3-eng-santoor': [
    {
      id: 'we-c3es-1',
      title: 'Spotting Rhyming Ending Sounds',
      problem: 'Which word rhymes with "star": "step" or "far"?',
      steps: [
        'Listen to the ending sound of "star" (-ar).',
        '"far" ends in -ar too, whereas "step" ends in -ep.',
      ],
      answer: 'far',
      conceptTag: 'c3-rhyming',
    },
  ],
  'c3-sci-wondrous': [
    {
      id: 'we-c3sw-1',
      title: 'Herb vs. Shrub vs. Tree',
      problem: 'Classify mint, hibiscus, and coconut into Herb, Shrub, or Tree.',
      steps: [
        'Mint has a short soft green stem → Herb.',
        'Hibiscus is medium height with thin woody stems branching near the base → Shrub.',
        'Coconut has a tall strong trunk → Tree.',
      ],
      answer: 'Mint = Herb, Hibiscus = Shrub, Coconut = Tree',
      conceptTag: 'c3-plants',
    },
  ],
  'c3-soc-community': [
    {
      id: 'we-c3sc-1',
      title: 'Morning Sun & Cardinal Directions',
      problem: 'If you face the rising Sun (East), which direction is to your left?',
      steps: [
        'Facing East means West is behind you.',
        'Clockwise from North → East → South → West places North to your left.',
      ],
      answer: 'North (N)',
      conceptTag: 'c3-festivals',
    },
  ],
  'c3-mal-reading': [
    {
      id: 'we-c3mr-1',
      title: 'ഏകവചനം → ബഹുവചനം മാറ്റം',
      problem: '“മരം”, “കുട്ടി” എന്നീ വാക്കുകളുടെ ബഹുവചനങ്ങൾ എഴുതുക.',
      steps: [
        'കുട്ടി + കൾ = കുട്ടികൾ.',
        'മരം → മരങ്ങൾ (“അം” മാറി “ങ്ങൾ” ചേരുന്നു).',
      ],
      answer: 'കുട്ടികൾ, മരങ്ങൾ',
      conceptTag: 'c3-mal-plural',
    },
  ],
  'c3-hin-veena': [
    {
      id: 'we-c3hv-1',
      title: 'एकवचन से बहुवचन और विलोम',
      problem: '“तारा” का बहुवचन और “बड़ा” का विलोम लिखिए।',
      steps: [
        'एक तारा → अनेक तारे।',
        '“बड़ा” का उल्टा अर्थ (विलोम) → “छोटा”।',
      ],
      answer: 'बहुवचन: तारे · विलोम: छोटा',
      conceptTag: 'c3-hin-vilom',
    },
  ],
};
