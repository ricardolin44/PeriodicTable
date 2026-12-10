'use client';

import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { OrbitAtom } from '@/components/atom/OrbitAtom';

export interface AtomSummary {
  number: number;
  symbol: string;
  name: string;
  shells: number[];
}

interface HeroAtomProps {
  atoms: AtomSummary[];
  initialNumber?: number;
}

export function HeroAtom({ atoms, initialNumber = 10 }: HeroAtomProps) {
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      atoms.findIndex(a => a.number === initialNumber)
    )
  );
  const atom = atoms[index];

  const showAnother = () => {
    let next = index;
    while (next === index) next = Math.floor(Math.random() * atoms.length);
    setIndex(next);
  };

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="w-full max-w-[min(380px,85vw)]">
        <OrbitAtom
          key={atom.number}
          symbol={atom.symbol}
          shells={atom.shells}
          label={`Bohr model of ${atom.name}: ${atom.shells.join(', ')} electrons per shell`}
        />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-muted">
        <span aria-live="polite">
          <span className="font-medium text-fg">{atom.name}</span> · {atom.shells.join(' · ')}{' '}
          electrons
        </span>
        <button
          type="button"
          onClick={showAnother}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line px-4 font-medium text-fg transition-colors hover:border-accent/50 hover:bg-accent/10"
        >
          <RefreshCw aria-hidden="true" className="h-4 w-4" />
          Another element
        </button>
      </div>
    </div>
  );
}
