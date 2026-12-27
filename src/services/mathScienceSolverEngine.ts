/**
 * Pure Client-Side Step-by-Step Math & Science Solver Engine (Zero API Calls, Bilingual EN + മലയാളം)
 *
 * Solves and visually explains:
 *   1. Fractions (+, −, ×, ÷) with exact GCD/LCM simplification & fraction-bar models
 *   2. LCM, GCD (HCF) & Prime Factorization tree
 *   3. Ratios & Percentages
 *   4. Linear Equations of the form ax + b = c
 *   5. Geometry: Rectangle / Triangle / Circle Area & Perimeter
 *   6. Metric Unit Conversions (Length, Mass, Volume, Temperature)
 */

export interface SolverStep {
  stepNumber: number;
  titleEn: string;
  titleMl: string;
  expression: string;
  noteEn: string;
  noteMl: string;
}

export interface FractionVisual {
  label: string;
  numerator: number;
  denominator: number;
  color: 'indigo' | 'emerald' | 'amber';
}

export interface SolverResult {
  ok: boolean;
  error?: string;
  category: 'fractions' | 'lcm_gcd' | 'linear_eq' | 'percentage' | 'geometry' | 'units';
  finalAnswer: string;
  finalLatex: string;
  spokenEn: string;
  spokenMl: string;
  steps: SolverStep[];
  fractionBars?: FractionVisual[];
  factors?: { n: number; primes: number[] }[];
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

export function lcm(a: number, b: number): number {
  const x = Math.abs(Math.round(a));
  const y = Math.abs(Math.round(b));
  if (x === 0 || y === 0) return 0;
  return (x / gcd(x, y)) * y;
}

export function primeFactors(n: number): number[] {
  let num = Math.abs(Math.round(n));
  if (num < 2) return [num];
  const factors: number[] = [];
  let d = 2;
  while (d * d <= num) {
    while (num % d === 0) {
      factors.push(d);
      num = Math.floor(num / d);
    }
    d += d === 2 ? 1 : 2;
  }
  if (num > 1) factors.push(num);
  return factors;
}

function fmtFrac(n: number, d: number): string {
  if (d === 1) return String(n);
  return `${n}/${d}`;
}

export function solveFractionOp(
  n1: number,
  d1: number,
  op: '+' | '-' | '*' | '/',
  n2: number,
  d2: number,
): SolverResult {
  if (!Number.isFinite(n1) || !Number.isFinite(d1) || !Number.isFinite(n2) || !Number.isFinite(d2)) {
    return { ok: false, error: 'Please enter valid whole numbers.', category: 'fractions', finalAnswer: '', finalLatex: '', spokenEn: '', spokenMl: '', steps: [] };
  }
  if (d1 === 0 || d2 === 0 || (op === '/' && n2 === 0)) {
    return { ok: false, error: 'Denominator (or divisor) cannot be zero!', category: 'fractions', finalAnswer: '', finalLatex: '', spokenEn: '', spokenMl: '', steps: [] };
  }

  const steps: SolverStep[] = [];
  let resN = 0;
  let resD = 1;

  if (op === '+' || op === '-') {
    const commonD = lcm(d1, d2);
    const m1 = commonD / Math.abs(d1);
    const m2 = commonD / Math.abs(d2);
    const sN1 = n1 * (d1 < 0 ? -1 : 1) * m1;
    const sN2 = n2 * (d2 < 0 ? -1 : 1) * m2;
    resN = op === '+' ? sN1 + sN2 : sN1 - sN2;
    resD = commonD;
    const sym = op === '+' ? '+' : '−';

    steps.push({
      stepNumber: 1,
      titleEn: 'Find the common denominator (LCM)',
      titleMl: 'പൊതു ഛേദം (LCM) കണ്ടെത്തുക',
      expression: `LCM(${Math.abs(d1)}, ${Math.abs(d2)}) = ${commonD}`,
      noteEn: 'To add or subtract fractions, both bottom numbers must match.',
      noteMl: 'ഭിന്നസംഖ്യകൾ കൂട്ടാനോ കുറയ്ക്കാനോ രണ്ട് ഛേദങ്ങളും തുല്യമായിരിക്കണം.',
    });
    steps.push({
      stepNumber: 2,
      titleEn: 'Convert to equivalent fractions',
      titleMl: 'തുല്യ ഭിന്നസംഖ്യകളാക്കുക',
      expression: `${n1}/${d1} = ${sN1}/${commonD},   ${n2}/${d2} = ${sN2}/${commonD}`,
      noteEn: `Multiply top and bottom by ${m1} and ${m2}.`,
      noteMl: `അംശവും ഛേദവും യഥാക്രമം ${m1}, ${m2} എന്നിവ കൊണ്ട് ഗുണിക്കുക.`,
    });
    steps.push({
      stepNumber: 3,
      titleEn: op === '+' ? 'Add the numerators' : 'Subtract the numerators',
      titleMl: op === '+' ? 'അംശങ്ങൾ കൂട്ടുക' : 'അംശങ്ങൾ കുറയ്ക്കുക',
      expression: `(${sN1} ${sym} ${sN2}) / ${commonD} = ${resN}/${resD}`,
      noteEn: 'Keep the common denominator the same.',
      noteMl: 'പൊതു ഛേദം മാറ്റാതെ നിലനിർത്തുക.',
    });
  } else if (op === '*') {
    resN = n1 * n2;
    resD = d1 * d2;
    steps.push({
      stepNumber: 1,
      titleEn: 'Multiply numerators and denominators',
      titleMl: 'അംശങ്ങളും ഛേദങ്ങളും ഗുണിക്കുക',
      expression: `(${n1} × ${n2}) / (${d1} × ${d2}) = ${resN}/${resD}`,
      noteEn: 'Top × Top over Bottom × Bottom.',
      noteMl: 'മുകളിലെ സംഖ്യകൾ തമ്മിലും താഴത്തെ സംഖ്യകൾ തമ്മിലും ഗുണിക്കുക.',
    });
  } else {
    resN = n1 * d2;
    resD = d1 * n2;
    steps.push({
      stepNumber: 1,
      titleEn: 'Flip the second fraction (Reciprocal)',
      titleMl: 'രണ്ടാമത്തെ ഭിന്നസംഖ്യ തിരിക്കുക (വിപരീതം)',
      expression: `${n1}/${d1} ÷ ${n2}/${d2} = ${n1}/${d1} × ${d2}/${n2}`,
      noteEn: 'Dividing by a fraction is the same as multiplying by its reciprocal.',
      noteMl: 'ഭിന്നസംഖ്യ കൊണ്ട് ഹരിക്കാൻ അതിന്റെ വിപരീതം കൊണ്ട് ഗുണിച്ചാൽ മതി.',
    });
    steps.push({
      stepNumber: 2,
      titleEn: 'Multiply straight across',
      titleMl: 'നേരെ ഗുണിക്കുക',
      expression: `(${n1} × ${d2}) / (${d1} × ${n2}) = ${resN}/${resD}`,
      noteEn: 'Multiply the top pair and the bottom pair.',
      noteMl: 'അംശങ്ങൾ തമ്മിലും ഛേദങ്ങൾ തമ്മിലും ഗുണിക്കുക.',
    });
  }

  if (resD < 0) {
    resN = -resN;
    resD = -resD;
  }
  const g = gcd(resN, resD);
  const simN = resN / g;
  const simD = resD / g;
  steps.push({
    stepNumber: steps.length + 1,
    titleEn: 'Simplify to lowest terms',
    titleMl: 'ലഘുരൂപത്തിലാക്കുക',
    expression: g > 1 ? `(${resN} ÷ ${g}) / (${resD} ÷ ${g}) = ${fmtFrac(simN, simD)}` : `${fmtFrac(simN, simD)} (already simplest)`,
    noteEn: g > 1 ? `Both numbers divide cleanly by GCD ${g}.` : 'GCD is 1, so it cannot be simplified further.',
    noteMl: g > 1 ? `രണ്ട് സംഖ്യകളെയും ${g} കൊണ്ട് ഹരിക്കാം.` : 'ഇത് ഇതിനകം തന്നെ ഏറ്റവും ലളിതമായ രൂപമാണ്.',
  });

  const finalAnswer = fmtFrac(simN, simD);
  const opWordEn = op === '+' ? 'plus' : op === '-' ? 'minus' : op === '*' ? 'times' : 'divided by';
  const decimal = (simN / simD).toFixed(3).replace(/\.?0+$/, '');

  const fractionBars: FractionVisual[] = [];
  if (Math.abs(d1) <= 16 && n1 >= 0 && n1 <= Math.abs(d1) * 2) {
    fractionBars.push({ label: `${n1}/${Math.abs(d1)}`, numerator: n1, denominator: Math.abs(d1), color: 'indigo' });
  }
  if (Math.abs(d2) <= 16 && n2 >= 0 && n2 <= Math.abs(d2) * 2) {
    fractionBars.push({ label: `${n2}/${Math.abs(d2)}`, numerator: n2, denominator: Math.abs(d2), color: 'amber' });
  }
  if (simD <= 16 && simN >= 0 && simN <= simD * 2) {
    fractionBars.push({ label: finalAnswer, numerator: simN, denominator: simD, color: 'emerald' });
  }

  return {
    ok: true,
    category: 'fractions',
    finalAnswer: `${finalAnswer} (≈ ${decimal})`,
    finalLatex: simD === 1 ? `${simN}` : `\\frac{${simN}}{${simD}}`,
    spokenEn: `${n1} over ${d1} ${opWordEn} ${n2} over ${d2} equals ${simD === 1 ? simN : `${simN} over ${simD}`}.`,
    spokenMl: `ഉത്തരം ${simD === 1 ? simN : `${simD} ൽ ${simN}`} ആണ്.`,
    steps,
    fractionBars,
  };
}

export function solveLcmGcd(a: number, b: number): SolverResult {
  const x = Math.abs(Math.round(a));
  const y = Math.abs(Math.round(b));
  if (x < 1 || y < 1 || x > 10000 || y > 10000) {
    return { ok: false, error: 'Enter positive whole numbers between 1 and 10,000.', category: 'lcm_gcd', finalAnswer: '', finalLatex: '', spokenEn: '', spokenMl: '', steps: [] };
  }
  const pfA = primeFactors(x);
  const pfB = primeFactors(y);
  const g = gcd(x, y);
  const l = lcm(x, y);

  return {
    ok: true,
    category: 'lcm_gcd',
    finalAnswer: `GCD = ${g},   LCM = ${l}`,
    finalLatex: `\\gcd(${x},${y}) = ${g}, \\quad \\mathrm{lcm}(${x},${y}) = ${l}`,
    spokenEn: `For ${x} and ${y}, the greatest common divisor is ${g} and the least common multiple is ${l}.`,
    spokenMl: `${x} ഉം ${y} ഉം സംഖ്യകളുടെ ഉസാഘ (GCD) ${g} ഉം ലസാഗു (LCM) ${l} ഉം ആണ്.`,
    factors: [
      { n: x, primes: pfA },
      { n: y, primes: pfB },
    ],
    steps: [
      {
        stepNumber: 1,
        titleEn: 'Prime factorization',
        titleMl: 'അഭാജ്യ ഘടകക്രിയ',
        expression: `${x} = ${pfA.join(' × ')}   |   ${y} = ${pfB.join(' × ')}`,
        noteEn: 'Break each number down into prime building blocks.',
        noteMl: 'ഓരോ സംഖ്യയെയും അഭാജ്യ സംഖ്യകളുടെ ഗുണനഫലമായി എഴുതുക.',
      },
      {
        stepNumber: 2,
        titleEn: 'Greatest Common Divisor (GCD / HCF)',
        titleMl: 'ഉത്തമ സാധാരണ ഘടകം (GCD / HCF)',
        expression: `GCD(${x}, ${y}) = ${g}`,
        noteEn: 'Multiply the common prime factors shared by both numbers.',
        noteMl: 'രണ്ടിലും പൊതുവായുള്ള അഭാജ്യ ഘടകങ്ങൾ ഗുണിക്കുക.',
      },
      {
        stepNumber: 3,
        titleEn: 'Least Common Multiple (LCM)',
        titleMl: 'ലഘുതമ സാധാരണ ഗുണിതം (LCM)',
        expression: `(${x} × ${y}) ÷ ${g} = ${l}`,
        noteEn: 'Use the exact identity: LCM × GCD = A × B.',
        noteMl: 'സൂത്രവാക്യം: LCM × GCD = ആദ്യ സംഖ്യ × രണ്ടാം സംഖ്യ.',
      },
    ],
  };
}

export function solveLinearEquation(a: number, b: number, c: number): SolverResult {
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c) || a === 0) {
    return { ok: false, error: 'Coefficient "a" cannot be zero.', category: 'linear_eq', finalAnswer: '', finalLatex: '', spokenEn: '', spokenMl: '', steps: [] };
  }
  const rhs = c - b;
  const xVal = rhs / a;
  const xClean = Number.isInteger(xVal) ? String(xVal) : xVal.toFixed(3).replace(/\.?0+$/, '');
  const sign = b >= 0 ? '+' : '−';

  return {
    ok: true,
    category: 'linear_eq',
    finalAnswer: `x = ${xClean}`,
    finalLatex: `x = ${xClean}`,
    spokenEn: `Solving ${a} x ${b >= 0 ? 'plus' : 'minus'} ${Math.abs(b)} equals ${c}, we get x equals ${xClean}.`,
    spokenMl: `സമവാക്യം പരിഹരിക്കുമ്പോൾ x = ${xClean} എന്ന് ലഭിക്കുന്നു.`,
    steps: [
      {
        stepNumber: 1,
        titleEn: 'Start with the equation',
        titleMl: 'സമവാക്യം എഴുതുക',
        expression: `${a}x ${sign} ${Math.abs(b)} = ${c}`,
        noteEn: 'Our goal is to isolate x alone on the left side.',
        noteMl: 'ഇടതുവശത്ത് x നെ മാത്രം നിർത്തുകയാണ് ലക്ഷ്യം.',
      },
      {
        stepNumber: 2,
        titleEn: b >= 0 ? `Subtract ${b} from both sides` : `Add ${Math.abs(b)} to both sides`,
        titleMl: b >= 0 ? `ഇരുവശത്തുനിന്നും ${b} കുറയ്ക്കുക` : `ഇരുവശത്തും ${Math.abs(b)} കൂട്ടുക`,
        expression: `${a}x = ${c} ${b >= 0 ? '−' : '+'} ${Math.abs(b)} = ${rhs}`,
        noteEn: 'Keep the equation balanced by doing the same step on both sides.',
        noteMl: 'സമതുലിതാവസ്ഥ നിലനിർത്താൻ ഇരുവശത്തും ഒരേ ക്രിയ ചെയ്യുക.',
      },
      {
        stepNumber: 3,
        titleEn: `Divide both sides by ${a}`,
        titleMl: `ഇരുവശവും ${a} കൊണ്ട് ഹരിക്കുക`,
        expression: `x = ${rhs} ÷ ${a} = ${xClean}`,
        noteEn: `Check: ${a}(${xClean}) ${sign} ${Math.abs(b)} = ${c}.`,
        noteMl: `പരിശോധന: ${a} × ${xClean} ${sign} ${Math.abs(b)} = ${c}.`,
      },
    ],
  };
}

