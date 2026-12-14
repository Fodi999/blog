'use client';

import { Moon, Sun } from 'lucide-react';
import { useEffect, useLayoutEffect, useSyncExternalStore } from 'react';
import { CONSENT_EVENT, currentTheme, restoreTheme, setTheme, syncThemeMeta, syncThemeStorage, THEME_EVENT } from '@/lib/theme';

/* The switch between the dark and the light theme (lib/theme.ts). The button shows what a press gives: a sun in the
   dark theme, a moon in the light one. */
const subscribe = (onChange: () => void) => {
  window.addEventListener(THEME_EVENT, onChange);
  return () => window.removeEventListener(THEME_EVENT, onChange);
};

export function ThemeToggle({ labels, className = '' }: { labels: { toLight: string; toDark: string }; className?: string }) {
  const theme = useSyncExternalStore(subscribe, currentTheme, () => 'dark' as const);

  // Where React draws the whole document again in the browser (the not-found page) it takes <html> back as it
  // describes it, without the attribute the script of <head> had put: the remembered theme is put back before the paint.
  useLayoutEffect(() => {
    restoreTheme();
  }, []);

  useEffect(() => {
    // the page came with a remembered theme: the browser's bar follows; a change of consent moves or removes the record
    syncThemeMeta();
    window.addEventListener(CONSENT_EVENT, syncThemeStorage);
    return () => window.removeEventListener(CONSENT_EVENT, syncThemeStorage);
  }, []);

  const label = theme === 'dark' ? labels.toLight : labels.toDark;
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className={`grid size-10 shrink-0 place-items-center rounded-md text-on-ink-muted transition-colors duration-hover hover:text-on-ink ${className}`}
      data-ga-event="theme_toggle"
    >
      {theme === 'dark' ? <Sun className="size-[18px]" aria-hidden="true" /> : <Moon className="size-[18px]" aria-hidden="true" />}
    </button>
  );
}
