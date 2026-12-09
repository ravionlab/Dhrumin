// Light / dark theme.
//
// The first paint is handled by the inline script in index.html: it reads the
// saved choice, else the device setting, and sets <html data-theme>. This
// module handles everything after that: the toggle, saving the choice, and
// following the device setting while the visitor hasn't picked one.

export type Theme = 'light' | 'dark';

const KEY = 'theme';
// Matches --base-paper in each theme, so the mobile browser bar blends in.
const BAR_COLOR: Record<Theme, string> = { light: '#FBFBFC', dark: '#0B0C10' };

const media = () => window.matchMedia('(prefers-color-scheme: dark)');

export const currentTheme = (): Theme =>
  document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';

/** The visitor's saved choice, or null if they're following the device. */
export const savedTheme = (): Theme | null => {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null; // storage blocked (private mode, strict settings)
  }
};

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR_COLOR[theme]);
}

/** Apply and remember a choice the visitor made with the toggle. */
export function chooseTheme(theme: Theme) {
  applyTheme(theme);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Not saved; the choice still holds for this page view.
  }
}

/**
 * Follows the device's light/dark setting while the visitor hasn't chosen one.
 * Returns an unsubscribe function.
 */
export function followDevice(onChange: (theme: Theme) => void) {
  const mq = media();
  const handler = (e: MediaQueryListEvent) => {
    if (savedTheme()) return;
    const theme: Theme = e.matches ? 'dark' : 'light';
    applyTheme(theme);
    onChange(theme);
  };
  mq.addEventListener('change', handler);
  return () => mq.removeEventListener('change', handler);
}
