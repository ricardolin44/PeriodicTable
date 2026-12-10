'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ROOM_TEMPERATURE, countPhases, paintElement, type ColorMode } from '@/lib/colorModes';
import type { TemperatureUnit } from '@/lib/format';
import type { CategoryKey, ChemicalElement } from '@/lib/periodic';
import { Key } from './Key';
import { Readout } from './Readout';
import { ModePicker, SearchBox, TemperatureControl } from './Toolbar';
import { SidewaysTable, StandardTable } from './tables';

interface PeriodicExplorerProps {
  elements: ChemicalElement[];
  /** Atomic number selected at first. */
  initialSelected?: number;
}

function matchesQuery(e: ChemicalElement, query: string): boolean {
  if (!query) return true;
  return (
    e.name.toLowerCase().includes(query) ||
    e.symbol.toLowerCase() === query ||
    String(e.number) === query
  );
}

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

/**
 * The interactive table: toolbar, key, and the table itself, which is drawn
 * in the standard layout from tablet size up and sideways on phones.
 */
export function PeriodicExplorer({ elements, initialSelected = 26 }: PeriodicExplorerProps) {
  const [mode, setMode] = useState<ColorMode>('category');
  const [kelvin, setKelvin] = useState(ROOM_TEMPERATURE);
  const [unit, setUnit] = useState<TemperatureUnit>('K');
  const [query, setQuery] = useState('');
  const [focusCategory, setFocusCategory] = useState<CategoryKey | null>(null);
  const [selected, setSelected] = useState(initialSelected);
  const [tabStop, setTabStop] = useState(initialSelected);
  const [hovered, setHovered] = useState<number | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const indexByNumber = useMemo(() => new Map(elements.map((e, i) => [e.number, i])), [elements]);

  // Temperature only changes the colours in state mode.
  const paintKelvin = mode === 'state' ? kelvin : ROOM_TEMPERATURE;
  const paints = useMemo(
    () => elements.map(e => paintElement(e, { mode, kelvin: paintKelvin, unit })),
    [elements, mode, paintKelvin, unit]
  );

  const q = query.trim().toLowerCase();
  const activeCategory = mode === 'category' ? focusCategory : null;
  const dimmed = useMemo(
    () =>
      elements.map(
        e => !matchesQuery(e, q) || (activeCategory !== null && e.category !== activeCategory)
      ),
    [elements, q, activeCategory]
  );
  const matchCount = q ? elements.filter(e => matchesQuery(e, q)).length : null;
  const phaseCounts = useMemo(() => countPhases(elements, kelvin), [elements, kelvin]);

  const handleSelect = useCallback((number: number) => {
    setSelected(number);
    setTabStop(number);
  }, []);
  const handleHover = useCallback((number: number | null) => setHovered(number), []);

  const handleKelvin = useCallback((value: number) => {
    setKelvin(value);
    setMode('state');
  }, []);

  /** Enter in the search box selects the first match and scrolls it into view. */
  const handleSearchSubmit = () => {
    const first = elements.find(e => matchesQuery(e, q));
    if (!q || !first) return;
    handleSelect(first.number);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rootRef.current
      ?.querySelectorAll<HTMLElement>(`[data-element="${first.number}"]`)
      .forEach(cell => {
        if (cell.offsetParent === null) return; // In the layout hidden at this screen size.
        cell.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
      });
  };

  // "/" jumps to the search box from anywhere on the page.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTyping(event.target)) return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const current = hovered ?? selected;
  const currentIndex = indexByNumber.get(current) ?? 0;
  const readout = (
    <Readout element={elements[currentIndex]} paint={paints[currentIndex]} mode={mode} />
  );

  const keyProps = {
    mode,
    focusCategory,
    onFocusCategory: setFocusCategory,
    phaseCounts,
  };

  const tableProps = {
    elements,
    paints,
    dimmed,
    selected,
    tabStop,
    onSelect: handleSelect,
    onHover: handleHover,
    onTabStop: setTabStop,
  };

  return (
    <div ref={rootRef} className="flex flex-col gap-4">
      <div className="grid gap-4 rounded-2xl border border-line bg-surface p-3 sm:p-4 md:grid-cols-2 md:gap-x-6 xl:flex xl:items-end">
        <SearchBox
          ref={searchRef}
          query={query}
          matches={matchCount}
          onQuery={setQuery}
          onSubmit={handleSearchSubmit}
          className="xl:w-72"
        />
        <ModePicker mode={mode} onMode={setMode} className="md:col-span-2 md:row-start-2" />
        <TemperatureControl
          kelvin={kelvin}
          unit={unit}
          onKelvin={handleKelvin}
          onUnit={setUnit}
          className="xl:min-w-[19rem] xl:flex-1"
        />
      </div>

      {/* Below desktop size the key sits above the table instead of inside it. */}
      <Key {...keyProps} layout="row" className="lg:hidden" />

      <div className="hidden md:block">
        <StandardTable
          {...tableProps}
          gap={
            <div className="flex h-full flex-col justify-center gap-3 px-[3%] lg:justify-start lg:py-1">
              {readout}
              <Key {...keyProps} layout="stack" className="hidden lg:flex" />
            </div>
          }
        />
      </div>

      <div className="md:hidden">
        <SidewaysTable {...tableProps} />
        <div className="sticky bottom-3 z-20 mt-4 rounded-2xl border border-line bg-surface/95 p-3 shadow-[0_8px_30px_rgb(0_0_0/0.18)] backdrop-blur">
          {readout}
        </div>
      </div>
    </div>
  );
}
