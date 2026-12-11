'use client';

import { Component, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { Pause, Play } from 'lucide-react';
import { useTheme } from '@/components/theme/useTheme';
import type { ChemicalElement } from '@/lib/periodic';
import { cn } from '@/lib/utils';
import { OrbitAtom } from './OrbitAtom';
import type { AtomColors } from './AtomScene';

const AtomScene = dynamic(() => import('./AtomScene'), { ssr: false });

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/** Remembered while the page is open, so pausing one atom pauses them all. */
let pausedByVisitor: boolean | null = null;

/** Renders `fallback` if the scene throws, e.g. when WebGL is unavailable. */
class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** "133 77 14" (a CSS variable's RGB triplet) → "#854d0e". */
function tripletToHex(triplet: string, fallback: string) {
  const parts = triplet.trim().split(/\s+/).map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return fallback;
  return `#${parts.map(n => n.toString(16).padStart(2, '0')).join('')}`;
}

function readColors(element: HTMLElement, category: string): AtomColors {
  const style = getComputedStyle(element);
  const accent = tripletToHex(style.getPropertyValue(`--cat-${category}`), '#3b82f6');
  return {
    electron: accent,
    orbit: accent,
    proton: accent,
    neutron: tripletToHex(style.getPropertyValue('--subtle'), '#8a93a6'),
  };
}

/**
 * A 3D Bohr model of one element that sizes itself to its container. three.js loads
 * only when the atom comes near the screen; the animation stops while it is off
 * screen, starts paused for visitors who prefer reduced motion, and can be paused.
 */
export function Atom3D({ element, className }: { element: ChemicalElement; className?: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [colors, setColors] = useState<AtomColors | null>(null);
  const { theme } = useTheme();

  const protons = element.number;
  const neutrons = Math.max(0, Math.round(element.atomicMass) - protons);
  const shells = element.shells.join(', ');
  const label = `3D Bohr model of ${element.name}: ${protons} protons and ${neutrons} neutrons in the nucleus, ${shells} electrons per shell`;

  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION);
    // The motion setting only exists in the browser, so it is read after hydration;
    // the server always renders the playing state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPlaying(pausedByVisitor === null ? !query.matches : !pausedByVisitor);
    const onChange = () => {
      if (query.matches) setPlaying(false);
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: '150px' }
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (stageRef.current) setColors(readColors(stageRef.current, element.category));
  }, [element.category, theme]);

  const togglePlaying = () => {
    pausedByVisitor = playing;
    setPlaying(!playing);
  };

  const fallback = (
    <div className="absolute inset-0 flex items-center justify-center p-[6%]">
      <div className="aspect-square h-full">
        <OrbitAtom
          symbol={element.symbol}
          shells={element.shells}
          colorVar={`--cat-${element.category}`}
        />
      </div>
    </div>
  );

  return (
    <figure
      className={cn('relative', className)}
      style={{ '--orbit': `var(--cat-${element.category})` } as CSSProperties}
    >
      <div
        ref={stageRef}
        role="img"
        aria-label={label}
        className="relative aspect-[3/2] overflow-hidden rounded-2xl border border-line bg-surface-2/50"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(closest-side,rgb(var(--orbit)/0.18),transparent)]"
        />
        {near && colors && (
          <SceneBoundary fallback={fallback}>
            <div
              className={cn(
                'absolute inset-0 transition-opacity duration-500',
                ready ? 'opacity-100' : 'opacity-0'
              )}
            >
              <AtomScene
                shells={element.shells}
                protons={protons}
                neutrons={neutrons}
                colors={colors}
                playing={playing && visible}
                onReady={() => setReady(true)}
              />
            </div>
          </SceneBoundary>
        )}
      </div>
      <figcaption className="pointer-events-none absolute bottom-2.5 left-3 text-[11px] text-subtle">
        <span className="hidden [@media(pointer:fine)]:inline">Drag to rotate</span>
        <span className="[@media(pointer:fine)]:hidden">Swipe sideways to rotate</span>
      </figcaption>
      <button
        type="button"
        onClick={togglePlaying}
        aria-label={playing ? 'Pause animation' : 'Play animation'}
        title={playing ? 'Pause animation' : 'Play animation'}
        className="absolute bottom-1.5 right-1.5 inline-flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-fg/5 hover:text-fg"
      >
        {playing ? (
          <Pause aria-hidden="true" className="h-4 w-4" />
        ) : (
          <Play aria-hidden="true" className="h-4 w-4" />
        )}
      </button>
    </figure>
  );
}
