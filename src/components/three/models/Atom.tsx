'use client';

import { ElectronShellGroup, SingleNucleus as Nucleus } from './Atom3DComponents';

interface AtomProps {
  /** Electrons per shell, innermost first, e.g. [2, 8, 14, 2] for iron. */
  shells: number[];
}

export default function Atom({ shells }: AtomProps) {
  return (
    <mesh>
      <Nucleus />
      {shells.map((electronCount, index) => (
        <ElectronShellGroup key={index} radius={1.5 + index} electronCount={electronCount} />
      ))}
    </mesh>
  );
}
