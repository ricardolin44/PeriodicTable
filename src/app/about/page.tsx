import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Atom, Keyboard, MonitorSmartphone, Palette, Thermometer } from 'lucide-react';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { MiniTable } from '@/components/MiniTable';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'About',
  description:
    'What Periodic Table Explorer does, how to read the table, and where the data comes from.',
};

const FEATURES = [
  {
    icon: Atom,
    title: 'Inspect every element',
    text: 'Open any of the 118 elements for its properties, a photo, and a 3D model of its electron shells you can turn around.',
  },
  {
    icon: Palette,
    title: 'Recolour the table',
    text: 'Colour the elements by category, state of matter, electronegativity, density or the year they were discovered.',
  },
  {
    icon: Thermometer,
    title: 'Turn up the heat',
    text: 'Drag the temperature from absolute zero to 6,000 K and watch elements melt and boil.',
  },
  {
    icon: MonitorSmartphone,
    title: 'Use it on any screen',
    text: 'On a phone the table turns sideways so every element stays big enough to tap. Light and dark themes included.',
  },
];

const SHORTCUTS = [
  { keys: ['←', '→', '↑', '↓'], action: 'Move between elements in the table' },
  { keys: ['Enter'], action: 'Open the focused element' },
  { keys: ['/'], action: 'Jump to search' },
  { keys: ['Esc'], action: 'Close the element details' },
];

