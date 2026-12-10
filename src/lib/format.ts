export type TemperatureUnit = 'K' | '°C' | '°F';

export const TEMPERATURE_UNITS: TemperatureUnit[] = ['K', '°C', '°F'];

export function convertKelvin(kelvin: number, unit: TemperatureUnit): number {
  if (unit === '°C') return kelvin - 273.15;
  if (unit === '°F') return ((kelvin - 273.15) * 9) / 5 + 32;
  return kelvin;
}

const NO_VALUE = '—';

const numberFormats = [0, 1].map(
  digits => new Intl.NumberFormat('en-US', { maximumFractionDigits: digits })
);

/** "1,811 K", "1,537.9 °C" or "—" when the value is unknown. */
export function formatTemperature(
  kelvin: number | null,
  unit: TemperatureUnit,
  digits: 0 | 1 = 1
): string {
  if (kelvin === null || Number.isNaN(kelvin)) return NO_VALUE;
  return `${numberFormats[digits].format(convertKelvin(kelvin, unit))} ${unit}`;
}

export function formatDensity(value: number | null, unit: string): string {
  return value === null ? NO_VALUE : `${value} ${unit}`;
}

export function formatValue(value: string | number | null | undefined, suffix = ''): string {
  if (value === null || value === undefined || value === '') return NO_VALUE;
  return `${value}${suffix}`;
}

export function capitalize(text: string | null): string {
  if (!text) return NO_VALUE;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "[Ar] 3d6 4s2". The data marks predicted configurations with a leading "*". */
export function parseConfiguration(semantic: string): { text: string; predicted: boolean } {
  const predicted = semantic.startsWith('*');
  return { text: semantic.replace(/^\*/, ''), predicted };
}

/** Splits "[Ar] 3d6 4s2" into text and superscript parts: "[Ar] 3d", "6", " 4s", "2". */
export function configurationParts(text: string): { text: string; sup: boolean }[] {
  return text
    .split(/(?<=[spdf])(\d+)/)
    .filter(Boolean)
    .map((part, i) => ({ text: part, sup: i % 2 === 1 }));
}

/** Uses a true minus sign, e.g. "−2, −1, 1, 2". */
export function formatSigned(text: string | null): string {
  if (!text) return NO_VALUE;
  return text.replace(/-/g, '−');
}

/** "1735 · Georg Brandt", or "Ancient · Middle East". */
export function formatDiscovery(year: number | string | null, by: string | null): string {
  const parts = [year, by].filter(part => part !== null && part !== '');
  return parts.length ? parts.join(' · ') : NO_VALUE;
}
