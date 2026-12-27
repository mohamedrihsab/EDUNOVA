/**
 * Science, Physics Formula, Unit Conversion & Periodic Table Engine (100% Client-Side, Free)
 *
 * Powers interactive STEM sandboxes with step-by-step bilingual (EN + മലയാളം) explanations:
 *   1. Exact Unit Converter (Length, Mass, Volume, Temperature)
 *   2. Physics Formula Solver (Speed, Density, Ohm's Law, Kinetic & Potential Energy)
 *   3. First 30 Elements Periodic Table Explorer (H → Zn)
 */

export type UnitCategory = 'length' | 'mass' | 'volume' | 'temperature';

export interface UnitOption {
  id: string;
  label: string;
  /** Factor to convert 1 unit -> base unit (m, kg, L). Ignored for temperature. */
  toBase: number;
}

export const UNIT_GROUPS: Record<UnitCategory, { label: string; baseLabel: string; units: UnitOption[] }> = {
  length: {
    label: 'Length (നീളം)',
    baseLabel: 'metre',
    units: [
      { id: 'mm', label: 'mm (millimetre)', toBase: 0.001 },
      { id: 'cm', label: 'cm (centimetre)', toBase: 0.01 },
      { id: 'm', label: 'm (metre)', toBase: 1 },
      { id: 'km', label: 'km (kilometre)', toBase: 1000 },
      { id: 'in', label: 'in (inch)', toBase: 0.0254 },
      { id: 'ft', label: 'ft (foot)', toBase: 0.3048 },
      { id: 'mi', label: 'mi (mile)', toBase: 1609.344 },
    ],
  },
  mass: {
    label: 'Mass (ഭാരം)',
    baseLabel: 'kilogram',
    units: [
      { id: 'mg', label: 'mg (milligram)', toBase: 0.000001 },
      { id: 'g', label: 'g (gram)', toBase: 0.001 },
      { id: 'kg', label: 'kg (kilogram)', toBase: 1 },
      { id: 't', label: 't (metric tonne)', toBase: 1000 },
      { id: 'oz', label: 'oz (ounce)', toBase: 0.0283495 },
      { id: 'lb', label: 'lb (pound)', toBase: 0.453592 },
    ],
  },
  volume: {
    label: 'Volume (വ്യാപ്തം)',
    baseLabel: 'litre',
    units: [
      { id: 'mL', label: 'mL (millilitre)', toBase: 0.001 },
      { id: 'L', label: 'L (litre)', toBase: 1 },
      { id: 'm3', label: 'm³ (cubic metre)', toBase: 1000 },
      { id: 'cup', label: 'cup (250 mL metric)', toBase: 0.25 },
      { id: 'gal', label: 'gal (US gallon)', toBase: 3.78541 },
    ],
  },
  temperature: {
    label: 'Temperature (താപനില)',
    baseLabel: '°C',
    units: [
      { id: 'C', label: '°C (Celsius)', toBase: 1 },
      { id: 'F', label: '°F (Fahrenheit)', toBase: 1 },
      { id: 'K', label: 'K (Kelvin)', toBase: 1 },
    ],
  },
};

function fmtNum(v: number): string {
  if (!Number.isFinite(v)) return '—';
  if (Math.abs(v) >= 10000 || (Math.abs(v) > 0 && Math.abs(v) < 0.0001)) {
    return v.toExponential(4).replace(/\.?0+e/, 'e');
  }
  return Number(v.toFixed(6)).toString();
}