const BLOCK_COLORS = {
  s: 'bg-cat-alkali/70',
  p: 'bg-cat-halogen/70',
  d: 'bg-cat-transition/70',
  f: 'bg-cat-actinoid/70',
};

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-dots border-b border-line/70">
          <div className="container flex flex-col gap-6 py-16 sm:py-24">
            <span className="w-fit rounded-full border border-accent/30 px-3 py-1 text-sm text-accent">
              About
            </span>
            <h1 className="max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
              A periodic table you can explore, not just read.
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-muted">
              Periodic Table Explorer turns the familiar chart into something you can poke at: open
              an element, recolour the whole table by a property, or heat it up and watch what
              changes. It works the same on a phone, a tablet or a wide monitor.
            </p>
          </div>
        </section>

        <section aria-labelledby="features-title" className="container py-16 sm:py-20">
          <h2 id="features-title" className="font-display text-3xl font-semibold tracking-tight">
            What you can do
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="flex gap-4 rounded-2xl border border-line bg-surface p-6 shadow-sm shadow-black/5"
              >
                <Icon aria-hidden="true" className="mt-0.5 h-6 w-6 flex-none text-accent" />
                <div>
                  <h3 className="font-display text-lg font-semibold">{title}</h3>
                  <p className="mt-1.5 leading-relaxed text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="reading"
          aria-labelledby="reading-title"
          className="scroll-mt-20 border-y border-line/70 bg-surface-2/50"
        >
          <div className="container py-16 sm:py-20">
            <h2 id="reading-title" className="font-display text-3xl font-semibold tracking-tight">
              How to read the table
            </h2>
            <p className="mt-3 max-w-2xl text-muted">
              The table's shape is not arbitrary: where an element sits tells you a lot about how it
              behaves.
            </p>
            <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-6">
              <article className="flex flex-col gap-4">
                <MiniTable
                  label="Group 17, the halogens, highlighted as a column"
                  colorFor={e => (e.column === 17 && e.row <= 7 ? 'bg-accent' : 'bg-fg/15')}
                />
                <h3 className="font-display text-xl font-semibold">Columns are groups</h3>
                <p className="leading-relaxed text-muted">
                  Elements in a column have the same number of outer electrons, so they react in
                  similar ways, like the halogens in group 17.
                </p>
              </article>
              <article className="flex flex-col gap-4">
                <MiniTable
                  label="Period 4 highlighted as a row"
                  colorFor={e => (e.row === 4 ? 'bg-accent' : 'bg-fg/15')}
                />
                <h3 className="font-display text-xl font-semibold">Rows are periods</h3>
                <p className="leading-relaxed text-muted">
                  Each new row adds an electron shell. Moving right along a row, the nucleus gains
                  protons and holds its electrons more tightly.
                </p>
              </article>
              <article className="flex flex-col gap-4">
                <MiniTable
                  label="The s, p, d and f blocks in four colours"
                  colorFor={e => BLOCK_COLORS[e.block]}
                />
                <h3 className="font-display text-xl font-semibold">Blocks are orbitals</h3>
                <p className="leading-relaxed text-muted">
                  The s, p, d and f blocks show which kind of orbital the outermost electrons fill,
                  which is why the table has its familiar shape.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section aria-labelledby="shortcuts-title" className="container py-16 sm:py-20">
          <div className="flex items-center gap-3">
            <Keyboard aria-hidden="true" className="h-6 w-6 text-accent" />
            <h2 id="shortcuts-title" className="font-display text-3xl font-semibold tracking-tight">
              Keyboard shortcuts
            </h2>
          </div>
          <table className="mt-8 w-full max-w-2xl border-separate border-spacing-0 overflow-hidden rounded-2xl border border-line bg-surface text-left">
            <thead>
              <tr>
                <th
                  scope="col"
                  className="w-2/5 border-b border-line px-5 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-subtle"
                >
                  Keys
                </th>
                <th
                  scope="col"
                  className="border-b border-line px-5 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-subtle"
                >
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {SHORTCUTS.map((shortcut, i) => (
                <tr key={shortcut.action}>
                  <td
                    className={`px-5 py-3.5 ${i < SHORTCUTS.length - 1 ? 'border-b border-line' : ''}`}
                  >
                    <span className="flex flex-wrap gap-1.5">
                      {shortcut.keys.map(key => (
                        <kbd
                          key={key}
                          className="min-w-[2rem] rounded-md border border-line bg-surface-2 px-2 py-1 text-center font-sans text-sm text-fg"
                        >
                          {key}
                        </kbd>
                      ))}
                    </span>
                  </td>
                  <td
                    className={`px-5 py-3.5 text-muted ${i < SHORTCUTS.length - 1 ? 'border-b border-line' : ''}`}
                  >
                    {shortcut.action}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section
          id="credits"
          aria-labelledby="credits-title"
          className="scroll-mt-20 border-t border-line/70"
        >
          <div className="container grid gap-10 py-16 sm:py-20 md:grid-cols-[1fr_1.4fr]">
            <h2 id="credits-title" className="font-display text-3xl font-semibold tracking-tight">
              Data and credits
            </h2>
            <dl className="grid gap-6">
              <div>
                <dt className="font-semibold">Element data</dt>
                <dd className="mt-1 leading-relaxed text-muted">
                  Properties come from a public periodic-table dataset bundled with the app. Every
                  element links to its Wikipedia article for further reading. Values marked “—” are
                  unknown or not measured.
                </dd>
              </div>
              <div>
                <dt className="font-semibold">Element photos</dt>
                <dd className="mt-1 leading-relaxed text-muted">
                  Photos come from{' '}
                  <a
                    href="https://images-of-elements.com"
                    className="text-accent underline underline-offset-2 hover:decoration-2"
                  >
                    images-of-elements.com
                  </a>{' '}
                  and{' '}
                  <a
                    href="https://commons.wikimedia.org"
                    className="text-accent underline underline-offset-2 hover:decoration-2"
                  >
                    Wikimedia Commons
                  </a>
                  . Each one is credited under the photo with its author and licence.
                </dd>
              </div>
              <div>
                <dt className="font-semibold">3D atoms</dt>
                <dd className="mt-1 leading-relaxed text-muted">
                  Each atom is drawn live with Three.js from the element’s electron shells. It is a
                  Bohr-style picture: helpful for counting electrons, not a literal image of an
                  atom.
                </dd>
              </div>
              <div>
                <dt className="font-semibold">Source code</dt>
                <dd className="mt-1 leading-relaxed text-muted">
                  The project is open source on{' '}
                  <a
                    href={SITE.repoUrl}
                    className="text-accent underline underline-offset-2 hover:decoration-2"
                  >
                    GitHub
                  </a>
                  . Suggestions and fixes are welcome.
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="container pb-20">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-line bg-surface p-8 sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight">
                Ready to explore?
              </h2>
              <p className="mt-1 text-muted">All 118 elements are one tap away.</p>
            </div>
            <Link
              href="/periodic-table"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-accent px-6 font-semibold text-accent-fg transition-opacity hover:opacity-90"
            >
              Open the table
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
