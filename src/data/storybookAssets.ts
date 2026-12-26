import mascotPipOwl from '../assets/images/mascot_pip_owl_1798265525914.jpg';
import storybookWorldBanner from '../assets/images/storybook_world_banner_1798265526364.jpg';
import worldMathMango from '../assets/images/world_math_mango_1798265544537.jpg';
import worldEnglishTreehouse from '../assets/images/world_english_treehouse_1798265526221.jpg';
import worldMalayalamLagoon from '../assets/images/world_malayalam_lagoon_1798265579794.jpg';
import worldArabicCourtyard from '../assets/images/world_arabic_courtyard_1798265579480.jpg';
import worldIctRobot from '../assets/images/world_ict_robot_1798265577743.jpg';
import worldEvsHills from '../assets/images/world_evs_hills_1798265580747.jpg';
import teacherAnanyaPortrait from '../assets/images/teacher_portrait_ananya_1797839387846.jpg';
import kgSunnyPlayroom from '../assets/images/kg_sunny_playroom_1798306054035.jpg';
import kgEnglishAbc from '../assets/images/kg_english_abc_1798305971277.jpg';
import kgMalayalamKerala from '../assets/images/kg_malayalam_kerala_1798305973213.jpg';
import kgMathsToys from '../assets/images/kg_maths_toys_1798305971667.jpg';
import kgFunCorner from '../assets/images/kg_fun_corner_1798305972142.jpg';

export const KG_ASSETS = {
  sunnyPlayroom: kgSunnyPlayroom,
  englishAbc: kgEnglishAbc,
  malayalamKerala: kgMalayalamKerala,
  mathsToys: kgMathsToys,
  funCorner: kgFunCorner,
} as const;

export const STORYBOOK_ASSETS = {
  mascotPipOwl,
  storybookWorldBanner,
  worldMathMango,
  worldEnglishTreehouse,
  worldMalayalamLagoon,
  worldArabicCourtyard,
  worldIctRobot,
  worldEvsHills,
  teacherAnanyaPortrait,
} as const;

export function getSubjectWorldImage(subjectIdOrName: string): string {
  const key = subjectIdOrName.toLowerCase();
  if (key.includes('math')) return STORYBOOK_ASSETS.worldMathMango;
  if (key.includes('eng')) return STORYBOOK_ASSETS.worldEnglishTreehouse;
  if (key.includes('mal')) return STORYBOOK_ASSETS.worldMalayalamLagoon;
  if (key.includes('arab')) return STORYBOOK_ASSETS.worldArabicCourtyard;
  if (key.includes('ict') || key.includes('comp')) return STORYBOOK_ASSETS.worldIctRobot;
  if (key.includes('hin')) return STORYBOOK_ASSETS.worldArabicCourtyard;
  if (key.includes('sci') || key.includes('evs') || key.includes('soc')) {
    return STORYBOOK_ASSETS.worldEvsHills;
  }
  return STORYBOOK_ASSETS.storybookWorldBanner;
}

export function getSubjectWorldStyle(subjectIdOrName: string): {
  kidName: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  shadowClass: string;
} {
  const key = subjectIdOrName.toLowerCase();
  if (key.includes('math')) {
    return {
      kidName: 'Mango Math',
      accentBg: 'bg-amber-100 dark:bg-amber-950/60',
      accentText: 'text-amber-900 dark:text-amber-200',
      accentBorder: 'border-amber-300 dark:border-amber-800',
      shadowClass: 'shadow-[0_4px_0_#FCD34D] dark:shadow-[0_4px_0_#78350F]',
    };
  }
  if (key.includes('eng')) {
    return {
      kidName: 'Story Treehouse',
      accentBg: 'bg-emerald-100 dark:bg-emerald-950/60',
      accentText: 'text-emerald-900 dark:text-emerald-200',
      accentBorder: 'border-emerald-300 dark:border-emerald-800',
      shadowClass: 'shadow-[0_4px_0_#6EE7B7] dark:shadow-[0_4px_0_#065F46]',
    };
  }
  if (key.includes('mal')) {
    return {
      kidName: 'Boat Lagoon',
      accentBg: 'bg-teal-100 dark:bg-teal-950/60',
      accentText: 'text-teal-900 dark:text-teal-200',
      accentBorder: 'border-teal-300 dark:border-teal-800',
      shadowClass: 'shadow-[0_4px_0_#5EEAD4] dark:shadow-[0_4px_0_#115E59]',
    };
  }
  if (key.includes('arab')) {
    return {
      kidName: 'Lantern Courtyard',
      accentBg: 'bg-violet-100 dark:bg-violet-950/60',
      accentText: 'text-violet-900 dark:text-violet-200',
      accentBorder: 'border-violet-300 dark:border-violet-800',
      shadowClass: 'shadow-[0_4px_0_#C4B5FD] dark:shadow-[0_4px_0_#5B21B6]',
    };
  }
  if (key.includes('ict') || key.includes('comp')) {
    return {
      kidName: 'Robot Garden',
      accentBg: 'bg-orange-100 dark:bg-orange-950/60',
      accentText: 'text-orange-900 dark:text-orange-200',
      accentBorder: 'border-orange-300 dark:border-orange-800',
      shadowClass: 'shadow-[0_4px_0_#FDBA74] dark:shadow-[0_4px_0_#9A3412]',
    };
  }
  if (key.includes('hin')) {
    return {
      kidName: 'Hindi Corner',
      accentBg: 'bg-fuchsia-100 dark:bg-fuchsia-950/60',
      accentText: 'text-fuchsia-900 dark:text-fuchsia-200',
      accentBorder: 'border-fuchsia-300 dark:border-fuchsia-800',
      shadowClass: 'shadow-[0_4px_0_#F0ABFC] dark:shadow-[0_4px_0_#86198F]',
    };
  }
  return {
    kidName: 'Wonder Meadow',
    accentBg: 'bg-rose-100 dark:bg-rose-950/60',
    accentText: 'text-rose-900 dark:text-rose-200',
    accentBorder: 'border-rose-300 dark:border-rose-800',
    shadowClass: 'shadow-[0_4px_0_#FDA4AF] dark:shadow-[0_4px_0_#9F1239]',
  };
}
