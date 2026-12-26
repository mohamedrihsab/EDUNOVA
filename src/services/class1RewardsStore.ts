export interface StickerDef {
  id: string;
  title: string;
  subtitle: string;
  category: 'math' | 'language' | 'kerala' | 'arabic' | 'creator';
  color: string;
  icon: string;
  unlockHint: string;
}

export interface SavedArtwork {
  id: string;
  chapterId: string;
  chapterTitle: string;
  dataUrl: string;
  createdAt: string;
}

export interface StudentRewardsState {
  studentId: string;
  unlockedStickers: string[];
  artworks: SavedArtwork[];
  gamesPlayedTotal: number;
  drawingsSavedTotal: number;
  scenesExploredTotal: number;
  streakDays: number;
  lastActiveDate: string;
  todayDate: string;
  todayActivities: number;
}

export const CLASS1_STICKERS: StickerDef[] = [
  // Math (4)
  { id: 'stk-count-star', title: 'Counting Champ', subtitle: 'Ten-Frame Master', category: 'math', color: '#F59E0B', icon: '★', unlockHint: 'Play your first math game' },
  { id: 'stk-shape-builder', title: 'Shape Architect', subtitle: 'House & Geometry', category: 'math', color: '#4F46E5', icon: '△', unlockHint: 'Build a Shape House' },
  { id: 'stk-balance-pro', title: 'Balance Pro', subtitle: 'More & Less Wizard', category: 'math', color: '#EA580C', icon: '⚖', unlockHint: 'Play 3 interactive games' },
  { id: 'stk-ten-bundler', title: 'Bundle Hero', subtitle: 'Tens & Ones Master', category: 'math', color: '#0284C7', icon: '10', unlockHint: 'Earn 3+ chapter stars' },

  // Language (4)
  { id: 'stk-story-listener', title: 'Super Listener', subtitle: 'Story Explorer', category: 'language', color: '#0EA5E9', icon: '♪', unlockHint: 'Explore your first chapter' },
  { id: 'stk-word-matcher', title: 'Word Detective', subtitle: 'Vocab Pair Finder', category: 'language', color: '#8B5CF6', icon: 'A', unlockHint: 'Play 5 interactive games' },
  { id: 'stk-rhyme-clapper', title: 'Rhyme Star', subtitle: 'Sound & Rhythm', category: 'language', color: '#EC4899', icon: '♫', unlockHint: 'Play 8 interactive games' },
  { id: 'stk-reader-crown', title: 'Reading Crown', subtitle: '5 Chapters Mastered', category: 'language', color: '#EAB308', icon: '♛', unlockHint: 'Master 5 chapters' },

  // Kerala / Malayalam (4)
  { id: 'stk-kerala-kite', title: 'Sky Kite', subtitle: 'മാനത്ത് പട്ടം', category: 'kerala', color: '#EF4444', icon: '◆', unlockHint: 'Save 1 artwork' },
  { id: 'stk-onam-boat', title: 'River Boat', subtitle: 'ആർപ്പോ ഇർറോ', category: 'kerala', color: '#0891B2', icon: '⛵', unlockHint: 'Play 2 games' },
  { id: 'stk-ml-akshara', title: 'Akshara Gem', subtitle: 'മലയാളം മിടുക്കൻ', category: 'kerala', color: '#16A34A', icon: 'അ', unlockHint: 'Try Malayalam soundboard' },
  { id: 'stk-butterfly', title: 'Garden Butterfly', subtitle: 'പൂമ്പാറ്റ', category: 'kerala', color: '#A855F7', icon: '✿', unlockHint: 'Explore 5 scenes' },

  // Arabic (4)
  { id: 'stk-ar-crescent', title: 'Crescent Moon', subtitle: 'هِلَال الْعِيد', category: 'arabic', color: '#1E293B', icon: '☽', unlockHint: 'Try Arabic letters' },
  { id: 'stk-ar-lantern', title: 'Festive Lantern', subtitle: 'فَانُوس جَمِيل', category: 'arabic', color: '#D97706', icon: '◈', unlockHint: 'Play 4 interactive games' },
  { id: 'stk-ar-bee', title: 'Busy Bee', subtitle: 'اسْمِي نَحْلَة', category: 'arabic', color: '#CA8A04', icon: '⬡', unlockHint: 'Save 2 artworks' },
  { id: 'stk-ar-book', title: 'Magic Book', subtitle: 'يَا كِتَابِي', category: 'arabic', color: '#0D9488', icon: 'ب', unlockHint: 'Play 6 interactive games' },

  // Creator / ICT (4)
  { id: 'stk-tiny-artist', title: 'Little Artist', subtitle: 'First Drawing Saved', category: 'creator', color: '#E11D48', icon: '✎', unlockHint: 'Save a drawing to gallery' },
  { id: 'stk-rainbow-mixer', title: 'Colour Wizard', subtitle: 'Paint Mixer Pro', category: 'creator', color: '#EC4899', icon: '●', unlockHint: 'Try Colour Mixing Lab' },
  { id: 'stk-kalipetti-pro', title: 'Kalipetti Star', subtitle: 'Digital Explorer', category: 'creator', color: '#2563EB', icon: '⌘', unlockHint: 'Play 10 interactive games' },
  { id: 'stk-streak-hero', title: 'Daily Hero', subtitle: '3+ Today Goal', category: 'creator', color: '#10B981', icon: '☀', unlockHint: 'Complete 3 activities today' },

  // Expanded Phase F Collection (8 more -> 28 total)
  { id: 'stk-pattern-pro', title: 'Pattern Builder', subtitle: 'Sequence Sleuth', category: 'math', color: '#7C3AED', icon: '◈', unlockHint: 'Play Pattern Puzzle or Skip-Count Hop' },
  { id: 'stk-clock-keeper', title: 'Clock Keeper', subtitle: 'Time Explorer', category: 'math', color: '#0F766E', icon: '◷', unlockHint: 'Explore Clock or Daily Routine Lab' },
  { id: 'stk-coin-shopper', title: 'Market Helper', subtitle: 'Smart Coin Counter', category: 'math', color: '#B45309', icon: '₹', unlockHint: 'Play Coins Market or Story Math' },
  { id: 'stk-quiz-ace', title: 'Quiz Ace', subtitle: '100% Perfect Score', category: 'language', color: '#059669', icon: '✓', unlockHint: 'Score 100% on any chapter quiz' },
  { id: 'stk-listen-star', title: 'Golden Ears', subtitle: 'Listen & Tap Pro', category: 'language', color: '#0369A1', icon: '◉', unlockHint: 'Play Listen & Tap or Memory Pairs' },
  { id: 'stk-coconut-tree', title: 'Coconut Grove', subtitle: 'തെങ്ങിൻ തോപ്പ്', category: 'kerala', color: '#15803D', icon: '⌘', unlockHint: 'Explore 10 chapter scenes' },
  { id: 'stk-peacock-dance', title: 'Peacock Plume', subtitle: 'മയിൽപീലി', category: 'kerala', color: '#1D4ED8', icon: '✧', unlockHint: 'Save 3 drawings to Art Wall' },
  { id: 'stk-ar-palm', title: 'Oasis Star', subtitle: 'نَجْمُ الْوَاحَة', category: 'arabic', color: '#047857', icon: '✦', unlockHint: 'Keep a 3-day learning streak' },
];