export function convertUnitValue(
  category: UnitCategory,
  value: number,
  fromId: string,
  toId: string,
): { result: number; formatted: string; formulaStep: string; noteMl: string } {
  if (!Number.isFinite(value)) {
    return { result: 0, formatted: '0', formulaStep: 'Enter a valid number.', noteMl: 'ശരിയായ സംഖ്യ നൽകുക.' };
  }
  if (fromId === toId) {
    return {
      result: value,
      formatted: `${fmtNum(value)} ${toId}`,
      formulaStep: `Same unit: ${fmtNum(value)} ${fromId} = ${fmtNum(value)} ${toId}`,
      noteMl: 'ഒരേ ഏകകമാണ് തിരഞ്ഞെടുത്തിരിക്കുന്നത്.',
    };
  }

  if (category === 'temperature') {
    let c = value;
    if (fromId === 'F') c = ((value - 32) * 5) / 9;
    else if (fromId === 'K') c = value - 273.15;

    let out = c;
    let formula = '';
    if (toId === 'C') {
      out = c;
      formula = fromId === 'F' ? `(${fmtNum(value)} − 32) × 5/9 = ${fmtNum(out)} °C` : `${fmtNum(value)} − 273.15 = ${fmtNum(out)} °C`;
    } else if (toId === 'F') {
      out = (c * 9) / 5 + 32;
      formula = `(${fmtNum(c)} × 9/5) + 32 = ${fmtNum(out)} °F`;
    } else {
      out = c + 273.15;
      formula = `${fmtNum(c)} + 273.15 = ${fmtNum(out)} K`;
    }
    return {
      result: out,
      formatted: `${fmtNum(out)} ${toId === 'K' ? 'K' : `°${toId}`}`,
      formulaStep: formula,
      noteMl: `താപനില മാറ്റത്തിന്റെ ഉത്തരം ${fmtNum(out)} ആണ്.`,
    };
  }

  const group = UNIT_GROUPS[category];
  const from = group.units.find((u) => u.id === fromId) || group.units[0];
  const to = group.units.find((u) => u.id === toId) || group.units[1] || group.units[0];
  const baseVal = value * from.toBase;
  const out = baseVal / to.toBase;
  return {
    result: out,
    formatted: `${fmtNum(out)} ${to.id}`,
    formulaStep: `${fmtNum(value)} ${from.id} → ${fmtNum(baseVal)} ${group.baseLabel} → ${fmtNum(out)} ${to.id}`,
    noteMl: `${fmtNum(value)} ${from.id} എന്നത് ${fmtNum(out)} ${to.id} ആണ്.`,
  };
}

export type PhysicsFormulaId = 'speed' | 'density' | 'ohm' | 'kinetic' | 'potential';

export interface PhysicsFormulaDef {
  id: PhysicsFormulaId;
  name: string;
  equation: string;
  labelA: string;
  labelB: string;
  unitA: string;
  unitB: string;
  defaultA: number;
  defaultB: number;
  solve: (a: number, b: number) => { value: string; steps: string[]; spokenEn: string; spokenMl: string };
}

