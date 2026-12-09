import TransitionLink from './TransitionLink';
import VideoFrame from './VideoFrame';
import { projectExtras } from '@/content/projects';
import { DIRECTION_LABEL } from '@/content/papers';
import type { NotionProject } from '@/hooks/useProjects';

export const statusLabel = (s: NotionProject['status']) =>
  s === 'Complete'
    ? 'Shipped'
    : s === 'In Progress'
      ? 'In progress'
      : s === 'Planned'
        ? 'Coming soon'
        : s === 'Private'
          ? 'Private'
          : 'Archived';

const DOT: Record<NotionProject['status'], string> = {
  Complete: 'bg-ink',
  'In Progress': 'bg-signal',
  Planned: 'border border-dashed border-ink-muted',
  Private: 'bg-ink-muted',
  Archived: 'bg-ink-muted',
};

export const StatusMark = ({ status }: { status: NotionProject['status'] }) => (
  <span className="inline-flex items-center gap-1.5 font-mono text-[11.5px] text-ink-muted">
    <span aria-hidden className={`h-2 w-2 rounded-full ${DOT[status]}`} />
    {statusLabel(status)}
  </span>
);

/** Short title: "Kavach — AI-Powered…" → "Kavach" */
export const shortTitle = (t: string) => t.split(/\s[—-]\s/)[0].trim();

const ProjectCard = ({ project, priority = false }: { project: NotionProject; priority?: boolean }) => {
  const extras = projectExtras[project.slug];
  const direction = extras?.direction;
  const subtitle = project.title.includes('—') ? project.title.split('—')[1].trim() : '';

  return (
    <TransitionLink
      to={`/projects/${project.slug}`}
      className={`group ${
        priority
          ? 'grid gap-5 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:items-center md:gap-10'
          : 'flex flex-col gap-4'
      }`}
      aria-label={`${project.title} — read the project`}
    >
      <div
        className="reveal-wipe transition-transform duration-200 ease-out group-hover:-translate-y-1"
        style={{ viewTransitionName: `media-${project.slug}` }}
      >
        <VideoFrame
          variant="card"
          title={project.title}
          src={extras?.video?.src}
          poster={extras?.video?.poster || project.thumbnail_url}
        />
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <StatusMark status={project.status} />
          {project.year > 0 && <span className="font-mono text-[11.5px] tabular-nums text-ink-muted">{project.year}</span>}
          {direction && <span className="font-mono text-[11.5px] text-ink-muted">· {DIRECTION_LABEL[direction]}</span>}
        </div>
        <h3
          className={`display leading-[1.08] text-ink decoration-signal decoration-1 underline-offset-4 group-hover:underline ${ priority ? 'text-[24px] md:text-[28px]' : 'text-[20px]' }`}
        >
          <span className="inline-block" style={{ viewTransitionName: `title-${project.slug}` }}>
            {shortTitle(project.title)}
          </span>
          {subtitle && <span className="font-normal text-ink-muted"> — {subtitle}</span>}
        </h3>
        <p className="max-w-prose font-sans text-[15px] leading-relaxed text-ink-muted">{project.tagline}</p>
        {project.stack.length > 0 && (
          <p className="font-mono text-[12px] text-ink-muted">{project.stack.slice(0, 5).join(' · ')}</p>
        )}
      </div>
    </TransitionLink>
  );
};

export default ProjectCard;