const STORAGE_PREFIX = 'edunova_c1_rewards_v1_';

function dateKey(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function todayKey(): string {
  return dateKey(0);
}

function yesterdayKey(): string {
  return dateKey(-1);
}

function emptyRewards(studentId: string): StudentRewardsState {
  const t = todayKey();
  return {
    studentId,
    unlockedStickers: ['stk-story-listener'],
    artworks: [],
    gamesPlayedTotal: 0,
    drawingsSavedTotal: 0,
    scenesExploredTotal: 1,
    streakDays: 1,
    lastActiveDate: t,
    todayDate: t,
    todayActivities: 0,
  };
}

export function loadStudentRewards(studentId: string): StudentRewardsState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return emptyRewards(studentId);
  }
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${studentId}`);
    if (!raw) return emptyRewards(studentId);
    const parsed = JSON.parse(raw) as Partial<StudentRewardsState>;
    const t = todayKey();
    const y = yesterdayKey();
    const isSameDay = parsed.todayDate === t;
    const lastActive = parsed.lastActiveDate || t;
    const computedStreak =
      lastActive === t || lastActive === y
        ? typeof parsed.streakDays === 'number' && parsed.streakDays > 0
          ? parsed.streakDays
          : 1
        : 1;
    return {
      studentId,
      unlockedStickers: Array.isArray(parsed.unlockedStickers) ? parsed.unlockedStickers : ['stk-story-listener'],
      artworks: Array.isArray(parsed.artworks) ? parsed.artworks.slice(0, 12) : [],
      gamesPlayedTotal: typeof parsed.gamesPlayedTotal === 'number' ? parsed.gamesPlayedTotal : 0,
      drawingsSavedTotal: typeof parsed.drawingsSavedTotal === 'number' ? parsed.drawingsSavedTotal : 0,
      scenesExploredTotal: typeof parsed.scenesExploredTotal === 'number' ? parsed.scenesExploredTotal : 1,
      streakDays: computedStreak,
      lastActiveDate: lastActive,
      todayDate: t,
      todayActivities: isSameDay && typeof parsed.todayActivities === 'number' ? parsed.todayActivities : 0,
    };
  } catch {
    return emptyRewards(studentId);
  }
}

function saveStudentRewards(state: StudentRewardsState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${state.studentId}`, JSON.stringify(state));
  } catch {
    // Storage quota guard: trim oldest artworks and retry once
    try {
      const trimmed = { ...state, artworks: state.artworks.slice(0, 4) };
      window.localStorage.setItem(`${STORAGE_PREFIX}${state.studentId}`, JSON.stringify(trimmed));
    } catch {
      // ignore if still unavailable
    }
  }
}

