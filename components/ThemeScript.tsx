'use client';

import { THEME_SCRIPT } from '@/lib/theme';

/* The script of <head> that puts the remembered theme on <html> before the first paint (lib/theme.ts). It is part of
   the HTML the server sends and runs there. In the browser this component draws nothing: React never runs a <script>
   it creates itself (and says so in the console), and there is no need — the attribute is already on <html>, and
   ThemeToggle puts it back where React takes <html> anew (the not-found page). */
export function ThemeScript() {
  if (typeof window !== 'undefined') return null;
  return <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />;
}
