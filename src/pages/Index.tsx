import { useMemo, type CSSProperties } from 'react';
import { useBootOnce } from '@/hooks/useBootOnce';
import { Container, Section } from '@/components/site/Layout';
import PageShell from '@/components/site/PageShell';
import SectionHeader from '@/components/site/SectionHeader';
import AskConsole from '@/components/site/AskConsole';
import LiveFeed from '@/components/site/LiveFeed';
import ProjectCard from '@/components/site/ProjectCard';
import PaperRow, { PapersEmpty } from '@/components/site/PaperRow';
import LabSection from '@/components/site/LabSection';
import CopyEmail from '@/components/site/CopyEmail';
import NavAnchor from '@/components/site/NavAnchor';
import { useProjects } from '@/hooks/useProjects';
import { papers, papersByApplication } from '@/content/papers';
import { askFallback, experience, homeAsk, liveEvents, profile, toolbox, vision } from '@/content/site';
import { askSite } from '@/lib/askIndex';

const Index = () => {
  const { projects, featuredProjects, loading } = useProjects();
  const boot = useBootOnce();

  const featured = useMemo(() => {
    const list = featuredProjects.length ? featuredProjects : [...projects].sort((a, b) => a.order - b.order);
    return list.slice(0, 3);
  }, [featuredProjects, projects]);

  return (
    <PageShell>
      {/* ── 0 · HERO ─────────────────────────────────────────── */}
      {/* One screen: identity on the left, the RAV console on the right, live
          telemetry along the bottom. The name aligns with the top of the console
          and the "now building" block with its bottom, so both columns share edges. */}
      <section className={`zone-hero flex flex-col lg:min-h-[calc(100svh-3.5rem)] ${boot ? 'boot' : ''}`}>
        <Container className="flex flex-1 flex-col justify-center py-10 lg:py-12">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-stretch lg:gap-16">
            <div className="flex flex-col">
              <p className="boot-item label" style={{ '--i': 0 } as CSSProperties}>
                {profile.role}
              </p>
              <h1 className="display display-hero mt-4 text-ink">
                {profile.name.split(' ').map((word, i) => (
                  <span key={word} className="boot-mask block" style={{ '--i': i + 1 } as CSSProperties}>
                    <span>{word}</span>
                  </span>
                ))}
              </h1>
              <span aria-hidden className="draw-in mt-5 block h-[3px] w-16 bg-signal" />
              <p
                className="boot-item mt-5 max-w-[30rem] font-sans text-[17px] leading-[1.6] text-ink md:text-[18px]"
                style={{ '--i': 4 } as CSSProperties}
              >
                {profile.thesis}
              </p>
              <div className="boot-item mt-7 flex flex-wrap gap-3" style={{ '--i': 5 } as CSSProperties}>
                <NavAnchor
                  to="/#work"
                  className="press inline-flex min-h-[46px] items-center rounded-sm bg-ink px-6 font-mono text-[13px] text-paper hover:opacity-90"
                >
                  See the work
                </NavAnchor>
                <NavAnchor
                  to="/#contact"
                  className="press inline-flex min-h-[46px] items-center rounded-sm border border-ink px-6 font-mono text-[13px] text-ink hover:bg-ink hover:text-paper"
                >
                  Get in touch
                </NavAnchor>
              </div>

              {/* Pinned to the bottom of the column on desktop, level with the console input */}
              <div
                className="boot-item mt-8 flex flex-col gap-2 border-t border-rule pt-5 lg:mt-auto"
                style={{ '--i': 6 } as CSSProperties}
              >
                <NavAnchor
                  to="/projects/vla-vision-language-action"
                  className="label flex w-fit items-center gap-2 !text-ink hover:!text-signal"
                >
                  <span aria-hidden className="pulse-dot" />
                  Now building · VLA project →
                </NavAnchor>
                <p className="max-w-[30rem] font-mono text-[12px] leading-relaxed text-ink-muted">{vision.goal}</p>
              </div>
            </div>

            <div id="ask" className="boot-item flex scroll-mt-20 flex-col" style={{ '--i': 3 } as CSSProperties}>
              <AskConsole
                title="Ask RAV"
                entries={homeAsk}
                search={(q) => askSite(q)}
                fallback={askFallback}
                className="zone-console flex-1"
                startDelay={boot ? 900 : 0}
              />
            </div>
          </div>
        </Container>

        <Container>
          <LiveFeed events={liveEvents} variant="strip" />
        </Container>
      </section>

      {/* ── 1 · WORK ─────────────────────────────────────────── */}
      <div className="zone-work">
      <Section id="work">
        <SectionHeader
          label="Selected work"
          intro="Each project opens into the full story: the problem, what I built and how, what broke — and you can ask about it."
          action={{ label: 'All projects', to: '/projects' }}
        />
        {loading ? (
          <div className="grid gap-10 md:grid-cols-2" aria-busy="true">
            {[0, 1].map((i) => (
              <div key={i} className="flex flex-col gap-4">
                <div className="hatch aspect-[16/10] w-full border border-rule" />
                <div className="h-4 w-1/2 bg-panel" />
                <div className="h-3 w-3/4 bg-panel" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-14">
            {featured[0] && <ProjectCard project={featured[0]} priority />}
            {featured.length > 1 && (
              <div className="grid gap-12 md:grid-cols-2 md:gap-10">
                {featured.slice(1).map((p) => (
                  <ProjectCard key={p.slug} project={p} />
                ))}
              </div>
            )}
          </div>
        )}
      </Section>
      </div>

      {/* ── 2 · RESEARCH ─────────────────────────────────────── */}
      <div className="zone-research border-y border-rule">
        <Section id="research">
          <SectionHeader
            label="Research"
            title="What I’m reading — and what it’s for."
            intro="Each paper gets the essence, my own explanation, how it works, my view, and where I’d apply it."
            action={papers.length ? { label: 'All research', to: '/research' } : undefined}
          />
          {papers.length === 0 ? (
            <PapersEmpty xHref={profile.links.x} />
          ) : (
            <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
              {papersByApplication(papers.slice(0, 6)).map((g) => (
                <div key={g.tag}>
                  <h3 className="mb-1 display leading-[1.08] text-[13px] text-ink">{g.label}</h3>
                  <ul>
                    {g.papers.map((p) => (
                      <PaperRow key={p.slug} paper={p} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>

      {/* ── 3 · VISION ───────────────────────────────────────── */}
      <div className="zone-vision">
      <Section id="vision">
        <SectionHeader label={vision.heading} intro={vision.intro} />
        <div className="grid gap-6 md:grid-cols-2">
          {vision.directions.map((d) => {
            const count = papers.filter((p) => p.direction === d.id).length;
            return (
              <article key={d.id} className="reveal flex flex-col gap-4 border border-rule border-t-4 border-t-signal bg-paper p-6 md:p-8">
                <h3 className="display text-[20px] leading-snug md:text-[22px]">{d.title}</h3>
                <p className="font-sans text-[15.5px] leading-[1.7] text-ink">{d.summary}</p>
                <div className="mt-auto flex flex-col gap-2 border-t border-rule pt-4 font-mono text-[12.5px]">
                  <span className="text-ink">
                    <span className="text-signal">→ now</span> {d.now}
                  </span>
                  {count > 0 && (
                    <NavAnchor to="/#research" className="link w-fit">
                      {count} paper{count === 1 ? '' : 's'} in this direction →
                    </NavAnchor>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        <p className="mt-8 max-w-[44rem] font-mono text-[15px] leading-relaxed text-ink md:text-[17px]">{vision.goal}</p>
      </Section>
      </div>

      {/* ── 5 · RAVION LAB ───────────────────────────────────── */}
      <div className="zone-lab border-t border-rule">
        <Section id="lab">
          <LabSection />
        </Section>
      </div>

      {/* ── 6 · EXPERIENCE + TOOLBOX ─────────────────────────── */}
      <div className="zone-experience border-t border-rule">
        <Section id="experience">
          <div className="grid gap-14 lg:grid-cols-2 lg:gap-16">
            <div>
              <SectionHeader label="Experience" />
              <ul>
                {experience.map((e) => (
                  <li key={e.role + e.org} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 border-b border-rule py-4 last:border-b-0">
                    <span className="font-mono text-[15px] font-medium text-ink">
                      {e.role} <span className="font-normal text-ink-muted">· {e.org}</span>
                    </span>
                    <span className="font-mono text-[12px] tabular-nums text-ink-muted">{e.period}</span>
                    <span className="col-span-2 font-sans text-[14.5px] leading-relaxed text-ink-muted">{e.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <SectionHeader label="Toolbox" />
              <dl className="grid grid-cols-2 gap-x-8 gap-y-7">
                {toolbox.map((t) => (
                  <div key={t.area} className="flex flex-col gap-2">
                    <dt className="label">{t.area}</dt>
                    <dd className="font-mono text-[13.5px] leading-[1.8] text-ink">{t.items.join(', ')}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Section>
      </div>

      {/* ── 7 · CONTACT ──────────────────────────────────────── */}
      <div className="zone-contact">
        <Section id="contact">
          <div className="flex flex-col gap-8">
            <span className="label">Contact</span>
            <p className="reveal-line display max-w-[56rem] text-[40px] leading-[1.02] text-ink md:text-[76px]">
              Let’s build something that has to work in the real world.
            </p>
            <CopyEmail email={profile.email} />
            <div className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-[13px]">
              <a className="link" href={profile.links.github} target="_blank" rel="noopener noreferrer">GitHub →</a>
              <a className="link" href={profile.links.x} target="_blank" rel="noopener noreferrer">X →</a>
              <a className="link" href={profile.links.lab} target="_blank" rel="noopener noreferrer">Ravion Lab →</a>
            </div>
          </div>
        </Section>
      </div>
    </PageShell>
  );
};

export default Index;
