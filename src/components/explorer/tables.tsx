'use client';

import { useId, useMemo, useRef, type KeyboardEvent, type ReactNode } from 'react';
import type { CellPaint } from '@/lib/colorModes';
import type { ChemicalElement } from '@/lib/periodic';
import { ElementCell } from './ElementCell';
import { elementForKey, type Positions } from './navigation';

export interface TableProps {
  elements: ChemicalElement[];
  paints: CellPaint[];
  dimmed: boolean[];
  selected: number;
  tabStop: number;
  onSelect: (number: number) => void;
  onHover: (number: number | null) => void;
  onTabStop: (number: number) => void;
}

const GROUPS = Array.from({ length: 18 }, (_, i) => i + 1);
const PERIODS = Array.from({ length: 7 }, (_, i) => i + 1);

/** Moves focus between cells with the arrow keys, Home and End. */
function useArrowKeys(positions: Positions, onTabStop: (number: number) => void) {
  const ref = useRef<HTMLDivElement>(null);
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = elementForKey(event, positions);
    if (next === null) return;
    event.preventDefault();
    onTabStop(next);
    ref.current?.querySelector<HTMLElement>(`[data-element="${next}"]`)?.focus();
  };
  return { ref, onKeyDown };
}

function KeyboardHint({ id }: { id: string }) {
  return (
    <p id={id} className="sr-only">
      Use the arrow keys to move between elements and Enter to select one.
    </p>
  );
}

function Placeholder({ label, style }: { label: string; style: React.CSSProperties }) {
  return (
    <div
      aria-hidden="true"
      style={style}
      className="pt-label flex items-center justify-center rounded-lg border border-dashed border-line text-center leading-tight text-subtle"
    >
      {label}
    </div>
  );
}

/* ------------------------------------------------------------- standard */

interface StandardTableProps extends TableProps {
  /** Shown in the empty space above the transition metals. */
  gap?: ReactNode;
}

