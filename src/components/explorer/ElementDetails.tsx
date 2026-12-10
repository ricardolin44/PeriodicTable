'use client';

import { useId, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import { OrbitAtom } from '@/components/atom/OrbitAtom';
import {
  capitalize,
  configurationParts,
  formatDensity,
  formatDiscovery,
  formatSigned,
  formatTemperature,
  formatValue,
  parseConfiguration,
  type TemperatureUnit,
} from '@/lib/format';
import { CATEGORY_LABELS, physicalValuesNote, type ChemicalElement } from '@/lib/periodic';
import { UnitToggle } from './Toolbar';

interface ElementDetailsProps {
  element: ChemicalElement;
  previous?: ChemicalElement;
  next?: ChemicalElement;
  onStep: (number: number) => void;
  unit: TemperatureUnit;
  onUnit: (unit: TemperatureUnit) => void;
  /** Given when the details are in a drawer or sheet that can close. */
  onClose?: () => void;
  /** Id for the element name, so a dialog can be labelled by it. */
  headingId?: string;
  /** Extra content above the header, such as a sheet's drag handle. */
  handle?: ReactNode;
}

const SECTION_TITLE = 'text-[11px] font-medium uppercase tracking-wider text-subtle';

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-fg/5 hover:text-fg disabled:pointer-events-none disabled:opacity-30"
    >
      {children}
    </button>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line/60 py-2 last:border-0">
      <dt className="shrink-0 text-sm text-muted">{label}</dt>
      <dd className="min-w-0 text-right text-sm font-medium tabular-nums [overflow-wrap:anywhere]">
        {children}
      </dd>
    </div>
  );
}

function Section({
  title,
  action,
  note,
  children,
}: {
  title: string;
  action?: ReactNode;
  /** A remark shown under the list, such as why its values are estimates. */
  note?: string | null;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-1">
      <div className="flex min-h-[2rem] items-center justify-between gap-2">
        <h3 id={id} className={SECTION_TITLE}>
          {title}
        </h3>
        {action}
      </div>
      <dl>{children}</dl>
      {note && <p className="pt-1 text-xs leading-snug text-subtle">{note}</p>}
    </section>
  );
}

function Configuration({ semantic }: { semantic: string }) {
  const { text, predicted } = parseConfiguration(semantic);
  return (
    <>
      {configurationParts(text).map((part, i) =>
        part.sup ? <sup key={i}>{part.text}</sup> : <span key={i}>{part.text}</span>
      )}
      {predicted && <span className="font-normal text-subtle"> (predicted)</span>}
    </>
  );
}

/** "CC BY 3.0 <https://…>, via Wikimedia Commons, source: https://…" → readable text and links. */
function parseAttribution(attribution: string) {
  const licenceUrl = /<(https?:[^>]+)>/.exec(attribution)?.[1];
  const sourceUrl = /source:\s*(https?:\S+)/.exec(attribution)?.[1];
  const credit = attribution
    .replace(/<https?:[^>]+>/g, '')
    .replace(/,?\s*source:\s*https?:\S+/, '')
    .replace(/\s+,/g, ',')
    .replace(/[\s,]+$/, '')
    .trim();
  return { credit, licenceUrl, sourceUrl };
}

function Photo({ element }: { element: ChemicalElement }) {
  const [failed, setFailed] = useState(false);
  if (!element.image || failed) return null;
  const { credit, licenceUrl, sourceUrl } = parseAttribution(element.image.attribution);
  return (
    <figure className="flex flex-col gap-2">
      <div className="aspect-[4/3] overflow-hidden rounded-xl bg-surface-2">
        <img
          src={element.image.url}
          alt={element.image.title}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
      <figcaption className="text-xs leading-snug text-subtle">
        {element.image.title}
        <span className="mt-0.5 block">
          Photo: {credit}
          {licenceUrl && (
            <>
              {' · '}
              <a href={licenceUrl} className="underline hover:text-fg" rel="noreferrer">
                Licence
              </a>
            </>
          )}
          {sourceUrl && (
            <>
              {' · '}
              <a href={sourceUrl} className="underline hover:text-fg" rel="noreferrer">
                Source
              </a>
            </>
          )}
        </span>
      </figcaption>
    </figure>
  );
}

/**
 * Everything about one element. Used as the side panel on wide screens and
 * inside the drawer (tablets) and bottom sheet (phones).
 */
