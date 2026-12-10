'use client';

import { COLOR_MODE_METRICS, type CellPaint, type ColorMode } from '@/lib/colorModes';
import { parseConfiguration } from '@/lib/format';
import { CATEGORY_LABELS, type ChemicalElement } from '@/lib/periodic';
import { cn } from '@/lib/utils';

interface ReadoutProps {
  element: ChemicalElement;
  paint: CellPaint;
  mode: ColorMode;
  /** Inside the table it shrinks from desktop size up, to leave room for the key. */
  inTable?: boolean;
  className?: string;
}

/** The element under the pointer (or the selected one) and its value in the current colour mode. */
export function Readout({ element, paint, mode, inTable, className }: ReadoutProps) {
  const metric =
    mode === 'category'
      ? { label: 'Atomic mass', value: element.atomicMassLabel }
      : { label: COLOR_MODE_METRICS[mode], value: paint.long };

  return (
    <div className={cn('flex min-w-0 items-center gap-3', className)}>
      <div
        aria-hidden="true"
        style={{
          background: paint.background,
          borderColor: paint.border,
          color: paint.secondary,
        }}
        className={cn(
          'flex h-14 w-14 shrink-0 flex-col justify-between rounded-xl border p-1.5 leading-none transition-colors',
          inTable && 'lg:h-11 lg:w-11 lg:rounded-lg lg:p-1'
        )}
      >
        <span className="text-[10px] tabular-nums">{element.number}</span>
        <span
          className={cn('font-display text-2xl font-semibold', inTable && 'lg:text-lg')}
          style={{ color: paint.foreground }}
        >
          {element.symbol}
        </span>
      </div>
      <div className="min-w-0">
        <p
          className={cn(
            'truncate font-display text-lg font-semibold leading-tight',
            inTable && 'lg:text-base'
          )}
        >
          {element.name}
        </p>
        <p className={cn('truncate text-xs text-muted', inTable && 'lg:hidden')}>
          {CATEGORY_LABELS[element.category]} ·{' '}
          {parseConfiguration(element.electronConfigurationSemantic).text}
        </p>
        <p className="mt-0.5 text-sm leading-snug">
          <span className="mr-1.5 text-[11px] font-medium uppercase tracking-wider text-subtle">
            {metric.label}
          </span>
          <span className="tabular-nums">{metric.value}</span>
        </p>
      </div>
    </div>
  );
}
