import type { StructuredLesson } from '../types/edunova.ts';

/**
 * Additional Class 1 AI Class lessons so every single one of the 10 Class 1
 * chapters (NCERT + Kerala SCERT) has a dedicated, interactive, trilingual
 * (English / Malayalam / Hindi) animated blackboard lesson.
 *
 * All content is structured chapter-wise study material — zero heavy PDF binaries stored.
 */
export const CLASS1_EXTRA_LESSONS: StructuredLesson[] = [
  // ── CLASS 1 MATH 2: SHAPES, PATTERNS & SIMPLE ADD/SUBTRACT ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c1-math-addsub-001',
    chapterId: 'c1-math-add-sub',
    subjectId: 'math',
    grade: 1,
    subject: 'Mathematics',
    chapter: 'Shapes, Patterns & Simple Add/Subtract',
    topic: 'Rolling Shapes, Repeating Patterns & Story Sums',
    sourceType: 'scert_converted',
    curriculumStatus: 'scert_converted',
    estimatedDurationMinutes: 10,
    learningObjectives: [
      'Tell which objects roll like a ball and which slide like a book',
      'Spot and continue repeating color and shape patterns',
      'Solve simple single-digit addition and subtraction story sums',
    ],
    blocks: [
      {
        id: 'c1ma-b1',
        type: 'teacher_introduction',
        title: '1. What Rolls and What Slides?',
        spokenText:
          'Hello little thinker! Let us look at toys around us. A round football or orange rolls smoothly across the floor because it has curved sides. A flat lunchbox or notebook slides nicely because it has flat faces!',
        malayalamText:
          'നമസ്കാരം കൂട്ടുകാരാ! ഉരുണ്ട പന്ത് നിലത്ത് ഉരുളുന്നു. പരന്ന പുസ്തകം തെന്നിനീങ്ങുന്നു!',
        hindiText:
          'नमस्ते दोस्त! गोल गेंद फर्श पर लुढ़कती है, और चपटी किताब फिसलती है!',
        displayText: 'Round objects roll · Flat objects slide.',
        durationMs: 7500,
        teacherState: 'greeting',
        commands: [
          { id: 'c1ma-1', startMs: 200, durationMs: 1100, action: 'write_text', x: 0.08, y: 0.14, text: 'Class 1 · Shapes & Patterns', fontSize: 30, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c1ma-2', startMs: 1300, durationMs: 900, action: 'underline', x: 0.08, y: 0.21, width: 0.52, color: '#F59E0B', teacherGesture: 'point' },
          { id: 'c1ma-3', startMs: 2400, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.36, text: '● Ball, Orange, Marble  →  ROLL', fontSize: 23, color: '#67E8F9', teacherGesture: 'explain' },
          { id: 'c1ma-4', startMs: 4200, durationMs: 1600, action: 'write_text', x: 0.08, y: 0.52, text: '■ Book, Brick, Box      →  SLIDE', fontSize: 23, color: '#86EFAC', teacherGesture: 'point' },
          { id: 'c1ma-5', startMs: 5800, durationMs: 1200, action: 'show_hint', x: 0.08, y: 0.70, text: 'Try rolling a bottle on its side and sliding it standing up!', color: '#FDE68A', teacherGesture: 'encourage' },
        ],
      },
      {
        id: 'c1ma-b2',
        type: 'blackboard_animation',
        title: '2. Festival Patterns (Utsav)',
        spokenText:
          'Patterns love to repeat like a happy song! Look at this Pookalam pattern: Circle, Triangle, Circle, Triangle. What comes next? Yes — a Circle! Try clapping: clap, clap, snap, clap, clap, snap.',
        malayalamText:
          'പൂക്കളം പോലെ പാറ്റേണുകൾ ആവർത്തിക്കുന്നു: വൃത്തം, ത്രികോണം, വൃത്തം, ത്രികോണം — അടുത്തത് വൃത്തം!',
        hindiText:
          'पैटर्न एक गीत की तरह दोहराता है: गोला, तिकोना, गोला, तिकोना — आगे क्या आएगा? गोला!',
        displayText: 'Spot the repeating rule: ● ▲ ● ▲ → next is ●.',
        durationMs: 8500,
        teacherState: 'pointing',
        commands: [
          { id: 'c1ma-6', startMs: 200, durationMs: 900, action: 'write_text', x: 0.08, y: 0.14, text: 'Repeating Patterns', fontSize: 28, color: '#FDE68A', teacherGesture: 'write' },
          { id: 'c1ma-7', startMs: 1300, durationMs: 1700, action: 'write_text', x: 0.10, y: 0.34, text: '●   ▲   ●   ▲   ●   ?', fontSize: 36, color: '#67E8F9', teacherGesture: 'point' },
          { id: 'c1ma-8', startMs: 3200, durationMs: 1400, action: 'write_text', x: 0.10, y: 0.52, text: 'Answer:  ▲  (Triangle comes after Circle!)', fontSize: 22, color: '#86EFAC', teacherGesture: 'encourage' },
          { id: 'c1ma-9', startMs: 5000, durationMs: 1700, action: 'draw_rectangle_area', x: 0.10, y: 0.64, width: 0.44, height: 0.22, parts: 4, highlighted: 2, label: 'Flat tiles repeat too!', color: '#635BFF', teacherGesture: 'explain' },
        ],
      },
      {
        id: 'c1ma-b3',
        type: 'worked_example',
        title: '3. Vegetable Farm Add & Take Away',
        spokenText:
          'Let us help Rani at her vegetable farm! If she picks 4 red tomatoes and then 3 more tomatoes, we put them together: 4 plus 3 equals 7. If she gives 2 tomatoes to her friend, 7 minus 2 equals 5 left in the basket!',
        malayalamText:
          '4 തക്കാളിയും 3 തക്കാളിയും കൂട്ടിയാൽ 7. അതിൽ നിന്ന് 2 കൊടുത്താൽ ബാക്കി 5!',
        hindiText:
          '4 टमाटर और 3 टमाटर मिलाकर 7 होते हैं। 2 दोस्त को दे दिए तो 5 बचते हैं!',
        displayText: 'Add = put together (+) · Subtract = take away (−). Zero keeps numbers unchanged!',
        durationMs: 9000,
        teacherState: 'writing',
        commands: [
          { id: 'c1ma-10', startMs: 200, durationMs: 900, action: 'write_text', x: 0.08, y: 0.12, text: 'Put Together (+) & Take Away (−)', fontSize: 26, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c1ma-11', startMs: 1400, durationMs: 1800, action: 'draw_fraction_bar', x: 0.08, y: 0.28, width: 0.72, height: 0.13, parts: 7, highlighted: 4, color: '#10B981', label: '4 + 3 = 7', teacherGesture: 'point' },
          { id: 'c1ma-12', startMs: 3600, durationMs: 1500, action: 'write_latex', x: 0.12, y: 0.50, latex: '7 - 2 = 5 \\quad\\text{and}\\quad 5 + 0 = 5', color: '#FDE68A', teacherGesture: 'write' },
          { id: 'c1ma-13', startMs: 5600, durationMs: 1600, action: 'show_hint', x: 0.08, y: 0.70, text: 'Play with the Apple Add/Subtract pad below the board!', color: '#67E8F9', teacherGesture: 'encourage' },
        ],
      },
    ],
  },

  // ── CLASS 1 SOCIAL: MY HOME, SCHOOL & HELPERS ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c1-soc-home-001',
    chapterId: 'c1-soc-home',
    subjectId: 'social',
    grade: 1,
    subject: 'Social Science',
    chapter: 'My Home, School & Helpers',
    topic: 'People Who Help Us & Kind Habits',
    sourceType: 'scert_converted',
    curriculumStatus: 'scert_converted',
    estimatedDurationMinutes: 8,
    learningObjectives: [
      'Recognize caring community helpers and what they do',
      'Practice kindness, sharing, and keeping home and school tidy',
    ],
    blocks: [
      {
        id: 'c1so-b1',
        type: 'teacher_introduction',
        title: '1. Our Wonderful Community Helpers',
        spokenText:
          'Every day, kind helpers make our neighbourhood safe and happy. Farmers grow tasty rice and vegetables, doctors care for us when we are sick, and teachers help us learn to read and count!',
        malayalamText:
          'കർഷകർ നമുക്ക് ഭക്ഷണം വളർത്തുന്നു, ഡോക്ടർമാർ നമ്മെ ചികിത്സിക്കുന്നു, അധ്യാപകർ നമ്മെ പഠിപ്പിക്കുന്നു.',
        hindiText:
          'किसान हमारे लिए अनाज उगाते हैं, डॉक्टर हमारी सेहत का ध्यान रखते हैं, और शिक्षक हमें सिखाते हैं।',
        displayText: 'Every helper in our town does important work — say Thank you!',
        durationMs: 7500,
        teacherState: 'greeting',
        commands: [
          { id: 'c1so-1', startMs: 200, durationMs: 1100, action: 'write_text', x: 0.08, y: 0.14, text: 'People Who Help Us', fontSize: 30, color: '#FDE68A', teacherGesture: 'write' },
          { id: 'c1so-2', startMs: 1400, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.30, text: '• Farmer  →  Grows rice, fruits & vegetables', fontSize: 21, color: '#86EFAC', teacherGesture: 'point' },
          { id: 'c1so-3', startMs: 3000, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.45, text: '• Doctor  →  Cares for us when we feel sick', fontSize: 21, color: '#67E8F9', teacherGesture: 'point' },
          { id: 'c1so-4', startMs: 4600, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.60, text: '• Teacher →  Helps us read, count & dream', fontSize: 21, color: '#F8FAFC', teacherGesture: 'explain' },
        ],
      },
      {
        id: 'c1so-b2',
        type: 'concept_explanation',
        title: '2. More Everyday Heroes',
        spokenText:
          'Look who else helps us! Firefighters keep us safe from fires, postmen bring letters and parcels to our door, and cleaners keep our streets sparkling clean.',
        malayalamText:
          'അഗ്നിശമന സേനാംഗങ്ങൾ നമ്മെ സുരക്ഷിതരാക്കുന്നു, പോസ്റ്റ്മാൻ കത്തുകൾ എത്തിക്കുന്നു, ശുചീകരണ തൊഴിലാളികൾ നാട് വൃത്തിയാക്കുന്നു.',
        hindiText:
          'दमकल कर्मी आग से बचाते हैं, डाकिया चिट्ठी लाते हैं, और सफाईकर्मी आस-पास स्वच्छ रखते हैं।',
        displayText: 'Firefighter · Postman · Bus Driver · Cleaner — all deserve respect!',
        durationMs: 7500,
        teacherState: 'explaining',
        commands: [
          { id: 'c1so-5', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.14, text: 'More Neighbourhood Heroes', fontSize: 28, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c1so-6', startMs: 1400, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.32, text: '• Firefighter  →  Stops fires & keeps us safe', fontSize: 21, color: '#FCA5A5', teacherGesture: 'point' },
          { id: 'c1so-7', startMs: 3000, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.48, text: '• Postman      →  Brings letters & parcels', fontSize: 21, color: '#FDE68A', teacherGesture: 'point' },
          { id: 'c1so-8', startMs: 4600, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.64, text: '• Cleaner      →  Keeps roads & parks tidy', fontSize: 21, color: '#67E8F9', teacherGesture: 'encourage' },
        ],
      },
      {
        id: 'c1so-b3',
        type: 'summary',
        title: '3. Being a Little Helper Too',
        spokenText:
          'You can be a helper right now! Put your toys back in the basket, share your crayons with friends, throw wrappers into the dustbin, and smile at everyone who helps you.',
        displayText: 'Tiny helper habits: Tidy up · Share · Use the dustbin · Say Thank you!',
        durationMs: 6500,
        teacherState: 'celebrating',
        commands: [
          { id: 'c1so-9', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.16, text: 'How I Can Help Today', fontSize: 28, color: '#86EFAC', teacherGesture: 'encourage' },
          { id: 'c1so-10', startMs: 1500, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.36, text: '✓ Put books & toys back neatly', fontSize: 22, color: '#F8FAFC' },
          { id: 'c1so-11', startMs: 3000, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.50, text: '✓ Share kindly with classmates', fontSize: 22, color: '#67E8F9' },
          { id: 'c1so-12', startMs: 4500, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.64, text: '✓ Smile and say "Thank you!"', fontSize: 22, color: '#FDE68A' },
        ],
      },
    ],
  },

  // ── CLASS 1 SCERT ICT: KALIPETTI (PLAYBOX) ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c1-ict-kalipetti-001',
    chapterId: 'c1-scert-ict',
    subjectId: 'ict',
    grade: 1,
    subject: 'ICT',
    chapter: 'ICT — Kalipetti (Playbox): Computers Around Us',
    topic: 'Monitor, Mouse, Keyboard, CPU & Screen Safety',
    sourceType: 'scert_converted',
    curriculumStatus: 'scert_converted',
    estimatedDurationMinutes: 8,
    learningObjectives: [
      'Spot the four main computer parts: monitor, CPU, keyboard, and mouse',
      'Recall what the Spacebar key and gentle mouse click do',
      'Practice healthy screen habits: sit straight and rest your eyes',
    ],
    blocks: [
      {
        id: 'c1ic-b1',
        type: 'teacher_introduction',
        title: '1. Meet the Four Computer Friends',
        spokenText:
          'Welcome to Kalipetti Playbox! A computer has four best friends working together: the Monitor looks like a TV screen, the CPU is the brain box, the Keyboard has letter buttons, and the Mouse moves the little pointer arrow!',
        malayalamText:
          'കളിപ്പെട്ടിയിലേക്ക് സ്വാഗതം! മോണിറ്റർ, സിപിയു (CPU), കീബോർഡ്, മൗസ് എന്നിവയാണ് കമ്പ്യൂട്ടറിന്റെ പ്രധാന ഭാഗങ്ങൾ.',
        hindiText:
          'कंप्यूटर के चार मुख्य दोस्त हैं: मॉनिटर (स्क्रीन), सीपीयू (दिमाग), कीबोर्ड (बटन), और माउस!',
        displayText: 'Monitor (screen) · CPU (brain) · Keyboard (keys) · Mouse (pointer).',
        durationMs: 8500,
        teacherState: 'greeting',
        commands: [
          { id: 'c1ic-1', startMs: 200, durationMs: 1100, action: 'write_text', x: 0.08, y: 0.14, text: 'Kalipetti · Parts of a Computer', fontSize: 29, color: '#67E8F9', teacherGesture: 'write' },
          { id: 'c1ic-2', startMs: 1400, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.30, text: 'Monitor   →  Shows pictures like a TV', fontSize: 21, color: '#F8FAFC', teacherGesture: 'point' },
          { id: 'c1ic-3', startMs: 3000, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.44, text: 'CPU       →  The thinking brain box', fontSize: 21, color: '#FDE68A', teacherGesture: 'point' },
          { id: 'c1ic-4', startMs: 4600, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.58, text: 'Keyboard  →  Letters & numbers to type', fontSize: 21, color: '#86EFAC', teacherGesture: 'point' },
          { id: 'c1ic-5', startMs: 6200, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.72, text: 'Mouse     →  Points, clicks & draws', fontSize: 21, color: '#C4B5FD', teacherGesture: 'encourage' },
        ],
      },
      {
        id: 'c1ic-b2',
        type: 'concept_explanation',
        title: '2. Gentle Mouse & Spacebar Magic',
        spokenText:
          'When typing your name, tap each key softly like raindrops — never press hard! The longest bar at the bottom is the Spacebar. It puts a clean space between two words.',
        malayalamText:
          'കീബോർഡിലെ ഏറ്റവും നീളമുള്ള കീയാണ് സ്പേസ്ബാർ (Spacebar). രണ്ട് വാക്കുകൾക്കിടയിൽ സ്ഥലം നൽകാൻ ഇത് ഉപയോഗിക്കുന്നു.',
        hindiText:
          'कीबोर्ड की सबसे लंबी कुंजी स्पेसबार (Spacebar) है। यह दो शब्दों के बीच जगह बनाती है।',
        displayText: 'Spacebar = longest key (adds space between words). Tap gently!',
        durationMs: 7500,
        teacherState: 'explaining',
        commands: [
          { id: 'c1ic-6', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.14, text: 'Keyboard & Mouse Tips', fontSize: 28, color: '#FDE68A', teacherGesture: 'write' },
          { id: 'c1ic-7', startMs: 1400, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.34, text: '[______________ Spacebar ______________]', fontSize: 20, color: '#67E8F9', teacherGesture: 'point' },
          { id: 'c1ic-8', startMs: 3200, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.50, text: 'Adds a neat space between two words!', fontSize: 21, color: '#86EFAC', teacherGesture: 'explain' },
          { id: 'c1ic-9', startMs: 4900, durationMs: 1400, action: 'show_hint', x: 0.08, y: 0.68, text: 'Click softly on the Computer Desk activity below!', color: '#F8FAFC', teacherGesture: 'encourage' },
        ],
      },
      {
        id: 'c1ic-b3',
        type: 'summary',
        title: '3. Happy Eyes & Safe Screen Habits',
        spokenText:
          'Smart computer friends stay healthy! Always sit up straight, keep drinks and snacks away from the keyboard, and give your eyes a break by looking outside after screen time.',
        displayText: 'Sit straight · Clean dry hands · Take eye breaks!',
        durationMs: 6500,
        teacherState: 'celebrating',
        commands: [
          { id: 'c1ic-10', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.16, text: 'Safe Lab Rules', fontSize: 28, color: '#86EFAC', teacherGesture: 'encourage' },
          { id: 'c1ic-11', startMs: 1500, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.36, text: '1. Sit straight & keep eyes comfortable', fontSize: 21, color: '#F8FAFC' },
          { id: 'c1ic-12', startMs: 3000, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.50, text: '2. Keep water & snacks off the desk', fontSize: 21, color: '#FDE68A' },
          { id: 'c1ic-13', startMs: 4500, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.64, text: '3. Ask a grown-up before plugging cables', fontSize: 21, color: '#67E8F9' },
        ],
      },
    ],
  },

  // ── CLASS 1 SCERT ENGLISH: HONEYBEES PART 2 ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c1-eng-honeybees-001',
    chapterId: 'c1-scert-honeybees',
    subjectId: 'english',
    grade: 1,
    subject: 'English',
    chapter: 'Honeybees Part 2 — Meow & Who Can Fly?',
    topic: 'Pet Sounds, Birds & Rain Sentences',
    sourceType: 'scert_converted',
    curriculumStatus: 'scert_converted',
    estimatedDurationMinutes: 8,
    learningObjectives: [
      'Match familiar animals and birds with the sounds they make',
      'Group creatures that fly with wings vs. animals that walk or swim',
      'Read joyful short sentences about clouds and rain',
    ],
    blocks: [
      {
        id: 'c1hb-b1',
        type: 'teacher_introduction',
        title: '1. Unit 3: Meow & Animal Sounds',
        spokenText:
          'Listen closely! A fluffy cat says Meow, a friendly dog says Woof or Bark, a gentle cow says Moo, and a smart black crow says Caw caw! Let us say each sound aloud with a smile.',
        malayalamText:
          'പൂച്ച മ്യാവൂ എന്നും, നായ കുരയ്ക്കുകയും, പശു അമ്പേ എന്നും, കാക്ക കാ കാ എന്നും ശബ്ദിക്കുന്നു.',
        hindiText:
          'बिल्ली म्याऊँ बोलती है, कुत्ता भौंकता है, गाय रंभाती है, और कौवा काँव-काँव करता है।',
        displayText: 'Cat → Meow · Dog → Bark · Cow → Moo · Crow → Caw!',
        durationMs: 7500,
        teacherState: 'greeting',
        commands: [
          { id: 'c1hb-1', startMs: 200, durationMs: 1100, action: 'write_text', x: 0.08, y: 0.14, text: 'Honeybees · Meow!', fontSize: 30, color: '#FDE68A', teacherGesture: 'write' },
          { id: 'c1hb-2', startMs: 1500, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.32, text: 'Cat   →  "Meow!"        Dog  →  "Woof!"', fontSize: 22, color: '#67E8F9', teacherGesture: 'point' },
          { id: 'c1hb-3', startMs: 3200, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.48, text: 'Cow   →  "Moo!"         Crow →  "Caw!"', fontSize: 22, color: '#86EFAC', teacherGesture: 'point' },
          { id: 'c1hb-4', startMs: 4900, durationMs: 1400, action: 'show_hint', x: 0.08, y: 0.66, text: 'Can you sound like a sleepy kitten? M-e-o-w!', color: '#F8FAFC', teacherGesture: 'encourage' },
        ],
      },
      {
        id: 'c1hb-b2',
        type: 'concept_explanation',
        title: '2. Unit 4: Who Can Fly?',
        spokenText:
          'Look up at the blue sky! Creatures with wings can fly — like butterflies, parrots, bees, and crows. Heavy animals without wings like elephants, cows, and tortoises walk on the ground!',
        malayalamText:
          'ചിറകുകളുള്ള പക്ഷികളും പൂമ്പാറ്റകളും പറക്കും. ആനയും ആമയും നടക്കുന്നു!',
        hindiText:
          'पंख वाले जीव जैसे तितली और तोता उड़ सकते हैं। हाथी और कछुआ ज़मीन पर चलते हैं!',
        displayText: 'Fly (wings): Butterfly, Crow, Bee · Walk/Swim: Elephant, Tortoise, Fish.',
        durationMs: 7500,
        teacherState: 'pointing',
        commands: [
          { id: 'c1hb-5', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.14, text: 'Who Can Fly?', fontSize: 28, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c1hb-6', startMs: 1500, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.34, text: 'CAN FLY  →  Butterfly · Parrot · Bee · Crow', fontSize: 21, color: '#86EFAC', teacherGesture: 'point' },
          { id: 'c1hb-7', startMs: 3200, durationMs: 1500, action: 'write_text', x: 0.08, y: 0.50, text: 'WALK     →  Cat · Elephant · Tortoise', fontSize: 21, color: '#FCA5A5', teacherGesture: 'explain' },
          { id: 'c1hb-8', startMs: 4900, durationMs: 1400, action: 'write_text', x: 0.08, y: 0.66, text: 'SWIM     →  Fish · Duck (swims & flies!)', fontSize: 21, color: '#67E8F9', teacherGesture: 'encourage' },
        ],
      },
      {
        id: 'c1hb-b3',
        type: 'blackboard_animation',
        title: '3. Pitter-Patter Rain & Clouds',
        spokenText:
          'When dark clouds gather in the sky, soft raindrops fall down to water green plants and fill our ponds. Sing along: Pitter patter, pitter patter, happy rain is here!',
        displayText: 'Dark clouds bring cool rain to water trees, flowers, and farms.',
        durationMs: 7500,
        teacherState: 'celebrating',
        commands: [
          { id: 'c1hb-9', startMs: 200, durationMs: 900, action: 'write_text', x: 0.08, y: 0.10, text: 'The Rain Brings Water', fontSize: 26, color: '#67E8F9', teacherGesture: 'write' },
          { id: 'c1hb-10', startMs: 1200, durationMs: 3200, action: 'draw_water_cycle', x: 0.12, y: 0.24, width: 0.76, height: 0.56, teacherGesture: 'point' },
          { id: 'c1hb-11', startMs: 4600, durationMs: 1400, action: 'show_hint', x: 0.08, y: 0.85, text: 'Try the Animal Sound & Fly Sorter game below!', color: '#FDE68A', teacherGesture: 'encourage' },
        ],
      },
    ],
  },

  // ── CLASS 1 SCERT ARABIC: KERALA READER ARABIC ──
  {
    schemaVersion: '1.0',
    lessonId: 'lesson-c1-arabic-letters-001',
    chapterId: 'c1-scert-arabic',
    subjectId: 'arabic',
    grade: 1,
    subject: 'Arabic',
    chapter: 'Kerala Reader Arabic — Foundational Letters & Words',
    topic: 'Right-to-Left Reading, Alif–Taa & Greetings',
    sourceType: 'scert_converted',
    curriculumStatus: 'scert_converted',
    dir: 'rtl',
    languageCode: 'ar-SA',
    estimatedDurationMinutes: 8,
    learningObjectives: [
      'Remember that Arabic is read and written from right to left',
      'Spot the first three Arabic letters: Alif (أ), Baa (ب), and Taa (ت)',
      'Say warm everyday words: Kitab (book) and Salam (peace/hello)',
    ],
    blocks: [
      {
        id: 'c1ar-b1',
        type: 'teacher_introduction',
        title: '1. Reading from Right to Left',
        spokenText:
          'Salam! Arabic is a very special language — we open the book from the right side and read smoothly from RIGHT to LEFT. Let us point our finger on the right and slide gently to the left!',
        malayalamText:
          'സലാം! അറബി ഭാഷ വലതുനിന്ന് ഇടത്തോട്ടാണ് വായിക്കുന്നതും എഴുതുന്നതും.',
        hindiText:
          'सलाम! अरबी भाषा दाईं ओर से बाईं ओर पढ़ी और लिखी जाती है।',
        displayText: 'Arabic reading direction: RIGHT  ←  LEFT.',
        durationMs: 7500,
        teacherState: 'greeting',
        commands: [
          { id: 'c1ar-1', startMs: 200, durationMs: 1100, action: 'write_text', x: 0.08, y: 0.14, text: 'Arabic Starter Class', fontSize: 30, color: '#F8FAFC', teacherGesture: 'write' },
          { id: 'c1ar-2', startMs: 1400, durationMs: 1600, action: 'draw_arrow', x: 0.80, y: 0.36, toX: 0.18, toY: 0.36, color: '#67E8F9', teacherGesture: 'point' },
          { id: 'c1ar-3', startMs: 3100, durationMs: 1500, action: 'write_text', x: 0.18, y: 0.44, text: 'LEFT   ←   Read This Way   ←   RIGHT', fontSize: 22, color: '#FDE68A', teacherGesture: 'explain' },
          { id: 'c1ar-4', startMs: 4800, durationMs: 1400, action: 'show_hint', x: 0.08, y: 0.66, text: 'In English we go left → right. In Arabic we go right → left!', color: '#86EFAC', teacherGesture: 'encourage' },
        ],
      },
      {
        id: 'c1ar-b2',
        type: 'concept_explanation',
        title: '2. First Three Letters: أ · ب · ت',
        spokenText:
          'Meet the first three letters! Alif stands tall like a stick. Baa looks like a little boat with ONE dot underneath. Taa looks like the same boat with TWO smiling dots on top!',
        malayalamText:
          'അലിഫ് (أ) നേരെയുള്ള വര പോലെ. ബാ (ب) താഴെ ഒരു കുത്ത്. താ (ت) മുകളിൽ രണ്ട് കുത്തുകൾ!',
        hindiText:
          'अलिफ़ (أ) सीधी रेखा जैसा, बा (ب) के नीचे एक बिंदु, और ता (ت) के ऊपर दो बिंदु!',
        displayText: 'Alif (أ — tall line) · Baa (ب — 1 dot below) · Taa (ت — 2 dots above).',
        durationMs: 8000,
        teacherState: 'explaining',
        commands: [
          { id: 'c1ar-5', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.14, text: 'First Arabic Letters', fontSize: 28, color: '#FDE68A', teacherGesture: 'write' },
          { id: 'c1ar-6', startMs: 1400, durationMs: 1600, action: 'write_text', x: 0.10, y: 0.34, text: 'ت (Taa)     ب (Baa)     أ (Alif)', fontSize: 32, color: '#67E8F9', teacherGesture: 'point' },
          { id: 'c1ar-7', startMs: 3300, durationMs: 1500, action: 'write_text', x: 0.10, y: 0.54, text: '• Alif = 1st letter (straight line)', fontSize: 21, color: '#F8FAFC' },
          { id: 'c1ar-8', startMs: 4900, durationMs: 1500, action: 'write_text', x: 0.10, y: 0.68, text: '• Baa = 1 dot below  |  Taa = 2 dots above', fontSize: 21, color: '#86EFAC' },
        ],
      },
      {
        id: 'c1ar-b3',
        type: 'summary',
        title: '3. Everyday Greeting & Picture Words',
        spokenText:
          'Let us practice two friendly words today! Salam means peace and is a warm greeting. Kitab means a book we love to read. Tap the Arabic cards below to hear and see them!',
        displayText: 'سلام (Salam = Peace / Hello) · كتاب (Kitab = Book).',
        durationMs: 6500,
        teacherState: 'celebrating',
        commands: [
          { id: 'c1ar-9', startMs: 200, durationMs: 1000, action: 'write_text', x: 0.08, y: 0.16, text: 'Warm Everyday Words', fontSize: 28, color: '#86EFAC', teacherGesture: 'encourage' },
          { id: 'c1ar-10', startMs: 1500, durationMs: 1500, action: 'write_text', x: 0.10, y: 0.36, text: 'سلام  (Salam)   →   Peace / Hello!', fontSize: 26, color: '#FDE68A' },
          { id: 'c1ar-11', startMs: 3100, durationMs: 1500, action: 'write_text', x: 0.10, y: 0.54, text: 'كتاب  (Kitab)   →   Book', fontSize: 26, color: '#67E8F9' },
        ],
      },
    ],
  },
];
