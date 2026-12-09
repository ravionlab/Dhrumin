import { Link, useParams } from 'react-router-dom';
import PageShell from '@/components/site/PageShell';
import { Container, Crumbs } from '@/components/site/Layout';
import VideoFrame from '@/components/site/VideoFrame';
import AskConsole from '@/components/site/AskConsole';
import NoteText from '@/components/site/NoteText';
import PaperRow, { PaperGlyph } from '@/components/site/PaperRow';
import { applicationLabel, getPaper, papers, paperSource, DIRECTION_LABEL } from '@/content/papers';
import { getProjectBySlug } from '@/data/projectsData';
import { askSite } from '@/lib/askIndex';
import { plainText } from '@/lib/markdown';
import type { AskEntry, Paper } from '@/content/types';

const FIELDS: { key: keyof Paper; label: string }[] = [
  { key: 'essence', label: 'Essence' },
  { key: 'explanation', label: 'My explanation' },
  { key: 'whatItDoes', label: 'How it works' },
  { key: 'evidence', label: 'Evidence' },
  { key: 'view', label: 'My view' },
];

function askForPaper(p: Paper): AskEntry[] {
  const entries: AskEntry[] = [];
  if (p.essence) entries.push({ q: 'What is the core idea?', steps: ['→ reading the essence'], answer: plainText(p.essence) });
  if (p.explanation)
    entries.push({ q: 'Explain it simply', steps: ['→ reading his explanation'], answer: plainText(p.explanation) });
  if (p.view) entries.push({ q: 'What does he think of it?', steps: ['→ reading his view'], answer: `In his notes: ${plainText(p.view)}` });
  if (p.apply) entries.push({ q: 'Where would he use it?', steps: ['→ following connections'], answer: plainText(p.apply) });
  return entries;
}

const PaperDetailPage = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const paper = getPaper(slug);

  if (!paper) {
    return (
      <PageShell>
        <Container className="flex flex-col gap-6 py-24">
          <span className="label">404</span>
          <h1 className="display leading-[1.08] text-[32px]">That paper isn’t here.</h1>
          <Link to="/research" className="link w-fit font-mono text-[14px]">
            ← All research
          </Link>
        </Container>
      </PageShell>
    );
  }

  const ask = askForPaper(paper);
  const source = paperSource(paper);
  const project = paper.usedIn ? getProjectBySlug(paper.usedIn) : undefined;
  const group = paper.applications[0];
  const related = papers.filter((p) => p.slug !== paper.slug && p.applications[0] === group).slice(0, 3);

  return (
    <PageShell>
      <Container className="pt-10 md:pt-14">
        <Crumbs items={[{ label: 'Home', to: '/' }, { label: 'Research', to: '/research' }, { label: paper.title }]} />

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start lg:gap-14">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <PaperGlyph status={paper.status} />
              <span className="font-mono text-[12px] text-ink-muted">
                · {paper.applications.map(applicationLabel).join(' · ')} · {DIRECTION_LABEL[paper.direction]}
              </span>
            </div>
            <h1 className="display text-[28px] leading-[1.15] md:text-[38px]">{paper.title}</h1>
            <p className="font-mono text-[14px] text-ink-muted">
              {paper.authors} · {paper.year}
            </p>
            {source && (
              <a href={source.href} target="_blank" rel="noopener noreferrer" className="link w-fit font-mono text-[13px]">
                {source.label} ↗
              </a>
            )}
            <p className="font-mono text-[12px] text-ink-muted">Notes updated {paper.updated}</p>
          </div>
          <VideoFrame variant="hero" title={paper.title} src={paper.video?.src} poster={paper.video?.poster} summary={paper.video?.summary} />
        </div>
      </Container>

      <Container className="py-14 md:py-20">
        {paper.status === 'draft' && (
          <p className="mb-10 max-w-[42rem] border-l-2 border-signal bg-panel px-5 py-4 font-sans text-[15.5px] leading-relaxed text-ink">
            These notes are still being written. More sections land as I work through the paper.
          </p>
        )}

        <dl className="max-w-[46rem] border-t border-ink">
          {FIELDS.map((f) => {
            const value = paper[f.key] as string | undefined;
            if (!value) return null;
            return (
              <div key={f.key} className="grid gap-2 border-b border-rule py-6 md:grid-cols-[170px_minmax(0,1fr)] md:gap-8">
                <dt className="label pt-1">{f.label}</dt>
                <dd className="font-sans text-[16.5px] leading-[1.75] text-ink">
                  <NoteText text={value} />
                </dd>
              </div>
            );
          })}
          {(paper.apply || project) && (
            <div className="grid gap-2 border-b border-rule py-6 md:grid-cols-[170px_minmax(0,1fr)] md:gap-8">
              <dt className="label pt-1">Where I’d apply it</dt>
              <dd className="flex flex-col gap-3 font-sans text-[16.5px] leading-[1.75] text-ink">
                {project && (
                  <span className="inline-flex items-center gap-2">
                    <PaperGlyph status="implemented" />
                    <Link to={`/projects/${project.slug}`} className="link">
                      {project.title}
                    </Link>
                  </span>
                )}
                {paper.apply && <NoteText text={paper.apply} />}
              </dd>
            </div>
          )}
          {paper.questions && (
            <div className="grid gap-2 py-6 md:grid-cols-[170px_minmax(0,1fr)] md:gap-8">
              <dt className="label pt-1">Questions it raises</dt>
              <dd className="font-sans text-[16.5px] leading-[1.75] text-ink">
                <NoteText text={paper.questions} />
              </dd>
            </div>
          )}
        </dl>
      </Container>

      {ask.length > 0 && (
        <div className="zone-ask border-t border-rule">
          <Container className="py-14 md:py-20">
            <AskConsole
              title="Ask about this paper"
              entries={ask}
              search={(q) => askSite(q, { focus: `paper:${paper.slug}` })}
              placeholder="Ask about this paper…"
              footnote="Answers are drawn from these notes and the rest of this site."
              className="zone-console max-w-[46rem]"
            />
          </Container>
        </div>
      )}

      {related.length > 0 && (
        <Container className="py-14 md:py-20">
          <span className="label">More in {applicationLabel(group)}</span>
          <ul className="mt-2 max-w-[46rem]">
            {related.map((p) => (
              <PaperRow key={p.slug} paper={p} />
            ))}
          </ul>
        </Container>
      )}
    </PageShell>
  );
};

export default PaperDetailPage;
