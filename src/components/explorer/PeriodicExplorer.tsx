'use client';

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { ChevronUp } from 'lucide-react';
import { ROOM_TEMPERATURE, countPhases, paintElement, type ColorMode } from '@/lib/colorModes';
import type { TemperatureUnit } from '@/lib/format';
import type { CategoryKey, ChemicalElement } from '@/lib/periodic';
import { DetailsDialog } from './DetailsDialog';
import { ElementDetails } from './ElementDetails';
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

/** Where the details live: beside the table, in a drawer, or in a bottom sheet. */
const WIDE = '(min-width: 1280px)';
const TABLET = '(min-width: 768px) and (max-width: 1279.98px)';
const matches = (query: string) => window.matchMedia(query).matches;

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
  const [detailsOpen, setDetailsOpen] = useState(false);
  const panelHeadingId = useId();
  const dialogHeadingId = useId();

  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;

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

  const select = useCallback((number: number) => {
    setSelected(number);
    setTabStop(number);
  }, []);

  /** Choosing a cell also opens the drawer on tablets. Wide screens show the panel already. */
  const handleSelect = useCallback(
    (number: number) => {
      select(number);
      if (matches(TABLET)) setDetailsOpen(true);
    },
    [select]
  );

  /** Puts focus back on the element the user ended on (it may differ from the one they opened). */
  const focusCell = useCallback((number: number) => {
    rootRef.current?.querySelectorAll<HTMLElement>(`[data-element="${number}"]`).forEach(cell => {
      if (cell.offsetParent !== null) cell.focus();
    });
  }, []);

  const closeDetails = useCallback(() => {
    setDetailsOpen(false);
    // On phones the dialog hands focus back to the "Details" button by itself.
    if (matches(TABLET)) requestAnimationFrame(() => focusCell(selectedRef.current));
  }, [focusCell]);

  // A newly chosen element starts at the top of its details.
  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
  }, [selected]);

  // The drawer is not used on wide screens, where the details sit beside the table.
  useEffect(() => {
    const wide = window.matchMedia(WIDE);
    const onChange = () => wide.matches && setDetailsOpen(false);
    wide.addEventListener('change', onChange);
    return () => wide.removeEventListener('change', onChange);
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
    select(first.number);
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
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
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
  const readoutProps = { element: elements[currentIndex], paint: paints[currentIndex], mode };

  const selectedIndex = indexByNumber.get(selected) ?? 0;
  const selectedElement = elements[selectedIndex];
  const detailsProps = {
    element: selectedElement,
    previous: elements[selectedIndex - 1],
    next: elements[selectedIndex + 1],
    onStep: select,
    unit,
    onUnit: setUnit,
  };

  /** Left and right arrows step through the elements while the details have focus. */
  const onDetailsKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (isTyping(event.target)) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const step = event.key === 'ArrowLeft' ? detailsProps.previous : detailsProps.next;
    if (step) select(step.number);
  };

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

      <div className="flex flex-col gap-4 xl:grid xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start xl:gap-6 2xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex min-w-0 flex-col gap-4">
          {/* Below desktop size the key sits above the table instead of inside it. */}
          <Key {...keyProps} layout="row" className="lg:hidden" />

          <div className="hidden md:block">
            <StandardTable
              {...tableProps}
              gap={
                <div className="flex h-full flex-col justify-center gap-3 px-[3%] lg:justify-start lg:gap-2.5 lg:py-1">
                  <Readout {...readoutProps} inTable />
                  <Key {...keyProps} layout="stack" className="hidden lg:flex" />
                </div>
              }
            />
          </div>

          <div className="md:hidden">
            <SidewaysTable {...tableProps} />
            <div className="sticky bottom-3 z-20 mt-4 flex items-center gap-2 rounded-2xl border border-line bg-surface/95 p-3 shadow-[0_8px_30px_rgb(0_0_0/0.18)] backdrop-blur">
              <Readout {...readoutProps} className="flex-1" />
              <button
                type="button"
                aria-haspopup="dialog"
                aria-label={`Show details for ${readoutProps.element.name}`}
                onClick={() => {
                  if (hovered !== null) select(hovered);
                  setDetailsOpen(true);
                }}
                className="inline-flex h-11 shrink-0 items-center gap-1 rounded-full bg-accent px-3.5 text-sm font-semibold text-accent-fg after:absolute after:inset-0 after:rounded-2xl"
              >
                Details
                <ChevronUp aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Wide screens: the details stay beside the table. */}
        <aside
          ref={panelRef}
          aria-labelledby={panelHeadingId}
          onKeyDown={onDetailsKeyDown}
          className="sticky top-20 hidden max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface xl:block"
        >
          <ElementDetails {...detailsProps} headingId={panelHeadingId} />
        </aside>
      </div>

      {/* Tablets and phones: a drawer or bottom sheet. */}
      <DetailsDialog
        open={detailsOpen}
        onClose={closeDetails}
        labelledBy={dialogHeadingId}
        contentKey={selected}
      >
        {handle => (
          <div onKeyDown={onDetailsKeyDown}>
            <ElementDetails
              {...detailsProps}
              headingId={dialogHeadingId}
              onClose={closeDetails}
              handle={handle}
            />
          </div>
        )}
      </DetailsDialog>
    </div>
  );
}
