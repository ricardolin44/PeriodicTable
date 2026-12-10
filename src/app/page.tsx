import Link from 'next/link';
import { ArrowRight, Atom, MonitorSmartphone, Palette, Thermometer } from 'lucide-react';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { HeroAtom, type AtomSummary } from '@/components/home/HeroAtom';
import { PeriodicExplorer } from '@/components/explorer/PeriodicExplorer';
import { ELEMENTS } from '@/lib/elements';

const FACTS = [
  { value: '118', label: 'elements' },
  { value: '18', label: 'groups' },
  { value: '7', label: 'periods' },
  { value: '4', label: 'blocks' },
];

const FEATURES = [
  {
    icon: Atom,
    title: 'See inside every atom',
    text: 'Each element opens with a 3D model built from its real electron shells. Drag it around to look from any side.',
  },
  {
    icon: Palette,
    title: 'Recolour by any property',
    text: 'Switch the whole table between category, state of matter, electronegativity, density and year of discovery.',
  },
  {
    icon: Thermometer,
    title: 'Turn up the heat',
    text: 'Slide from absolute zero to 6,000 K and watch which elements melt and boil, in kelvin, Celsius or Fahrenheit.',
  },
  {
    icon: MonitorSmartphone,
    title: 'Made for every screen',
    text: 'The table rearranges itself for phones, tablets and wide monitors, with light and dark themes.',
  },
];

export default function Home() {
  // Only what the hero needs is sent to the browser, not the full dataset.
  const atoms: AtomSummary[] = ELEMENTS.map(({ number, symbol, name, shells }) => ({
    number,
    symbol,
    name,
    shells,
  }));

  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-dots relative overflow-hidden">
          <div className="container grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-24">
            <div className="flex flex-col gap-6">
              <span className="w-fit animate-fade-up rounded-full border border-accent/30 px-3 py-1 text-sm text-accent">
                Interactive periodic table
              </span>
              <h1
                className="animate-fade-up font-display text-[clamp(2.5rem,1.4rem+4.6vw,4.75rem)] font-bold leading-[1.02] tracking-[-0.03em]"
                style={{ animationDelay: '80ms' }}
              >
                Every element,
                <br />
                one living table.
              </h1>
              <p
                className="max-w-xl animate-fade-up text-lg leading-relaxed text-muted"
                style={{ animationDelay: '160ms' }}
              >
                Tap any of the 118 elements to see its atom, its properties and where it sits among
                its neighbours, on a phone, a tablet or a wide monitor.
              </p>
              <div
                className="grid animate-fade-up gap-3 sm:flex sm:flex-wrap"
                style={{ animationDelay: '240ms' }}
              >
                <a
                  href="#table"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-accent px-6 font-semibold text-accent-fg transition-opacity hover:opacity-90"
                >
                  Explore the table
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </a>
                <a
                  href="#features"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-line px-6 font-medium text-fg transition-colors hover:bg-fg/5"
                >
                  What&apos;s inside
                </a>
              </div>
              <dl
                className="grid max-w-md animate-fade-up grid-cols-4 gap-4 pt-4"
                style={{ animationDelay: '320ms' }}
              >
                {FACTS.map(fact => (
                  <div key={fact.label} className="flex flex-col-reverse">
                    <dt className="text-sm text-subtle">{fact.label}</dt>
                    <dd className="font-display text-2xl font-semibold sm:text-3xl">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="animate-fade-up" style={{ animationDelay: '200ms' }}>
              <HeroAtom atoms={atoms} />
            </div>
          </div>
        </section>

        <section
          id="table"
          aria-labelledby="table-title"
          className="scroll-mt-16 border-t border-line/70"
        >
          <div className="container py-14 sm:py-20">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <h2
                  id="table-title"
                  className="font-display text-3xl font-semibold tracking-tight sm:text-4xl"
                >
                  The table
                </h2>
                <p className="mt-3 text-lg text-muted">
                  Recolour it by any property, turn up the temperature, or search for an element.
                </p>
              </div>
              <Link
                href="/periodic-table"
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-accent hover:underline"
              >
                Open full screen
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
            <PeriodicExplorer elements={ELEMENTS} />
          </div>
        </section>

        <section
          id="features"
          aria-labelledby="features-title"
          className="scroll-mt-20 border-t border-line/70"
        >
          <div className="container py-16 sm:py-24">
            <div className="max-w-2xl">
              <h2
                id="features-title"
                className="font-display text-3xl font-semibold tracking-tight sm:text-4xl"
              >
                Built for curiosity
              </h2>
              <p className="mt-3 text-lg text-muted">
                Everything a printed chart can&apos;t do, without getting in the way of the chart.
              </p>
            </div>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <li
                  key={title}
                  className="group flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-accent/40"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-lg font-semibold">{title}</h3>
                  <p className="leading-relaxed text-muted">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
