import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DirectContacts } from '@/components/DirectContacts';
import { LibraryStrip } from '@/components/LibraryStrip';
import { Protocol, Revisions, SpecList, TitleBlock } from '@/components/drawing';
import { LeadForm } from '@/components/LeadForm';
import { Faq, SectionHeading } from '@/components/sections';
import { siteButtonVariants } from '@/components/site/Button';
import { VideoEmbed } from '@/components/VideoEmbed';
import { fill, getDict, isLocale, localPath, type Locale } from '@/lib/i18n';
import { getItems } from '@/lib/library';
import { shots, type ShotId } from '@/lib/media';
import { EMAIL, INSTAGRAM_URL, pageMetadata, PHOTO, SITE_URL, TELEGRAM_URL, VIDEO, YOUTUBE_URL } from '@/lib/seo';
import { fmtNum, status } from '@/lib/status';
import { standards, totalRows } from '@/lib/standards';
import { statusValues } from '@/lib/statusText';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDict(locale);
  return pageMetadata(locale, '', undefined, t.meta.description);
}

function jsonLd(locale: Locale, description: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': `${SITE_URL}/#org`, name: 'Monge', url: SITE_URL, logo: `${SITE_URL}/icon.svg`, founder: { '@id': `${SITE_URL}/#developer` } },
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#developer`,
        name: 'Dima Fomin',
        alternateName: ['Dmytro Fomin', 'Дима Фомин'],
        jobTitle: 'Technologist and engineer, developer of Monge',
        image: `${SITE_URL}${PHOTO}`,
        email: `mailto:${EMAIL}`,
        url: `${SITE_URL}/${locale}/about`,
        address: { '@type': 'PostalAddress', addressLocality: 'Gdańsk', addressCountry: 'PL' },
        sameAs: [YOUTUBE_URL, INSTAGRAM_URL, TELEGRAM_URL],
      },
      {
        '@type': 'SoftwareApplication',
        name: 'Monge',
        applicationCategory: 'DesignApplication',
        operatingSystem: 'macOS',
        softwareVersion: status.version,
        description,
        url: `${SITE_URL}/${locale}`,
        author: { '@id': `${SITE_URL}/#developer` },
        publisher: { '@id': `${SITE_URL}/#org` },
      },
    ],
  };
}

const section = 'content-frame scroll-mt-24 pt-28 md:pt-36';

