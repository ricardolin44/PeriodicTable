/*
 * Element types and pure helpers. This file holds no data, so client components
 * can import it without bundling the full element dataset (see elements.ts).
 */

export const CATEGORY_KEYS = [
  'alkali',
  'alkaline',
  'transition',
  'post',
  'metalloid',
  'nonmetal',
  'halogen',
  'noble',
  'lanthanoid',
  'actinoid',
  'unknown',
] as const;

export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  alkali: 'Alkali metal',
  alkaline: 'Alkaline earth metal',
  transition: 'Transition metal',
  post: 'Post-transition metal',
  metalloid: 'Metalloid',
  nonmetal: 'Nonmetal',
  halogen: 'Halogen',
  noble: 'Noble gas',
  lanthanoid: 'Lanthanoid',
  actinoid: 'Actinoid',
  unknown: 'Unknown',
};

/** Shorter labels for tight spaces such as the table's key. */
export const CATEGORY_SHORT_LABELS: Record<CategoryKey, string> = {
  alkali: 'Alkali',
  alkaline: 'Alkaline earth',
  transition: 'Transition',
  post: 'Post-transition',
  metalloid: 'Metalloid',
  nonmetal: 'Nonmetal',
  halogen: 'Halogen',
  noble: 'Noble gas',
  lanthanoid: 'Lanthanoid',
  actinoid: 'Actinoid',
  unknown: 'Unknown',
};

export type Phase = 'Solid' | 'Liquid' | 'Gas';
export type Block = 's' | 'p' | 'd' | 'f';

export interface ChemicalElement {
  number: number;
  symbol: string;
  name: string;
  /** Standard atomic weight as a number, e.g. 55.845. */
  atomicMass: number;
  /** Atomic weight as published, with its uncertainty, e.g. "55.845(2)". */
  atomicMassLabel: string;
  category: CategoryKey;
  group: number;
  period: number;
  /** Column (1–18) and row (1–7, then 9–10 for the f-block) in the standard layout. */
  column: number;
  row: number;
  block: Block;
  /** State at room temperature. */
  phase: Phase;
  /** Kelvin; null where no value is known. */
  meltingPoint: number | null;
  boilingPoint: number | null;
  /** As published: g/L for gases, g/cm³ otherwise. See densityUnit. */
  density: number | null;
  densityUnit: 'g/L' | 'g/cm³';
  electronegativity: number | null;
  electronAffinity: number | null;
  electronConfiguration: string;
  electronConfigurationSemantic: string;
  /** Electrons per shell, innermost first. */
  shells: number[];
  discoveredBy: string | null;
  namedBy: string | null;
  /** A year, or a label such as "Ancient". */
  yearDiscovered: number | string | null;
  appearance: string | null;
  summary: string;
  source: string;
  image: { url: string; title: string; attribution: string } | null;
  oxidationStates: string;
}

/** Density in g/cm³ for every element, so gases and solids can be compared on one scale. */
export function densityInGramsPerCm3(e: ChemicalElement): number | null {
  if (e.density === null) return null;
  return e.densityUnit === 'g/L' ? e.density / 1000 : e.density;
}

/**
 * Why some physical values are estimates rather than measurements: nothing from
 * fermium on has been made in a weighable amount, and astatine and francium have
 * never been collected in bulk. Null when the values are measured.
 */
export function physicalValuesNote(e: ChemicalElement): string | null {
  if (e.number >= 100) {
    return `These values are predictions: no one has yet made enough ${e.name.toLowerCase()} to measure them.`;
  }
  if (e.number === 85 || e.number === 87) {
    return `The density is an estimate: ${e.name.toLowerCase()} has never been collected in bulk.`;
  }
  return null;
}
