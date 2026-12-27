import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Atom,
  BookA,
  Brain,
  Calculator,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Languages,
  Mic,
  MicOff,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Timer,
  Volume2,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { audioGuide } from '../services/audioGuideService';
import {
  solveFractionOp,
  solveGeometry,
  solveLcmGcd,
  solveLinearEquation,
  solvePercentage,
  type SolverResult,
} from '../services/mathScienceSolverEngine';
import {
  PERIODIC_ELEMENTS,
  PHYSICS_FORMULAS,
  UNIT_GROUPS,
  convertUnitValue,
  type ElementRecord,
  type PhysicsFormulaId,
  type UnitCategory,
} from '../services/scienceFormulaEngine';
import {
  MALAYALAM_SCRIPT_CARDS,
  MANGLISH_SAMPLE_PHRASES,
  transliterateManglish,
} from '../services/malayalamTransliterationEngine';
import {
  getLexiconStats,
  searchLexicon,
  type LexiconEntry,
} from '../services/bilingualLexiconEngine';
import {
  analyzeReadingFluency,
  type FluencyAnalysis,
} from '../services/readingFluencyEngine';
import {
  buildDailyReviewQueue,
  classifyCardStatus,
  createNewSm2Card,
  estimateRetentionPct,
  loadSm2Deck,
  projectRetentionCurve,
  reviewSm2Card,
  saveSm2Deck,
  type Sm2CardState,
  type Sm2Quality,
} from '../services/masterySpacedRepetitionEngine';
import {
  generateDailyStudyPlan,
  loadFocusStats,
  playGentleFocusChime,
  recordFocusSession,
  type FocusStats,
} from '../services/studyPlannerEngine';

export type EngineTab =
  | 'solver'
  | 'science'
  | 'script'
  | 'fluency'
  | 'dictionary'
  | 'sm2'
  | 'focus'
  | 'rubric';

interface EnginesLabViewProps {
  studentGrade?: number;
  preferredLanguage?: 'en-IN' | 'ml-IN' | 'hi-IN' | 'en-ml';
  initialTab?: EngineTab;
}

const DEFAULT_READING_PASSAGES = [
  {
    id: 'twinkle',
    label: 'Twinkle Twinkle',
    lang: 'en-IN' as const,
    text: 'Twinkle twinkle little star how I wonder what you are up above the world so high like a diamond in the sky',
  },
  {
    id: 'fraction',
    label: 'Fractions Rule',
    lang: 'en-IN' as const,
    text: 'To add two fractions we first find a common denominator and then add the numerators carefully',
  },
  {
    id: 'water',
    label: 'Water Cycle',
    lang: 'en-IN' as const,
    text: 'Sunlight heats the ocean causing evaporation then water vapour cools into clouds and falls back as rain',
  },
  {
    id: 'ml_hello',
    label: 'മലയാളം വായന',
    lang: 'ml-IN' as const,
    text: 'നമസ്കാരം ഇന്ന് നമുക്ക് ഒരു പുതിയ പാഠം ഒരുമിച്ച് സന്തോഷത്തോടെ പഠിക്കാം',
  },
];

const SEED_SM2_CARDS: Sm2CardState[] = [
  createNewSm2Card({ cardId: 'seed-frac', front: 'Fraction (ഭിന്നസംഖ്യ)', back: 'A part of a whole divided into equal pieces. Top = numerator, bottom = denominator.', malayalam: 'ഭിന്നസംഖ്യ', subject: 'Mathematics' }),
  createNewSm2Card({ cardId: 'seed-photo', front: 'Photosynthesis', back: 'Green plants make food using sunlight, water, and carbon dioxide.', malayalam: 'പ്രകാശസംശ്ലേഷണം', subject: 'Science' }),
  createNewSm2Card({ cardId: 'seed-evap', front: 'Evaporation', back: 'Liquid water changing into vapour when heated by the Sun.', malayalam: 'ബാഷ്പീകരണം', subject: 'Science' }),
  createNewSm2Card({ cardId: 'seed-area', front: 'Area of a Rectangle', back: 'Length × Breadth (counted in square units).', malayalam: 'വിസ്തീർണ്ണം = നീളം × വീതി', subject: 'Mathematics' }),
];

interface RubricApiReply {
  awarded_marks: number;
  max_marks: number;
  percentage: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  evaluator_mode: string;
  provider_label: string;
}