function bumpStreakAndToday(state: StudentRewardsState): StudentRewardsState {
  const t = todayKey();
  const y = yesterdayKey();
  const next = {
    ...state,
    todayDate: t,
    todayActivities: (state.todayDate === t ? state.todayActivities : 0) + 1,
  };
  if (state.lastActiveDate === y) {
    next.streakDays = Math.max(1, state.streakDays) + 1;
    next.lastActiveDate = t;
  } else if (state.lastActiveDate !== t) {
    next.streakDays = 1;
    next.lastActiveDate = t;
  }
  return next;
}

function unlockSet(existing: string[], additions: string[]): string[] {
  return Array.from(new Set([...existing, ...additions]));
}

export function getNextStickerHint(state: StudentRewardsState): StickerDef | null {
  const unlocked = new Set(state.unlockedStickers);
  return CLASS1_STICKERS.find((s) => !unlocked.has(s.id)) || null;
}

export function recordGamePlayed(
  studentId: string,
  gameId: string,
  masteredChapters = 0,
): { state: StudentRewardsState; newlyUnlocked: StickerDef[] } {
  let state = bumpStreakAndToday(loadStudentRewards(studentId));
  state.gamesPlayedTotal += 1;

  const toUnlock: string[] = [];
  if (gameId.includes('count') || gameId.includes('addition') || gameId.includes('abacus')) toUnlock.push('stk-count-star');
  if (gameId === 'shape_builder') toUnlock.push('stk-shape-builder');
  if (gameId === 'pattern_seq' || gameId === 'skip_count_hop') toUnlock.push('stk-pattern-pro');
  if (gameId === 'clock_studio' || gameId === 'daily_routine') toUnlock.push('stk-clock-keeper');
  if (gameId === 'coins_studio' || gameId === 'addition_story') toUnlock.push('stk-coin-shopper');
  if (gameId === 'memory_pairs' || gameId === 'listen_tap') toUnlock.push('stk-listen-star');
  if (gameId === 'aksharamala_ml' || gameId === 'ml_word_builder') toUnlock.push('stk-ml-akshara');
  if (gameId === 'arabic_letters' || gameId === 'ar_word_joiner') toUnlock.push('stk-ar-crescent');
  if (gameId === 'colour_mixing') toUnlock.push('stk-rainbow-mixer');
  if (state.gamesPlayedTotal >= 2) toUnlock.push('stk-onam-boat');
  if (state.gamesPlayedTotal >= 3) toUnlock.push('stk-balance-pro');
  if (state.gamesPlayedTotal >= 4) toUnlock.push('stk-ar-lantern');
  if (state.gamesPlayedTotal >= 5) toUnlock.push('stk-word-matcher');
  if (state.gamesPlayedTotal >= 6) toUnlock.push('stk-ar-book');
  if (state.gamesPlayedTotal >= 8) toUnlock.push('stk-rhyme-clapper');
  if (state.gamesPlayedTotal >= 10) toUnlock.push('stk-kalipetti-pro');
  if (state.todayActivities >= 3) toUnlock.push('stk-streak-hero');
  if (state.streakDays >= 3) toUnlock.push('stk-ar-palm');
  if (masteredChapters >= 1) toUnlock.push('stk-ten-bundler');
  if (masteredChapters >= 5) toUnlock.push('stk-reader-crown');

  const before = new Set(state.unlockedStickers);
  state.unlockedStickers = unlockSet(state.unlockedStickers, toUnlock);
  const newlyUnlocked = CLASS1_STICKERS.filter((s) => !before.has(s.id) && state.unlockedStickers.includes(s.id));

  saveStudentRewards(state);
  return { state, newlyUnlocked };
}

