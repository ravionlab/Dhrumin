import type { CSSProperties } from 'react';
import NavAnchor from './NavAnchor';
import type { LiveEvent } from '@/content/types';

/**
 * Recent real activity.
 * - "list": stacked rows (sidebar use).
 * - "strip": a horizontal telemetry bar — one cell per event, used under the hero.
 */
const LiveFeed = ({ events, variant = 'list', className = '' }: { events: LiveEvent[]; variant?: 'list' | 'strip'; className?: string }) => {
  if (variant === 'strip') {
    return (
      <section aria-label="Live activity" className={`border-t border-rule ${className}`}>
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-rule">
          {events.map((e, i) => {
            const body = (
              <>
                <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                  {i === 0 && <span aria-hidden className="pulse-dot" />}
                  {i === 0 ? 'Live' : e.date}
                  {i === 0 && <span className="text-ink-muted/80">· {e.date}</span>}
                </span>
                <span className="font-mono text-[14px] font-medium text-ink group-hover:text-signal">{e.name}</span>
                <span className="font-mono text-[12px] leading-snug text-ink-muted">{e.event}</span>
              </>
            );
            const cell =
              'group flex h-full flex-col gap-1.5 py-4';
            return (
              <li
                key={e.name + e.event}
                className="boot-cell border-b border-rule lg:border-b-0 lg:px-5 lg:first:pl-0"
                style={{ '--i': i } as CSSProperties}
              >
                {e.href ? (
                  <NavAnchor to={e.href} className={cell}>
                    {body}
                  </NavAnchor>
                ) : (
                  <div className={cell}>{body}</div>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    );
  }

  return (
    <section aria-label="Live activity" className={`flex flex-col ${className}`}>
      <div className="flex items-center justify-between border-b border-rule pb-3">
        <span className="label flex items-center gap-2 !text-ink">
          <span aria-hidden className="pulse-dot" />
          Live
        </span>
        <span className="font-mono text-[11px] text-ink-muted">latest first</span>
      </div>
      <ol className="flex flex-col">
        {events.map((e) => {
          const body = (
            <>
              <div className="flex min-w-0 flex-col gap-1">
                <span className="truncate font-mono text-[13.5px] font-medium text-ink group-hover:text-signal">{e.name}</span>
                <span className="font-mono text-[12px] leading-snug text-ink-muted">{e.event}</span>
              </div>
              <span className="shrink-0 font-mono text-[11.5px] tabular-nums text-ink-muted">{e.date}</span>
            </>
          );
          return (
            <li key={e.name + e.event} className="border-b border-rule last:border-b-0">
              {e.href ? (
                <NavAnchor to={e.href} className="group flex items-start justify-between gap-4 py-3.5">
                  {body}
                </NavAnchor>
              ) : (
                <div className="flex items-start justify-between gap-4 py-3.5">{body}</div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export default LiveFeed;