interface GeneratedQuizReply {
  questions: {
    question: string;
    options: { id: string; text: string }[];
    correctOptionId: string;
    explanation: string;
    hint: string;
  }[];
  generator_mode: string;
  provider_label: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const EnginesLabView: React.FC<EnginesLabViewProps> = ({
  studentGrade = 6,
  preferredLanguage = 'en-IN',
  initialTab = 'solver',
}) => {
  const [tab, setTab] = useState<EngineTab>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  // --- 1) Step-by-Step Math Solver ---
  const [solverMode, setSolverMode] = useState<'fractions' | 'lcm_gcd' | 'linear_eq' | 'percentage' | 'geometry'>('fractions');
  const [n1, setN1] = useState(1);
  const [d1, setD1] = useState(2);
  const [fracOp, setFracOp] = useState<'+' | '-' | '*' | '/'>('+');
  const [n2, setN2] = useState(1);
  const [d2, setD2] = useState(3);
  const [valA, setValA] = useState(12);
  const [valB, setValB] = useState(18);
  const [eqA, setEqA] = useState(2);
  const [eqB, setEqB] = useState(5);
  const [eqC, setEqC] = useState(17);
  const [pctMode, setPctMode] = useState<'pct_of' | 'what_pct'>('pct_of');
  const [geoShape, setGeoShape] = useState<'rectangle' | 'triangle' | 'circle'>('rectangle');

  const solverResult: SolverResult = useMemo(() => {
    if (solverMode === 'fractions') return solveFractionOp(n1, d1, fracOp, n2, d2);
    if (solverMode === 'lcm_gcd') return solveLcmGcd(valA, valB);
    if (solverMode === 'linear_eq') return solveLinearEquation(eqA, eqB, eqC);
    if (solverMode === 'percentage') return solvePercentage(valA, valB, pctMode);
    return solveGeometry(geoShape, valA, valB);
  }, [solverMode, n1, d1, fracOp, n2, d2, valA, valB, eqA, eqB, eqC, pctMode, geoShape]);

  // --- 2) Science, Units & Periodic Table ---
  const [unitCat, setUnitCat] = useState<UnitCategory>('length');
  const [unitVal, setUnitVal] = useState(2.5);
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('m');
  const [formulaId, setFormulaId] = useState<PhysicsFormulaId>('speed');
  const [physA, setPhysA] = useState(120);
  const [physB, setPhysB] = useState(15);
  const [selectedElement, setSelectedElement] = useState<ElementRecord>(PERIODIC_ELEMENTS[7]); // Oxygen

  const handleUnitCatChange = (next: UnitCategory) => {
    setUnitCat(next);
    const units = UNIT_GROUPS[next].units;
    setFromUnit(units[0].id);
    setToUnit(units[1]?.id || units[0].id);
  };

  const convResult = useMemo(
    () => convertUnitValue(unitCat, unitVal, fromUnit, toUnit),
    [unitCat, unitVal, fromUnit, toUnit],
  );
  const activeFormula = PHYSICS_FORMULAS.find((f) => f.id === formulaId) || PHYSICS_FORMULAS[0];
  const formulaResult = useMemo(() => activeFormula.solve(physA, physB), [activeFormula, physA, physB]);

  // --- 3) Malayalam Transliteration & Script Tutor ---
  const [manglishInput, setManglishInput] = useState('namaskaram amma! innu nalla mazha');
  const [copiedMl, setCopiedMl] = useState(false);
  const transliteratedMl = useMemo(() => transliterateManglish(manglishInput), [manglishInput]);
  const [scriptFilter, setScriptFilter] = useState<'all' | 'vowel' | 'consonant'>('all');
  const visibleLetters = MALAYALAM_SCRIPT_CARDS.filter(
    (c) => scriptFilter === 'all' || c.kind === scriptFilter,
  );

  // --- 4) Reading & Pronunciation Coach ---
  const [selectedPassageIdx, setSelectedPassageIdx] = useState(0);
  const [customPassage, setCustomPassage] = useState('');
  const [spokenText, setSpokenText] = useState('');
  const [listening, setListening] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(8);
  const [fluency, setFluency] = useState<FluencyAnalysis | null>(null);
  const [speechErr, setSpeechErr] = useState('');
  const recRef = useRef<SpeechRecognitionInstance | null>(null);
  const startedMsRef = useRef<number>(0);

  const activePassage = DEFAULT_READING_PASSAGES[selectedPassageIdx];
  const targetReadingText = customPassage.trim() || activePassage.text;

  const startMicRead = () => {
    setSpeechErr('');
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setSpeechErr('Live microphone recognition is unavailable in this browser — type what you read below to score alignment.');
      return;
    }
    const rec = new SR();
    rec.lang = activePassage.lang;
    rec.interimResults = true;
    rec.continuous = true;
    startedMsRef.current = Date.now();
    let latestTranscript = '';

    rec.onresult = (ev) => {
      const parts: string[] = [];
      for (let i = 0; i < ev.results.length; i += 1) parts.push(ev.results[i][0].transcript);
      latestTranscript = parts.join(' ');
      setSpokenText(latestTranscript);
    };
    rec.onerror = () => {
      setSpeechErr('Microphone paused. Check permission or type your attempt below.');
      setListening(false);
    };
    rec.onend = () => {
      setListening(false);
      const secs = Math.max(2, Math.round((Date.now() - startedMsRef.current) / 1000));
      setElapsedSec(secs);
      if (latestTranscript.trim()) {
        setFluency(analyzeReadingFluency(targetReadingText, latestTranscript, secs));
      }
    };
    recRef.current = rec;
    setListening(true);
    setFluency(null);
    setSpokenText('');
    rec.start();
  };

  // --- 5) Bilingual Dictionary ---
  const lexiconStats = useMemo(() => getLexiconStats(), []);
  const [dictQuery, setDictQuery] = useState('');
  const [dictCategory, setDictCategory] = useState('all');
  const [addedCardMsg, setAddedCardMsg] = useState('');
  const dictResults = useMemo(() => searchLexicon(dictQuery, dictCategory, 48), [dictQuery, dictCategory]);

  // --- 6) SM-2 Memory & Mastery ---
  const [sm2Deck, setSm2Deck] = useState<Sm2CardState[]>(() => {
    const saved = loadSm2Deck();
    return saved.length > 0 ? saved : SEED_SM2_CARDS;
  });
  const [sm2Reveal, setSm2Reveal] = useState(false);
  const [lastSm2Msg, setLastSm2Msg] = useState('');
  const [newCardFront, setNewCardFront] = useState('');
  const [newCardBack, setNewCardBack] = useState('');
  const [newCardSubj, setNewCardSubj] = useState('General');

  const updateDeck = (next: Sm2CardState[]) => {
    setSm2Deck(next);
    saveSm2Deck(next);
  };

  const reviewQueue = useMemo(() => buildDailyReviewQueue(sm2Deck), [sm2Deck]);
  const activeCard = reviewQueue[0] || null;
  const retentionCurve = useMemo(() => projectRetentionCurve(sm2Deck, 14), [sm2Deck]);
  const dueCount = useMemo(
    () => sm2Deck.filter((c) => c.nextReviewIso <= new Date().toISOString().slice(0, 10)).length,
    [sm2Deck],
  );

