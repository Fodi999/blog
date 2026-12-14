/* The site's theme: dark by default, light by the switch in the header. The choice is an attribute on <html>
   (`data-theme`, the tokens of app/globals.css follow it) and is remembered:
   - for the visit — in sessionStorage, always: the visitor has just asked for it;
   - between visits — in localStorage, only when the visitor allowed functional cookies in the cookie panel («remember
     selected settings»): the privacy page promises that such settings are kept only after consent. */
export type Theme = 'dark' | 'light';

export const THEME_KEY = 'mongeTheme';
export const THEME_EVENT = 'monge:theme';
/** the cookie panel's record and its event (components/CookieConsent.tsx) */
const CONSENT_KEY = 'mongeCookieConsent';
export const CONSENT_EVENT = 'fominchef:cookie-consent-updated';
/** the browser's own bar (mobile address bar) follows the page */
const BAR: Record<Theme, string> = { dark: '#07090c', light: '#f4f6f8' };

/** The script of <head>: puts the remembered theme on <html> before the first paint, so a light page never flashes
    dark. Plain text, no imports: it runs before anything else is loaded. */
export const THEME_SCRIPT = `try{var t=sessionStorage.getItem('${THEME_KEY}')||localStorage.getItem('${THEME_KEY}');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`;

export function currentTheme(): Theme {
  return typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function functionalAllowed(): boolean {
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    return !!raw && JSON.parse(raw)?.categories?.functional === true;
  } catch {
    return false;
  }
}

/** The address bar's colour and the declared colour scheme, as the theme says. */
export function syncThemeMeta() {
  const theme = currentTheme();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR[theme]);
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', theme);
}

/** Keeps the choice between visits only with the visitor's consent; without it (or once it is taken back) the stored
    choice is removed. */
export function syncThemeStorage() {
  try {
    const chosen = window.sessionStorage.getItem(THEME_KEY);
    if (!functionalAllowed()) window.localStorage.removeItem(THEME_KEY);
    else if (chosen === 'light' || chosen === 'dark') window.localStorage.setItem(THEME_KEY, chosen);
  } catch {
    /* storage closed (private mode): the theme still works for this page */
  }
}

/** Puts the remembered theme back on <html> when the attribute is gone (see ThemeToggle). */
export function restoreTheme() {
  if (document.documentElement.dataset.theme) return;
  try {
    const t = window.sessionStorage.getItem(THEME_KEY) || window.localStorage.getItem(THEME_KEY);
    if (t !== 'light' && t !== 'dark') return;
    document.documentElement.dataset.theme = t;
    window.dispatchEvent(new Event(THEME_EVENT));
  } catch {
    /* storage closed */
  }
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    window.sessionStorage.setItem(THEME_KEY, theme);
  } catch {
    /* see above */
  }
  syncThemeStorage();
  syncThemeMeta();
  window.dispatchEvent(new Event(THEME_EVENT));
}
