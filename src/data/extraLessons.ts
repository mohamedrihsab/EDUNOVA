import type { StructuredLesson } from '../types/edunova.ts';

export const EXTRA_LESSONS: StructuredLesson[] = [
  // 1. Class 6 Malayalam — Reading & Vocabulary (mal-vayana)
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-mal-vayana-001',
    chapterId: 'mal-vayana',
    subjectId: 'malayalam',
    grade: 6,
    subject: 'Malayalam',
    chapter: 'വായനാബോധനവും പദസമ്പത്തും (Reading)',
    topic: 'പര്യായവും വിപരീതവും · ആശയഗ്രഹണം',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 14,
    learningObjectives: [
      'ചെറുഖണ്ഡികകളിൽ നിന്ന് കേന്ദ്ര ആശയം കണ്ടെത്തുക',
      'പര്യായപദങ്ങളും (സമാന അർത്ഥമുള്ള വാക്കുകൾ) വിപരീതപദങ്ങളും കൃത്യമായി ഉപയോഗിക്കുക',
    ],
    blocks: [
      {
        id: 'malv-b1',
        type: 'teacher_introduction',
        title: '1. ശ്രദ്ധയോടെ വായിക്കാം (Active Reading)',
        spokenText:
          'നമസ്കാരം! വായിച്ച ഭാഗത്തിന്റെ അർത്ഥം വേഗത്തിൽ മനസ്സിലാക്കാൻ ചെറിയ സൂചനകൾ നോക്കാം. ഒരു വാക്യത്തിലെ പ്രധാന ആശയവും പുതിയ വാക്കുകളും എപ്പോഴും ഒന്നിച്ചു പഠിക്കാം.',
        malayalamText: 'വായിച്ച ഭാഗത്തിന്റെ പ്രധാന ആശയവും പുതിയ പദങ്ങളുടെ അർത്ഥവും ശ്രദ്ധിച്ച് കണ്ടെത്താം.',
        displayText: 'Read actively: spot the main idea, synonyms (പര്യായപദം), and opposites (വിപരീതപദം).',
        durationMs: 7000,
        teacherState: 'greeting',
        commands: [
          { id: 'mv1', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.16, text: 'വായനാബോധനം · Reading', fontSize: 30, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'mv2', startMs: 1800, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.34, text: 'പര്യായപദം = ഒരേ അർത്ഥം (ഉദാ: ജലം — വെള്ളം)', fontSize: 21, color: '#67E8F9', teacherGesture: 'explain' },
          { id: 'mv3', startMs: 3600, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.52, text: 'വിപരീതപദം = എതിർ അർത്ഥം (ഉദാ: പകൽ × രാത്രി)', fontSize: 21, color: '#FDE68A', teacherGesture: 'point' },
        ],
      },
      {
        id: 'malv-b2',
        type: 'worked_example',
        title: '2. പദസമ്പത്ത് ഉദാഹരണങ്ങൾ',
        spokenText:
          'സൂര്യൻ എന്ന വാക്കിന് രവി, ആദിത്യൻ, ഭാസ്കരൻ എന്നിങ്ങനെ പര്യായപദങ്ങൾ ഉണ്ട്. നല്ലത് എന്നതിന്റെ വിപരീതപദം ചീത്ത എന്നാണ്.',
        malayalamText: 'ജലം = വെള്ളം, നീർ · സൂര്യൻ = രവി, ഭാസ്കരൻ · വെളിച്ചം × ഇരുട്ട്.',
        displayText: 'Examples: സൂര്യൻ (രവി, ആദിത്യൻ) · ജലം (വെള്ളം, നീർ) · വെളിച്ചം × ഇരുട്ട്.',
        durationMs: 8500,
        teacherState: 'explaining',
        commands: [
          { id: 'mv4', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.16, text: 'പര്യായവും വിപരീതവും (Worked Examples)', fontSize: 24, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'mv5', startMs: 1900, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.34, text: 'മരം = വൃക്ഷം, തരു  |  ചന്ദ്രൻ = ശശി, തിങ്കൾ', fontSize: 20, color: '#6EE7B7', teacherGesture: 'point' },
          { id: 'mv6', startMs: 3800, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.52, text: 'ചെറുത് × വലുത്  |  വേഗം × പതുക്കെ', fontSize: 20, color: '#FDE68A', teacherGesture: 'explain' },
          { id: 'mv7', startMs: 5600, durationMs: 1400, action: 'show_hint', x: 0.08, y: 0.72, text: 'Tip: വാക്യത്തിലെ സന്ദർഭം (context) വായിച്ചാണ് അർത്ഥം ഉറപ്പിക്കേണ്ടത്.', color: '#67E8F9', teacherGesture: 'encourage' },
        ],
      },
      {
        id: 'malv-b3',
        type: 'summary',
        title: '3. സംഗ്രഹം (Recap)',
        spokenText:
          'മനോഹരം! ദിവസവും ഒരു ചെറിയ കഥ വായിച്ച് രണ്ട് പുതിയ പദങ്ങൾ നോട്ട്ബുക്കിൽ എഴുതൂ.',
        displayText: 'Recap: Use context clues for reading comprehension and build synonym-opposite pairs daily.',
        durationMs: 6000,
        teacherState: 'celebrating',
        commands: [
          { id: 'mv8', startMs: 300, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.25, text: '1. പ്രധാന ആശയം (Main Idea)', fontSize: 24, color: '#6EE7B7', teacherGesture: 'encourage' },
          { id: 'mv9', startMs: 2000, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.45, text: '2. പര്യായം & വിപരീതം (Synonyms & Antonyms)', fontSize: 24, color: '#FDE68A', teacherGesture: 'point' },
        ],
      },
    ],
  },

  // 2. Class 6 Hindi — Vocabulary & Comprehension (hin-shabd)
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-hin-shabd-001',
    chapterId: 'hin-shabd',
    subjectId: 'hindi',
    grade: 6,
    subject: 'Hindi',
    chapter: 'पठन बोध और शब्द ज्ञान (Vocabulary)',
    topic: 'विलोम, पर्यायवाची और पठन बोध',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 14,
    learningObjectives: [
      'गद्यांश पढ़कर मुख्य विचार (Main Idea) पहचानना',
      'विलोम (उल्टे अर्थ) और पर्यायवाची (समान अर्थ) शब्दों का सही अंतर समझना',
    ],
    blocks: [
      {
        id: 'hins-b1',
        type: 'teacher_introduction',
        title: '1. शब्द ज्ञान की दुनिया',
        spokenText:
          'नमस्ते! आज हम हिन्दी के दो बहुत उपयोगी हिस्से सीखेंगे — पर्यायवाची शब्द यानी एक ही अर्थ वाले शब्द, और विलोम शब्द यानी उल्टे अर्थ वाले शब्द।',
        hindiText: 'समान अर्थ बताने वाले शब्द पर्यायवाची और उल्टा अर्थ बताने वाले शब्द विलोम कहलाते हैं।',
        displayText: 'पर्यायवाची (Synonyms) share meaning; विलोम (Antonyms) have opposite meaning.',
        durationMs: 7000,
        teacherState: 'greeting',
        commands: [
          { id: 'hs1', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.16, text: 'पठन बोध और शब्द ज्ञान', fontSize: 30, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'hs2', startMs: 1800, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.34, text: 'पर्यायवाची (समान अर्थ): जल = पानी, नीर', fontSize: 22, color: '#67E8F9', teacherGesture: 'explain' },
          { id: 'hs3', startMs: 3600, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.52, text: 'विलोम (उल्टा अर्थ): दिन × रात, सच × झूठ', fontSize: 22, color: '#FDE68A', teacherGesture: 'point' },
        ],
      },
      {
        id: 'hins-b2',
        type: 'worked_example',
        title: '2. उदाहरण और पठन अभ्यास',
        spokenText:
          'जैसे सूर्य के पर्यायवाची हैं सूरज, रवि और दिनकर। और सुख का विलोम है दुख। अनुच्छेद पढ़ते समय प्रश्न का उत्तर सीधे गद्यांश के वाक्यों में खोजें।',
        displayText: 'Examples: सूर्य (रवि, सूरज) · मित्र (सखा, दोस्त) · मित्र × शत्रु · ऊपर × नीचे।',
        durationMs: 8500,
        teacherState: 'explaining',
        commands: [
          { id: 'hs4', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.16, text: 'अभ्यास उदाहरण (Worked Examples)', fontSize: 24, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'hs5', startMs: 1900, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.34, text: 'फूल = पुष्प, सुमन  |  हवा = वायु, पवन', fontSize: 21, color: '#6EE7B7', teacherGesture: 'point' },
          { id: 'hs6', startMs: 3800, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.52, text: 'कठिन × सरल  |  प्रकाश × अंधकार', fontSize: 21, color: '#FDE68A', teacherGesture: 'explain' },
          { id: 'hs7', startMs: 5600, durationMs: 1400, action: 'show_hint', x: 0.08, y: 0.72, text: 'सही अर्थ समझने के लिए पूरा वाक्य ध्यान से पढ़ें।', color: '#67E8F9', teacherGesture: 'encourage' },
        ],
      },
      {
        id: 'hins-b3',
        type: 'summary',
        title: '3. त्वरित दोहराव (Recap)',
        spokenText: 'शाबाश! अब नीचे खेल और प्रश्नोत्तरी में अपनी शब्द शक्ति आज़माएँ।',
        displayText: 'Recap: Synonyms match meaning; antonyms show opposite meaning.',
        durationMs: 5500,
        teacherState: 'celebrating',
        commands: [
          { id: 'hs8', startMs: 300, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.28, text: 'पर्यायवाची = समान अर्थ  ·  विलोम = उल्टा अर्थ', fontSize: 24, color: '#6EE7B7', teacherGesture: 'encourage' },
        ],
      },
    ],
  },

  // 3. Class 2 Math — Shapes, Shadows, Grouping & Money (c2-math-shapes-groups)
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c2-math-shapes-001',
    chapterId: 'c2-math-shapes-groups',
    subjectId: 'math',
    grade: 2,
    subject: 'Mathematics',
    chapter: 'Shapes, Shadows, Equal Groups & Money',
    topic: '2D Shadows, Equal Grouping & Indian Coins',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 14,
    learningObjectives: [
      'Match 3D objects to the flat 2D shadows they cast (circle, rectangle, triangle)',
      'Count equal groups using skip counting by 2s, 3s, and 5s',
      'Combine Indian coins and notes (₹5, ₹10, ₹20, ₹50) to pay exact amounts',
    ],
    blocks: [
      {
        id: 'c2ms-b1',
        type: 'teacher_introduction',
        title: '1. Shadows & Flat Shapes',
        spokenText:
          'Hello! Shine a torch on a bangle or a steel glass — its shadow on paper is a round circle! Shine it on a matchbox, and its shadow is a neat rectangle.',
        displayText: '3D objects cast flat 2D shadows: cylinder → circle/rectangle · dice → square.',
        durationMs: 7000,
        teacherState: 'greeting',
        commands: [
          { id: 'c2m1', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.16, text: 'Shapes, Shadows & Equal Groups', fontSize: 28, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c2m2', startMs: 1800, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.34, text: 'Bangle / Coin → Circle   |   Notebook → Rectangle', fontSize: 20, color: '#67E8F9', teacherGesture: 'explain' },
          { id: 'c2m3', startMs: 3600, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.52, text: 'Dice face → Square   |   Samosa / Party hat → Triangle', fontSize: 20, color: '#FDE68A', teacherGesture: 'point' },
        ],
      },
      {
        id: 'c2ms-b2',
        type: 'worked_example',
        title: '2. Equal Groups & Money Bills',
        spokenText:
          'When 4 plates each hold 3 idlis, skip count: 3, 6, 9, 12 idlis in total! And when buying a 35 rupee toy, two 10 rupee notes and three 5 rupee coins make 35 rupees.',
        displayText: '4 groups of 3 = 12  |  ₹10 + ₹10 + ₹5 + ₹5 + ₹5 = ₹35.',
        durationMs: 8500,
        teacherState: 'writing',
        commands: [
          { id: 'c2m4', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.16, text: 'Equal Grouping & Rupees', fontSize: 26, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c2m5', startMs: 1800, durationMs: 1800, action: 'write_latex', x: 0.08, y: 0.35, latex: '4 \\text{ groups of } 3 = 3 + 3 + 3 + 3 = 12', color: '#6EE7B7', teacherGesture: 'point' },
          { id: 'c2m6', startMs: 3800, durationMs: 1800, action: 'write_latex', x: 0.08, y: 0.56, latex: '₹20 + ₹10 + ₹5 = ₹35', color: '#FDE68A', teacherGesture: 'explain' },
        ],
      },
      {
        id: 'c2ms-b3',
        type: 'summary',
        title: '3. Play & Practice Time',
        spokenText: 'Great job! Scroll down to play the interactive grouping and shape game!',
        displayText: 'Recap: Flat 2D shapes come from 3D faces, and repeated addition counts equal groups fast.',
        durationMs: 5500,
        teacherState: 'celebrating',
        commands: [
          { id: 'c2m7', startMs: 300, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.28, text: 'Shapes · Equal Groups · Indian Rupees', fontSize: 25, color: '#6EE7B7', teacherGesture: 'encourage' },
        ],
      },
    ],
  },

  // 4. Class 2 Social — Between Home and School (c2-soc-town)
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c2-soc-town-001',
    chapterId: 'c2-soc-town',
    subjectId: 'social',
    grade: 2,
    subject: 'Social Science',
    chapter: 'Between Home and School (My Town)',
    topic: 'Neighbourhood Places & Road Safety',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 12,
    learningObjectives: [
      'Identify important places in a town (library, post office, hospital, market)',
      'Follow traffic light signals and safe zebra-crossing habits',
    ],
    blocks: [
      {
        id: 'c2so-b1',
        type: 'teacher_introduction',
        title: '1. Walk Through Our Neighbourhood',
        spokenText:
          'Welcome! On your walk from home to school, you pass friendly places that help everyone: a hospital when someone is unwell, a library full of stories, and a post office for letters.',
        displayText: 'Hospital · Library · Post Office · Market · Fire Station serve our town.',
        durationMs: 7000,
        teacherState: 'greeting',
        commands: [
          { id: 'c2s1', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.16, text: 'My Neighbourhood & Town', fontSize: 28, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c2s2', startMs: 1800, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.34, text: 'Hospital → Doctors care   |   Library → Books', fontSize: 20, color: '#67E8F9', teacherGesture: 'explain' },
          { id: 'c2s3', startMs: 3600, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.52, text: 'Post Office → Letters   |   Market → Groceries', fontSize: 20, color: '#FDE68A', teacherGesture: 'point' },
        ],
      },
      {
        id: 'c2so-b2',
        type: 'concept_explanation',
        title: '2. Traffic Lights & Zebra Crossing',
        spokenText:
          'Remember our three traffic signal colours: Red means STOP, Yellow means WAIT AND GET READY, and Green means GO safely! Always cross only at white zebra-crossing stripes.',
        displayText: 'Red = STOP · Yellow = WAIT · Green = GO · Cross only at Zebra Crossing.',
        durationMs: 7500,
        teacherState: 'pointing',
        commands: [
          { id: 'c2s4', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.16, text: 'Road Safety Rules', fontSize: 26, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c2s5', startMs: 1800, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.34, text: '● RED = Stop cleanly behind the line', fontSize: 21, color: '#FCA5A5', teacherGesture: 'point' },
          { id: 'c2s6', startMs: 3400, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.48, text: '● YELLOW = Slow down & get ready', fontSize: 21, color: '#FDE68A', teacherGesture: 'point' },
          { id: 'c2s7', startMs: 5000, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.62, text: '● GREEN = Look right-left-right & go', fontSize: 21, color: '#6EE7B7', teacherGesture: 'encourage' },
        ],
      },
    ],
  },

  // 5. Class 2 Malayalam — Consonants & Vowel Symbols (c2-mal-vyanjana)
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c2-mal-vyanjana-001',
    chapterId: 'c2-mal-vyanjana',
    subjectId: 'malayalam',
    grade: 2,
    subject: 'Malayalam',
    chapter: 'വ്യഞ്ജനാക്ഷരങ്ങളും ചിഹ്നങ്ങളും (Consonants & Symbols)',
    topic: 'വ്യഞ്ജനങ്ങളും ചിഹ്നങ്ങളും (ക + ാ = കാ)',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 14,
    learningObjectives: [
      'പ്രധാന വ്യഞ്ജനാക്ഷരങ്ങൾ (ക, ച, ട, ത, പ, മ, ര, ല, വ) തിരിച്ചറിയുക',
      'ദീർഘം (ാ), വള്ളി (ി, ീ) ചിഹ്നങ്ങൾ ചേർത്ത് വാക്കുകൾ വായിക്കുക',
    ],
    blocks: [
      {
        id: 'c2ml-b1',
        type: 'teacher_introduction',
        title: '1. വ്യഞ്ജനാക്ഷരങ്ങളും ചിഹ്നങ്ങളും',
        spokenText:
          'നമസ്കാരം! നമ്മൾ സ്വരാക്ഷരങ്ങൾ പഠിച്ചല്ലോ. ഇന്ന് ക, ച, ട, ത, പ എന്നീ വ്യഞ്ജനങ്ങളിൽ ചിഹ്നങ്ങൾ ചേരുമ്പോൾ ശബ്ദം എങ്ങനെ മാറുന്നു എന്ന് കാണാം!',
        malayalamText: 'ക + ാ = കാ, ക + ി = കി, ക + ീ = കീ എന്നിങ്ങനെ വായിക്കാം.',
        displayText: 'ക + ാ = കാ (കാട്) · പ + ൂ = പൂ (പൂവ്) · മ + ഴ = മഴ.',
        durationMs: 7500,
        teacherState: 'greeting',
        commands: [
          { id: 'c2ml1', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.16, text: 'വ്യഞ്ജനങ്ങളും ചിഹ്നങ്ങളും', fontSize: 28, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c2ml2', startMs: 1800, durationMs: 1800, action: 'write_text', x: 0.08, y: 0.36, text: 'ക + ാ = കാ (കാക്ക)  |  പ + ാ = പാ (പാട്ട്)', fontSize: 22, color: '#67E8F9', teacherGesture: 'explain' },
          { id: 'c2ml3', startMs: 3800, durationMs: 1800, action: 'write_text', x: 0.08, y: 0.54, text: 'മ + ി = മി (മിന്നൽ)  |  പ + ൂ = പൂ (പൂവ്)', fontSize: 22, color: '#FDE68A', teacherGesture: 'point' },
        ],
      },
      {
        id: 'c2ml-b2',
        type: 'worked_example',
        title: '2. പ്രകൃതി പദങ്ങൾ വായിക്കാം',
        spokenText:
          'കടൽ, പൂവ്, മഴ, കിളി, ആന എന്നീ മനോഹരമായ വാക്കുകൾ ചേർത്തു വായിക്കൂ: നീല കടൽ, ചെറിയ കിളി, തണുത്ത മഴ.',
        displayText: 'കടൽ (Sea) · പൂവ് (Flower) · മഴ (Rain) · കിളി (Bird).',
        durationMs: 7000,
        teacherState: 'explaining',
        commands: [
          { id: 'c2ml4', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.18, text: 'ചെറുവാക്കുകളും വാക്യങ്ങളും', fontSize: 25, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c2ml5', startMs: 1900, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.38, text: 'പൂവ് വിരിഞ്ഞു.  ·  കിളി പാടി.  ·  മഴ പെയ്തു.', fontSize: 22, color: '#6EE7B7', teacherGesture: 'point' },
          { id: 'c2ml6', startMs: 3800, durationMs: 1400, action: 'show_hint', x: 0.08, y: 0.62, text: 'പ, വ പോലെ സാമ്യമുള്ള അക്ഷരങ്ങൾ വേർതിരിച്ച് എഴുതി പഠിക്കാം.', color: '#FDE68A', teacherGesture: 'encourage' },
        ],
      },
    ],
  },

  // 6. Class 2 Hindi — Matras & Short Sentences (c2-hin-matra)
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c2-hin-matra-001',
    chapterId: 'c2-hin-matra',
    subjectId: 'hindi',
    grade: 2,
    subject: 'Hindi',
    chapter: 'मात्राएँ और छोटे वाक्य (Matras & Short Sentences)',
    topic: 'आ (ा), इ (ि), ई (ी), उ (ु), ऊ (ू) की मात्रा',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 14,
    learningObjectives: [
      'व्यंजनों में आ, इ, ई, उ, ऊ की मात्रा जोड़कर नए शब्द बनाना',
      'किताब, तारा, फूल जैसे सरल शब्द और छोटे वाक्य पढ़ना',
    ],
    blocks: [
      {
        id: 'c2hi-b1',
        type: 'teacher_introduction',
        title: '1. मात्राओं का जादू',
        spokenText:
          'नमस्ते बच्चों! जब स्वर व्यंजन के साथ मिलते हैं तो उनका छोटा रूप मात्रा बन जाता है। जैसे त में आ की मात्रा लगाने पर ता और र में आ लगाने पर रा — तारा!',
        hindiText: 'क + ा = का (काम), क + ि = कि (किताब), फ + ू = फू (फूल)।',
        displayText: 'आ (ा) · इ (ि - आगे से) · ई (ी - पीछे से) · उ (ु) · ऊ (ू).',
        durationMs: 8000,
        teacherState: 'greeting',
        commands: [
          { id: 'c2hi1', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.16, text: 'हिन्दी मात्राएँ (Class 2)', fontSize: 28, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c2hi2', startMs: 1800, durationMs: 1800, action: 'write_text', x: 0.08, y: 0.35, text: 'त + ा + र + ा = तारा  |  न + ा + म = नाम', fontSize: 22, color: '#67E8F9', teacherGesture: 'explain' },
          { id: 'c2hi3', startMs: 3800, durationMs: 1800, action: 'write_text', x: 0.08, y: 0.52, text: 'क + ि + त + ा + ब = किताब  |  फ + ू + ल = फूल', fontSize: 22, color: '#FDE68A', teacherGesture: 'point' },
        ],
      },
      {
        id: 'c2hi-b2',
        type: 'worked_example',
        title: '2. इ और ई मात्रा में अंतर',
        spokenText:
          'याद रखें: छोटी इ की मात्रा (ि) अक्षर से पहले बाईं ओर लगती है जैसे दिन, और बड़ी ई की मात्रा (ी) अक्षर के बाद दाईं ओर लगती है जैसे दीदी और खीर।',
        displayText: 'छोटी इ (ि) = आगे से (किताब, दिन) · बड़ी ई (ी) = पीछे से (नीला, खीर).',
        durationMs: 7500,
        teacherState: 'pointing',
        commands: [
          { id: 'c2hi4', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.18, text: 'छोटे वाक्य पढ़ें', fontSize: 25, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c2hi5', startMs: 1800, durationMs: 1800, action: 'write_text', x: 0.08, y: 0.38, text: 'यह मेरी किताब है।   ·   आसमान में तारा चमका।', fontSize: 21, color: '#6EE7B7', teacherGesture: 'point' },
          { id: 'c2hi6', startMs: 3900, durationMs: 1600, action: 'show_hint', x: 0.08, y: 0.62, text: 'टिप: छोटी इ की मात्रा (ि) हमेशा अक्षर के पहले लगती है!', color: '#FDE68A', teacherGesture: 'encourage' },
        ],
      },
    ],
  },

  // 7. Class 3 Social — Families, Festivals & Mela (c3-soc-community)
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c3-soc-community-001',
    chapterId: 'c3-soc-community',
    subjectId: 'social',
    grade: 3,
    subject: 'Social Science',
    chapter: 'Families, Festivals & Going to the Mela',
    topic: 'Festivals, Community Helpers & Directions',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 13,
    learningObjectives: [
      'Celebrate India’s diverse festivals like Onam, Diwali, Eid, and Christmas',
      'Identify safe habits at community fairs (melas) and cardinal directions (N, E, S, W)',
    ],
    blocks: [
      {
        id: 'c3so-b1',
        type: 'teacher_introduction',
        title: '1. Celebrating Together',
        spokenText:
          'Welcome to Class 3 Social Science! Across Kerala and all of India, families come together for joyful festivals — lighting lamps, making pookkalams for Onam, sharing sweets on Eid and Christmas, and visiting colourful local melas.',
        displayText: 'Festivals unite families & neighbours in kindness, art, music, and shared meals.',
        durationMs: 7500,
        teacherState: 'greeting',
        commands: [
          { id: 'c3s1', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.16, text: 'Families, Festivals & Local Mela', fontSize: 28, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c3s2', startMs: 1800, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.35, text: 'Onam · Diwali · Eid · Christmas · Vishu · Pongal', fontSize: 20, color: '#FDE68A', teacherGesture: 'explain' },
          { id: 'c3s3', startMs: 3600, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.54, text: 'Safety at the Mela: Hold family hands & keep a meeting point!', fontSize: 19, color: '#67E8F9', teacherGesture: 'point' },
        ],
      },
      {
        id: 'c3so-b2',
        type: 'blackboard_animation',
        title: '2. Finding Cardinal Directions',
        spokenText:
          'Stand facing the morning rising Sun — that direction is EAST! Directly behind you is WEST, to your left is NORTH, and to your right is SOUTH.',
        displayText: 'Face rising Sun = East · Behind = West · Left = North · Right = South.',
        durationMs: 7500,
        teacherState: 'pointing',
        commands: [
          { id: 'c3s4', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.14, text: 'Compass Directions', fontSize: 26, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c3s5', startMs: 1800, durationMs: 2200, action: 'draw_compass', x: 0.5, y: 0.55, color: '#F59E0B', teacherGesture: 'point' },
        ],
      },
    ],
  },

  // 8. Class 3 Malayalam — Stories, Poems & Plural Grammar (c3-mal-reading)
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c3-mal-reading-001',
    chapterId: 'c3-mal-reading',
    subjectId: 'malayalam',
    grade: 3,
    subject: 'Malayalam',
    chapter: 'കഥകളും പ്രകൃതിയും (Stories, Poems & Grammar)',
    topic: 'ഏകവചനം → ബഹുവചനം & വായനാബോധം',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 14,
    learningObjectives: [
      'ഏകവചന പദങ്ങളെ ബഹുവചനമാക്കുക (കുട്ടി → കുട്ടികൾ, മരം → മരങ്ങൾ)',
      'പ്രകൃതിയും സൗഹൃദവും പറയുന്ന ചെറുകഥകൾ വായിച്ച് ചോദ്യങ്ങൾക്ക് ഉത്തരം നൽകുക',
    ],
    blocks: [
      {
        id: 'c3ml-b1',
        type: 'teacher_introduction',
        title: '1. ഒന്നും ഒന്നിലധികവും (Singular & Plural)',
        spokenText:
          'നമസ്കാരം! ഒരാളെയോ ഒരു വസ്തുവിനെയോ പറയുമ്പോൾ ഏകവചനം എന്നും, ഒന്നിലധികം എണ്ണത്തെ പറയുമ്പോൾ ബഹുവചനം എന്നും പറയുന്നു. ഉദാഹരണത്തിന് കുട്ടി എന്നത് കുട്ടികൾ ആകും.',
        malayalamText: 'ഏകവചനം = ഒന്ന് (കുട്ടി, പുസ്തകം) · ബഹുവചനം = പലത് (കുട്ടികൾ, പുസ്തകങ്ങൾ).',
        displayText: 'കുട്ടി → കുട്ടികൾ · മരം → മരങ്ങൾ · പൂവ് → പൂക്കൾ.',
        durationMs: 7500,
        teacherState: 'greeting',
        commands: [
          { id: 'c3ml1', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.16, text: 'ഏകവചനവും ബഹുവചനവും', fontSize: 28, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c3ml2', startMs: 1800, durationMs: 1800, action: 'write_text', x: 0.08, y: 0.36, text: 'കുട്ടി → കുട്ടികൾ  |  പുസ്തകം → പുസ്തകങ്ങൾ', fontSize: 22, color: '#67E8F9', teacherGesture: 'explain' },
          { id: 'c3ml3', startMs: 3800, durationMs: 1800, action: 'write_text', x: 0.08, y: 0.54, text: 'മരം → മരങ്ങൾ  |  പൂവ് → പൂക്കൾ  |  കിളി → കിളികൾ', fontSize: 22, color: '#FDE68A', teacherGesture: 'point' },
        ],
      },
      {
        id: 'c3ml-b2',
        type: 'worked_example',
        title: '2. ചെറുകഥ വായിക്കാം',
        spokenText:
          '“തോട്ടത്തിൽ നിറയെ മരങ്ങൾ ഉണ്ടായിരുന്നു. രാവിലെ കിളികൾ വന്ന് മരക്കൊമ്പുകളിൽ ഇരുന്നു പാടി.” ഈ വരികളിൽ മരങ്ങൾ, കിളികൾ എന്നിവ ബഹുവചന പദങ്ങളാണ്.',
        displayText: '“തോട്ടത്തിൽ മരങ്ങൾ വളർന്നു, കിളികൾ പാടി.” — മരങ്ങൾ, കിളികൾ = ബഹുവചനം.',
        durationMs: 7000,
        teacherState: 'explaining',
        commands: [
          { id: 'c3ml4', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.18, text: 'കഥയിലെ ബഹുവചനങ്ങൾ കണ്ടെത്താം', fontSize: 24, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c3ml5', startMs: 1900, durationMs: 1800, action: 'write_text', x: 0.08, y: 0.38, text: '1 മരം → പല മരങ്ങൾ  |  1 കിളി → പല കിളികൾ', fontSize: 21, color: '#6EE7B7', teacherGesture: 'point' },
        ],
      },
    ],
  },

  // 9. Class 3 Hindi — Poems, Morals & Opposites (c3-hin-veena)
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c3-hin-veena-001',
    chapterId: 'c3-hin-veena',
    subjectId: 'hindi',
    grade: 3,
    subject: 'Hindi',
    chapter: 'सीखो, चींटी और एकवचन-बहुवचन (Poems & Grammar)',
    topic: 'प्रकृति से सीखो, एकवचन-बहुवचन और विलोम',
    sourceType: 'curated_curriculum',
    curriculumStatus: 'verified',
    estimatedDurationMinutes: 14,
    learningObjectives: [
      '“सीखो” और “चींटी” कविता-कहानी से परिश्रम व सहयोग की सीख समझना',
      'एकवचन से बहुवचन (तारा → तारे) तथा विलोम शब्द (दिन × रात) बनाना',
    ],
    blocks: [
      {
        id: 'c3hi-b1',
        type: 'teacher_introduction',
        title: '1. प्रकृति से सीखो और नन्ही चींटी',
        spokenText:
          'नमस्ते! वीणा कक्षा 3 में फूल हमें हँसना सिखाते हैं, सूरज की किरणें जगना सिखाती हैं, और नन्ही चींटी हमें मिलकर मेहनत करना सिखाती है।',
        hindiText: 'फूल से हँसना और नन्ही चींटी से लगातार परिश्रम करना सीखो।',
        displayText: 'फूल → हँसना · सूरज → रोशनी देना · चींटी → मिलकर मेहनत करना।',
        durationMs: 7500,
        teacherState: 'greeting',
        commands: [
          { id: 'c3hi1', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.16, text: 'सीखो, चींटी और व्याकरण (कक्षा 3)', fontSize: 27, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c3hi2', startMs: 1800, durationMs: 1800, action: 'write_text', x: 0.08, y: 0.35, text: 'विलोम (उल्टे): दिन × रात  |  ऊपर × नीचे  |  बड़ा × छोटा', fontSize: 21, color: '#67E8F9', teacherGesture: 'explain' },
          { id: 'c3hi3', startMs: 3800, durationMs: 1800, action: 'write_text', x: 0.08, y: 0.54, text: 'एकवचन → बहुवचन: तारा → तारे  |  लड़का → लड़के', fontSize: 21, color: '#FDE68A', teacherGesture: 'point' },
        ],
      },
      {
        id: 'c3hi-b2',
        type: 'worked_example',
        title: '2. व्याकरण अभ्यास (Practice)',
        spokenText:
          'जैसे एक तारा चमकता है और अनेक तारे चमकते हैं। किताब का बहुवचन है किताबें। नीचे खेलकर और प्रश्न हल करके अभ्यास पूरा करें!',
        displayText: '1 तारा → अनेक तारे  |  1 किताब → अनेक किताबें  |  1 चिड़िया → अनेक चिड़ियाँ.',
        durationMs: 7000,
        teacherState: 'encouraging',
        commands: [
          { id: 'c3hi4', startMs: 300, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.18, text: 'एकवचन से बहुवचन', fontSize: 25, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c3hi5', startMs: 1900, durationMs: 1800, action: 'write_text', x: 0.08, y: 0.38, text: 'तारा → तारे   ·   किताब → किताबें   ·   पौधा → पौधे', fontSize: 22, color: '#6EE7B7', teacherGesture: 'point' },
        ],
      },
    ],
  },
];