  const handleAddLexiconToSm2 = (entry: LexiconEntry) => {
    const cardId = `lex-${entry.id}`;
    if (sm2Deck.some((c) => c.cardId === cardId)) {
      setAddedCardMsg(`"${entry.english}" is already in your SM-2 deck.`);
      return;
    }
    updateDeck([
      createNewSm2Card({
        cardId,
        front: entry.malayalam ? `${entry.english} (${entry.malayalam})` : entry.english,
        back: entry.meaning,
        malayalam: entry.malayalam,
        subject: entry.category,
      }),
      ...sm2Deck,
    ]);
    setAddedCardMsg(`Added "${entry.english}" to your SM-2 review deck.`);
  };

  const handleCreateCustomCard = () => {
    if (!newCardFront.trim() || !newCardBack.trim()) return;
    updateDeck([
      createNewSm2Card({
        cardId: `custom-${Date.now()}`,
        front: newCardFront.trim(),
        back: newCardBack.trim(),
        subject: newCardSubj.trim() || 'General',
      }),
      ...sm2Deck,
    ]);
    setNewCardFront('');
    setNewCardBack('');
    setLastSm2Msg('Added your new flashcard to the SM-2 review queue.');
  };

  const handleGradeSm2 = (quality: Sm2Quality) => {
    if (!activeCard) return;
    const outcome = reviewSm2Card(activeCard, quality);
    updateDeck(sm2Deck.map((c) => (c.cardId === activeCard.cardId ? outcome.updated : c)));
    setSm2Reveal(false);
    setLastSm2Msg(
      `Next review in ${outcome.updated.intervalDays} day(s) · Ease ${outcome.updated.ease} · ${outcome.statusLabel}`,
    );
  };

  // --- 7) Focus Planner & Pomodoro Timer ---
  const [focusPresetMin, setFocusPresetMin] = useState(15);
  const [focusSecondsLeft, setFocusSecondsLeft] = useState(15 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusStats, setFocusStats] = useState<FocusStats>(() => loadFocusStats());
  const studyPlan = useMemo(
    () => generateDailyStudyPlan(sm2Deck, Math.max(20, focusPresetMin * 2)),
    [sm2Deck, focusPresetMin],
  );

  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      setFocusSecondsLeft((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          playGentleFocusChime();
          const updated = recordFocusSession(focusPresetMin);
          setFocusStats(updated);
          return focusPresetMin * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning, focusPresetMin]);

