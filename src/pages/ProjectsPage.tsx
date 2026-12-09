import { useMemo, useState } from 'react';
import TransitionLink from '@/components/site/TransitionLink';
import PageShell from '@/components/site/PageShell';
import { Container, Crumbs } from '@/components/site/Layout';
import VideoFrame from '@/components/site/VideoFrame';
import { StatusMark, shortTitle } from '@/components/site/ProjectCard';
import { useProjects } from '@/hooks/useProjects';
import { projectExtras } from '@/content/projects';
import { DIRECTION_LABEL } from '@/content/papers';
import { profile } from '@/content/site';

type Filter = 'all' | 'shipped' | 'in-progress' | 'planned';

const FILTERS: { id: Filter; label: string; status?: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'shipped', label: 'Shipped', status: 'Complete' },
  { id: 'in-progress', label: 'In progress', status: 'In Progress' },
  { id: 'planned', label: 'Coming soon', status: 'Planned' },
];

const ProjectsPage = () => {
  const { projects, loading } = useProjects();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');

  const list = useMemo(() => {
    let l = [...projects].sort((a, b) => a.order - b.order);
    const status = FILTERS.find((f) => f.id === filter)?.status;
    if (status) l = l.filter((p) => p.status === status);
    const q = query.trim().toLowerCase();
    if (q) {
      l = l.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.stack.some((s) => s.toLowerCase().includes(q)) ||
          p.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }
    return l;
  }, [projects, filter, query]);

  return (
    <PageShell>
      <Container className="pb-20 pt-10 md:pt-14">
        <Crumbs items={[{ label: 'Home', to: '/' }, { label: 'Projects' }]} />

        <div className="mt-8 flex flex-col gap-4 border-b border-ink pb-8">
          <h1 className="display leading-[1.08] text-[36px] md:text-[48px]">Projects</h1>
          <p className="max-w-prose font-sans text-[17px] leading-relaxed text-ink-muted">
            What I’ve shipped, what I’m building now, and the research projects coming next. Each one opens into the
            full story, and you can ask about it. I post progress on{' '}
            <a href={profile.links.x} target="_blank" rel="noopener noreferrer" className="link">
              X ↗
            </a>
            .
          </p>

          <div className="mt-2 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={filter === f.id}
                  className={`min-h-[36px] rounded-sm border px-3 font-mono text-[12.5px] transition-colors ${
                    filter === f.id ? 'border-ink bg-ink text-paper' : 'border-rule text-ink-muted hover:border-ink hover:text-ink'
                  }`}
                >
                  {f.label}
                  <span className="ml-1.5 tabular-nums opacity-70">
                    {f.status ? projects.filter((p) => p.status === f.status).length : projects.length}
                  </span>
                </button>
              ))}
            </div>
            <label className="flex min-h-[40px] w-full items-center gap-2 border-b border-rule md:w-72 focus-within:border-ink">
              <span className="sr-only">Search projects</span>
              <span aria-hidden className="font-mono text-[13px] text-ink-muted">/</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or stack"
                className="w-full bg-transparent font-mono text-[13px] text-ink placeholder:text-ink-muted focus:outline-none"
              />
            </label>
          </div>
        </div>

        {loading ? (
          <div aria-busy="true" className="flex flex-col">
            {[0, 1, 2].map((i) => (
              <div key={i} className="grid gap-6 border-b border-rule py-8 md:grid-cols-[240px_minmax(0,1fr)]">
                <div className="hatch aspect-[16/10] border border-rule" />
                <div className="flex flex-col gap-3">
                  <div className="h-4 w-1/3 bg-panel" />
                  <div className="h-3 w-2/3 bg-panel" />
                </div>
              </div>
            ))}
          </div>
        ) : list.length === 0 ? (
          <div className="flex flex-col items-start gap-3 py-16">
            <p className="font-mono text-[15px]">No projects match that.</p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setQuery('');
              }}
              className="link font-mono text-[13px]"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <ol className="flex flex-col">
            {list.map((p) => {
              const extras = projectExtras[p.slug];
              return (
                <li key={p.slug} className="border-b border-rule">
                  <TransitionLink to={`/projects/${p.slug}`} className="group grid gap-6 py-8 md:grid-cols-[240px_minmax(0,1fr)_auto] md:items-center md:gap-8">
                    <div style={{ viewTransitionName: `media-${p.slug}` }}>
                      <VideoFrame variant="card" title={p.title} src={extras?.video?.src} poster={extras?.video?.poster || p.thumbnail_url} />
                    </div>
                    <div className="flex min-w-0 flex-col gap-2">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <StatusMark status={p.status} />
                        {p.year > 0 && <span className="font-mono text-[12px] tabular-nums text-ink-muted">{p.year}</span>}
                        {extras?.direction && (
                          <span className="font-mono text-[12px] text-ink-muted">· {DIRECTION_LABEL[extras.direction]}</span>
                        )}
                      </div>
                      <h2 className="display leading-[1.08] text-[20px] decoration-signal decoration-1 underline-offset-4 group-hover:underline md:text-[22px]">
                        <span className="inline-block" style={{ viewTransitionName: `title-${p.slug}` }}>{shortTitle(p.title)}</span>
                      </h2>
                      <p className="max-w-prose font-sans text-[15px] leading-relaxed text-ink-muted">{p.tagline}</p>
                      {p.stack.length > 0 && (
                        <p className="font-mono text-[12px] text-ink-muted">{p.stack.slice(0, 6).join(' · ')}</p>
                      )}
                    </div>
                    <span aria-hidden className="hidden font-mono text-[18px] text-ink-muted transition-colors group-hover:text-signal md:block">
                      →
                    </span>
                  </TransitionLink>
                </li>
              );
            })}
          </ol>
        )}
      </Container>
    </PageShell>
  );
};

export default ProjectsPage;
