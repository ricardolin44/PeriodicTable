import { CATEGORY_LABELS, densityInGramsPerCm3, type ChemicalElement } from './periodic';
import { formatTemperature, type TemperatureUnit } from './format';

export const COLOR_MODES = ['category', 'state', 'electronegativity', 'density', 'year'] as const;
export type ColorMode = (typeof COLOR_MODES)[number];

export const COLOR_MODE_LABELS: Record<ColorMode, string> = {
  category: 'Category',
  state: 'State',
  electronegativity: 'Electronegativity',
  density: 'Density',
  year: 'Discovery',
};

/** How the readout names the value each mode shows. */
export const COLOR_MODE_METRICS: Record<ColorMode, string> = {
  category: 'Category',
  state: 'State of matter',
  electronegativity: 'Electronegativity',
  density: 'Density',
  year: 'Discovered',
};

export const ROOM_TEMPERATURE = 298;
export const MAX_TEMPERATURE = 6000;

/* ------------------------------------------------------------------ colours */

/** Dark navy to yellow. Readable on both themes, and ordered by lightness. */
export const RAMP = ['#16233F', '#1D4E7A', '#1F7F8C', '#3BA272', '#A9D35A', '#F4E55C'];

export const STATE_COLORS = {
  solid: '#475569',
  liquid: '#38BDF8',
  gas: '#FDBA74',
} as const;

// Pure black and white: on any fill, the better of the two reaches at least 4.58:1.
const DARK_TEXT = '#000000';
const LIGHT_TEXT = '#FFFFFF';

function hexToRgb(hex: string): [number, number, number] {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
}

function mix(a: string, b: string, amount: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return (
    '#' +
    ca
      .map((v, i) =>
        Math.round(v + (cb[i] - v) * amount)
          .toString(16)
          .padStart(2, '0')
      )
      .join('')
  );
}

/** Colour at position t (0–1) along the ramp. */
export function rampColor(t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (RAMP.length - 1);
  const i = Math.min(Math.floor(scaled), RAMP.length - 2);
  return mix(RAMP[i], RAMP[i + 1], scaled - i);
}