export function recordQuizPerfected(
  studentId: string,
  scorePercent: number,
  masteredChapters = 0,
): { state: StudentRewardsState; newlyUnlocked: StickerDef[] } {
  let state = bumpStreakAndToday(loadStudentRewards(studentId));
  const toUnlock: string[] = [];
  if (scorePercent >= 100) toUnlock.push('stk-quiz-ace');
  if (masteredChapters >= 1) toUnlock.push('stk-ten-bundler');
  if (masteredChapters >= 5) toUnlock.push('stk-reader-crown');
  if (state.todayActivities >= 3) toUnlock.push('stk-streak-hero');
  if (state.streakDays >= 3) toUnlock.push('stk-ar-palm');
  const before = new Set(state.unlockedStickers);
  state.unlockedStickers = unlockSet(state.unlockedStickers, toUnlock);
  const newlyUnlocked = CLASS1_STICKERS.filter((s) => !before.has(s.id) && state.unlockedStickers.includes(s.id));
  saveStudentRewards(state);
  return { state, newlyUnlocked };
}

export function recordSceneExplored(studentId: string): StudentRewardsState {
  let state = bumpStreakAndToday(loadStudentRewards(studentId));
  state.scenesExploredTotal += 1;
  const toUnlock: string[] = ['stk-story-listener'];
  if (state.scenesExploredTotal >= 5) toUnlock.push('stk-butterfly');
  if (state.scenesExploredTotal >= 10) toUnlock.push('stk-coconut-tree');
  if (state.todayActivities >= 3) toUnlock.push('stk-streak-hero');
  if (state.streakDays >= 3) toUnlock.push('stk-ar-palm');
  state.unlockedStickers = unlockSet(state.unlockedStickers, toUnlock);
  saveStudentRewards(state);
  return state;
}

export function saveArtworkToGallery(
  studentId: string,
  chapterId: string,
  chapterTitle: string,
  dataUrl: string,
): { state: StudentRewardsState; newlyUnlocked: StickerDef[] } {
  let state = bumpStreakAndToday(loadStudentRewards(studentId));
  const art: SavedArtwork = {
    id: `art-${Date.now()}`,
    chapterId,
    chapterTitle,
    dataUrl,
    createdAt: new Date().toISOString(),
  };
  state.artworks = [art, ...state.artworks].slice(0, 10);
  state.drawingsSavedTotal += 1;

  const toUnlock: string[] = ['stk-tiny-artist', 'stk-kerala-kite'];
  if (state.drawingsSavedTotal >= 2) toUnlock.push('stk-ar-bee');
  if (state.drawingsSavedTotal >= 3) toUnlock.push('stk-peacock-dance');
  if (state.todayActivities >= 3) toUnlock.push('stk-streak-hero');
  if (state.streakDays >= 3) toUnlock.push('stk-ar-palm');

  const before = new Set(state.unlockedStickers);
  state.unlockedStickers = unlockSet(state.unlockedStickers, toUnlock);
  const newlyUnlocked = CLASS1_STICKERS.filter((s) => !before.has(s.id) && state.unlockedStickers.includes(s.id));

  saveStudentRewards(state);
  return { state, newlyUnlocked };
}

export function deleteArtworkFromGallery(studentId: string, artworkId: string): StudentRewardsState {
  const state = loadStudentRewards(studentId);
  state.artworks = state.artworks.filter((a) => a.id !== artworkId);
  saveStudentRewards(state);
  return state;
}
