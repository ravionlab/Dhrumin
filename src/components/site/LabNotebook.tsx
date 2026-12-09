import stats from '@/content/lab-stats.json';

/**
 * Lab notebook — real counts from Dhrumin's Obsidian vault, refreshed with
 * `npm run sync:lab`. Counts only: note and idea titles stay private.
 * Single series (knowledge by area) → one accent colour, no legend; every
 * bar carries its value as text so nothing relies on colour alone.
 */

const monthYear = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

const stageLine = (byStage: Record<string, number>) =>
  Object.entries(byStage)
    .sort((a, b) => b[1] - a[1])
    .map(([stage, n]) => `${n} ${stage}`)
    .join(' · ');

/** `embedded`: rendered inside the Learn stage panel, without its own section chrome. */
const LabNotebook = ({ embedded = false }: { embedded?: boolean }) => {
  const tiles = [
    { label: 'Brainstorm sessions', value: stats.sessions, detail: 'Working sessions, each one written up afterwards.' },
    { label: 'Ideas growing', value: stats.ideas.total, detail: `${stageLine(stats.ideas.byStage)} — on the way to evergreen.` },
    { label: 'Knowledge notes', value: stats.knowledge.total, detail: 'Permanent notes on what I’ve learned.' },
    // Shown only once paper notes exist — an empty count would say the wrong thing.
    ...(stats.papers > 0 ? [{ label: 'Paper notes', value: stats.papers, detail: 'Research papers written up in my own words.' }] : []),
  ];

  const max = Math.max(1, ...stats.knowledge.byArea.map((a) => a.count));

  return (
    <section aria-labelledby="lab-notebook" className={embedded ? '' : 'mt-14 border-t border-rule pt-8'}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 id="lab-notebook" className={embedded ? 'font-sans text-[13px] text-ink-muted' : 'label !text-ink'}>
          {embedded ? 'From my notebook' : 'Lab notebook'}
        </h3>
        <span className="font-mono text-[11px] text-ink-muted">
          Counted from my Obsidian vault · updated {monthYear(stats.syncedAt)}
        </span>
      </div>

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        {/* Stat tiles — one row, so there's never an empty slot */}
        <dl className={`grid gap-x-6 gap-y-8 ${tiles.length === 4 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
          {tiles.map((t) => (
            <div key={t.label} className="flex flex-col gap-1.5">
              <dt className="font-sans text-[13px] text-ink-muted">{t.label}</dt>
              <dd className="font-sans text-[40px] font-semibold leading-none tabular-nums text-ink">{t.value}</dd>
              <dd className="font-sans text-[13px] leading-snug text-ink-muted">{t.detail}</dd>
            </div>
          ))}
        </dl>

        {/* Knowledge by area: label · bar · value on one line, bars from a shared baseline */}
        <figure className="flex flex-col gap-3">
          <figcaption className="font-sans text-[13px] text-ink-muted">Knowledge by area</figcaption>
          <ul className="flex flex-col gap-2.5">
            {stats.knowledge.byArea.map((a) => (
              <li
                key={a.area}
                className="grid grid-cols-[8.5rem_minmax(0,1fr)_2rem] items-center gap-3"
                title={`${a.label}: ${a.count} note${a.count === 1 ? '' : 's'}`}
              >
                <span className="truncate font-sans text-[13.5px] text-ink">{a.label}</span>
                {/* The track is the bar's full possible length; the fill is anchored to its left edge */}
                <span className="relative h-2 border-l border-ink">
                  <span
                    aria-hidden
                    className="reveal-bar absolute inset-y-0 left-0 rounded-r-[4px] bg-signal"
                    style={{ width: `${Math.max(2, (a.count / max) * 100)}%` }}
                  />
                </span>
                <span className="text-right font-sans text-[13px] tabular-nums text-ink">{a.count}</span>
              </li>
            ))}
          </ul>
        </figure>
      </div>
    </section>
  );
};

export default LabNotebook;
