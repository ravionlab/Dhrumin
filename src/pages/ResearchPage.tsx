import PageShell from '@/components/site/PageShell';
import { Container, Crumbs } from '@/components/site/Layout';
import PaperRow, { PaperGlyph, PapersEmpty } from '@/components/site/PaperRow';
import { papers, papersByApplication } from '@/content/papers';
import { profile } from '@/content/site';

const ResearchPage = () => {
  const groups = papersByApplication(papers);

  return (
    <PageShell>
      <Container className="pb-20 pt-10 md:pt-14">
        <Crumbs items={[{ label: 'Home', to: '/' }, { label: 'Research' }]} />

        <div className="mt-8 flex flex-col gap-4 border-b border-ink pb-8">
          <h1 className="display leading-[1.08] text-[36px] md:text-[48px]">Research</h1>
          <p className="max-w-prose font-sans text-[17px] leading-relaxed text-ink-muted">
            The papers behind the work, grouped by what they’re used for. For each one: the essence, my own explanation,
            how it works, the evidence, my view, and where I’d apply it.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2">
            <PaperGlyph status="implemented" />
            <PaperGlyph status="idea" />
            <PaperGlyph status="draft" />
          </div>
        </div>

        <div className="flex flex-col gap-14 pt-10">
          {groups.length === 0 && <PapersEmpty xHref={profile.links.x} />}
          {groups.map((g) => (
            <section key={g.tag} aria-labelledby={`g-${g.tag}`} className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12">
              <div className="flex flex-col gap-2">
                <h2 id={`g-${g.tag}`} className="display leading-[1.08] text-[18px]">
                  {g.label}
                </h2>
                <span className="font-mono text-[12px] text-ink-muted">
                  {g.papers.length} paper{g.papers.length === 1 ? '' : 's'}
                </span>
              </div>
              <ul className="border-t border-rule">
                {g.papers.map((p) => (
                  <PaperRow key={p.slug} paper={p} showDirection />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Container>
    </PageShell>
  );
};

export default ResearchPage;
