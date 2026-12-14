import { LogoMark } from '@/components/Logo';
import { fill, type Dict, type Locale } from '@/lib/i18n';
import { benchGroups, benchmarks, fmtMemory, fmtNum, fmtTime, mind, plural, status } from '@/lib/status';
import { chatShots, type ChatShotId } from '@/lib/media';
import { mindValues, statusValues } from '@/lib/statusText';

/* Parts of the "drawing sheet" the site is laid out as: the title block with the project data,
   the kernel test protocol, the revision table of the development log and plain spec lists.
   Thick rule = outer frame of a drawing, thin rules = its inner lines. */

const frame = 'border-2 border-on-ink/45';
const line = 'border-hairline-ink-strong';

function Cell({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex min-h-[74px] flex-col justify-between gap-2 px-4 py-3 ${className}`}>
      <span className="text-[12px] leading-none text-on-ink-muted">{label}</span>
      {' '}
      <span className="font-display text-[17px] leading-snug font-medium text-on-ink">{children}</span>
    </div>
  );
}

/** The title block (основная надпись) of the site: what Monge is, its stage, version, start and checks. */
export function TitleBlock({ locale, t, className = '' }: { locale: Locale; t: Dict; className?: string }) {
  const b = t.block;
  const v = statusValues(locale, t);
  return (
    <section aria-label={b.label} className={`${frame} grid grid-cols-2 bg-ink md:grid-cols-[1.5fr_1fr_1fr_150px] ${className}`}>
      <Cell label={b.product} className={`col-span-2 border-b md:col-span-1 md:border-r ${line}`}>
        {b.productValue}
      </Cell>
      {' '}
      <Cell label={b.stage} className={`border-r border-b ${line}`}>
        <span className="inline-flex items-center gap-2">
          <span className="size-2 rounded-full bg-signal" aria-hidden="true" />
          {b.stageValue}
        </span>
      </Cell>
      {' '}
      <Cell label={b.version} className={`border-b md:border-r ${line}`}>
        <span className="font-mono text-[14px]">
          {status.version}
          {' '}
          <span className="block text-[12px] text-on-ink-muted">{v.versionDate}</span>
        </span>
      </Cell>
      {' '}
      <div className={`hatch col-span-2 row-span-1 flex items-center justify-center gap-3 border-b px-4 py-4 md:col-span-1 md:row-span-3 md:flex-col md:border-b-0 ${line}`}>
        <LogoMark className="size-11" />
        <span className="font-display text-[15px] font-semibold tracking-[.2em] text-on-ink">MONGE</span>
      </div>
      {' '}
      <Cell label={b.kernel} className={`col-span-2 border-b md:col-span-1 md:border-r ${line}`}>
        {b.kernelValue}
      </Cell>
      {' '}
      <Cell label={b.started} className={`border-r border-b ${line}`}>
        {b.startedValue}
      </Cell>
      {' '}
      <Cell label={b.check} className={`border-b md:border-r ${line}`}>
        <span className="font-mono text-[14px]">{fill(b.checkValue, v)}</span>
      </Cell>
      {' '}
      <Cell label={b.developer} className={`col-span-2 border-b md:col-span-1 md:border-r md:border-b-0 ${line}`}>
        {b.developerValue}
      </Cell>
      {' '}
      <Cell label={b.platform} className={`border-r ${line}`}>
        {b.platformValue}
      </Cell>
      {' '}
      <Cell label={b.updated} className={`md:border-r ${line}`}>
        <span className="font-mono text-[14px]">{v.checked}</span>
      </Cell>
    </section>
  );
}

/** A plain list of terms and their descriptions, ruled like a specification table. */
export function SpecList({ items, className = '' }: { items: string[][]; className?: string }) {
  return (
    <dl className={`border-t ${line} ${className}`}>
      {items.map(([term, desc]) => (
        <div key={term} className={`grid gap-1 border-b py-4 sm:grid-cols-[150px_1fr] sm:gap-6 ${line}`}>
          <dt className="text-[14px] text-on-ink-muted">{term}</dt>
          {' '}
          <dd className="text-[16px] leading-relaxed text-on-ink">{desc}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Monge's own model: the exam's totals, what the model is, the open half by sections, and where it stands. */
export function MindReport({ locale, t }: { locale: Locale; t: Dict }) {
  const m = t.mind;
  const v = mindValues(locale);
  const tiles = [m.tiles.look, m.tiles.sealed, m.tiles.silent, m.tiles.rules];
  const share = (right: number, of: number) => `${Math.round((right / of) * 100)} %`;
  return (
    <div>
      <div className={`${frame} grid gap-px bg-hairline-ink-strong sm:grid-cols-2 xl:grid-cols-4`}>
        {tiles.map((s) => (
          <p key={s.noun} className="bg-ink px-5 py-6 text-[14.5px] leading-snug text-on-ink-muted">
            <span className="mb-3 flex items-baseline gap-2">
              <span className="font-mono text-[38px] leading-none font-medium text-on-ink tabular-nums">{fill(s.n, v)}</span>
              {' '}
              <span className="text-[14px] text-on-ink">{fill(s.noun, v)}</span>
            </span>
            {' '}
            {fill(s.rest, v)}
          </p>
        ))}
      </div>

      <div className="mt-12">
        <h3 className="flex items-center gap-3 font-display text-[21px] font-semibold text-on-ink">
          <span className="h-px w-6 bg-steel" aria-hidden="true" />
          {m.chat.title}
        </h3>
        {' '}
        <p className="mt-3 max-w-[72ch] text-[16px] leading-relaxed text-on-ink-muted">{fill(m.chat.lead, v)}</p>
        {' '}
        <div className="mt-6 grid gap-x-6 gap-y-8 md:grid-cols-2">
          {m.chat.shots.map((s, i) => {
            const img = chatShots[s.id as ChatShotId];
            return (
              <figure key={s.id}>
                <a href={img.src} target="_blank" rel="noopener" className="group block overflow-hidden rounded-xl border border-hairline-ink-strong bg-ink-2 transition-colors hover:border-on-ink/60">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.src} width={img.w} height={img.h} alt={s.alt} loading="lazy" decoding="async" className="w-full transition-transform duration-[900ms] ease-premium group-hover:scale-[1.02]" />
                </a>
                {' '}
                <figcaption className="mt-3 max-w-[70ch] text-[14.5px] leading-snug text-on-ink-muted">
                  <span className="text-on-ink">
                    {m.chat.fig} {i + 1}.
                  </span>{' '}
                  {fill(s.caption, v)}
                </figcaption>
              </figure>
            );
          })}
        </div>
        {' '}
        <p className="mt-6 max-w-[80ch] text-[14.5px] leading-snug text-on-ink-muted">{fill(m.chat.note, v)}</p>
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <h3 className="flex items-center gap-3 font-display text-[21px] font-semibold text-on-ink">
            <span className="h-px w-6 bg-steel" aria-hidden="true" />
            {m.specsTitle}
          </h3>
          {' '}
          <SpecList className="mt-4" items={m.specs.map(([term, desc]) => [term, fill(desc, v)])} />
        </div>

        <div>
          <h3 className="flex items-center gap-3 font-display text-[21px] font-semibold text-on-ink">
            <span className="h-px w-6 bg-steel" aria-hidden="true" />
            {m.sectionsTitle}
          </h3>
          <table className="mt-4 w-full border-collapse text-left">
            <thead>
              <tr className="border-b-2 border-on-ink/45 text-[13px] text-on-ink-muted">
                <th scope="col" className="py-3 pr-4 font-normal">{m.columns.section}</th>
                <th scope="col" className="py-3 pr-4 text-right font-normal">{m.columns.phrases}</th>
                <th scope="col" className="py-3 pr-4 text-right font-normal">{m.columns.right}</th>
                <th scope="col" className="py-3 text-right font-normal">{m.columns.share}</th>
              </tr>
            </thead>
            <tbody>
              {mind.sections.map((s) => (
                <tr key={s.id} className={`border-b ${line} text-[15px] text-on-ink`}>
                  <th scope="row" className="py-3 pr-4 font-normal">{m.sections[s.id]}</th>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums text-on-ink-muted">{fmtNum(locale, s.phrases)}</td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums">{fmtNum(locale, s.right)}</td>
                  <td className={`py-3 text-right font-mono tabular-nums ${s.right === s.phrases ? 'text-signal' : 'text-on-ink'}`}>{share(s.right, s.phrases)}</td>
                </tr>
              ))}
              <tr className="border-b-2 border-on-ink/45 text-[15px] font-medium text-on-ink">
                <th scope="row" className="py-3 pr-4 font-medium">{m.columns.total}</th>
                <td className="py-3 pr-4 text-right font-mono tabular-nums">{v.lookPhrases}</td>
                <td className="py-3 pr-4 text-right font-mono tabular-nums">{v.lookRight}</td>
                <td className="py-3 text-right font-mono tabular-nums">{v.lookPct} %</td>
              </tr>
            </tbody>
          </table>
          <p className="mt-3 text-[13.5px] leading-snug text-on-ink-muted">{fill(m.sectionsNote, v)}</p>
        </div>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.9fr] lg:gap-12">
        <h3 className="font-display text-[24px] leading-tight font-semibold text-on-ink">{m.levelTitle}</h3>
        {' '}
        <div>
          <p className="max-w-[68ch] text-[17px] leading-relaxed text-on-ink">{fill(m.level, v)}</p>
          {' '}
          <ul className={`mt-6 border-t ${line}`}>
            {m.limits.map((l) => (
              <li key={l} className={`flex gap-4 border-b ${line} py-3.5 text-[16px] leading-snug text-on-ink`}>
                <span className="mt-[11px] h-px w-4 shrink-0 bg-destructive" aria-hidden="true" />
                {fill(l, v)}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

const pass = (
  <svg viewBox="0 0 16 16" className="size-4 text-signal" fill="none" aria-hidden="true">
    <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const failMark = (
  <svg viewBox="0 0 16 16" className="size-4 text-destructive" fill="none" aria-hidden="true">
    <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** The kernel test protocol: the check and the exams in four numbers, then the measured tests by groups. */
export function Protocol({ locale, t }: { locale: Locale; t: Dict }) {
  const p = t.protocol;
  const v = statusValues(locale, t);
  const summary = [
    { n: v.passed, noun: plural(locale, status.tests.passed, t.plurals.tests), rest: fill(p.summary.tests, v) },
    { n: v.valid, noun: fill(p.nouns.booleans, v), rest: fill(p.summary.booleans, v) },
    { n: v.filletRight, noun: fill(p.nouns.fillets, v), rest: fill(p.summary.fillets, v) },
    { n: v.fixed, noun: plural(locale, status.cases.fixed, t.plurals.kernelErrors), rest: fill(p.summary.fixed, v) },
  ];
  const fresh = <span className="ml-1 inline-block rounded-sm bg-signal/15 px-1.5 py-px align-middle font-mono text-[10.5px] font-medium tracking-wide text-signal uppercase">{p.fresh}</span>;
  return (
    <div>
      <div className={`${frame} grid gap-px bg-hairline-ink-strong sm:grid-cols-2 xl:grid-cols-4`}>
        {summary.map((s, i) => (
          <p key={i} className="bg-ink px-5 py-6 text-[14.5px] leading-snug text-on-ink-muted">
            <span className="mb-3 flex items-baseline gap-2">
              <span className="font-mono text-[38px] leading-none font-medium text-on-ink tabular-nums">{s.n}</span>
              {' '}
              <span className="text-[14px] text-on-ink">{s.noun}</span>
            </span>
            {' '}
            {s.rest}
          </p>
        ))}
      </div>

      {benchGroups.map((g) => {
        const rows = benchmarks.filter((b) => b.group === g);
        return (
          <div key={g} className="mt-10">
            <h3 className="flex items-center gap-3 font-display text-[21px] font-semibold text-on-ink">
              <span className="h-px w-6 bg-steel" aria-hidden="true" />
              {fill(p.groups[g], v)}
            </h3>

            {/* Wide screens: the table. */}
            <table className="mt-4 hidden w-full border-collapse text-left md:table">
              <thead>
                <tr className="border-b-2 border-on-ink/45 text-[13px] text-on-ink-muted">
                  <th scope="col" className="py-3 pr-4 font-normal">{p.columns.test}</th>
                  <th scope="col" className="py-3 pr-4 font-normal">{p.columns.result}</th>
                  <th scope="col" className="py-3 pr-4 text-right font-normal">{p.columns.time}</th>
                  <th scope="col" className="py-3 pr-4 text-right font-normal">{p.columns.memory}</th>
                  <th scope="col" className="py-3 pr-4 text-right font-normal">{p.columns.rev}</th>
                  <th scope="col" className="w-8 py-3 font-normal">
                    <span className="sr-only">{p.pass}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => (
                  <tr key={b.id} className={`border-b align-top transition-colors hover:bg-on-ink/[.025] ${line}`}>
                    <th scope="row" className="w-[42%] py-4 pr-6 text-[15px] leading-snug font-medium text-on-ink">
                      {p.rows[b.id].name}
                      {b.fresh ? <>{' '}{fresh}</> : null}
                    </th>
                    <td className={`py-4 pr-6 text-[14.5px] leading-snug ${b.ok ? 'text-on-ink-muted' : 'text-on-ink'}`}>{p.rows[b.id].result}</td>
                    <td className="py-4 pr-4 text-right font-mono text-[13px] whitespace-nowrap text-on-ink tabular-nums">{fmtTime(locale, b)}</td>
                    <td className="py-4 pr-4 text-right font-mono text-[13px] whitespace-nowrap text-on-ink tabular-nums">{fmtMemory(locale, b.memory)}</td>
                    <td className="py-4 pr-4 text-right font-mono text-[12.5px] whitespace-nowrap text-on-ink-muted tabular-nums">{b.rev}</td>
                    <td className="py-4">
                      {b.ok ? pass : failMark}
                      <span className="sr-only">{b.ok ? p.pass : p.fail}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Phones: the same rows, one under another. */}
            <ul className={`mt-4 border-t md:hidden ${line}`}>
              {rows.map((b) => (
                <li key={b.id} className={`border-b py-4 ${line}`}>
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-[15.5px] font-medium text-on-ink">
                      {p.rows[b.id].name}
                      {b.fresh ? <>{' '}{fresh}</> : null}
                    </span>
                    {' '}
                    <span className="mt-1 shrink-0">
                      {b.ok ? pass : failMark}
                      <span className="sr-only">{b.ok ? p.pass : p.fail}</span>
                    </span>
                  </div>
                  {' '}
                  <p className="mt-1.5 text-[14.5px] leading-snug text-on-ink-muted">{p.rows[b.id].result}</p>
                  {' '}
                  <p className="mt-2 flex flex-wrap gap-x-5 font-mono text-[13px] text-on-ink tabular-nums">
                    {b.time ? <span>{`${p.columns.time}: ${fmtTime(locale, b)}`}</span> : null}
                    {' '}
                    {b.memory ? <span>{`${p.columns.memory}: ${fmtMemory(locale, b.memory)}`}</span> : null}
                    {' '}
                    <span className="text-on-ink-muted">{`Monge ${b.rev}`}</span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        );
      })}

      <p className="mt-6 max-w-3xl text-[13.5px] leading-relaxed text-on-ink-muted">{fill(p.note, v)}</p>
    </div>
  );
}

/** The development log as a drawing's revision table: date, version, what changed. */
export function Revisions({ t }: { t: Dict }) {
  const p = t.progress;
  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b-2 border-on-ink/45 text-[13px] text-on-ink-muted">
          <th scope="col" className="py-3 pr-4 font-normal">{p.columns.date}</th>
          <th scope="col" className="hidden py-3 pr-4 font-normal sm:table-cell">{p.columns.rev}</th>
          <th scope="col" className="py-3 font-normal">{p.columns.what}</th>
        </tr>
      </thead>
      <tbody>
        {p.rows.map((r) => (
          <tr key={`${r.date} ${r.rev}`} className={`border-b align-top ${line}`}>
            <th scope="row" className="py-3.5 pr-4 font-mono text-[13px] font-normal whitespace-nowrap text-on-ink">
              {r.date}
              {' '}
              <span className="mt-1 block text-on-ink-muted sm:hidden">{r.rev === '—' ? '' : r.rev}</span>
            </th>
            <td className="hidden py-3.5 pr-4 font-mono text-[13px] text-on-ink-muted sm:table-cell">{r.rev}</td>
            <td className="py-3.5 text-[15px] leading-snug text-on-ink">{r.text}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
