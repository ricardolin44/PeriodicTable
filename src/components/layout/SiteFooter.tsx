import Link from 'next/link';
import { SITE } from '@/lib/site';
import { LogoMark } from './Logo';

const COLUMNS = [
  {
    title: 'Explore',
    links: [
      { href: '/periodic-table', label: 'The table' },
      { href: '/about', label: 'About' },
      { href: '/about#reading', label: 'How to read it' },
    ],
  },
  {
    title: 'Project',
    links: [
      { href: SITE.repoUrl, label: 'Source on GitHub' },
      { href: SITE.issuesUrl, label: 'Report an issue' },
      { href: '/about#credits', label: 'Data and credits' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line/70">
      <div className="container grid gap-10 py-12 sm:grid-cols-[1.5fr_1fr_1fr]">
        <div className="flex max-w-sm flex-col gap-3">
          <div className="flex items-center gap-2.5 font-display text-[17px] font-semibold text-fg">
            <LogoMark />
            {SITE.name}
          </div>
          <p className="text-sm leading-relaxed text-subtle">
            An interactive periodic table for phones, tablets and wide screens. Open source under
            the MIT licence.
          </p>
        </div>
        {COLUMNS.map(column => (
          <div key={column.title} className="flex flex-col gap-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-subtle">
              {column.title}
            </h2>
            <ul className="flex flex-col gap-1">
              {column.links.map(link => (
                <li key={link.label}>
                  {link.href.startsWith('http') ? (
                    <a
                      href={link.href}
                      className="inline-flex min-h-[32px] items-center text-sm text-muted hover:text-fg"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="inline-flex min-h-[32px] items-center text-sm text-muted hover:text-fg"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line/70">
        <div className="container flex flex-wrap items-center justify-between gap-2 py-5 text-xs text-subtle">
          <span>Built with Next.js, Tailwind CSS and Three.js</span>
          <a href={SITE.authorUrl} className="hover:text-fg">
            Made by ricardolin44
          </a>
        </div>
      </div>
    </footer>
  );
}
