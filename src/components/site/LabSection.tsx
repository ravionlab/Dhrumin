import { useRef, useState, type KeyboardEvent } from 'react';
import NavAnchor from './NavAnchor';
import SectionHeader from './SectionHeader';
import LabNotebook from './LabNotebook';
import { lab, type LabItem, type LabStageId } from '@/content/lab';
import { vision } from '@/content/site';
import stats from '@/content/lab-stats.json';

/**
 * Ravion Lab — explore who Dhrumin is at each stage of the lab:
 * Learn (student) → Experiment (researcher) → Build (engineer).
 * The three stages are tabs; the open stage shows the real work in it.
 * One stage is always open, so the section reads fully at rest.
 */

const items = lab.items as LabItem[];

/** "a student", "an engineer" */
const withArticle = (role: string) => `${/^[aeiou]/i.test(role) ? 'an' : 'a'} ${role.toLowerCase()}`;
const STAGES = lab.stages;

/** One-line summary under each stage tab, from real data. */
const summary = (id: LabStageId) => {
  if (id === 'learn') return `${stats.knowledge.total} notes · ${stats.sessions} sessions`;
  const list = items.filter((i) => i.stage === id);
  if (id === 'experiment') return `${list.length} running · ${stats.ideas.total} ideas waiting`;
  const shipped = list.filter((i) => i.status === 'shipped').length;
  return `${list.length} builds · ${shipped} shipped`;
};

const ItemRow = ({ item }: { item: LabItem }) => {
  const inner = (
    <>
      <div className="flex min-w-0 flex-col gap-1">
        <span className="flex items-baseline gap-2">
          <span className="display text-[18px] leading-tight text-ink group-hover:text-signal">{item.name}</span>
          {item.kind === 'client' && <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink-muted">client</span>}
        </span>
        <span className="font-sans text-[14px] leading-snug text-ink-muted">{item.note}</span>
      </div>
      <span className="shrink-0 rounded-sm border border-rule px-1.5 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink-muted">
        {item.status}
      </span>
    </>
  );
  const cls = 'group flex items-start justify-between gap-4 border-b border-rule py-4 last:border-b-0';
  return (
    <li>
      {item.href ? (
        <NavAnchor to={item.href} className={cls}>
          {inner}
        </NavAnchor>
      ) : (
        <div className={cls}>{inner}</div>
      )}
    </li>
  );
};

const LearnPanel = () => (
  <div className="flex flex-col gap-8">
    <LabNotebook embedded />
    <div className="flex flex-col gap-3 border-t border-rule pt-6 md:flex-row md:items-baseline md:justify-between">
      <p className="font-sans text-[14.5px] leading-relaxed text-ink-muted">
        Reading toward {vision.directions.map((d) => d.title.toLowerCase()).join(' and ')}.
      </p>
      <NavAnchor to="/research" className="link shrink-0 font-mono text-[12.5px]">
        Papers I’m reading →
      </NavAnchor>
    </div>
  </div>
);

const WorkPanel = ({ id }: { id: Exclude<LabStageId, 'learn'> }) => (
  <ul className="flex flex-col">
    {items
      .filter((i) => i.stage === id)
      .map((it) => (
        <ItemRow key={it.name} item={it} />
      ))}
  </ul>
);

const LabSection = () => {
  const [active, setActive] = useState<LabStageId>('learn');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeIndex = STAGES.findIndex((s) => s.id === active);
  const stage = STAGES[activeIndex];

  // Arrow keys move between stages (standard tab pattern).
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + STAGES.length) % STAGES.length;
    setActive(STAGES[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <>
      <SectionHeader label="Ravion Lab" />

      <div className="flex flex-col gap-8">
        <p className="display max-w-[46rem] text-[28px] leading-[1.1] text-ink md:text-[40px]">{lab.headline}</p>

        <div>
          {/* Stage tabs: Learn → Experiment → Build */}
          <div role="tablist" aria-label="Ravion Lab stages" className="relative grid grid-cols-3 border border-rule">
            {STAGES.map((s, i) => {
              const isActive = s.id === active;
              return (
                <button
                  key={s.id}
                  ref={(el) => (tabRefs.current[i] = el)}
                  role="tab"
                  id={`lab-tab-${s.id}`}
                  aria-selected={isActive}
                  aria-controls={`lab-panel-${s.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActive(s.id)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={`press group relative flex flex-col gap-2 px-4 py-5 text-left transition-colors duration-200 md:px-6 md:py-6 ${
                    i > 0 ? 'border-l border-rule' : ''
                  } ${isActive ? 'bg-panel' : 'hover:bg-panel/60'}`}
                >
                  {/* Accent bar grows across the active stage */}
                  <span
                    aria-hidden
                    className={`absolute inset-x-0 top-0 h-[3px] origin-left bg-signal transition-transform duration-300 ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                  <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                    <span className={isActive ? 'text-signal' : ''}>0{i + 1}</span>
                    <span className="hidden sm:inline">· as {withArticle(s.role)}</span>
                  </span>
                  <span className={`display text-[22px] leading-none md:text-[32px] ${isActive ? 'text-signal' : 'text-ink'}`}>
                    {s.label}
                  </span>
                  <span className="hidden font-mono text-[11.5px] text-ink-muted md:block">{summary(s.id)}</span>
                  {/* Arrow to the next stage */}
                  {i < STAGES.length - 1 && (
                    <span
                      aria-hidden
                      className="absolute -right-3 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 items-center justify-center border border-rule bg-paper font-mono text-[12px] text-signal md:flex"
                    >
                      →
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* The open stage */}
          <div
            role="tabpanel"
            id={`lab-panel-${stage.id}`}
            aria-labelledby={`lab-tab-${stage.id}`}
            key={stage.id}
            className="stage border-x border-b border-rule bg-panel p-6 md:p-8"
          >
            <div className="mb-6 flex flex-col gap-1 md:flex-row md:items-baseline md:gap-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-signal">Here I’m {withArticle(stage.role)}</span>
              <p className="font-sans text-[16px] leading-relaxed text-ink">{stage.line}</p>
            </div>
            {stage.id === 'learn' ? <LearnPanel /> : <WorkPanel id={stage.id} />}
          </div>
        </div>

        {/* The loop, in words */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p className="flex items-center gap-2 font-mono text-[12.5px] text-ink-muted">
            <span aria-hidden className="text-signal">
              ↺
            </span>
            {lab.loop}
          </p>
          <a href={lab.url} target="_blank" rel="noopener noreferrer" className="link w-fit font-mono text-[13px]">
            ravionlab.com →
          </a>
        </div>
      </div>
    </>
  );
};

export default LabSection;
