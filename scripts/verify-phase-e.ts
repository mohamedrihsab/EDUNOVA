import fs from 'node:fs';
import path from 'node:path';
import { CLASS1_CHAPTERS } from '../src/data/class1Canonical';
import {
  getChapterVisualBlueprint,
  type ActivityGameId,
  type ColoringTemplateId,
} from '../src/data/class1Visuals';
import { CLASS1_STICKERS } from '../src/services/class1RewardsStore';

const ALL_23_GAMES: ActivityGameId[] = [
  'count_tenframe',
  'balance_compare',
  'shape_builder',
  'pattern_seq',
  'sort_baskets',
  'order_sequence',
  'shadow_match',
  'memory_match',
  'ict_explorer',
  'left_right_path',
  'phonics_en',
  'aksharamala_ml',
  'arabic_letters',
  'clock_studio',
  'coins_studio',
  'chart_bars',
  'addition_story',
  'abacus_tens',
  'colour_mixing',
  'daily_routine',
  'syllable_rhyme',
  'ml_word_builder',
  'ar_word_joiner',
  'memory_pairs',
  'skip_count_hop',
  'listen_tap',
];

const ALL_22_TEMPLATES: ColoringTemplateId[] = [
  'house',
  'butterfly',
  'fish',
  'kite',
  'flower',
  'boat',
  'robot',
  'mango',
  'balloon',
  'cat',
  'sun_cloud',
  'bus',
  'apple_tree',
  'umbrella',
  'cupcake',
  'star_moon',
  'elephant',
  'coconut_tree',
  'peacock',
  'train',
  'lantern',
  'clock',
];

const REQUIRED_SCENES = [
  'walk_trail',
  'spring_garden',
  'shelf_order',
  'family_home',
  'dog_park',
  'gazelle_meadow',
  'school_march',
  'nest_tree',
  'toy_shop',
  'blue_shoes',
  'jungle_ride',
];

const failures: string[] = [];
const assert = (cond: boolean, msg: string) => {
  if (!cond) failures.push(msg);
};

// 1. Verify 28 unique stickers across all 5 categories
assert(CLASS1_STICKERS.length === 28, `Expected 28 stickers, found ${CLASS1_STICKERS.length}`);
const stickerIds = new Set(CLASS1_STICKERS.map((s) => s.id));
assert(stickerIds.size === 28, `Expected 28 unique sticker IDs, found ${stickerIds.size}`);
for (const cat of ['math', 'language', 'kerala', 'arabic', 'creator'] as const) {
  const count = CLASS1_STICKERS.filter((s) => s.category === cat).length;
  assert(count >= 4, `Expected >= 4 stickers in category "${cat}", found ${count}`);
}

// 2. Verify all 101 chapters have >= 4 tailored games, valid coloring template, and safe language pairing
let chaptersUnder4 = 0;
let invalidTemplates = 0;
let badLanguagePhonics = 0;
const usedTemplates = new Set<string>();
const usedGames = new Set<string>();

for (const ch of CLASS1_CHAPTERS) {
  const bp = getChapterVisualBlueprint(ch);
  if (bp.recommendedMiniGames.length < 4) chaptersUnder4++;
  if (!ALL_22_TEMPLATES.includes(bp.coloringTemplate)) invalidTemplates++;
  usedTemplates.add(bp.coloringTemplate);
  bp.recommendedMiniGames.forEach((g) => usedGames.add(g));
  if ((ch.languageCode === 'ml-IN' || ch.languageCode === 'ar-SA') && bp.recommendedMiniGames.includes('phonics_en')) {
    badLanguagePhonics++;
  }
}

assert(CLASS1_CHAPTERS.length === 101, `Expected 101 chapters, found ${CLASS1_CHAPTERS.length}`);
assert(chaptersUnder4 === 0, `${chaptersUnder4} chapters have fewer than 4 recommended mini-games`);
assert(invalidTemplates === 0, `${invalidTemplates} chapters reference an invalid coloring template`);
assert(badLanguagePhonics === 0, `${badLanguagePhonics} Malayalam/Arabic chapters include phonics_en`);

// 3. Verify ActivityDeck wires all 23 games
const deckSrc = fs.readFileSync(path.resolve('src/components/class1/Class1ActivityDeck.tsx'), 'utf8');
for (const g of ALL_23_GAMES) {
  assert(deckSrc.includes(g), `Class1ActivityDeck.tsx missing game wiring for "${g}"`);
}
assert(deckSrc.includes('Games Arcade'), 'Class1ActivityDeck.tsx missing All Games Arcade toggle');