function Shot({ id, alt, caption, n, fig, priority = false }: { id: ShotId; alt: string; caption: string; n: number; fig: string; priority?: boolean }) {
  const s = shots[id];
  return (
    <figure>
      <a href={s.src} target="_blank" rel="noopener" className="group block overflow-hidden rounded-xl border border-hairline-ink-strong bg-ink-2 transition-colors hover:border-on-ink/60">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={s.src} width={s.w} height={s.h} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" className="aspect-[16/10] w-full object-cover transition-transform duration-[900ms] ease-premium group-hover:scale-[1.03]" />
      </a>
      {' '}
      <figcaption className="mt-3 max-w-[70ch] text-[14.5px] leading-snug text-on-ink-muted">
        <span className="text-on-ink">
          {fig} {n}.
        </span>{' '}
        {caption}
      </figcaption>
    </figure>
  );
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);
  const v = statusValues(locale, t);
  const items = await getItems();
  const shot = (key: string) => t.now.shots.find((s) => s.key === key)!;
  const gallery: ShotId[] = ['library', 'words', 'tree', 'sketch', 'checks', 'parts'];
  const generators = items.filter((i) => i.standards?.length);
  const kpis = [
    { n: v.passed, label: fill(t.kpi.tests, v), href: '#protocol' },
    { n: v.ops, label: fill(t.kpi.booleans, v), href: '#protocol' },
    { n: `${v.filletRight}/${v.filletCases}`, label: t.kpi.fillets, href: '#protocol' },
    { n: fmtNum(locale, standards.length), label: t.kpi.tables, href: localPath(locale, '/library/standards') },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(locale, t.meta.description)) }} />

      {/* Hero: what Monge is, the program's window (a full-screen still), and the project's title block. */}
      <section className="relative pt-24 md:pt-28">
        <div className="hero-glow pointer-events-none absolute inset-x-0 top-0 h-[1100px]" aria-hidden="true" />
        <div className="content-frame relative">
          {/* The words stay short and to the side: the first screen belongs to the program's window. */}
          <div className="grid animate-reveal gap-x-14 gap-y-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
            <h1 className="font-display text-[clamp(38px,5.1vw,74px)] leading-[.97] font-semibold tracking-[-.015em] text-balance text-on-ink">{t.hero.title}</h1>
            {' '}
            <div>
              <p className="max-w-[56ch] text-[17px] leading-relaxed text-pretty text-on-ink-muted">{t.hero.lead}</p>
              {' '}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href={`${localPath(locale)}#beta`} className={siteButtonVariants({ variant: 'primary', size: 'lg' })} data-ga-event="cta_hero">
                  {t.hero.primary}
                </Link>
                {' '}
                <Link href={`${localPath(locale)}#protocol`} className={siteButtonVariants({ variant: 'ghost', size: 'lg' })}>
                  {t.hero.secondary}
                </Link>
              </div>
              {' '}
              <p className="mt-4 text-[14px] text-on-ink-muted">{t.hero.note}</p>
            </div>
          </div>

          <figure className="relative mt-10 animate-reveal [animation-delay:120ms] md:mt-14">
            <div className="pointer-events-none absolute -inset-x-6 -top-8 h-2/3 rounded-[48px] bg-[radial-gradient(60%_70%_at_50%_30%,rgba(92,210,255,.16),transparent_72%)] blur-2xl" aria-hidden="true" />
            <a href={shots.hero.src} target="_blank" rel="noopener" className="group relative block overflow-hidden rounded-xl border border-on-ink/25 bg-ink-2 shadow-[0_60px_160px_-50px_rgba(92,210,255,.35)] transition-colors hover:border-on-ink/60 md:rounded-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={shots.hero.src}
                srcSet={`${shots.hero.small} 1280w, ${shots.hero.src} ${shots.hero.w}w`}
                sizes="(min-width: 1312px) 1280px, calc(100vw - 32px)"
                width={shots.hero.w}
                height={shots.hero.h}
                alt={t.hero.windowAlt}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="block h-auto w-full"
              />
            </a>
            {' '}
            <figcaption className="mt-4 text-[14px] leading-snug text-on-ink-muted">
              <span className="text-on-ink">{fill(t.hero.viewerLabel, v)}</span> {t.hero.windowCaption}
            </figcaption>
            {' '}
            <ul className="mt-6 grid gap-px overflow-hidden rounded-xl border border-hairline-ink-strong bg-hairline-ink-strong md:grid-cols-3">
              {t.hero.windowNotes.map(([name, text]) => (
                <li key={name} className="bg-ink px-5 py-4">
                  <span className="block font-display text-[19px] font-semibold text-on-ink">{name}</span>
                  {' '}
                  <span className="mt-1.5 block text-[14.5px] leading-snug text-on-ink-muted">{text}</span>
                </li>
              ))}
            </ul>
          </figure>
        </div>
        {' '}
        <div className="content-frame relative mt-8">
          <TitleBlock locale={locale} t={t} className="animate-reveal [animation-delay:240ms] lg:ml-auto lg:max-w-[900px]" />
        </div>
        {' '}
        <div className="content-frame relative mt-10">
          <ul className="grid animate-reveal grid-cols-2 gap-px overflow-hidden rounded-xl border border-hairline-ink-strong bg-hairline-ink-strong [animation-delay:320ms] lg:grid-cols-4">
            {kpis.map((k) => (
              <li key={k.label}>
                <Link href={k.href} className="group flex h-full flex-col justify-between gap-3 bg-ink px-5 py-5 transition-colors hover:bg-ink-2">
                  <span className="font-mono text-[clamp(26px,3vw,36px)] leading-none font-medium text-on-ink tabular-nums group-hover:text-signal">{k.n}</span>
                  {' '}
                  <span className="text-[13.5px] leading-snug text-on-ink-muted">{k.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* The library by the standards. */}
      {generators.length ? (
        <section aria-labelledby="library-title" className={section}>
          <div className="grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:items-center">
            <div>
              <SectionHeading id="library-title" title={t.libraryHome.title} lead={t.libraryHome.lead} />
              <dl className="mt-8 grid grid-cols-3 border-y border-hairline-ink-strong">
                {[
                  [fmtNum(locale, generators.length), t.library.stats.generators],
                  [fmtNum(locale, standards.length), t.library.stats.tables],
                  [fmtNum(locale, totalRows), t.library.stats.rows],
                ].map(([n, l], i) => (
                  <div key={l} className={`py-4 ${i ? 'border-l border-hairline-ink-strong pl-4' : ''}`}>
                    <dt className="sr-only">{l}</dt>
                    {' '}
                    <dd>
                      <span className="block font-mono text-[26px] leading-none text-on-ink tabular-nums">{n}</span>
                      {' '}
                      <span className="mt-1.5 block text-[13px] leading-snug text-on-ink-muted">{l}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              {' '}
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={localPath(locale, '/library')} className={siteButtonVariants({ variant: 'primary' })} data-ga-event="cta_library">
                  {t.libraryHome.link}
                </Link>
                {' '}
                <Link href={localPath(locale, '/library/standards')} className={siteButtonVariants({ variant: 'ghost' })}>
                  {t.libraryHome.tables}
                </Link>
              </div>
            </div>
            {' '}
            <LibraryStrip items={generators.slice(0, 9)} locale={locale} />
          </div>
        </section>
      ) : null}

      {/* The program as it is today. */}
      <section aria-labelledby="now" className={section}>
        <SectionHeading id="now" title={t.now.title} lead={fill(t.now.lead, v)} />
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.7fr_1fr] lg:items-end">
          <VideoEmbed id={VIDEO.id} title={t.now.videoTitle} meta={t.now.videoMeta} playLabel={t.now.play} />
          <div>
            <p className="max-w-[44ch] text-[17px] leading-relaxed text-on-ink">{t.now.videoText}</p>
            {' '}
            <a href={VIDEO.url} target="_blank" rel="noopener noreferrer" className={`${siteButtonVariants({ variant: 'ghost' })} mt-6`} data-ga-event="video_open">
              {t.now.open}
            </a>
            {' '}
            <p className="mt-4 text-[13.5px] text-on-ink-muted">{t.now.videoPrivacy}</p>
          </div>
        </div>
        {' '}
        <div className="mt-14 grid gap-x-8 gap-y-12 md:grid-cols-2">
          {gallery.map((key, i) => (
            <Shot key={key} id={key} alt={shot(key).alt} caption={shot(key).caption} n={i + 1} fig={t.now.fig} />
          ))}
        </div>
      </section>

      {/* Directions. */}
      <section id="directions" aria-labelledby="directions-title" className={section}>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.7fr]">
          <SectionHeading id="directions-title" title={t.directions.title} lead={t.directions.lead} />
          <ul className="border-t-2 border-on-ink/45">
            {t.directions.items.map((d) => (
              <li key={d.title} className="grid gap-2 border-b border-hairline-ink-strong py-6 sm:grid-cols-[minmax(190px,.8fr)_1.4fr] sm:gap-8">
                <h3 className="font-display text-[23px] leading-tight font-semibold text-on-ink">{d.title}</h3>
                {' '}
                <p className="text-[16.5px] leading-relaxed text-on-ink-muted">{d.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Its own kernel. */}
      <section id="kernel" aria-labelledby="kernel-title" className={section}>
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-start">
          <div>
            <SectionHeading id="kernel-title" title={t.kernel.title} lead={t.kernel.lead} />
            <SpecList items={t.kernel.facts.map(([k, d]) => [k, fill(d, v)])} className="mt-8" />
            <Link href={localPath(locale, '/kernel')} className={`${siteButtonVariants({ variant: 'ghost' })} mt-8`}>
              {t.kernel.link}
            </Link>
          </div>
          {' '}
          <figure className="lg:sticky lg:top-28">
            <div className="overflow-hidden rounded-xl border border-hairline-ink-strong bg-ink-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={shots.ribs.src} width={shots.ribs.w} height={shots.ribs.h} alt={shot('ribs').alt} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" />
            </div>
            {' '}
            <figcaption className="mt-3 text-[14.5px] leading-snug text-on-ink-muted">{t.kernel.figure}</figcaption>
          </figure>
        </div>
      </section>

      {/* Test protocol. */}
      <section id="protocol" aria-labelledby="protocol-title" className={section}>
        <SectionHeading id="protocol-title" title={t.protocol.title} lead={fill(t.protocol.lead, v)} />
        <div className="mt-10">
          <Protocol locale={locale} t={t} />
        </div>
        {' '}
        <Link href={localPath(locale, '/kernel')} className={`${siteButtonVariants({ variant: 'ghost' })} mt-6`}>
          {t.protocol.link}
        </Link>
      </section>

      {/* Stage and development log. */}
      <section id="progress" aria-labelledby="progress-title" className={section}>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.7fr]">
          <div>
            <SectionHeading id="progress-title" title={t.progress.title} />
            <SpecList items={t.progress.stage} className="mt-8" />
          </div>
          {' '}
          <div>
            <h3 className="font-display text-[26px] font-semibold text-on-ink">{t.progress.historyTitle}</h3>
            {' '}
            <div className="mt-4">
              <Revisions t={t} />
            </div>
            {' '}
            <h3 className="mt-12 font-display text-[26px] font-semibold text-on-ink">{t.progress.nextTitle}</h3>
            {' '}
            <ul className="mt-4 border-t border-hairline-ink-strong">
              {t.progress.next.map((n) => (
                <li key={n} className="flex gap-4 border-b border-hairline-ink-strong py-3.5 text-[16px] leading-snug text-on-ink">
                  <span className="mt-[11px] h-px w-4 shrink-0 bg-steel" aria-hidden="true" />
                  {fill(n, v)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* The developer. */}
      <section aria-labelledby="developer-title" className={section}>
        <div className="grid gap-8 border-y-2 border-on-ink/45 py-10 lg:grid-cols-[1fr_1.7fr] lg:gap-12">
          <div className="flex items-start gap-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/dima-fomin-square.webp" alt={t.about.photo} width={400} height={400} loading="lazy" decoding="async" className="size-24 shrink-0 rounded-xl border border-hairline-ink-strong object-cover md:size-28" />
            <div>
              <p className="text-[14px] font-medium text-steel">{t.developer.title}</p>
              {' '}
              <h2 id="developer-title" className="mt-2 font-display text-[clamp(34px,4vw,48px)] leading-none font-semibold text-on-ink">
                {t.developer.name}
              </h2>
              {' '}
              <p className="mt-3 text-[16px] text-on-ink-muted">{t.developer.role}</p>
              {' '}
              <a href={`mailto:${EMAIL}`} className="mt-2 inline-block font-mono text-[14px] text-on-ink underline underline-offset-4 hover:text-signal">
                {EMAIL}
              </a>
            </div>
          </div>
          {' '}
          <div>
            <p className="max-w-[64ch] text-[17.5px] leading-relaxed text-on-ink">{t.developer.text}</p>
            {' '}
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href={localPath(locale, '/about')} className={siteButtonVariants({ variant: 'ghost' })}>
                {t.developer.link}
              </Link>
              {' '}
              <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className={siteButtonVariants({ variant: 'quiet-light' })}>
                {t.updates.youtube}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Beta sign-up. */}
      <section id="beta" aria-labelledby="beta-title" className={section}>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-start">
          <div>
            <SectionHeading id="beta-title" title={t.updates.title} lead={t.updates.text} />
            <DirectContacts t={t.contacts} className="mt-8" />
          </div>
          {' '}
          <div className="border-2 border-on-ink/45 p-6 md:p-8">
            <LeadForm locale={locale} t={t.form} beta context="home" />
          </div>
        </div>
      </section>

      {/* Questions. */}
      <section aria-labelledby="faq-title" className={`${section} grid gap-10 lg:grid-cols-[1fr_1.7fr]`}>
        <SectionHeading id="faq-title" title={t.faq.title} />
        <Faq t={t.faq} />
      </section>
    </>
  );
}