/** Dark or light text, whichever contrasts more with the background. */
export function readableTextOn(hex: string): string {
  const luminance = hexToRgb(hex)
    .map(v => v / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  // Where dark and light text give equal contrast.
  // Contrast with black is (L + 0.05) / 0.05 and with white 1.05 / (L + 0.05); they are
  // equal where L + 0.05 = √(1.05 × 0.05).
  return luminance + 0.05 > Math.sqrt(1.05 * 0.05) ? DARK_TEXT : LIGHT_TEXT;
}

/* --------------------------------------------------------------- the paint */

export interface CellPaint {
  background: string;
  border: string;
  /** Colour of the symbol. */
  foreground: string;
  /** Colour of the atomic number and the line under the symbol. */
  secondary: string;
  /** Short value under the symbol, e.g. "7.87" or "Solid". */
  short: string;
  /** The value as a phrase, for the readout and screen readers. */
  long: string;
  /** Whether `short` is a value (shown in small cells) or just the name. */
  kind: 'name' | 'value';
}

function categoryPaint(e: ChemicalElement): CellPaint {
  const color = `var(--cat-${e.category})`;
  return {
    background: `rgb(${color} / 0.12)`,
    border: `rgb(${color} / 0.35)`,
    foreground: `rgb(${color})`,
    secondary: 'rgb(var(--muted))',
    short: e.name,
    long: CATEGORY_LABELS[e.category],
    kind: 'name',
  };
}

function fillPaint(background: string, short: string, long: string): CellPaint {
  const text = readableTextOn(background);
  return {
    background,
    border: 'transparent',
    foreground: text,
    secondary: text,
    short,
    long,
    kind: 'value',
  };
}

function emptyPaint(long: string): CellPaint {
  return {
    background: 'rgb(var(--surface-2))',
    border: 'rgb(var(--line))',
    foreground: 'rgb(var(--muted))',
    secondary: 'rgb(var(--muted))',
    short: '—',
    long,
    kind: 'value',
  };
}

/* ------------------------------------------------------------------ states */

export type PhaseAt = 'solid' | 'liquid' | 'gas' | 'unknown';

/** State of matter at a temperature (at normal pressure), from the melting and boiling points. */
export function phaseAt(e: ChemicalElement, kelvin: number): PhaseAt {
  const { meltingPoint: melt, boilingPoint: boil } = e;
  if (melt === null) return 'unknown';
  if (kelvin < melt) return 'solid';
  if (boil === null) return 'unknown';
  return kelvin < boil ? 'liquid' : 'gas';
}

const PHASE_NAMES: Record<PhaseAt, string> = {
  solid: 'Solid',
  liquid: 'Liquid',
  gas: 'Gas',
  unknown: 'No data',
};

/* ------------------------------------------------------------------ ranges */

const EN_RANGE = [0.79, 3.98] as const;
const YEAR_RANGE = [1650, 2010] as const;
/** log10 of g/cm³: hydrogen (0.00009) to hassium (28, predicted). */
const DENSITY_LOG_RANGE = [-4.1, 1.45] as const;

const scale = (value: number, [min, max]: readonly [number, number]) => (value - min) / (max - min);

function shortDensity(gPerCm3: number): string {
  if (gPerCm3 < 0.01) return gPerCm3.toExponential(1).replace('e-', 'e−');
  return String(Number(gPerCm3.toPrecision(3)));
}

/* ---------------------------------------------------------------- entry */

export interface PaintOptions {
  mode: ColorMode;
  kelvin: number;
  unit: TemperatureUnit;
}

export function paintElement(e: ChemicalElement, { mode, kelvin, unit }: PaintOptions): CellPaint {
  switch (mode) {
    case 'state': {
      const phase = phaseAt(e, kelvin);
      const at = `at ${formatTemperature(kelvin, unit, 0)}`;
      if (phase === 'unknown') return emptyPaint(`No data ${at}`);
      let long = `${PHASE_NAMES[phase]} ${at}`;
      if (phase === 'solid') long += `, melts at ${formatTemperature(e.meltingPoint, unit)}`;
      if (phase === 'liquid') long += `, boils at ${formatTemperature(e.boilingPoint, unit)}`;
      return fillPaint(STATE_COLORS[phase], PHASE_NAMES[phase], long);
    }
    case 'electronegativity': {
      const en = e.electronegativity;
      if (en === null) return emptyPaint('No value');
      return fillPaint(rampColor(scale(en, EN_RANGE)), String(en), `${en} on the Pauling scale`);
    }
    case 'density': {
      const value = densityInGramsPerCm3(e);
      if (value === null || e.density === null) return emptyPaint('No measured value');
      const t = scale(Math.log10(value), DENSITY_LOG_RANGE);
      return fillPaint(rampColor(t), shortDensity(value), `${e.density} ${e.densityUnit}`);
    }
    case 'year': {
      const year = e.yearDiscovered;
      if (typeof year !== 'number') {
        return fillPaint(rampColor(0), 'Ancient', 'Known since ancient times');
      }
      return fillPaint(rampColor(scale(year, YEAR_RANGE)), String(year), `In ${year}`);
    }
    default:
      return categoryPaint(e);
  }
}

/* --------------------------------------------------------------------- key */

export interface RampKey {
  min: string;
  max: string;
  note: string;
}

export const RAMP_KEYS: Partial<Record<ColorMode, RampKey>> = {
  electronegativity: {
    min: '0.79 least',
    max: '3.98 most',
    note: 'Pauling scale. Plain cells have no value.',
  },
  density: {
    min: '0.00009 g/cm³',
    max: '28 g/cm³',
    note: 'Log scale, so gases and metals fit on one bar.',
  },
  year: {
    min: 'Ancient',
    max: '2010',
    note: 'When each element was first identified.',
  },
};

export function countPhases(elements: ChemicalElement[], kelvin: number): Record<PhaseAt, number> {
  const counts: Record<PhaseAt, number> = { solid: 0, liquid: 0, gas: 0, unknown: 0 };
  for (const e of elements) counts[phaseAt(e, kelvin)] += 1;
  return counts;
}
