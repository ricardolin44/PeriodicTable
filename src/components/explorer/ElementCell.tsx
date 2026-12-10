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
  const { number, symbol, name } = element;
  const style = {
    gridColumn,
    gridRow,
    '--cell-bg': paint.background,
    '--cell-border': paint.border,
    '--cell-fg': paint.foreground,
    '--cell-secondary': paint.secondary,
  } as CSSProperties;

  return (
    <button
      type="button"
      data-element={number}
      tabIndex={tabStop ? 0 : -1}
      aria-label={`${name}, ${number}, ${paint.long}`}
      aria-pressed={selected}
      onClick={() => onSelect(number)}
      onMouseEnter={() => onHover(number)}
      onFocus={() => onHover(number)}
      onBlur={() => onHover(null)}
      style={style}
      className={cn(
        'pt-cell relative flex min-w-0 flex-col justify-between overflow-hidden text-left leading-none',
        'transition-[transform,opacity,background-color,box-shadow] duration-200 motion-safe:hover:z-10 motion-safe:hover:scale-[1.07]',
        'focus-visible:z-10 focus-visible:outline-offset-1',
        dimmed && 'opacity-20',
        selected && 'z-[5] shadow-[0_0_0_2px_rgb(var(--bg)),0_0_0_4px_rgb(var(--accent))]'
      )}
    >
      <span className="pt-num tabular-nums">{number}</span>
      <span className="pt-sym font-display font-semibold">{symbol}</span>
      <span data-kind={paint.kind} className="pt-extra w-full truncate leading-tight">
        {paint.short}
      </span>
    </button>
  );
});