export function ElementDetails({
  element: e,
  previous,
  next,
  onStep,
  unit,
  onUnit,
  onClose,
  headingId,
  handle,
}: ElementDetailsProps) {
  const color = `var(--cat-${e.category})`;
  const shells = e.shells.join(' · ');
  const physicalNote = physicalValuesNote(e);

  return (
    <article className="flex flex-col">
      <header className="sticky top-0 z-10 border-b border-line bg-surface/95 px-4 pb-3 pt-3 backdrop-blur sm:px-5">
        {handle}
        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className="flex h-16 w-16 shrink-0 flex-col justify-between rounded-xl border p-1.5 leading-none"
            style={{
              background: `rgb(${color} / 0.12)`,
              borderColor: `rgb(${color} / 0.4)`,
            }}
          >
            <span className="text-[11px] tabular-nums text-muted">{e.number}</span>
            <span
              className="font-display text-3xl font-semibold"
              style={{ color: `rgb(${color})` }}
            >
              {e.symbol}
            </span>
          </div>
          <div className="min-w-0 flex-1 pt-0.5">
            <h2
              id={headingId}
              className="truncate font-display text-2xl font-semibold leading-tight"
            >
              {e.name}
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ background: `rgb(${color})` }}
              />
              <span className="truncate">{CATEGORY_LABELS[e.category]}</span>
            </p>
          </div>
          <div className="-mr-2 flex shrink-0 items-center">
            <IconButton
              label={previous ? `Previous element: ${previous.name}` : 'No previous element'}
              onClick={previous && (() => onStep(previous.number))}
              disabled={!previous}
            >
              <ChevronLeft aria-hidden="true" className="h-5 w-5" />
            </IconButton>
            <IconButton
              label={next ? `Next element: ${next.name}` : 'No next element'}
              onClick={next && (() => onStep(next.number))}
              disabled={!next}
            >
              <ChevronRight aria-hidden="true" className="h-5 w-5" />
            </IconButton>
            {onClose && (
              <IconButton label="Close details" onClick={onClose}>
                <X aria-hidden="true" className="h-5 w-5" />
              </IconButton>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-6 px-4 py-5 sm:px-5">
        <div className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] items-center gap-4">
          <OrbitAtom
            symbol={e.symbol}
            shells={e.shells}
            colorVar={`--cat-${e.category}`}
            label={`Bohr model of ${e.name}: ${shells} electrons per shell`}
          />
          <dl className="flex flex-wrap gap-x-4 gap-y-2 text-sm [&>div]:min-w-[6.5rem] [&_dt]:whitespace-nowrap">
            <div>
              <dt className="text-xs text-subtle">Atomic mass</dt>
              <dd className="font-medium tabular-nums">{e.atomicMassLabel}</dd>
            </div>
            <div>
              <dt className="text-xs text-subtle">State at 25 °C</dt>
              <dd className="font-medium">{e.phase}</dd>
            </div>
            <div className="basis-full">
              <dt className="text-xs text-subtle">Electrons per shell</dt>
              <dd className="font-medium tabular-nums">{shells}</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-sm leading-relaxed text-muted">{e.summary}</p>
          <a
            href={e.source}
            className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-accent hover:underline"
            rel="noreferrer"
          >
            Read more on Wikipedia
            <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
          </a>
        </div>

        <Photo key={e.number} element={e} />

        <Section title="Position">
          <Row label="Atomic number">{e.number}</Row>
          <Row label="Group">{e.block === 'f' ? '— (f-block)' : e.group}</Row>
          <Row label="Period">{e.period}</Row>
          <Row label="Block">{e.block}</Row>
        </Section>

        <Section
          title="Physical"
          action={<UnitToggle unit={unit} onUnit={onUnit} />}
          note={physicalNote}
        >
          <Row label="Melting point">{formatTemperature(e.meltingPoint, unit)}</Row>
          <Row label="Boiling point">{formatTemperature(e.boilingPoint, unit)}</Row>
          <Row label="Density">{formatDensity(e.density, e.densityUnit)}</Row>
          <Row label="Appearance">{capitalize(e.appearance)}</Row>
        </Section>

        <Section title="Electrons">
          <Row label="Configuration">
            <Configuration semantic={e.electronConfigurationSemantic} />
          </Row>
          <Row label="Electronegativity">{formatValue(e.electronegativity)}</Row>
          <Row label="Electron affinity">
            {e.electronAffinity === null
              ? '—'
              : `${formatSigned(String(e.electronAffinity))} kJ/mol`}
          </Row>
          <Row label="Oxidation states">{formatSigned(e.oxidationStates)}</Row>
        </Section>

        <Section title="History">
          <Row label="Discovered">{formatDiscovery(e.yearDiscovered, e.discoveredBy)}</Row>
          {e.namedBy && <Row label="Named by">{e.namedBy}</Row>}
        </Section>
      </div>
    </article>
  );
}
