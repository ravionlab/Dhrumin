import { useEffect, useState } from 'react';
import { chooseTheme, currentTheme, followDevice, type Theme } from '@/lib/theme';

/**
 * Light / dark switch for the nav. The icon is picked by CSS from
 * <html data-theme> (see styles/theme.css), so it is right on the first paint,
 * before React runs.
 */
const ThemeToggle = ({ className = '' }: { className?: string }) => {
  const [theme, setTheme] = useState<Theme>(() => currentTheme());

  useEffect(() => followDevice(setTheme), []);

  const next: Theme = theme === 'dark' ? 'light' : 'dark';

  return (
    <button
      type="button"
      onClick={() => {
        chooseTheme(next);
        setTheme(next);
      }}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className={`press flex h-11 w-11 items-center justify-center rounded-sm text-ink-muted transition-colors hover:text-ink focus-visible:text-ink ${className}`}
    >
      {/* Moon: shown in light mode */}
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="theme-icon-moon h-[18px] w-[18px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
      </svg>
      {/* Sun: shown in dark mode */}
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="theme-icon-sun h-[18px] w-[18px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
      </svg>
    </button>
  );
};

export default ThemeToggle;