// 4. Verify GuidedDrawingCanvas handles all 22 templates + Undo/Redo + Magic brush + 4 paper styles + Save to Gallery
const canvasSrc = fs.readFileSync(path.resolve('src/components/class1/GuidedDrawingCanvas.tsx'), 'utf8');
for (const tpl of ALL_22_TEMPLATES) {
  assert(canvasSrc.includes(`'${tpl}'`), `GuidedDrawingCanvas.tsx missing template "${tpl}"`);
}
for (const paper of ['blank', 'ruled', 'fourline', 'grid']) {
  assert(canvasSrc.includes(`'${paper}'`), `GuidedDrawingCanvas.tsx missing paper style "${paper}"`);
}
assert(canvasSrc.includes('onSaveToGallery'), 'GuidedDrawingCanvas.tsx missing onSaveToGallery prop');
assert(canvasSrc.includes('handleUndo') || canvasSrc.includes('undo'), 'GuidedDrawingCanvas.tsx missing Undo stack');
assert(canvasSrc.includes('handleRedo') || canvasSrc.includes('redo'), 'GuidedDrawingCanvas.tsx missing Redo stack');
assert(canvasSrc.includes('rainbow') || canvasSrc.includes('magic'), 'GuidedDrawingCanvas.tsx missing Magic Rainbow brush');

// 5. Verify ChapterSceneIllustration has dedicated scenes for all 11 previously grouped keys + Find It + SVG vocab icons
const sceneSrc = fs.readFileSync(path.resolve('src/components/class1/ChapterSceneIllustration.tsx'), 'utf8');
for (const sk of REQUIRED_SCENES) {
  assert(sceneSrc.includes(`case '${sk}':`), `ChapterSceneIllustration.tsx missing dedicated case '${sk}'`);
}
assert(sceneSrc.includes('Find It:'), 'ChapterSceneIllustration.tsx missing Find It challenge bar');
assert(sceneSrc.includes('renderMiniVocabSvg'), 'ChapterSceneIllustration.tsx missing SVG vocab emblem icons');

// 6. Verify Class1ChapterPlayer wires Parent Guide, rewards, gallery save, Quiz Focus Mode, and Sticker Book
const playerSrc = fs.readFileSync(path.resolve('src/components/class1/Class1ChapterPlayer.tsx'), 'utf8');
assert(playerSrc.includes('Class1ParentGuideCard'), 'Class1ChapterPlayer.tsx missing Class1ParentGuideCard');
assert(playerSrc.includes('saveArtworkToGallery'), 'Class1ChapterPlayer.tsx missing saveArtworkToGallery');
assert(playerSrc.includes('recordGamePlayed'), 'Class1ChapterPlayer.tsx missing recordGamePlayed');
assert(playerSrc.includes('onOpenStickerBook'), 'Class1ChapterPlayer.tsx missing onOpenStickerBook');
assert(playerSrc.includes('One at a Time'), 'Class1ChapterPlayer.tsx missing Quiz Focus Mode toggle');
assert(playerSrc.includes('recordQuizPerfected'), 'Class1ChapterPlayer.tsx missing recordQuizPerfected');
assert(playerSrc.includes('Mastery Trophy'), 'Class1ChapterPlayer.tsx missing upgraded Mastery Trophy card');

// 7. Verify Class1JourneyView wires Sticker Drawer, next-sticker hint, search/filter, SVG rings, and Continue spotlight
const journeySrc = fs.readFileSync(path.resolve('src/components/class1/Class1JourneyView.tsx'), 'utf8');
assert(journeySrc.includes('Class1StickerAndAwardsDrawer'), 'Class1JourneyView.tsx missing Class1StickerAndAwardsDrawer');
assert(journeySrc.includes('getNextStickerHint'), 'Class1JourneyView.tsx missing getNextStickerHint');
assert(journeySrc.includes('SubjectProgressRing'), 'Class1JourneyView.tsx missing SubjectProgressRing');
assert(journeySrc.includes('Continue Where You Left Off'), 'Class1JourneyView.tsx missing Continue Learning spotlight');
assert(journeySrc.includes('searchQuery'), 'Class1JourneyView.tsx missing chapter search bar');
assert(journeySrc.includes('statusFilter'), 'Class1JourneyView.tsx missing status filter pills');

const drawerSrc = fs.readFileSync(path.resolve('src/components/class1/Class1StickerAndAwardsDrawer.tsx'), 'utf8');
assert(drawerSrc.includes('Certificate'), 'Class1StickerAndAwardsDrawer.tsx missing Certificate tab');

// 8. Verify single-engine speech synthesis compliance (zero ad-hoc calls outside audioGuideService.ts)
const class1Dir = path.resolve('src/components/class1');
for (const file of fs.readdirSync(class1Dir)) {
  if (!file.endsWith('.tsx') && !file.endsWith('.ts')) continue;
  const content = fs.readFileSync(path.join(class1Dir, file), 'utf8');
  assert(!content.includes('window.speechSynthesis'), `${file} directly calls window.speechSynthesis`);
  assert(!content.includes('new SpeechSynthesisUtterance'), `${file} directly constructs SpeechSynthesisUtterance`);
}

if (failures.length > 0) {
  console.error('PHASE_E_FAILED:');
  for (const f of failures) console.error(' -', f);
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      status: 'PHASE_E_PASSED',
      chaptersChecked: CLASS1_CHAPTERS.length,
      stickers: CLASS1_STICKERS.length,
      gamesWiredInDeck: ALL_23_GAMES.length,
      uniqueGamesUsedInBlueprints: usedGames.size,
      coloringTemplates: ALL_22_TEMPLATES.length,
      uniqueTemplatesUsedInBlueprints: usedTemplates.size,
      dedicatedNewScenesChecked: REQUIRED_SCENES.length,
    },
    null,
    2,
  ),
);
