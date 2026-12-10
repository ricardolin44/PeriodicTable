import type { Metadata } from 'next';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { PeriodicExplorer } from '@/components/explorer/PeriodicExplorer';
import { ELEMENTS } from '@/lib/elements';

export const metadata: Metadata = {
  title: 'Table',
  description:
    'All 118 elements, coloured by category, state, electronegativity, density or year of discovery.',
};

export default function PeriodicTablePage() {
  return (
    <>
      <SiteHeader />
      <main className="container py-8 sm:py-10">
        <div className="mb-6 max-w-2xl">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            The periodic table
          </h1>
          <p className="mt-2 text-muted">
            Recolour it by any property, turn up the temperature, or search for an element.
            <span className="hidden lg:inline"> Arrow keys move between elements.</span>
          </p>
        </div>
        <PeriodicExplorer elements={ELEMENTS} />
      </main>
      <SiteFooter />
    </>
  );
}
