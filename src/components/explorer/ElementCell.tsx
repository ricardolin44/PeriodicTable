'use client';

import { memo, type CSSProperties } from 'react';
import type { CellPaint } from '@/lib/colorModes';
import type { ChemicalElement } from '@/lib/periodic';
import { cn } from '@/lib/utils';

interface ElementCellProps {
  element: ChemicalElement;
  paint: CellPaint;
  selected: boolean;
  /** The one cell in the table that Tab lands on (roving tabindex). */
  tabStop: boolean;
  dimmed: boolean;
  gridColumn?: number;
  gridRow?: number;
  onSelect: (number: number) => void;
  onHover: (number: number | null) => void;
}

/** Cells that don't match the search or filter: uncoloured, but still readable. */
const DIMMED = {
  background: 'transparent',
  border: 'rgb(var(--line))',
  foreground: 'rgb(var(--subtle))',
  secondary: 'rgb(var(--subtle))',
};

/**
 * The accessible name starts with exactly what the cell shows (number, symbol, then the
 * name or value), so speech users can say what they see, e.g. "1 H Hydrogen, Nonmetal".
 */
function cellLabel({ number, symbol, name }: ChemicalElement, paint: CellPaint) {
  const lead = `${number} ${symbol}`;
  if (paint.kind === 'name') return `${lead} ${name}, ${paint.long}`;
  if (paint.short === '—') return `${lead}, ${name}, ${paint.long}`;
  // "Gas" → "Gas at 298 K" reads on naturally; a rounded value (1.82 of 1.821 g/cm³) doesn't.
  if (paint.long.startsWith(`${paint.short} `)) return `${lead} ${paint.long}, ${name}`;
  return `${lead} ${paint.short}, ${name}, ${paint.long}`;
}

export const ElementCell = memo(function ElementCell({
  element,
  paint,
  selected,
  tabStop,
  dimmed,
  gridColumn,
  gridRow,
  onSelect,
  onHover,
}: ElementCellProps) {
  const { number, symbol } = element;
  const colors = dimmed ? DIMMED : paint;
  const style = {
    gridColumn,
    gridRow,
    '--cell-bg': colors.background,
    '--cell-border': colors.border,
    '--cell-fg': colors.foreground,
    '--cell-secondary': colors.secondary,
  } as CSSProperties;

  return (
    <button
      type="button"
      data-element={number}
      tabIndex={tabStop ? 0 : -1}
      aria-label={cellLabel(element, paint)}
      aria-pressed={selected}
      onClick={() => onSelect(number)}
      onMouseEnter={() => onHover(number)}
      onFocus={() => onHover(number)}
      onBlur={() => onHover(null)}
      style={style}
      className={cn(
        'pt-cell relative flex min-w-0 flex-col justify-between overflow-hidden text-left leading-none',
        'transition-[transform,color,background-color,border-color,box-shadow] duration-200 motion-safe:hover:z-10 motion-safe:hover:scale-[1.07]',
        'focus-visible:z-10 focus-visible:outline-offset-1',
        selected && 'z-[5] shadow-[0_0_0_2px_rgb(var(--bg)),0_0_0_4px_rgb(var(--accent))]'
      )}
    >
      {/* The spaces keep the words apart when the content is read as text; flex layout ignores them. */}
      <span className="pt-num tabular-nums">{number}</span>{' '}
      <span className="pt-sym font-display font-semibold">{symbol}</span>{' '}
      <span data-kind={paint.kind} className="pt-extra w-full truncate leading-tight">
        {paint.short}
      </span>
    </button>
  );
});