export function solvePercentage(partOrPercent: number, whole: number, mode: 'pct_of' | 'what_pct'): SolverResult {
  if (!Number.isFinite(partOrPercent) || !Number.isFinite(whole) || (mode === 'what_pct' && whole === 0)) {
    return { ok: false, error: 'Enter valid numbers (total cannot be zero).', category: 'percentage', finalAnswer: '', finalLatex: '', spokenEn: '', spokenMl: '', steps: [] };
  }
  if (mode === 'pct_of') {
    const val = (partOrPercent / 100) * whole;
    const clean = val.toFixed(3).replace(/\.?0+$/, '');
    return {
      ok: true,
      category: 'percentage',
      finalAnswer: clean,
      finalLatex: `${partOrPercent}\\% \\times ${whole} = ${clean}`,
      spokenEn: `${partOrPercent} percent of ${whole} is ${clean}.`,
      spokenMl: `${whole} ന്റെ ${partOrPercent} ശതമാനം ${clean} ആണ്.`,
      steps: [
        {
          stepNumber: 1,
          titleEn: 'Convert percent to fraction over 100',
          titleMl: 'ശതമാനത്തെ ഭിന്നസംഖ്യയാക്കുക',
          expression: `${partOrPercent}% = ${partOrPercent} / 100`,
          noteEn: 'Percent literally means "out of 100".',
          noteMl: 'ശതമാനം എന്നതിന്റെ അർത്ഥം നൂറിൽ എത്ര എന്നതാണ്.',
        },
        {
          stepNumber: 2,
          titleEn: 'Multiply by the total',
          titleMl: 'ആകെ സംഖ്യ കൊണ്ട് ഗുണിക്കുക',
          expression: `(${partOrPercent} / 100) × ${whole} = ${clean}`,
          noteEn: 'You can also divide total by 100 first, then multiply.',
          noteMl: 'ആദ്യം 100 കൊണ്ട് ഹരിച്ച ശേഷം ഗുണിക്കാനും എളുപ്പമാണ്.',
        },
      ],
    };
  }
  const pct = (partOrPercent / whole) * 100;
  const clean = pct.toFixed(2).replace(/\.?0+$/, '');
  return {
    ok: true,
    category: 'percentage',
    finalAnswer: `${clean}%`,
    finalLatex: `\\frac{${partOrPercent}}{${whole}} \\times 100\\% = ${clean}\\%`,
    spokenEn: `${partOrPercent} out of ${whole} is ${clean} percent.`,
    spokenMl: `${whole} ൽ ${partOrPercent} എന്നത് ${clean} ശതമാനം ആണ്.`,
    steps: [
      {
        stepNumber: 1,
        titleEn: 'Write as a fraction (part ÷ total)',
        titleMl: 'ഭിന്നസംഖ്യയായി എഴുതുക',
        expression: `${partOrPercent} / ${whole} = ${(partOrPercent / whole).toFixed(4)}`,
        noteEn: 'Always put the part on top and the whole on the bottom.',
        noteMl: 'ഭാഗം മുകളിലും ആകെ താഴെയുമായി എഴുതുക.',
      },
      {
        stepNumber: 2,
        titleEn: 'Multiply by 100 to get percentage',
        titleMl: '100 കൊണ്ട് ഗുണിച്ച് ശതമാനം കാണുക',
        expression: `${(partOrPercent / whole).toFixed(4)} × 100 = ${clean}%`,
        noteEn: 'Shifting the decimal two places right multiplies by 100.',
        noteMl: 'ദശാംശബിന്ദു രണ്ട് സ്ഥാനം വലത്തോട്ട് മാറ്റുക.',
      },
    ],
  };
}