/** The familiar 18-column layout, scaled to its container. */
export function StandardTable({ gap, ...props }: StandardTableProps) {
  const { elements, paints, dimmed, selected, tabStop, onSelect, onHover, onTabStop } = props;
  const positions = useMemo<Positions>(
    () => new Map(elements.map(e => [e.number, { x: e.column, y: e.row }])),
    [elements]
  );
  const { ref, onKeyDown } = useArrowKeys(positions, onTabStop);
  const hintId = useId();

  return (
    <div className="pt-standard">
      <KeyboardHint id={hintId} />
      <div
        ref={ref}
        role="group"
        aria-label="Periodic table"
        aria-describedby={hintId}
        onKeyDown={onKeyDown}
        onMouseLeave={() => onHover(null)}
        className="pt-standard-grid"
      >
        {GROUPS.map(g => (
          <span
            key={`g${g}`}
            aria-hidden="true"
            className="pt-label pb-0.5 text-center tabular-nums text-subtle"
            style={{ gridColumn: g + 1, gridRow: 1 }}
          >
            {g}
          </span>
        ))}
        {PERIODS.map(p => (
          <span
            key={`p${p}`}
            aria-hidden="true"
            className="pt-label flex items-center tabular-nums text-subtle"
            style={{ gridColumn: 1, gridRow: p + 1 }}
          >
            {p}
          </span>
        ))}

        {gap && (
          <div
            className="min-h-0 min-w-0 overflow-hidden [container-type:size]"
            style={{ gridColumn: '4 / 14', gridRow: '2 / 5' }}
          >
            {gap}
          </div>
        )}

        <Placeholder label="57–71" style={{ gridColumn: 4, gridRow: 7 }} />
        <Placeholder label="89–103" style={{ gridColumn: 4, gridRow: 8 }} />
        <div
          aria-hidden="true"
          className="h-[clamp(6px,1.4cqi,18px)]"
          style={{ gridColumn: 1, gridRow: 9 }}
        />

        {elements.map((e, i) => (
          <ElementCell
            key={e.number}
            element={e}
            paint={paints[i]}
            selected={e.number === selected}
            tabStop={e.number === tabStop}
            dimmed={dimmed[i]}
            gridColumn={e.column + 1}
            gridRow={e.row + 1}
            onSelect={onSelect}
            onHover={onHover}
          />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- sideways */

const F_BLOCK_ROWS = [
  { row: 9, title: 'Lanthanoids', range: '57–71', top: 20 },
  { row: 10, title: 'Actinoids', range: '89–103', top: 24 },
];

/**
 * The table turned sideways for phones: periods run across and groups run
 * down, so every cell keeps a full-size tap target. The f-block follows below.
 */
export function SidewaysTable(props: TableProps) {
  const { elements, paints, dimmed, selected, tabStop, onSelect, onHover, onTabStop } = props;

  const { main, fBlock, positions } = useMemo(() => {
    const indexed = elements.map((e, i) => ({ e, i }));
    const main = indexed.filter(({ e }) => e.row <= 7);
    const fBlock = F_BLOCK_ROWS.map(block => ({
      ...block,
      items: indexed.filter(({ e }) => e.row === block.row),
    }));
    const positions: Positions = new Map(
      main.map(({ e }) => [e.number, { x: e.row, y: e.column }])
    );
    fBlock.forEach(block =>
      block.items.forEach(({ e }, k) =>
        positions.set(e.number, { x: 1 + (k % 5), y: block.top + Math.floor(k / 5) })
      )
    );
    return { main, fBlock, positions };
  }, [elements]);

  const { ref, onKeyDown } = useArrowKeys(positions, onTabStop);
  const hintId = useId();

  const cell = (
    { e, i }: { e: ChemicalElement; i: number },
    place?: { col: number; row: number }
  ) => (
    <ElementCell
      key={e.number}
      element={e}
      paint={paints[i]}
      selected={e.number === selected}
      tabStop={e.number === tabStop}
      dimmed={dimmed[i]}
      gridColumn={place?.col}
      gridRow={place?.row}
      onSelect={onSelect}
      onHover={onHover}
    />
  );

  return (
    <div className="pt-sideways">
      <KeyboardHint id={hintId} />
      <div
        ref={ref}
        role="group"
        aria-label="Periodic table"
        aria-describedby={hintId}
        onKeyDown={onKeyDown}
        className="flex flex-col gap-6"
      >
        <div className="grid grid-cols-[1.25rem_repeat(7,minmax(0,1fr))] gap-1">
          <span
            aria-hidden="true"
            className="flex items-end text-[9px] leading-none text-subtle"
            style={{ gridColumn: 1, gridRow: 1 }}
            title="Groups down, periods across"
          >
            G\P
          </span>
          {PERIODS.map(p => (
            <span
              key={`p${p}`}
              aria-hidden="true"
              className="pb-0.5 text-center text-[10px] tabular-nums text-subtle"
              style={{ gridColumn: p + 1, gridRow: 1 }}
            >
              {p}
            </span>
          ))}
          {GROUPS.map(g => (
            <span
              key={`g${g}`}
              aria-hidden="true"
              className="flex items-center text-[10px] tabular-nums text-subtle"
              style={{ gridColumn: 1, gridRow: g + 1 }}
            >
              {g}
            </span>
          ))}
          <Placeholder label="La–Lu" style={{ gridColumn: 7, gridRow: 4, fontSize: 9 }} />
          <Placeholder label="Ac–Lr" style={{ gridColumn: 8, gridRow: 4, fontSize: 9 }} />
          {main.map(item => cell(item, { col: item.e.row + 1, row: item.e.column + 1 }))}
        </div>

        {fBlock.map(block => (
          <section key={block.row} aria-label={block.title} className="flex flex-col gap-2">
            <h3 className="text-xs font-medium uppercase tracking-wider text-subtle">
              {block.title} · {block.range}
            </h3>
            <div className="grid grid-cols-5 gap-1">{block.items.map(item => cell(item))}</div>
          </section>
        ))}
      </div>
    </div>
  );
}
