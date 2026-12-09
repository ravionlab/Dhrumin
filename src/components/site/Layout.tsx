import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export const Container = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`mx-auto w-full max-w-page px-5 md:px-12 ${className}`}>{children}</div>
);

export const Section = ({ id, children }: { id: string; children: ReactNode }) => (
  <section id={id} className="scroll-mt-16 py-16 md:py-24">
    <Container>{children}</Container>
  </section>
);

/** Breadcrumb trail: Home / Projects / Kavach */
export const Crumbs = ({ items }: { items: { label: string; to?: string }[] }) => (
  <nav aria-label="Breadcrumb" className="font-mono text-[12px] text-ink-muted">
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
      {items.map((c, i) => (
        <li key={c.label} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden>/</span>}
          {c.to ? (
            <Link to={c.to} className="hover:text-ink">
              {c.label}
            </Link>
          ) : (
            <span aria-current="page" className="max-w-[60vw] truncate text-ink">
              {c.label}
            </span>
          )}
        </li>
      ))}
    </ol>
  </nav>
);
