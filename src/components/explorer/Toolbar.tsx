'use client';

import { forwardRef, useId } from 'react';
import { RotateCcw, Search, Thermometer, X } from 'lucide-react';
import {
  COLOR_MODES,
  COLOR_MODE_LABELS,
  MAX_TEMPERATURE,
  ROOM_TEMPERATURE,
  type ColorMode,
} from '@/lib/colorModes';
import { TEMPERATURE_UNITS, formatTemperature, type TemperatureUnit } from '@/lib/format';
import { cn } from '@/lib/utils';

const LABEL = 'text-[11px] font-medium uppercase tracking-wider text-subtle';

/* ---------------------------------------------------------------- search */

interface SearchBoxProps {
  query: string;
  matches: number | null;
  onQuery: (query: string) => void;
  onSubmit: () => void;
  className?: string;
}

export const SearchBox = forwardRef<HTMLInputElement, SearchBoxProps>(function SearchBox(
  { query, matches, onQuery, onSubmit, className },
  ref
) {
  const id = useId();
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className={cn(LABEL, 'sr-only md:not-sr-only')}>
        Search
      </label>
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
        />
        <input
          ref={ref}
          id={id}
          type="search"
          value={query}
          onChange={e => onQuery(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') onSubmit();
            if (e.key === 'Escape' && query) {
              e.preventDefault();
              onQuery('');
            }
          }}
          placeholder="Name, symbol or number"
          autoComplete="off"
          spellCheck={false}
          className={cn(
            'h-11 w-full rounded-xl border border-line bg-bg pl-9 text-base text-fg placeholder:text-subtle focus:border-accent focus:outline-none sm:text-sm [&::-webkit-search-cancel-button]:appearance-none',
            query ? 'pr-28' : 'pr-3 lg:pr-10'
          )}
        />
        <div className="absolute inset-y-0 right-1.5 flex items-center gap-1">
          {query ? (
            <>
              <span className="text-xs tabular-nums text-subtle">
                {matches === 1 ? '1 match' : `${matches} matches`}
              </span>
              <button
                type="button"
                onClick={() => onQuery('')}
                aria-label="Clear search"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-fg/5 hover:text-fg"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </>
          ) : (
            <kbd
              title="Press / to search"
              className="mr-1.5 hidden h-6 min-w-[1.5rem] items-center justify-center rounded-md border border-line px-1.5 text-xs text-subtle lg:inline-flex"
            >
              /
            </kbd>
          )}
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {query ? `${matches === 1 ? '1 element matches' : `${matches} elements match`}` : ''}
      </p>
    </div>
  );
});

/* ------------------------------------------------------------ colour by */

interface ModePickerProps {
  mode: ColorMode;
  onMode: (mode: ColorMode) => void;
  className?: string;
}

export function ModePicker({ mode, onMode, className }: ModePickerProps) {
  const id = useId();
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <span id={id} className={LABEL}>
        Colour by
      </span>
      <div
        role="group"
        aria-labelledby={id}
        className="flex gap-1 overflow-x-auto rounded-xl bg-surface-2 p-1 scrollbar-none max-md:fade-right max-md:pr-10"
      >
        {COLOR_MODES.map(m => (
          <button
            key={m}
            type="button"
            aria-pressed={m === mode}
            onClick={() => onMode(m)}
            className={cn(
              'h-9 shrink-0 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors',
              m === mode
                ? 'bg-surface text-fg shadow-sm ring-1 ring-line'
                : 'text-muted hover:text-fg'
            )}
          >
            {COLOR_MODE_LABELS[m]}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- temperature */

/** K, °C or °F. Shared by the toolbar and the element details. */
export function UnitToggle({
  unit,
  onUnit,
  className,
}: {
  unit: TemperatureUnit;
  onUnit: (unit: TemperatureUnit) => void;
  className?: string;
}) {
  const id = useId();
  return (
    <>
      <span id={id} className="sr-only">
        Temperature unit
      </span>
      <div
        role="group"
        aria-labelledby={id}
        className={cn('flex rounded-md bg-surface-2 p-0.5', className)}
      >
        {TEMPERATURE_UNITS.map(u => (
          <button
            key={u}
            type="button"
            aria-pressed={u === unit}
            onClick={() => onUnit(u)}
            className={cn(
              'h-7 min-w-[2.25rem] rounded px-1.5 text-xs font-medium transition-colors',
              u === unit
                ? 'bg-surface text-fg shadow-sm ring-1 ring-line'
                : 'text-muted hover:text-fg'
            )}
          >
            {u}
          </button>
        ))}
      </div>
    </>
  );
}

interface TemperatureControlProps {
  kelvin: number;
  unit: TemperatureUnit;
  onKelvin: (kelvin: number) => void;
  onUnit: (unit: TemperatureUnit) => void;
  className?: string;
}

export function TemperatureControl({
  kelvin,
  unit,
  onKelvin,
  onUnit,
  className,
}: TemperatureControlProps) {
  const id = useId();
  const text = formatTemperature(kelvin, unit, 0);

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className={LABEL}>
          Temperature
        </label>
        <div className="flex items-center gap-1">
          {kelvin !== ROOM_TEMPERATURE && (
            <button
              type="button"
              onClick={() => onKelvin(ROOM_TEMPERATURE)}
              className="inline-flex h-7 items-center gap-1 rounded-md px-1.5 text-xs font-medium text-accent hover:bg-accent/10"
            >
              <RotateCcw aria-hidden="true" className="h-3 w-3" />
              Room temp
            </button>
          )}
          <UnitToggle unit={unit} onUnit={onUnit} />
        </div>
      </div>
      <div className="flex h-9 items-center gap-2">
        <Thermometer aria-hidden="true" className="h-4 w-4 shrink-0 text-cat-alkaline" />
        <input
          id={id}
          type="range"
          min={0}
          max={MAX_TEMPERATURE}
          step={1}
          value={kelvin}
          onChange={e => onKelvin(Number(e.target.value))}
          aria-valuetext={text}
          className="h-9 min-w-0 flex-1 cursor-pointer accent-accent"
        />
        <output
          htmlFor={id}
          className="w-[5.75rem] shrink-0 text-right text-sm font-medium tabular-nums"
        >
          {text}
        </output>
      </div>
    </div>
  );
}
