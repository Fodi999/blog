import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { AnalyticsClickTracker } from '@/components/AnalyticsEvents';
import { CookieConsent } from '@/components/CookieConsent';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { RevealObserver } from '@/components/Reveal';
import { getDict, isLocale, locales } from '@/lib/i18n';
import { ogLocale, SITE_URL } from '@/lib/seo';
import { CATALOG } from '@/lib/catalog-version';
import { ThemeScript } from '@/components/ThemeScript';
import '../globals.css';

// Typefaces are self-hosted (public/fonts, @font-face in globals.css): the build needs no font service.
// No dynamicParams = false here: it kept every page not built ahead (the sizes of the library) at 404 in production;
// an unknown locale is a 404 by isLocale below.

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: '#07090c',
  colorScheme: 'dark',
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDict(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.title, template: '%s | Monge' },
    description: t.meta.description,
    applicationName: 'Monge',
    openGraph: { type: 'website', siteName: 'Monge', locale: ogLocale[locale], title: t.meta.title, description: t.meta.description, images: [{ url: '/og.png' }] },
    icons: { icon: '/icon.svg', apple: '/apple-icon.png' },
    // the catalogue this page was built from (lib/catalog-version.ts) — the same as /api/v1 says it serves
    other: { 'monge-catalog': CATALOG.version },
  };
}

export default async function LocaleLayout({ children, params }: Readonly<{ children: React.ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);

  return (
    <html lang={locale} className="js" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* One script only, and only in the HTML the server sends: the remembered theme goes on <html> before the
            first paint, so a light page never flashes dark (components/ThemeScript.tsx). React refuses a <script> in a
            component it renders in the browser (a change of language, the not-found page), so there it draws nothing.
            Nothing else here is a script: the page is marked as scripted by the class on <html>, and three.js gets
            its import map from the 3D viewer itself. */}
        <ThemeScript />
        <noscript>
          <style>{'.js [data-reveal]{opacity:1;transform:none;filter:none}'}</style>
        </noscript>
        {/* The heading and text faces (latin; cyrillic loads only where used). */}
        <link rel="preload" href="/fonts/sofia-sans-condensed-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/sofia-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:rounded-full focus:bg-signal focus:px-4 focus:py-2 focus:text-ink">
          Skip to content
        </a>
        <Header locale={locale} nav={t.nav} live={t.live} />
        <main id="main">{children}</main>
        <Footer locale={locale} />
        <RevealObserver />
        <AnalyticsClickTracker />
        <CookieConsent />
      </body>
    </html>
  );
}
