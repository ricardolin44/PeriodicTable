import { ELEMENTS, type ChemicalElement } from '@/lib/elements';
import { cn } from '@/lib/utils';

interface MiniTableProps {
  /** Tailwind background class for each element's dot. */
  colorFor: (element: ChemicalElement) => string;
  label: string;
  className?: string;
}

/** A tiny dot-map of the periodic table, used to illustrate groups, periods and blocks. */
export function MiniTable({ colorFor, label, className }: MiniTableProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        'grid grid-cols-[repeat(18,minmax(0,1fr))] gap-[2px] rounded-2xl bg-surface-2 p-4',
        className
      )}
    >
      {ELEMENTS.map(e => (
        <span
          key={e.number}
          className={cn('aspect-square rounded-[2px]', colorFor(e))}
          style={{ gridColumn: e.column, gridRow: e.row }}
        />
      ))}
      <span className="h-1" style={{ gridColumn: 1, gridRow: 8 }} />
    </div>
  );
}
