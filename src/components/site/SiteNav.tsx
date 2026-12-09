import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import NavAnchor from './NavAnchor';
import ThemeToggle from './ThemeToggle';
import { profile } from '@/content/site';

const NAV = [
  { label: 'Work', to: '/#work' },
  { label: 'Research', to: '/#research' },
  { label: 'Lab', to: '/#lab' },
  { label: 'Contact', to: '/#contact' },
];

const SiteNav = () => {
  const [open, setOpen] = useState(false);
  const { pathname, hash } = useLocation();

  // Close the mobile menu whenever the route changes.
  useEffect(() => setOpen(false), [pathname, hash]);

  const isCurrent = (to: string) =>
    (to === '/#work' && pathname.startsWith('/projects')) ||
    (to === '/#research' && pathname.startsWith('/research'));

  return (
    <header className="zone-nav sticky top-0 z-40 border-b border-rule">
      <span aria-hidden className="scroll-progress" />
      <div className="mx-auto flex h-14 w-full max-w-page items-center justify-between gap-4 px-5 md:px-12">
        <Link to="/" className="font-mono text-[13px] font-medium tracking-tight text-ink">
          {profile.handle.split('.')[0]}
          <span className="text-ink-muted">.{profile.handle.split('.')[1]}</span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          <nav aria-label="Main" className="flex items-center gap-7">
            {NAV.map((item) => (
              <NavAnchor
                key={item.to}
                to={item.to}
                aria-current={isCurrent(item.to) ? 'page' : undefined}
                className={`font-mono text-[13px] transition-colors hover:text-ink ${
                  isCurrent(item.to) ? 'text-ink underline decoration-signal decoration-1 underline-offset-[6px]' : 'text-ink-muted'
                }`}
              >
                {item.label}
              </NavAnchor>
            ))}
          </nav>
          <ThemeToggle className="-mr-3" />
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="flex h-11 items-center gap-2 px-2 font-mono text-[13px] text-ink"
          >
            {open ? 'Close' : 'Menu'}
            <span aria-hidden className="flex w-4 flex-col gap-[3px]">
              <span className={`h-px w-full bg-ink transition-transform ${open ? 'translate-y-[4px] rotate-45' : ''}`} />
              <span className={`h-px w-full bg-ink transition-opacity ${open ? 'opacity-0' : ''}`} />
              <span className={`h-px w-full bg-ink transition-transform ${open ? '-translate-y-[4px] -rotate-45' : ''}`} />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-rule bg-paper px-5 pb-4 md:hidden">
          {NAV.map((item) => (
            <NavAnchor
              key={item.to}
              to={item.to}
              onNavigate={() => setOpen(false)}
              className="flex h-12 items-center border-b border-rule font-mono text-[15px] text-ink last:border-b-0"
            >
              {item.label}
            </NavAnchor>
          ))}
        </nav>
      )}
    </header>
  );
};

export default SiteNav;
