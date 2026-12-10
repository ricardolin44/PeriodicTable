'use client';

import { COLOR_MODE_METRICS, type CellPaint, type ColorMode } from '@/lib/colorModes';
import { CATEGORY_LABELS, type ChemicalElement } from '@/lib/periodic';
import { cn } from '@/lib/utils';

interface ReadoutProps {
  element: ChemicalElement;
  paint: CellPaint;
  mode: ColorMode;
  className?: string;
}

/** The element under the pointer (or the selected one) and its value in the current colour mode. */
export function Readout({ element, paint, mode, className }: ReadoutProps) {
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
        className="flex h-14 w-14 shrink-0 flex-col justify-between rounded-xl border p-1.5 leading-none transition-colors"
      >
        <span className="text-[10px] tabular-nums">{element.number}</span>
        <span className="font-display text-2xl font-semibold" style={{ color: paint.foreground }}>
          {element.symbol}
        </span>
      </div>
      <div className="min-w-0">
        <p className="truncate font-display text-lg font-semibold leading-tight">{element.name}</p>
        <p className="truncate text-xs text-muted">
          {CATEGORY_LABELS[element.category]} · {element.electronConfigurationSemantic}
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
