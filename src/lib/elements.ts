import rawData from '@/data/periodicTableData.json';
import type { PeriodicTableData } from '@/types/type';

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

/** The data labels Al, Ga, In, Sn, Tl, Pb and Bi as plain "metal": they are post-transition metals. */
const GROUP_BLOCK_TO_CATEGORY: Record<string, CategoryKey> = {
  'alkali metal': 'alkali',
  'alkaline earth metal': 'alkaline',
  'transition metal': 'transition',
  'post-transition metal': 'post',
  metal: 'post',
  metalloid: 'metalloid',
  nonmetal: 'nonmetal',
  halogen: 'halogen',
  'noble gas': 'noble',
  lanthanoid: 'lanthanoid',
  actinoid: 'actinoid',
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

const data = rawData as unknown as PeriodicTableData;

function parseMass(label: string): number {
  const match = /[\d.]+/.exec(label);
  return match ? Number(match[0]) : NaN;
}

function toElement(e: PeriodicTableData[string]): ChemicalElement {
  const phase = e.phase as Phase;
  return {
    number: e.number,
    symbol: e.symbol,
    name: e.name,
    atomicMass: parseMass(String(e.atomic_mass)),
    atomicMassLabel: String(e.atomic_mass),
    category: GROUP_BLOCK_TO_CATEGORY[e.group_block] ?? 'unknown',
    group: e.group,
    period: e.period,
    column: e.xpos,
    row: e.ypos,
    block: e.block as Block,
    phase,
    meltingPoint: e.melt,
    boilingPoint: e.boil,
    density: e.density,
    densityUnit: phase === 'Gas' ? 'g/L' : 'g/cm³',
    electronegativity: e.electronegativity_pauling,
    electronAffinity: e.electron_affinity,
    electronConfiguration: e.electron_configuration,
    electronConfigurationSemantic: e.electron_configuration_semantic,
    shells: e.shells,
    discoveredBy: e.discovered_by,
    namedBy: e.named_by,
    yearDiscovered: e.year_discovered,
    appearance: e.appearance,
    summary: e.summary,
    source: e.source,
    image: e.image?.url ? e.image : null,
    oxidationStates: e.oxidation_state,
  };
}

/** The 118 confirmed elements, ordered by atomic number. (The data also holds the hypothetical element 119.) */
export const ELEMENTS: ChemicalElement[] = Object.values(data)
  .filter(e => e.number <= 118)
  .sort((a, b) => a.number - b.number)
  .map(toElement);

const byNumber = new Map(ELEMENTS.map(e => [e.number, e]));
const bySymbol = new Map(ELEMENTS.map(e => [e.symbol.toLowerCase(), e]));
const byName = new Map(ELEMENTS.map(e => [e.name.toLowerCase(), e]));

/** Finds an element by atomic number, symbol or name (case-insensitive). */
export function findElement(query: string | number): ChemicalElement | undefined {
  if (typeof query === 'number') return byNumber.get(query);
  const q = query.trim().toLowerCase();
  if (/^\d+$/.test(q)) return byNumber.get(Number(q));
  return bySymbol.get(q) ?? byName.get(q);
}

/** Density in g/cm³ for every element, so gases and solids can be compared on one scale. */
export function densityInGramsPerCm3(e: ChemicalElement): number | null {
  if (e.density === null) return null;
  return e.densityUnit === 'g/L' ? e.density / 1000 : e.density;
}