export const PHYSICS_FORMULAS: PhysicsFormulaDef[] = [
  {
    id: 'speed',
    name: 'Speed (വേഗത)',
    equation: 'v = d ÷ t',
    labelA: 'Distance (d)',
    labelB: 'Time (t)',
    unitA: 'm',
    unitB: 's',
    defaultA: 120,
    defaultB: 15,
    solve: (d, t) => {
      if (t <= 0) return { value: 'Time must be > 0', steps: ['Divide distance by a positive time value.'], spokenEn: 'Time must be greater than zero.', spokenMl: 'സമയം പൂജ്യത്തേക്കാൾ വലുതായിരിക്കണം.' };
      const v = d / t;
      const kmh = v * 3.6;
      return {
        value: `${fmtNum(v)} m/s  (${fmtNum(kmh)} km/h)`,
        steps: [
          `Formula: Speed = Distance ÷ Time`,
          `v = ${d} m ÷ ${t} s = ${fmtNum(v)} m/s`,
          `Convert to km/h: ${fmtNum(v)} × 3.6 = ${fmtNum(kmh)} km/h`,
        ],
        spokenEn: `Speed equals ${fmtNum(v)} metres per second, or ${fmtNum(kmh)} kilometres per hour.`,
        spokenMl: `വേഗത സെക്കൻഡിൽ ${fmtNum(v)} മീറ്റർ ആണ്.`,
      };
    },
  },
  {
    id: 'density',
    name: 'Density (സാന്ദ്രത)',
    equation: 'ρ = m ÷ V',
    labelA: 'Mass (m)',
    labelB: 'Volume (V)',
    unitA: 'g',
    unitB: 'cm³',
    defaultA: 250,
    defaultB: 100,
    solve: (m, v) => {
      if (v <= 0) return { value: 'Volume must be > 0', steps: ['Enter a positive volume.'], spokenEn: 'Volume must be greater than zero.', spokenMl: 'വ്യാപ്തം പൂജ്യത്തേക്കാൾ വലുതായിരിക്കണം.' };
      const rho = m / v;
      const floatMsg = rho < 1 ? 'Floats in pure water (ρ < 1 g/cm³).' : rho > 1 ? 'Sinks in pure water (ρ > 1 g/cm³).' : 'Neutral buoyancy in water (ρ = 1 g/cm³).';
      return {
        value: `${fmtNum(rho)} g/cm³`,
        steps: [`Formula: Density = Mass ÷ Volume`, `ρ = ${m} g ÷ ${v} cm³ = ${fmtNum(rho)} g/cm³`, floatMsg],
        spokenEn: `Density is ${fmtNum(rho)} grams per cubic centimetre. ${floatMsg}`,
        spokenMl: `സാന്ദ്രത ${fmtNum(rho)} ഗ്രാം പെർ ക്യുബിക് സെന്റീമീറ്റർ ആണ്.`,
      };
    },
  },
  {
    id: 'ohm',
    name: "Ohm's Law (ഓം നിയമം)",
    equation: 'V = I × R',
    labelA: 'Current (I)',
    labelB: 'Resistance (R)',
    unitA: 'A',
    unitB: 'Ω',
    defaultA: 2,
    defaultB: 6,
    solve: (i, r) => {
      const v = i * r;
      const p = v * i;
      return {
        value: `${fmtNum(v)} V  (Power: ${fmtNum(p)} W)`,
        steps: [`Voltage V = I × R = ${i} A × ${r} Ω = ${fmtNum(v)} V`, `Electrical Power P = V × I = ${fmtNum(v)} × ${i} = ${fmtNum(p)} W`],
        spokenEn: `Voltage is ${fmtNum(v)} volts and power is ${fmtNum(p)} watts.`,
        spokenMl: `വോൾട്ടേജ് ${fmtNum(v)} വോൾട്ട് ആണ്.`,
      };
    },
  },
  {
    id: 'kinetic',
    name: 'Kinetic Energy (ഗതികോർജ്ജം)',
    equation: 'KE = ½ m v²',
    labelA: 'Mass (m)',
    labelB: 'Speed (v)',
    unitA: 'kg',
    unitB: 'm/s',
    defaultA: 4,
    defaultB: 5,
    solve: (m, v) => {
      const ke = 0.5 * m * v * v;
      return {
        value: `${fmtNum(ke)} J`,
        steps: [`Square the velocity first: ${v}² = ${fmtNum(v * v)}`, `KE = 0.5 × ${m} kg × ${fmtNum(v * v)} = ${fmtNum(ke)} Joules`],
        spokenEn: `Kinetic energy is ${fmtNum(ke)} joules.`,
        spokenMl: `ഗതികോർജ്ജം ${fmtNum(ke)} ജൂൾ ആണ്.`,
      };
    },
  },
  {
    id: 'potential',
    name: 'Potential Energy (സ്ഥിതികോർജ്ജം)',
    equation: 'PE = m g h',
    labelA: 'Mass (m)',
    labelB: 'Height (h)',
    unitA: 'kg',
    unitB: 'm',
    defaultA: 5,
    defaultB: 10,
    solve: (m, h) => {
      const g = 9.8;
      const pe = m * g * h;
      return {
        value: `${fmtNum(pe)} J`,
        steps: [`Using Earth gravity g = 9.8 m/s²`, `PE = ${m} × 9.8 × ${h} = ${fmtNum(pe)} Joules`],
        spokenEn: `Potential energy is ${fmtNum(pe)} joules.`,
        spokenMl: `സ്ഥിതികോർജ്ജം ${fmtNum(pe)} ജൂൾ ആണ്.`,
      };
    },
  },
];

export interface ElementRecord {
  number: number;
  symbol: string;
  name: string;
  malayalam?: string;
  group: 'Non-metal' | 'Noble Gas' | 'Alkali Metal' | 'Alkaline Earth' | 'Metalloid' | 'Metal' | 'Halogen';
  state: 'Gas' | 'Liquid' | 'Solid';
  mass: string;
  use: string;
}

