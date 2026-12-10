import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils';

interface OrbitAtomProps {
  symbol: string;
  /** Electrons per shell, innermost first. */
  shells: number[];
  /** CSS colour variable holding an RGB triplet, e.g. "--accent" or "--cat-halogen". */
  colorVar?: string;
  className?: string;
  /** Accessible description; the drawing is hidden from screen readers when omitted. */
  label?: string;
}

const NUCLEUS_RADIUS = 9; // % of the atom's width
const OUTER_RADIUS = 47;

/**
 * A lightweight, CSS-only Bohr model. All sizes are relative to the atom's own width
 * (container query units), so it scales with whatever box it is placed in.
 */
export function OrbitAtom({
  symbol,
  shells,
  colorVar = '--accent',
  className,
  label,
}: OrbitAtomProps) {
  const count = shells.length;
  const dot = `clamp(4px, ${Math.max(1.1, 2.4 - count * 0.18)}cqi, 9px)`;

  return (
    <div
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('relative aspect-square w-full [container-type:inline-size]', className)}
      style={{ '--orbit': `var(${colorVar})` } as CSSProperties}
    >
      <div className="absolute inset-[22%] rounded-full bg-[radial-gradient(circle,rgb(var(--orbit)/0.22),transparent_70%)]" />
      {shells.map((electrons, i) => {
        const radius = NUCLEUS_RADIUS + ((OUTER_RADIUS - NUCLEUS_RADIUS) * (i + 1)) / count;
        return (
          <div
            key={i}
            className="absolute inset-0 animate-[spin_linear_infinite]"
            style={{
              animationDuration: `${18 + i * 8}s`,
              animationDirection: i % 2 ? 'reverse' : 'normal',
            }}
          >
            <span
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[rgb(var(--orbit)/0.22)]"
              style={{ width: `${radius * 2}%`, height: `${radius * 2}%` }}
            />
            {Array.from({ length: electrons }, (_, k) => (
              <span
                key={k}
                className="absolute left-1/2 top-1/2 rounded-full bg-[rgb(var(--orbit))] shadow-[0_0_10px_rgb(var(--orbit)/0.8)]"
                style={{
                  width: dot,
                  height: dot,
                  margin: `calc(${dot} / -2) 0 0 calc(${dot} / -2)`,
                  transform: `rotate(${(360 * k) / electrons}deg) translateX(${radius}cqi)`,
                }}
              />
            ))}
          </div>
        );
      })}
      <div className="absolute left-1/2 top-1/2 flex aspect-square w-[17%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-fg font-display text-[5.5cqi] font-bold text-bg shadow-[0_0_48px_rgb(var(--orbit)/0.55)]">
        {symbol}
      </div>
    </div>
  );
}
