'use client';

import { RAMP, RAMP_KEYS, STATE_COLORS, type ColorMode, type PhaseAt } from '@/lib/colorModes';
import { CATEGORY_KEYS, CATEGORY_SHORT_LABELS, type CategoryKey } from '@/lib/periodic';
import { cn } from '@/lib/utils';

interface KeyProps {
  mode: ColorMode;
  focusCategory: CategoryKey | null;
  onFocusCategory: (category: CategoryKey | null) => void;
  phaseCounts: Record<PhaseAt, number>;
  /** "row" scrolls sideways (phones and tablets); "stack" wraps (inside the table). */
  layout: 'row' | 'stack';
  className?: string;
}

const STATE_KEY: { phase: PhaseAt; label: string; color: string }[] = [
  { phase: 'solid', label: 'Solid', color: STATE_COLORS.solid },
  { phase: 'liquid', label: 'Liquid', color: STATE_COLORS.liquid },
  { phase: 'gas', label: 'Gas', color: STATE_COLORS.gas },
  { phase: 'unknown', label: 'No data', color: 'rgb(var(--surface-2))' },
];

const Note = ({ children }: { children: React.ReactNode }) => (
  <p className="text-xs leading-snug text-subtle">{children}</p>
);

/** Explains the current colours. In category mode the chips also highlight a category. */
export function Key({
  mode,
  focusCategory,
  onFocusCategory,
  phaseCounts,
  layout,
  className,
}: KeyProps) {
  const row = layout === 'row';

  if (mode === 'category') {
    return (
      <div className={cn('flex flex-col gap-2', className)}>
        <div
          role="group"
          aria-label="Highlight a category"
          className={cn(
            'flex gap-1.5',
            row
              ? 'fade-right -mx-4 overflow-x-auto px-4 pb-1 pr-10 scrollbar-none sm:-mx-6 sm:px-6 sm:pr-12'
              : 'flex-wrap gap-1'
          )}
        >
          {CATEGORY_KEYS.map(key => {
            const on = focusCategory === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() => onFocusCategory(on ? null : key)}
                style={{ '--c': `var(--cat-${key})` } as React.CSSProperties}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border font-medium transition-[opacity,background-color,border-color]',
                  row ? 'h-9 px-3 text-xs' : 'h-7 px-2 text-[11px]',
                  on
                    ? 'border-[rgb(var(--c))] bg-[rgb(var(--c)/0.14)] text-fg'
                    : 'border-line text-muted hover:border-[rgb(var(--c)/0.6)] hover:text-fg',
                  focusCategory && !on && 'opacity-60'
                )}
              >
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[rgb(var(--c))]" />
                {CATEGORY_SHORT_LABELS[key]}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (mode === 'state') {
    return (
      <div className={cn('flex flex-col gap-2', className)}>
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
          {STATE_KEY.map(({ phase, label, color }) => (
            <li key={phase} className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-[3px] ring-1 ring-inset ring-fg/15"
                style={{ background: color }}
              />
              {label}
              <span className="tabular-nums text-subtle">{phaseCounts[phase]}</span>
            </li>
          ))}
        </ul>
        <Note>Drag the temperature to melt and boil the table.</Note>
      </div>
    );
  }

  const ramp = RAMP_KEYS[mode];
  if (!ramp) return null;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div
        aria-hidden="true"
        className="h-3 rounded-full"
        style={{ background: `linear-gradient(90deg, ${RAMP.join(', ')})` }}
      />
      <div className="flex justify-between gap-4 text-xs tabular-nums text-muted">
        <span>{ramp.min}</span>
        <span>{ramp.max}</span>
      </div>
      <Note>{ramp.note}</Note>
    </div>
  );
}
