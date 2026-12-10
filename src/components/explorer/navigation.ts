import type { KeyboardEvent } from 'react';

export interface Point {
  x: number;
  y: number;
}

export type Positions = Map<number, Point>;

type Direction = 'left' | 'right' | 'up' | 'down';

const KEY_DIRECTIONS: Record<string, Direction> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

/**
 * The nearest element in a direction. It stays in the same row or column when
 * it can, so arrows skip the gaps in the table instead of getting stuck there.
 */
function nearest(from: number, direction: Direction, positions: Positions): number | null {
  const start = positions.get(from);
  if (!start) return null;
  let best: number | null = null;
  let bestScore = Infinity;
  positions.forEach((p, number) => {
    const dx = p.x - start.x;
    const dy = p.y - start.y;
    const horizontal = direction === 'left' || direction === 'right';
    const ahead = { left: -dx, right: dx, up: -dy, down: dy }[direction];
    const aside = Math.abs(horizontal ? dy : dx);
    if (ahead <= 0) return;
    const score = aside * 100 + ahead;
    if (score < bestScore) {
      bestScore = score;
      best = number;
    }
  });
  return best;
}

function rowEnd(from: number, end: 'first' | 'last', positions: Positions): number | null {
  const start = positions.get(from);
  if (!start) return null;
  let best: number | null = null;
  let bestX = end === 'first' ? Infinity : -Infinity;
  positions.forEach((p, number) => {
    if (p.y !== start.y) return;
    if (end === 'first' ? p.x < bestX : p.x > bestX) {
      bestX = p.x;
      best = number;
    }
  });
  return best;
}

/**
 * Arrow keys, Home and End for a table of element buttons (each with a
 * data-element attribute). Returns the element that should take focus, or null.
 */
export function elementForKey(event: KeyboardEvent, positions: Positions): number | null {
  const target = event.target as HTMLElement;
  const from = Number(target.dataset.element);
  if (!from) return null;
  if (event.key in KEY_DIRECTIONS) return nearest(from, KEY_DIRECTIONS[event.key], positions);
  if (event.key === 'Home') return rowEnd(from, 'first', positions);
  if (event.key === 'End') return rowEnd(from, 'last', positions);
  return null;
}
