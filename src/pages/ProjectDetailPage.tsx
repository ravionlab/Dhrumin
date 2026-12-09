import { Link, useParams } from 'react-router-dom';
import PageShell from '@/components/site/PageShell';
import { Container, Crumbs } from '@/components/site/Layout';
import VideoFrame from '@/components/site/VideoFrame';
import AskConsole from '@/components/site/AskConsole';
import PaperRow from '@/components/site/PaperRow';
import NavAnchor from '@/components/site/NavAnchor';
import { StatusMark, shortTitle } from '@/components/site/ProjectCard';
import { renderBlocks, renderLegacyStory, tocFromBlocks, tocFromLegacy } from '@/components/site/Blocks';
import { useProject } from '@/hooks/useProject';
import { useProjects } from '@/hooks/useProjects';
import { projectExtras, askForProject } from '@/content/projects';
import { papers, DIRECTION_LABEL } from '@/content/papers';
import { askSite } from '@/lib/askIndex';
import { vision, profile } from '@/content/site';
import type { StoryStage } from '@/components/site/Blocks';

const fmtDate = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

const SOURCE_LABEL: Record<string, string> = { x: 'On X', instagram: 'On Instagram', github: 'On GitHub', post: 'Read' };
import type { ContentBlock } from '@/types/blocks';

const Skeleton = () => (
  <PageShell>
    <Container className="py-12" >
      <div aria-busy="true" className="flex flex-col gap-6">
        <div className="h-3 w-40 bg-panel" />
        <div className="h-10 w-2/3 bg-panel" />
        <div className="hatch aspect-video w-full border border-rule" />
      </div>
    </Container>
  </PageShell>
);