export const PERIODIC_ELEMENTS: ElementRecord[] = [
  { number: 1, symbol: 'H', name: 'Hydrogen', malayalam: 'ഹൈഡ്രജൻ', group: 'Non-metal', state: 'Gas', mass: '1.008', use: 'Fuel in stars and part of every water molecule (H₂O).' },
  { number: 2, symbol: 'He', name: 'Helium', malayalam: 'ഹീലിയം', group: 'Noble Gas', state: 'Gas', mass: '4.003', use: 'Party balloons and cooling MRI magnets.' },
  { number: 3, symbol: 'Li', name: 'Lithium', malayalam: 'ലിഥിയം', group: 'Alkali Metal', state: 'Solid', mass: '6.94', use: 'Rechargeable phone, laptop, and EV batteries.' },
  { number: 4, symbol: 'Be', name: 'Beryllium', group: 'Alkaline Earth', state: 'Solid', mass: '9.012', use: 'Lightweight aerospace mirrors and alloys.' },
  { number: 5, symbol: 'B', name: 'Boron', group: 'Metalloid', state: 'Solid', mass: '10.81', use: 'Heat-resistant borosilicate lab glass.' },
  { number: 6, symbol: 'C', name: 'Carbon', malayalam: 'കാർബൺ', group: 'Non-metal', state: 'Solid', mass: '12.011', use: 'Backbone of all life, pencils (graphite), and diamonds.' },
  { number: 7, symbol: 'N', name: 'Nitrogen', malayalam: 'നൈട്രജൻ', group: 'Non-metal', state: 'Gas', mass: '14.007', use: 'Makes up 78% of Earth’s air and vital for plant growth.' },
  { number: 8, symbol: 'O', name: 'Oxygen', malayalam: 'ഓക്സിജൻ', group: 'Non-metal', state: 'Gas', mass: '15.999', use: 'Essential for breathing and combustion.' },
  { number: 9, symbol: 'F', name: 'Fluorine', group: 'Halogen', state: 'Gas', mass: '18.998', use: 'Toothpaste fluoride protects enamel.' },
  { number: 10, symbol: 'Ne', name: 'Neon', malayalam: 'നിയോൺ', group: 'Noble Gas', state: 'Gas', mass: '20.180', use: 'Bright glowing signboards.' },
  { number: 11, symbol: 'Na', name: 'Sodium', malayalam: 'സോഡിയം', group: 'Alkali Metal', state: 'Solid', mass: '22.990', use: 'Combines with chlorine to form table salt (NaCl).' },
  { number: 12, symbol: 'Mg', name: 'Magnesium', malayalam: 'മഗ്നീഷ്യം', group: 'Alkaline Earth', state: 'Solid', mass: '24.305', use: 'At the centre of chlorophyll inside green leaves!' },
  { number: 13, symbol: 'Al', name: 'Aluminium', malayalam: 'അലുമിനിയം', group: 'Metal', state: 'Solid', mass: '26.982', use: 'Lightweight foil, aircraft bodies, and utensils.' },
  { number: 14, symbol: 'Si', name: 'Silicon', malayalam: 'സിലിക്കൺ', group: 'Metalloid', state: 'Solid', mass: '28.085', use: 'Computer microchips, solar panels, and sand (SiO₂).' },
  { number: 15, symbol: 'P', name: 'Phosphorus', malayalam: 'ഫോസ്ഫറസ്', group: 'Non-metal', state: 'Solid', mass: '30.974', use: 'Matchsticks, DNA, and strong bones.' },
  { number: 16, symbol: 'S', name: 'Sulfur', malayalam: 'ഗന്ധകം', group: 'Non-metal', state: 'Solid', mass: '32.06', use: 'Vulcanizing rubber and natural medicines.' },
  { number: 17, symbol: 'Cl', name: 'Chlorine', malayalam: 'ക്ലോറിൻ', group: 'Halogen', state: 'Gas', mass: '35.45', use: 'Water purification and table salt (NaCl).' },
  { number: 18, symbol: 'Ar', name: 'Argon', group: 'Noble Gas', state: 'Gas', mass: '39.948', use: 'Inert gas inside filament light bulbs.' },
  { number: 19, symbol: 'K', name: 'Potassium', malayalam: 'പൊട്ടാസ്യം', group: 'Alkali Metal', state: 'Solid', mass: '39.098', use: 'Found in bananas; essential for nerves and muscles.' },
  { number: 20, symbol: 'Ca', name: 'Calcium', malayalam: 'കാൽസ്യം', group: 'Alkaline Earth', state: 'Solid', mass: '40.078', use: 'Strong teeth, bones, milk, and chalk.' },
  { number: 26, symbol: 'Fe', name: 'Iron', malayalam: 'ഇരുമ്പ്', group: 'Metal', state: 'Solid', mass: '55.845', use: 'Bridges, steel tools, and haemoglobin in blood.' },
  { number: 29, symbol: 'Cu', name: 'Copper', malayalam: 'ചെമ്പ്', group: 'Metal', state: 'Solid', mass: '63.546', use: 'Electrical wiring and coins.' },
  { number: 30, symbol: 'Zn', name: 'Zinc', malayalam: 'നാകം', group: 'Metal', state: 'Solid', mass: '65.38', use: 'Rust-proof coating (galvanizing) and batteries.' },
  { number: 47, symbol: 'Ag', name: 'Silver', malayalam: 'വെള്ളി', group: 'Metal', state: 'Solid', mass: '107.87', use: 'Best electrical conductor and jewellery.' },
  { number: 79, symbol: 'Au', name: 'Gold', malayalam: 'സ്വർണ്ണം', group: 'Metal', state: 'Solid', mass: '196.97', use: 'Jewellery and corrosion-free electronics.' },
];
