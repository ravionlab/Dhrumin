import { useLayoutEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import SiteNav from './SiteNav';
import SiteFooter from './SiteFooter';

/** Nav + main + footer. Handles scroll-to-top and scroll-to-hash on navigation. */
const PageShell = ({ children }: { children: ReactNode }) => {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (hash) {
      // Arriving on a section from a link should land, not glide — and an
      // instant jump also works where smooth scrolling is paused (background
      // tabs). Re-check once content above has loaded and shifted the page,
      // unless the visitor has already started scrolling.
      const id = hash.slice(1);
      let landed = -1;
      const jump = () => {
        const el = document.getElementById(id);
        if (!el) return;
        el.scrollIntoView({ block: 'start', behavior: 'instant' });
        landed = window.scrollY;
      };
      const t1 = window.setTimeout(jump, 60);
      const t2 = window.setTimeout(() => {
        if (landed >= 0 && Math.abs(window.scrollY - landed) < 4) jump();
      }, 700);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:bg-paper focus:px-3 focus:py-2 focus:font-mono focus:text-sm"
      >
        Skip to content
      </a>
      <SiteNav />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
};

export default PageShell;
