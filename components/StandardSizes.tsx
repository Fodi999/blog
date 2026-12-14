import Link from 'next/link';
import { localPath, type Locale } from '@/lib/i18n';
import { columnLabel, formatCell, formGroups, standardTitle, unitOf, type StandardTable } from '@/lib/standards';

/* The whole size table of a part's standard on the part's own page: what an engineer looks for first (across
   flats, head height, bore, chamfer …) and plain text with numbers for search. The same numbers as the standard's
   page and the program; the notes and sources stay on the standard's page, linked under the table. */
export function StandardSizes({
  s,
  locale,
  title,
  unitsNote,
  full,
}: {
  s: StandardTable;
  locale: Locale;
  title: string;
  unitsNote: string;
  full: string;
}) {
  const groups = formGroups(s, locale) ?? [{ form: '', title: '', rows: s.rows }];
  const id = `sizes-${s.slug}`;
  return (
    <section aria-labelledby={id} className="content-frame mt-20">
      <h2 id={id} className="font-display text-[24px] font-semibold text-on-ink">
        {title} <span className="font-mono text-[15px] font-normal text-steel">{s.id}</span>
      </h2>
      {' '}
      <p className="mt-2 text-[14px] text-on-ink-muted">
        {standardTitle(s, locale)}. {unitsNote}
      </p>
      {' '}
      <div className="mt-5 max-h-[34rem] overflow-auto rounded-xl border border-hairline-ink-strong">
        <table className="w-full border-collapse text-left font-mono text-[13px] tabular-nums">
          <thead className="sticky top-0 z-10 bg-ink-3">
            <tr className="border-b border-hairline-ink-strong">
              {s.columns.map((c) => {
                const unit = unitOf(s, c);
                return (
                  <th key={c} scope="col" className="px-3 py-2.5 align-bottom font-medium whitespace-nowrap text-on-ink">
                    {columnLabel(c) || ' '}
                    {unit ? <>{' '}<span className="font-normal text-on-ink-muted">{unit}</span></> : null}
                  </th>
                );
              })}
            </tr>
          </thead>
          {groups.map((g) => (
            <tbody key={g.form}>
              {g.title ? (
                <tr className="border-b border-hairline-ink-strong bg-ink-2">
                  <th scope="rowgroup" colSpan={s.columns.length} className="px-3 py-2.5 text-left font-sans text-[13.5px] font-medium text-on-ink">
                    {g.title}
                  </th>
                </tr>
              ) : null}
              {g.rows.map((r, i) => (
                <tr key={i} className="border-b border-hairline-ink last:border-b-0 odd:bg-on-ink/[.015] hover:bg-steel/[.06]">
                  {s.columns.map((c, j) =>
                    j === 0 ? (
                      <th key={c} scope="row" className="px-3 py-2 text-left font-medium whitespace-nowrap text-on-ink">
                        {g.form ? `${g.form} ` : ''}
                        {formatCell(locale, r[c], c)}
                      </th>
                    ) : (
                      <td key={c} className="px-3 py-2 whitespace-nowrap text-on-ink-muted">
                        {formatCell(locale, r[c], c)}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      {' '}
      <Link href={localPath(locale, `/library/standards/${s.slug}`)} className="mt-3 inline-block text-[14px] text-on-ink-muted underline decoration-hairline-ink-strong underline-offset-4 hover:text-on-ink">
        {full} →
      </Link>
    </section>
  );
}