  const fmtTimer = (secs: number) =>
    `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;

  // --- 8) Free Rubric Grader & Interactive Quiz Builder ---
  const [rubricQ, setRubricQ] = useState('Why do green plants need sunlight for photosynthesis?');
  const [rubricRef, setRubricRef] = useState('Plants use sunlight energy, water, and carbon dioxide inside chlorophyll to produce food (glucose) and release oxygen.');
  const [rubricAns, setRubricAns] = useState('Green plants trap sunlight with chlorophyll and mix water and carbon dioxide to make food and oxygen.');
  const [rubricMarks, setRubricMarks] = useState(5);
  const [rubricLoading, setRubricLoading] = useState(false);
  const [rubricResult, setRubricResult] = useState<RubricApiReply | null>(null);

  const [genTopic, setGenTopic] = useState('Equivalent Fractions');
  const [genSubject, setGenSubject] = useState('Mathematics');
  const [genDifficulty, setGenDifficulty] = useState<'foundation' | 'easy' | 'medium' | 'hard'>('easy');
  const [genLoading, setGenLoading] = useState(false);
  const [genQuiz, setGenQuiz] = useState<GeneratedQuizReply | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const runRubricEval = async () => {
    setRubricLoading(true);
    try {
      const res = await fetch('/api/v1/ai/evaluate-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: rubricQ,
          studentAnswer: rubricAns,
          referenceAnswer: rubricRef,
          grade: studentGrade,
          maxMarks: rubricMarks,
        }),
      });
      setRubricResult((await res.json()) as RubricApiReply);
    } finally {
      setRubricLoading(false);
    }
  };

  const runFreeQuizBuilder = async () => {
    setGenLoading(true);
    setQuizAnswers({});
    setQuizSubmitted(false);
    try {
      const res = await fetch('/api/v1/ai/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: genSubject,
          chapter: genTopic,
          topic: genTopic,
          grade: studentGrade,
          difficulty: genDifficulty,
          count: 3,
          language: preferredLanguage === 'ml-IN' ? 'ml-IN' : preferredLanguage === 'en-ml' ? 'en-ml' : 'en-IN',
        }),
      });
      setGenQuiz((await res.json()) as GeneratedQuizReply);
    } finally {
      setGenLoading(false);
    }
  };

  const quizScore = genQuiz
    ? genQuiz.questions.filter((q, idx) => quizAnswers[idx] === q.correctOptionId).length
    : 0;

  const tabs: { id: EngineTab; label: string; icon: typeof Calculator }[] = [
    { id: 'solver', label: 'Math Solver', icon: Calculator },
    { id: 'science', label: 'Science & Units', icon: Atom },
    { id: 'script', label: 'മലയാളം Script', icon: Languages },
    { id: 'fluency', label: 'Reading Coach', icon: Mic },
    { id: 'dictionary', label: 'EN ↔ മലയാളം', icon: BookA },
    { id: 'sm2', label: 'SM-2 Memory', icon: Brain },
    { id: 'focus', label: 'Focus Planner', icon: Timer },
    { id: 'rubric', label: 'Rubric & Quiz', icon: ClipboardCheck },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Learning Engines Lab
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            8 interactive bilingual STEM, language, voice, and memory engines — running 100% billing-free.
          </p>
        </div>
        <div className="flex items-center gap-5 text-xs text-slate-600 dark:text-slate-400 tabular-nums shrink-0">
          <div>
            <span className="font-bold text-slate-900 dark:text-white">{lexiconStats.total}</span> terms
          </div>
          <div>
            <span className="font-bold text-indigo-600 dark:text-indigo-400">{dueCount}</span> due
          </div>
          <div>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">{focusStats.streakDays}d</span> streak
          </div>
        </div>
      </div>

      {/* Scrollable Underline Tab Bar */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-800 pb-px">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-indigo-600 text-indigo-700 dark:border-indigo-400 dark:text-indigo-300'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. MATH SOLVER */}
      {tab === 'solver' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11182C] p-5 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {([['fractions', 'Fractions'], ['lcm_gcd', 'LCM & GCD'], ['linear_eq', 'Equations'], ['percentage', 'Percent'], ['geometry', 'Geometry']] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSolverMode(id)}
                  className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                    solverMode === id
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {solverMode === 'fractions' && (
              <div className="grid grid-cols-5 items-center gap-2 pt-2">
                <div className="col-span-2 space-y-1.5">
                  <label className="block text-[11px] font-semibold text-slate-500">Top / Bottom</label>
                  <input type="number" value={n1} onChange={(e) => setN1(Number(e.target.value))} className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-center font-mono-num" />
                  <input type="number" value={d1} onChange={(e) => setD1(Number(e.target.value))} className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-center font-mono-num" />
                </div>
                <select value={fracOp} onChange={(e) => setFracOp(e.target.value as '+' | '-' | '*' | '/')} aria-label="Fraction operator" className="min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-center font-bold text-lg cursor-pointer">
                  <option value="+">+</option><option value="-">−</option><option value="*">×</option><option value="/">÷</option>
                </select>
                <div className="col-span-2 space-y-1.5">
                  <label className="block text-[11px] font-semibold text-slate-500">Top / Bottom</label>
                  <input type="number" value={n2} onChange={(e) => setN2(Number(e.target.value))} className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-center font-mono-num" />
                  <input type="number" value={d2} onChange={(e) => setD2(Number(e.target.value))} className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-center font-mono-num" />
                </div>
              </div>
            )}

            {solverMode === 'lcm_gcd' && (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <label className="text-xs font-semibold">First (A)<input type="number" min={1} max={10000} value={valA} onChange={(e) => setValA(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num" /></label>
                <label className="text-xs font-semibold">Second (B)<input type="number" min={1} max={10000} value={valB} onChange={(e) => setValB(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num" /></label>
              </div>
            )}

            {solverMode === 'linear_eq' && (
              <div className="grid grid-cols-3 gap-2 pt-2">
                <label className="text-xs font-semibold">a<input type="number" value={eqA} onChange={(e) => setEqA(Number(e.target.value))} className="w-full mt-1 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num" /></label>
                <label className="text-xs font-semibold">b<input type="number" value={eqB} onChange={(e) => setEqB(Number(e.target.value))} className="w-full mt-1 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num" /></label>
                <label className="text-xs font-semibold">c<input type="number" value={eqC} onChange={(e) => setEqC(Number(e.target.value))} className="w-full mt-1 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num" /></label>
              </div>
            )}

            {solverMode === 'percentage' && (
              <div className="space-y-3 pt-2">
                <select value={pctMode} onChange={(e) => setPctMode(e.target.value as 'pct_of' | 'what_pct')} className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm cursor-pointer">
                  <option value="pct_of">Find A% of B</option>
                  <option value="what_pct">A is what % of B?</option>
                </select>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs font-semibold">A<input type="number" value={valA} onChange={(e) => setValA(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num" /></label>
                  <label className="text-xs font-semibold">B (Total)<input type="number" value={valB} onChange={(e) => setValB(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num" /></label>
                </div>
              </div>
            )}

            {solverMode === 'geometry' && (
              <div className="space-y-3 pt-2">
                <div className="grid grid-cols-3 gap-2">
                  {(['rectangle', 'triangle', 'circle'] as const).map((s) => (
                    <button key={s} type="button" onClick={() => setGeoShape(s)} className={`min-h-[38px] rounded-lg border text-xs font-semibold capitalize cursor-pointer ${geoShape === s ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300' : 'border-slate-200 dark:border-slate-700'}`}>{s}</button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs font-semibold">{geoShape === 'circle' ? 'Radius (r)' : geoShape === 'triangle' ? 'Base' : 'Length'}<input type="number" min={1} value={valA} onChange={(e) => setValA(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num" /></label>
                  {geoShape !== 'circle' && (
                    <label className="text-xs font-semibold">{geoShape === 'triangle' ? 'Height' : 'Breadth'}<input type="number" min={1} value={valB} onChange={(e) => setValB(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num" /></label>
                  )}
                </div>
              </div>
            )}

            {solverResult.ok && (
              <div className="pt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => { audioGuide.unlock(); audioGuide.speak(solverResult.spokenEn, 'en-IN'); }} className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer">
                  <Volume2 className="h-3.5 w-3.5" /> Listen (EN-IN)
                </button>
                <button type="button" onClick={() => { audioGuide.unlock(); audioGuide.speak(solverResult.spokenMl, 'ml-IN'); }} className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer">
                  <Volume2 className="h-3.5 w-3.5" /> മലയാളത്തിൽ കേൾക്കുക
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11182C] p-5 space-y-5">
            {!solverResult.ok ? (
              <div className="text-sm font-medium text-rose-600 dark:text-rose-400">{solverResult.error}</div>
            ) : (
              <>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Exact Result</div>
                  <div className="text-2xl sm:text-3xl font-extrabold font-mono-num text-indigo-700 dark:text-indigo-300">{solverResult.finalAnswer}</div>
                </div>

                {solverResult.factors && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {solverResult.factors.map((f) => (
                      <div key={f.n} className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3">
                        <div className="text-xs font-semibold text-slate-500 mb-1.5">Prime Factors of {f.n}</div>
                        <div className="flex flex-wrap items-center gap-1.5 font-mono-num text-sm">
                          {f.primes.map((p, i) => (
                            <React.Fragment key={`${i}-${p}`}>
                              {i > 0 && <span className="text-slate-400">×</span>}
                              <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200 font-bold">{p}</span>
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {solverResult.fractionBars && solverResult.fractionBars.length > 0 && (
                  <div className="space-y-2.5">
                    {solverResult.fractionBars.map((bar, idx) => {
                      const cellCount = Math.min(24, Math.max(bar.denominator, bar.numerator));
                      const fillClass = bar.color === 'emerald' ? 'bg-emerald-500 dark:bg-emerald-400' : bar.color === 'amber' ? 'bg-amber-400' : 'bg-indigo-500 dark:bg-indigo-400';
                      return (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 font-mono-num">
                            <span>{bar.label}</span><span>{bar.numerator} / {bar.denominator}</span>
                          </div>
                          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${cellCount}, minmax(0, 1fr))` }}>
                            {Array.from({ length: cellCount }, (_, ci) => (
                              <div key={ci} className={`h-5 rounded-sm border border-slate-200 dark:border-slate-700 ${ci < bar.numerator ? fillClass : 'bg-slate-100 dark:bg-slate-800/60'}`} />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <ol className="space-y-3">
                  {solverResult.steps.map((st) => (
                    <li key={st.stepNumber} className="flex gap-3 items-start pb-3 border-b border-slate-100 dark:border-slate-800/70 last:border-b-0 last:pb-0">
                      <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-bold font-mono-num flex items-center justify-center shrink-0 mt-0.5">{st.stepNumber}</span>
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-sm font-bold text-slate-900 dark:text-white">{st.titleEn} <span className="text-xs font-medium text-slate-500 dark:text-slate-400">· {st.titleMl}</span></div>
                        <div className="font-mono-num text-sm font-semibold text-indigo-700 dark:text-indigo-300">{st.expression}</div>
                        <p className="text-xs text-slate-600 dark:text-slate-400">{st.noteEn}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{st.noteMl}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </div>
        </div>
      )}

      {/* 2. SCIENCE, UNIT CONVERTER & PERIODIC TABLE */}
      {tab === 'science' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Unit Converter */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11182C] p-5 space-y-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Exact Unit Converter</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(Object.keys(UNIT_GROUPS) as UnitCategory[]).map((cat) => (
                  <button key={cat} type="button" onClick={() => handleUnitCatChange(cat)} className={`min-h-[38px] rounded-lg border text-xs font-semibold capitalize cursor-pointer ${unitCat === cat ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300' : 'border-slate-200 dark:border-slate-700'}`}>
                    {cat}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input type="number" value={unitVal} onChange={(e) => setUnitVal(Number(e.target.value))} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num" />
                <select value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} className="px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs cursor-pointer">
                  {UNIT_GROUPS[unitCat].units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
                </select>
                <select value={toUnit} onChange={(e) => setToUnit(e.target.value)} className="px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs cursor-pointer">
                  {UNIT_GROUPS[unitCat].units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
                </select>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 space-y-1">
                <div className="text-2xl font-extrabold font-mono-num text-indigo-700 dark:text-indigo-300">{convResult.formatted}</div>
                <div className="text-xs font-mono-num text-slate-600 dark:text-slate-300">{convResult.formulaStep}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{convResult.noteMl}</div>
              </div>
            </div>

            {/* Physics Formula Solver */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11182C] p-5 space-y-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Physics Formula Solver</h2>
              <div className="flex flex-wrap gap-1.5">
                {PHYSICS_FORMULAS.map((f) => (
                  <button key={f.id} type="button" onClick={() => { setFormulaId(f.id); setPhysA(f.defaultA); setPhysB(f.defaultB); }} className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-semibold cursor-pointer ${formulaId === f.id ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'border-slate-200 dark:border-slate-700'}`}>
                    {f.equation}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-xs font-semibold">{activeFormula.labelA} ({activeFormula.unitA})<input type="number" value={physA} onChange={(e) => setPhysA(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num" /></label>
                <label className="text-xs font-semibold">{activeFormula.labelB} ({activeFormula.unitB})<input type="number" value={physB} onChange={(e) => setPhysB(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num" /></label>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                <div className="text-xl font-extrabold font-mono-num text-emerald-700 dark:text-emerald-300">{formulaResult.value}</div>
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 font-mono-num">
                  {formulaResult.steps.map((s, i) => <li key={i}>• {s}</li>)}
                </ul>
                <button type="button" onClick={() => { audioGuide.unlock(); audioGuide.speak(formulaResult.spokenEn, 'en-IN'); }} className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer">
                  <Volume2 className="h-3.5 w-3.5" /> Read result aloud
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Periodic Elements Grid */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11182C] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Essential Elements Explorer (H–Au)</h2>
              <button type="button" onClick={() => { audioGuide.unlock(); audioGuide.speak(`${selectedElement.name}. Atomic number ${selectedElement.number}. ${selectedElement.use}`, 'en-IN'); }} className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer">
                <Volume2 className="h-3.5 w-3.5" /> Pronounce {selectedElement.name}
              </button>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-9 lg:grid-cols-13 gap-2">
              {PERIODIC_ELEMENTS.map((el) => {
                const active = el.number === selectedElement.number;
                return (
                  <button
                    key={el.number}
                    type="button"
                    onClick={() => setSelectedElement(el)}
                    className={`min-h-[58px] rounded-lg border p-1.5 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                      active
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-indigo-400 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <span className={`text-[10px] font-mono-num leading-none ${active ? 'text-indigo-100' : 'text-slate-500'}`}>{el.number}</span>
                    <span className="text-base font-extrabold leading-tight">{el.symbol}</span>
                  </button>
                );
              })}
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {selectedElement.number} · {selectedElement.name} ({selectedElement.symbol}) {selectedElement.malayalam ? `— ${selectedElement.malayalam}` : ''}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">{selectedElement.use}</p>
              </div>
              <div className="text-xs font-mono-num text-slate-500 dark:text-slate-400 text-right space-y-0.5">
                <div>Mass: {selectedElement.mass} u</div>
                <div>{selectedElement.group} · {selectedElement.state}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. MALAYALAM SCRIPT & MANGLISH TRANSLITERATOR */}
      {tab === 'script' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11182C] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Manglish → മലയാളം Instant Transliterator</h2>
              <div className="flex flex-wrap gap-1.5">
                {MANGLISH_SAMPLE_PHRASES.map((s) => (
                  <button key={s.manglish} type="button" onClick={() => setManglishInput(s.manglish)} className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <textarea rows={3} value={manglishInput} onChange={(e) => setManglishInput(e.target.value)} placeholder="Type in Manglish (e.g. namaskaram, vidyalayam, mazha)..." className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-3.5 text-sm" />
              <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/50 dark:bg-indigo-950/30 p-3.5 flex flex-col justify-between gap-3">
                <div className="text-xl sm:text-2xl font-bold text-indigo-900 dark:text-indigo-100 leading-relaxed min-h-[56px]">
                  {transliteratedMl || 'മലയാളം ഇവിടെ കാണാം'}
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => { audioGuide.unlock(); audioGuide.speak(transliteratedMl, 'ml-IN'); }} className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer">
                    <Volume2 className="h-3.5 w-3.5" /> Speak (ml-IN)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(transliteratedMl).catch(() => {});
                      setCopiedMl(true);
                      setTimeout(() => setCopiedMl(false), 1500);
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    {copiedMl ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedMl ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11182C] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Interactive Malayalam Letters Sound Board</h2>
              <div className="flex gap-1.5">
                {(['all', 'vowel', 'consonant'] as const).map((k) => (
                  <button key={k} type="button" onClick={() => setScriptFilter(k)} className={`px-3 py-1 rounded-lg border text-xs font-semibold capitalize cursor-pointer ${scriptFilter === k ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300' : 'border-slate-200 dark:border-slate-700'}`}>{k}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-10 gap-2.5">
              {visibleLetters.map((item) => (
                <button
                  key={item.glyph}
                  type="button"
                  onClick={() => { audioGuide.unlock(); audioGuide.speak(`${item.glyph}, ${item.example}`, 'ml-IN'); }}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-indigo-500 p-3 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors"
                >
                  <span className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">{item.glyph}</span>
                  <span className="text-[11px] font-mono-num text-slate-500">{item.iso}</span>
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">{item.example}</span>
                  <span className="text-[10px] text-slate-500">{item.meaning}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. READING COACH */}
      {tab === 'fluency' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11182C] p-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              {DEFAULT_READING_PASSAGES.map((p, idx) => (
                <button key={p.id} type="button" onClick={() => { setSelectedPassageIdx(idx); setCustomPassage(''); setFluency(null); }} className={`min-h-[38px] px-3 rounded-lg border text-xs font-semibold cursor-pointer ${selectedPassageIdx === idx && !customPassage ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300' : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'}`}>
                  {p.label}
                </button>
              ))}
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Read Aloud</div>
              <p className="text-base sm:text-lg font-semibold leading-relaxed text-slate-900 dark:text-white">{targetReadingText}</p>
              <button type="button" onClick={() => { audioGuide.unlock(); audioGuide.speak(targetReadingText, activePassage.lang); }} className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer">
                <Volume2 className="h-3.5 w-3.5" /> Hear model pronunciation
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {!listening ? (
                <button type="button" onClick={startMicRead} className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"><Mic className="h-4 w-4" /> Start Reading Mic</button>
              ) : (
                <button type="button" onClick={() => { recRef.current?.stop(); setListening(false); }} className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"><MicOff className="h-4 w-4" /> Stop & Score</button>
              )}
              <button type="button" onClick={() => setFluency(analyzeReadingFluency(targetReadingText, spokenText, elapsedSec))} className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold cursor-pointer"><CheckCircle2 className="h-4 w-4" /> Check Words</button>
            </div>
            {speechErr && <p className="text-xs text-amber-700 dark:text-amber-300">{speechErr}</p>}
            <textarea rows={3} value={spokenText} onChange={(e) => setSpokenText(e.target.value)} placeholder="Speak into the mic or type the sentence you read..." className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-3 text-sm" />
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11182C] p-5 space-y-4">
            {!fluency ? (
              <div className="py-10 text-sm text-slate-500 dark:text-slate-400 space-y-1.5">
                <div className="font-bold text-slate-800 dark:text-slate-200">Word-by-Word Alignment Ready</div>
                <p>Read aloud using the mic (or type your attempt and click “Check Words”) to measure accuracy, reading speed (WPM), and pronunciation tips.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-3 border-b border-slate-100 dark:border-slate-800 pb-4 tabular-nums">
                  <div><div className="text-[11px] font-semibold text-slate-500">Accuracy</div><div className="text-2xl font-extrabold text-indigo-700 dark:text-indigo-300">{fluency.accuracyPct}%</div></div>
                  <div><div className="text-[11px] font-semibold text-slate-500">Speed</div><div className="text-2xl font-extrabold text-slate-900 dark:text-white">{fluency.wpm} <span className="text-xs font-semibold text-slate-500">WPM</span></div></div>
                  <div><div className="text-[11px] font-semibold text-slate-500">Result</div><div className="text-sm font-bold text-emerald-700 dark:text-emerald-300 mt-1">{fluency.gradeLabel}</div></div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {fluency.wordResults.map((wr, idx) => (
                    <span key={`${idx}-${wr.word}`} className={`px-2 py-1 rounded-md text-sm font-semibold ${wr.status === 'matched' ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : wr.status === 'close' ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' : 'bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 line-through decoration-rose-400'}`}>
                      {wr.word}
                    </span>
                  ))}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <p>{fluency.tipEn}</p><p>{fluency.tipMl}</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* 5. BILINGUAL DICTIONARY */}
      {tab === 'dictionary' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="search" value={dictQuery} onChange={(e) => setDictQuery(e.target.value)} placeholder="Search English, മലയാളം, or phonetic..." className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#11182C] text-sm" />
            </div>
            <select value={dictCategory} onChange={(e) => setDictCategory(e.target.value)} aria-label="Filter category" className="min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#11182C] text-sm cursor-pointer">
              <option value="all">All Subjects ({lexiconStats.total})</option>
              {lexiconStats.categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          {addedCardMsg && <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">{addedCardMsg}</div>}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {dictResults.map((entry) => (
              <div key={entry.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11182C] p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold text-slate-900 dark:text-white text-sm">{entry.emoji ? `${entry.emoji} ` : ''}{entry.english}</div>
                    <span className="text-[11px] font-medium text-slate-500 shrink-0">{entry.gradeLabel}</span>
                  </div>
                  {entry.malayalam && <div className="text-base font-bold text-indigo-700 dark:text-indigo-300">{entry.malayalam}</div>}
                  {entry.hindi && <div className="text-xs text-slate-500 dark:text-slate-400">HI: {entry.hindi}</div>}
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{entry.meaning}</p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => { audioGuide.unlock(); audioGuide.speak(entry.english, 'en-IN'); }} className="min-h-[34px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1"><Volume2 className="h-3 w-3" /> EN</button>
                    {entry.malayalam && <button type="button" onClick={() => { audioGuide.unlock(); audioGuide.speak(entry.malayalam, 'ml-IN'); }} className="min-h-[34px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 cursor-pointer inline-flex items-center gap-1"><Volume2 className="h-3 w-3" /> ML</button>}
                  </div>
                  <button type="button" onClick={() => handleAddLexiconToSm2(entry)} className="min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer inline-flex items-center gap-1"><Plus className="h-3 w-3" /> SM-2</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. SM-2 MEMORY & CUSTOM DECK */}
      {tab === 'sm2' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11182C] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Queue ({sm2Deck.length} cards)</div>
                {activeCard && <span className="text-xs font-mono-num text-indigo-600 dark:text-indigo-400">Retention {estimateRetentionPct(activeCard)}% · p(L) {Math.round(activeCard.masteryProb * 100)}%</span>}
              </div>
              {activeCard && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-6 space-y-4 min-h-[210px] flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500">{activeCard.subject} · {classifyCardStatus(activeCard)}</div>
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mt-2">{activeCard.front}</h2>
                    {sm2Reveal && <p className="text-sm text-slate-700 dark:text-slate-300 mt-3 leading-relaxed border-t border-slate-200 dark:border-slate-700 pt-3">{activeCard.back}</p>}
                  </div>
                  {!sm2Reveal ? (
                    <button type="button" onClick={() => setSm2Reveal(true)} className="min-h-[44px] w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer">Reveal Answer</button>
                  ) : (
                    <div className="grid grid-cols-4 gap-2">
                      {([[1, 'Again', 'bg-rose-600 text-white'], [3, 'Hard', 'bg-amber-500 text-slate-950'], [4, 'Good', 'bg-emerald-600 text-white'], [5, 'Easy', 'bg-indigo-600 text-white']] as const).map(([q, label, cls]) => (
                        <button key={q} type="button" onClick={() => handleGradeSm2(q)} className={`min-h-[44px] rounded-lg text-xs font-bold cursor-pointer ${cls}`}>{label}</button>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {lastSm2Msg && <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">{lastSm2Msg}</div>}
            </div>

            <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11182C] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">14-Day Retention Forecast</h3>
                  <p className="text-xs text-slate-500">Ebbinghaus decay vs scheduled SM-2 reviews</p>
                </div>
                <button type="button" onClick={() => { updateDeck(SEED_SM2_CARDS); setLastSm2Msg('Reset starter SM-2 deck.'); }} className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer inline-flex items-center gap-1"><RefreshCw className="h-3.5 w-3.5" /> Reset</button>
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={retentionCurve} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                    <XAxis dataKey="dayLabel" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="withReview" name="With SM-2 (%)" stroke="#4F46E5" fill="#4F46E5" fillOpacity={0.18} />
                    <Area type="monotone" dataKey="avgRetention" name="Without Review (%)" stroke="#94A3B8" fill="#94A3B8" fillOpacity={0.12} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11182C] p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Add Custom Flashcard</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input value={newCardFront} onChange={(e) => setNewCardFront(e.target.value)} placeholder="Front (Term / Question)" className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm" />
              <input value={newCardBack} onChange={(e) => setNewCardBack(e.target.value)} placeholder="Back (Answer / Meaning)" className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm" />
              <div className="flex gap-2">
                <input value={newCardSubj} onChange={(e) => setNewCardSubj(e.target.value)} placeholder="Subject" className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm" />
                <button type="button" onClick={handleCreateCustomCard} className="min-h-[40px] px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer shrink-0">Add</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. FOCUS PLANNER & POMODORO TIMER */}
      {tab === 'focus' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11182C] p-6 space-y-5 text-center">
            <div className="flex justify-center gap-2">
              {[15, 25, 45].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setFocusRunning(false);
                    setFocusPresetMin(m);
                    setFocusSecondsLeft(m * 60);
                  }}
                  className={`min-h-[36px] px-3 rounded-lg border text-xs font-semibold font-mono-num cursor-pointer ${
                    focusPresetMin === m
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {m} min
                </button>
              ))}
            </div>
            <div className="text-6xl font-extrabold font-mono-num tracking-tight text-slate-900 dark:text-white py-2">
              {fmtTimer(focusSecondsLeft)}
            </div>
            <div className="flex justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setFocusRunning((r) => !r)}
                className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
              >
                {focusRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {focusRunning ? 'Pause' : 'Start Focus'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFocusRunning(false);
                  setFocusSecondsLeft(focusPresetMin * 60);
                }}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" /> Reset
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs tabular-nums">
              <div><div className="text-slate-500">Streak</div><div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">{focusStats.streakDays}d</div></div>
              <div><div className="text-slate-500">Sessions</div><div className="text-lg font-extrabold">{focusStats.sessionsCompleted}</div></div>
              <div><div className="text-slate-500">Minutes</div><div className="text-lg font-extrabold">{focusStats.totalMinutes}</div></div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11182C] p-5 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Adaptive Daily Study Plan</h2>
              <p className="text-xs text-slate-500">Generated live from your SM-2 due cards and mastery probabilities</p>
            </div>
            <div className="space-y-3">
              {studyPlan.map((blk, i) => (
                <div key={blk.id} className="flex items-start justify-between gap-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4">
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-slate-900 dark:text-white">{i + 1}. {blk.title}</div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{blk.detail}</p>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-indigo-700 dark:text-indigo-300 shrink-0">{blk.minutes} min</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 8. FREE RUBRIC GRADER & INTERACTIVE QUIZ BUILDER */}
      {tab === 'rubric' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11182C] p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Free Answer Rubric Grader</h2>
            <input value={rubricQ} onChange={(e) => setRubricQ(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm" placeholder="Question" />
            <textarea rows={2} value={rubricRef} onChange={(e) => setRubricRef(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm" placeholder="Reference Answer" />
            <textarea rows={3} value={rubricAns} onChange={(e) => setRubricAns(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm" placeholder="Student Answer" />
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-slate-500">Max Marks<input type="number" min={1} max={20} value={rubricMarks} onChange={(e) => setRubricMarks(Number(e.target.value))} className="w-16 ml-2 px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num" /></label>
              <button type="button" onClick={runRubricEval} disabled={rubricLoading} className="min-h-[42px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer">
                {rubricLoading ? 'Evaluating…' : 'Grade Answer (Free)'}
              </button>
            </div>
            {rubricResult && (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-sm">
                <div className="flex justify-between items-baseline">
                  <span className="font-extrabold text-indigo-700 dark:text-indigo-300 font-mono-num">{rubricResult.awarded_marks} / {rubricResult.max_marks} marks ({rubricResult.percentage}%)</span>
                  <span className="text-[11px] text-slate-500">{rubricResult.provider_label}</span>
                </div>
                <p className="text-slate-700 dark:text-slate-300">{rubricResult.feedback}</p>
                {rubricResult.strengths?.length > 0 && <p className="text-xs text-emerald-700 dark:text-emerald-300">Strengths: {rubricResult.strengths.join(' ')}</p>}
                {rubricResult.improvements?.length > 0 && <p className="text-xs text-amber-700 dark:text-amber-300">Tip: {rubricResult.improvements.join(' ')}</p>}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11182C] p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Free Interactive Quiz Builder</h2>
            <div className="grid grid-cols-2 gap-2">
              <input value={genSubject} onChange={(e) => setGenSubject(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm" placeholder="Subject" />
              <select value={genDifficulty} onChange={(e) => setGenDifficulty(e.target.value as 'foundation' | 'easy' | 'medium' | 'hard')} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm cursor-pointer">
                <option value="foundation">Foundation</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
              </select>
            </div>
            <input value={genTopic} onChange={(e) => setGenTopic(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm" placeholder="Topic (e.g. Equivalent Fractions, LCM, Water Cycle)" />
            <button type="button" onClick={runFreeQuizBuilder} disabled={genLoading} className="min-h-[42px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer">
              {genLoading ? 'Generating…' : 'Generate 3 Practice Questions'}
            </button>

            {genQuiz && (
              <div className="space-y-3 pt-2">
                <div className="flex justify-between items-center text-[11px] text-slate-500">
                  <span>{genQuiz.provider_label}</span>
                  {quizSubmitted && <span className="font-bold text-indigo-700 dark:text-indigo-300 font-mono-num">Score: {quizScore} / {genQuiz.questions.length}</span>}
                </div>
                {genQuiz.questions.map((q, qi) => (
                  <div key={qi} className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                    <div className="text-sm font-bold text-slate-900 dark:text-white">{qi + 1}. {q.question}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                      {q.options.map((opt) => {
                        const chosen = quizAnswers[qi] === opt.id;
                        const isRight = opt.id === q.correctOptionId;
                        const cls = quizSubmitted
                          ? isRight
                            ? 'border-emerald-500 bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200 font-semibold'
                            : chosen
                              ? 'border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                          : chosen
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200 font-semibold'
                            : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400';
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [qi]: opt.id }))}
                            className={`text-left px-2.5 py-2 rounded-lg border cursor-pointer disabled:cursor-default ${cls}`}
                          >
                            {opt.id.toUpperCase()}. {opt.text}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && <div className="text-[11px] text-slate-600 dark:text-slate-300">{q.explanation}</div>}
                  </div>
                ))}
                {!quizSubmitted && (
                  <button type="button" onClick={() => setQuizSubmitted(true)} className="min-h-[40px] px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer">
                    Check Quiz Answers
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
