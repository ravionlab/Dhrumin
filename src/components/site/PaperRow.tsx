import { Link } from 'react-router-dom';
import { DIRECTION_LABEL } from '@/content/papers';
import { plainText } from '@/lib/markdown';
import type { Paper } from '@/content/types';

/** ● implemented in a project · ○ gave an idea for a project · ◌ notes being written */
export const PaperGlyph = ({ status }: { status: Paper['status'] }) => {
  const label = status === 'implemented' ? 'Implemented' : status === 'idea' ? 'Idea' : 'Notes in progress';
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[11.5px] text-ink-muted" title={label}>
      <span
        aria-hidden
        className={`inline-block h-2.5 w-2.5 rounded-full ${
          status === 'implemented'
            ? 'bg-signal'
            : status === 'idea'
              ? 'border border-signal'
              : 'border border-dashed border-ink-muted'
        }`}
      />
      {label}
    </span>
  );
};

const PaperRow = ({ paper, showDirection = false }: { paper: Paper; showDirection?: boolean }) => (
  <li className="border-b border-rule last:border-b-0">
    <Link
      to={`/research/${paper.slug}`}
      className="group grid grid-cols-1 gap-2 py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-baseline md:gap-8"
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="display text-[15px] leading-snug text-ink decoration-signal decoration-1 underline-offset-4 group-hover:underline">
          {paper.title}
        </span>
        <span className="font-mono text-[12px] text-ink-muted">
          {paper.authors} · {paper.year}
          {showDirection && ` · ${DIRECTION_LABEL[paper.direction]}`}
          {paper.essence && <span className="block pt-1 font-sans text-[14px] leading-relaxed">{plainText(paper.essence)}</span>}
        </span>
      </div>
      <PaperGlyph status={paper.status} />
    </Link>
  </li>
);

/** Shown wherever papers are listed, until the first note is published. */
export const PapersEmpty = ({ xHref }: { xHref: string }) => (
  <div className="flex max-w-[44rem] flex-col gap-3 border-l-2 border-signal bg-panel px-5 py-5">
    <span className="label">First notes coming soon</span>
    <p className="font-sans text-[15.5px] leading-relaxed text-ink">
      One paper at a time: I learn it, explain it in my own words, say what I think of it and where I’d use it. Each
      note lands here when it’s done, grouped by what the paper is used for.
    </p>
    <a href={xHref} target="_blank" rel="noopener noreferrer" className="link w-fit font-mono text-[13px]">
      Follow along on X ↗
    </a>
  </div>
);

export default PaperRow;