const ProjectDetailPage = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const { project, loading } = useProject(slug);
  const { projects } = useProjects();

  if (loading) return <Skeleton />;

  if (!project) {
    return (
      <PageShell>
        <Container className="flex flex-col gap-6 py-24">
          <span className="label">404</span>
          <h1 className="display leading-[1.08] text-[32px]">That project isn’t here.</h1>
          <Link to="/projects" className="link w-fit font-mono text-[14px]">
            ← All projects
          </Link>
        </Container>
      </PageShell>
    );
  }

  const extras = projectExtras[project.slug] || {};
  const story = project.story;
  const blocks: ContentBlock[] = story.contentBlocks || [];
  const hasBlocks = blocks.length > 0;
  const stage: StoryStage =
    project.status === 'Planned' ? 'planned' : project.status === 'In Progress' ? 'building' : 'done';
  const toc = hasBlocks ? tocFromBlocks(blocks) : tocFromLegacy(story, stage);
  const title = shortTitle(project.title);
  const subtitle = project.title.includes('—') ? project.title.split('—')[1].trim() : '';
  const direction = extras.direction;
  const directionInfo = vision.directions.find((d) => d.id === direction);
  // A project's own paper list beats the generic "reading in this direction" samples.
  // His notes on papers this project uses come first; else his notes in the same direction.
  const usedHere = papers.filter((p) => p.usedIn === project.slug);
  const related = usedHere.length
    ? usedHere.slice(0, 4)
    : direction && !story.plan?.papers?.length
      ? papers.filter((p) => p.direction === direction).slice(0, 4)
      : [];
  const updates = [...(story.updates || [])].sort((a, b) => b.date.localeCompare(a.date));
  const showLog = updates.length > 0 || stage !== 'done';

  const glance = [
    {
      label: 'Problem',
      value:
        extras.glance?.problem ||
        story.overview?.problem ||
        (story.problem ? story.problem.split('\n')[0].match(/^.*?[.!?](\s|$)/)?.[0].trim() || story.problem : ''),
    },
    { label: 'Role', value: extras.glance?.role || project.role },
    { label: 'Time', value: extras.glance?.time || project.duration || (project.year > 0 ? String(project.year) : '') },
    {
      label: stage === 'done' ? 'Result' : /^Target:/.test(project.key_result) ? 'Target' : 'So far',
      value: extras.glance?.result || project.key_result.replace(/^Target:\s*/, ''),
    },
  ].filter((g) => g.value);

  const sorted = [...projects].sort((a, b) => a.order - b.order);
  const idx = sorted.findIndex((p) => p.slug === project.slug);
  const prev = idx > 0 ? sorted[idx - 1] : null;
  const next = idx >= 0 && idx < sorted.length - 1 ? sorted[idx + 1] : null;

  return (
    <PageShell>
      {/* ── Header (its scheme comes from the direction) ────── */}
      <div className="zone-project-header">
      <Container className="pb-24 pt-10 md:pb-32 md:pt-14">
        <Crumbs items={[{ label: 'Home', to: '/' }, { label: 'Projects', to: '/projects' }, { label: title }]} />

        <div className="mt-8 flex max-w-[52rem] flex-col gap-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <StatusMark status={project.status} />
            {project.year > 0 && <span className="font-mono text-[12px] tabular-nums text-ink-muted">{project.year}</span>}
            {direction && <span className="font-mono text-[12px] text-ink-muted">· {DIRECTION_LABEL[direction]}</span>}
          </div>
          <h1 className="display text-[56px] leading-[0.92] md:text-[112px]">
            <span className="inline-block" style={{ viewTransitionName: `title-${project.slug}` }}>
              {title}
            </span>
          </h1>
          {subtitle && <p className="font-mono text-[16px] text-ink-muted md:text-[18px]">{subtitle}</p>}
          <p className="max-w-[40rem] font-sans text-[18px] leading-[1.6] text-ink md:text-[20px]">{project.tagline}</p>

          {stage !== 'done' && (
            <p className="max-w-[40rem] border-l-2 border-signal pl-4 font-mono text-[13px] leading-relaxed text-ink-muted">
              {stage === 'planned'
                ? 'Coming soon. This page is the plan: what I’m building, what I want to find out and what I’m learning on the way.'
                : 'In progress. This page shows where the build stands and what comes next.'}{' '}
              Progress lands in the{' '}
              <a href="#build-log" className="link">
                build log
              </a>{' '}
              and on{' '}
              <a href={profile.links.x} target="_blank" rel="noopener noreferrer" className="link">
                X ↗
              </a>
              .
            </p>
          )}

          {(project.demo_url || project.github_url) && (
            <div className="mt-2 flex flex-wrap gap-3">
              {project.demo_url && (
                <a
                  href={project.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="press inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-ink px-5 font-mono text-[13px] text-paper transition-colors hover:bg-signal"
                >
                  Live demo ↗
                </a>
              )}
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="press inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-ink px-5 font-mono text-[13px] text-ink transition-colors hover:bg-ink hover:text-paper"
                >
                  Source on GitHub ↗
                </a>
              )}
            </div>
          )}
        </div>
      </Container>
      </div>

      <Container>
        {/* ── Explainer video, overlapping the header edge ─── */}
        <div className="relative -mt-16 md:-mt-24" style={{ viewTransitionName: `media-${project.slug}` }}>
          <VideoFrame
            variant="hero"
            title={project.title}
            src={extras.video?.src}
            poster={extras.video?.poster || project.thumbnail_url}
            summary={extras.video?.summary}
          />
        </div>

        {/* ── At a glance ────────────────────────────────── */}
        {glance.length > 0 && (
          <dl className={`mt-10 grid border-y border-rule sm:grid-cols-2 ${glance.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
            {glance.map((g) => (
              <div key={g.label} className="flex flex-col gap-2 border-b border-rule py-5 sm:px-5 sm:first:pl-0 lg:border-b-0 lg:border-r lg:last:border-r-0">
                <dt className="label">{g.label}</dt>
                <dd className="font-sans text-[15px] leading-snug text-ink">{g.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {project.stack.length > 0 && (
          <p className="mt-5 font-mono text-[12.5px] leading-relaxed text-ink-muted">
            <span className="label mr-3">Stack</span>
            {project.stack.join(' · ')}
          </p>
        )}
      </Container>

      {/* ── The story ────────────────────────────────────── */}
      <Container className="py-14 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-16">
          <aside className="hidden lg:block">
            {toc.length > 0 && (
              <nav aria-label="On this page" className="sticky top-24 flex flex-col gap-2">
                <span className="label mb-2">The story</span>
                {toc.map((t) => (
                  <a key={t.id} href={`#${t.id}`} className="font-mono text-[12.5px] leading-snug text-ink-muted hover:text-ink">
                    {t.label}
                  </a>
                ))}
                {showLog && (
                  <a href="#build-log" className="font-mono text-[12.5px] leading-snug text-ink-muted hover:text-ink">
                    Build log
                  </a>
                )}
                <a href="#ask" className="mt-3 font-mono text-[12.5px] text-signal hover:underline">
                  Ask about this project →
                </a>
              </nav>
            )}
          </aside>

          <article className="min-w-0 max-w-[42rem]">
            {hasBlocks ? renderBlocks(blocks) : renderLegacyStory(story, stage)}

            {/* ── Build log: dated progress, each linking to its post ── */}
            {showLog && (
              <section aria-labelledby="build-log">
                <h2
                  id="build-log"
                  className="mb-5 mt-14 scroll-mt-20 border-t border-rule pt-8 display leading-[1.08] text-[22px] text-ink md:text-[26px]"
                >
                  Build log
                </h2>
                {updates.length > 0 ? (
                  <ol className="flex flex-col border-t border-rule">
                    {updates.map((u, i) => (
                      <li key={`${u.date}-${i}`} className="grid gap-1 border-b border-rule py-4 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-4">
                        <time dateTime={u.date} className="font-mono text-[12.5px] tabular-nums text-ink-muted">
                          {fmtDate(u.date)}
                        </time>
                        <div className="flex flex-col gap-1.5">
                          <p className="font-sans text-[16px] leading-relaxed text-ink">{u.text}</p>
                          {u.href && (
                            <a href={u.href} target="_blank" rel="noopener noreferrer" className="link w-fit font-mono text-[12.5px]">
                              {SOURCE_LABEL[u.source || 'post'] || 'Read'} ↗
                            </a>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="font-sans text-[16px] leading-relaxed text-ink-muted">
                    {stage === 'planned'
                      ? 'No updates yet. The first one lands here when the build starts.'
                      : 'No updates posted here yet.'}{' '}
                    I post progress as I go on{' '}
                    <a href={profile.links.x} target="_blank" rel="noopener noreferrer" className="link">
                      X ↗
                    </a>
                    .
                  </p>
                )}
              </section>
            )}
          </article>
        </div>
      </Container>

      {/* ── Ask about this project ──────────────────────── */}
      <div className="zone-ask border-t border-rule">
        <Container className="py-14 md:py-20">
          <div id="ask" className="grid scroll-mt-20 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-14">
            <div className="flex flex-col gap-3">
              <span className="label !text-ink">Ask about {title}</span>
              <p className="max-w-prose font-sans text-[16px] leading-relaxed text-ink-muted">
                Questions about this project, answered from its own write-up. The live agent will take any question here
                once it ships.
              </p>
            </div>
            <AskConsole
              title={`Ask about ${title}`}
              entries={askForProject(project)}
              search={(q) => askSite(q, { focus: `project:${project.slug}` })}
              placeholder={`Ask about ${title}…`}
              footnote="Answers are drawn from this project’s write-up and the rest of this site."
              className="zone-console"
            />
          </div>
        </Container>
      </div>

      {/* ── Connected ───────────────────────────────────── */}
      {(directionInfo || related.length > 0) && (
        <Container className="py-14 md:py-20">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
            {directionInfo && (
              <div className="flex flex-col gap-3">
                <span className="label">Direction</span>
                <p className="display leading-[1.08] text-[20px]">{directionInfo.title}</p>
                <p className="max-w-prose font-sans text-[15.5px] leading-relaxed text-ink-muted">{directionInfo.summary}</p>
                <NavAnchor to="/#vision" className="link w-fit font-mono text-[13px]">
                  Where I’m heading →
                </NavAnchor>
              </div>
            )}
            {related.length > 0 && (
              <div>
                <span className="label">Reading in this direction</span>
                <ul className="mt-2">
                  {related.map((p) => (
                    <PaperRow key={p.slug} paper={p} />
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Container>
      )}

      {/* ── Prev / next ─────────────────────────────────── */}
      {(prev || next) && (
        <Container className="pb-16">
          <div className="grid gap-4 border-t border-rule pt-8 md:grid-cols-2">
            {prev ? (
              <Link to={`/projects/${prev.slug}`} className="group flex flex-col gap-1 py-2">
                <span className="label">← Previous</span>
                <span className="display leading-[1.08] text-[16px] group-hover:underline decoration-signal underline-offset-4">
                  {shortTitle(prev.title)}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link to={`/projects/${next.slug}`} className="group flex flex-col gap-1 py-2 md:items-end md:text-right">
                <span className="label">Next →</span>
                <span className="display leading-[1.08] text-[16px] group-hover:underline decoration-signal underline-offset-4">
                  {shortTitle(next.title)}
                </span>
              </Link>
            )}
          </div>
        </Container>
      )}
    </PageShell>
  );
};

export default ProjectDetailPage;