export function solveGeometry(shape: 'rectangle' | 'triangle' | 'circle', a: number, b: number): SolverResult {
  if (a <= 0 || (shape !== 'circle' && b <= 0)) {
    return { ok: false, error: 'Lengths must be positive numbers.', category: 'geometry', finalAnswer: '', finalLatex: '', spokenEn: '', spokenMl: '', steps: [] };
  }
  if (shape === 'rectangle') {
    const area = a * b;
    const perim = 2 * (a + b);
    return {
      ok: true,
      category: 'geometry',
      finalAnswer: `Area = ${area},   Perimeter = ${perim}`,
      finalLatex: `A = ${a} \\times ${b} = ${area}, \\quad P = 2(${a}+${b}) = ${perim}`,
      spokenEn: `A rectangle of ${a} by ${b} has area ${area} and perimeter ${perim}.`,
      spokenMl: `${a}, ${b} വശങ്ങളുള്ള ചതുരത്തിന്റെ വിസ്തീർണ്ണം ${area} ഉം ചുറ്റളവ് ${perim} ഉം ആണ്.`,
      steps: [
        { stepNumber: 1, titleEn: 'Area = length × breadth', titleMl: 'വിസ്തീർണ്ണം = നീളം × വീതി', expression: `${a} × ${b} = ${area} sq units`, noteEn: 'Counts all unit squares inside.', noteMl: 'അകത്തുള്ള ആകെ സമചതുരങ്ങൾ.' },
        { stepNumber: 2, titleEn: 'Perimeter = 2 × (length + breadth)', titleMl: 'ചുറ്റളവ് = 2 × (നീളം + വീതി)', expression: `2 × (${a} + ${b}) = ${perim} units`, noteEn: 'Total distance around all four sides.', noteMl: 'നാല് വശങ്ങളുടെയും ആകെ നീളം.' },
      ],
    };
  }
  if (shape === 'triangle') {
    const area = 0.5 * a * b;
    return {
      ok: true,
      category: 'geometry',
      finalAnswer: `Area = ${area.toFixed(2).replace(/\.?0+$/, '')} sq units`,
      finalLatex: `A = \\frac{1}{2} \\times ${a} \\times ${b} = ${area.toFixed(2).replace(/\.?0+$/, '')}`,
      spokenEn: `A triangle with base ${a} and height ${b} has area ${area}.`,
      spokenMl: `പാദം ${a} ഉം ഉയരം ${b} ഉം ഉള്ള ത്രികോണത്തിന്റെ വിസ്തീർണ്ണം ${area} ആണ്.`,
      steps: [
        { stepNumber: 1, titleEn: 'Triangle is half of a rectangle', titleMl: 'ത്രികോണം ചതുരത്തിന്റെ പകുതിയാണ്', expression: `Area = ½ × base × height`, noteEn: 'Every triangle fits as half of its bounding parallelogram.', noteMl: 'ഓരോ ത്രികോണവും അതിന്റെ ചതുരത്തിന്റെ പകുതിയാണ്.' },
        { stepNumber: 2, titleEn: 'Substitute values', titleMl: 'മൂല്യങ്ങൾ നൽകുക', expression: `0.5 × ${a} × ${b} = ${area} sq units`, noteEn: 'Multiply base and height, then divide by 2.', noteMl: 'പാദവും ഉയരവും ഗുണിച്ച് 2 കൊണ്ട് ഹരിക്കുക.' },
      ],
    };
  }
  const area = Math.PI * a * a;
  const circ = 2 * Math.PI * a;
  return {
    ok: true,
    category: 'geometry',
    finalAnswer: `Area = ${area.toFixed(2)},   Circumference = ${circ.toFixed(2)}`,
    finalLatex: `A = \\pi r^2 \\approx ${area.toFixed(2)}, \\quad C = 2\\pi r \\approx ${circ.toFixed(2)}`,
    spokenEn: `A circle with radius ${a} has area ${area.toFixed(2)} and circumference ${circ.toFixed(2)}.`,
    spokenMl: `ആരം ${a} ഉള്ള വൃത്തത്തിന്റെ വിസ്തീർണ്ണം ${area.toFixed(2)} ഉം ചുറ്റളവ് ${circ.toFixed(2)} ഉം ആണ്.`,
    steps: [
      { stepNumber: 1, titleEn: 'Area = π × r²', titleMl: 'വിസ്തീർണ്ണം = π × r²', expression: `3.1416 × ${a} × ${a} ≈ ${area.toFixed(2)} sq units`, noteEn: 'Square the radius first, then multiply by π (≈ 3.1416).', noteMl: 'ആദ്യം ആരത്തിന്റെ വർഗ്ഗം കാണുക, തുടർന്ന് π കൊണ്ട് ഗുണിക്കുക.' },
      { stepNumber: 2, titleEn: 'Circumference = 2 × π × r', titleMl: 'ചുറ്റളവ് = 2 × π × r', expression: `2 × 3.1416 × ${a} ≈ ${circ.toFixed(2)} units`, noteEn: 'Total boundary distance around the circle.', noteMl: 'വൃത്തത്തിന്റെ ചുറ്റുമുള്ള ആകെ ദൂരം.' },
    ],
  };
}
