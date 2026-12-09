import React, { useState } from 'react';
import type { ContentBlock, RichContent, TextSegment } from '@/types/blocks';
import type { NotionProjectStory } from '@/hooks/useProjects';
import type { ProjectResultRow } from '@/data/projectsData';

// ════════════════════════════════════════════════════════════════
// Renders a project's write-up (Notion blocks today, the CMS later)
// in the Warm Paper style. Everything is visible at rest — no
// scroll-triggered reveals.
// ════════════════════════════════════════════════════════════════

export function richToString(c: RichContent | undefined): string {
  if (!c) return '';
  if (typeof c === 'string') return c;
  return (c as TextSegment[]).map((s) => s.text).join('');
}

function renderText(content: RichContent | undefined): React.ReactNode {
  if (!content) return null;
  if (typeof content === 'string') return content;
  return (content as TextSegment[]).map((seg, i) => {
    if (seg.code)
      return (
        <code key={i} className="rounded-sm bg-panel px-1.5 py-0.5 font-mono text-[0.88em] text-ink">
          {seg.text}
        </code>
      );
    if (seg.href)
      return (
        <a key={i} href={seg.href} target="_blank" rel="noopener noreferrer" className="link">
          {seg.text}
        </a>
      );
    let cls = '';
    if (seg.bold) cls += ' font-semibold text-ink';
    if (seg.italic) cls += ' italic';
    if (seg.strikethrough) cls += ' line-through opacity-60';
    return cls ? (
      <span key={i} className={cls.trim()}>
        {seg.text}
      </span>
    ) : (
      <React.Fragment key={i}>{seg.text}</React.Fragment>
    );
  });
}

const P = ({ children, lead = false }: { children: React.ReactNode; lead?: boolean }) => (
  <p className={lead ? 'mb-8 font-sans text-[19px] leading-[1.65] text-ink' : 'mb-6 font-sans text-[16.5px] leading-[1.8] text-ink/90'}>
    {children}
  </p>
);

export const H2 = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <h2 id={id} className="mb-5 mt-14 scroll-mt-20 border-t border-rule pt-8 display leading-[1.08] text-[22px] text-ink md:text-[26px]">
    {children}
  </h2>
);

const H3 = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <h3 id={id} className="mb-3 mt-8 scroll-mt-20 display leading-[1.08] text-[17px] text-ink">
    {children}
  </h3>
);

const Callout = ({ children, lead = false }: { children: React.ReactNode; lead?: boolean }) => (
  <div className={`${lead ? 'mb-10' : 'my-8'} border-l-2 border-signal bg-panel px-5 py-4`}>
    <p className="font-sans text-[16.5px] leading-[1.75] text-ink">{children}</p>
  </div>
);

const Code = ({ content, language }: { content?: RichContent; language?: string }) => {
  const [copied, setCopied] = useState(false);
  const str = richToString(content);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(str);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked — the text is still selectable */
    }
  };
  return (
    <figure className="my-8 border border-rule bg-panel">
      <figcaption className="flex items-center justify-between border-b border-rule px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
        <span>{language || 'code'}</span>
        <button type="button" onClick={copy} className="min-h-[28px] px-2 hover:text-ink">
          {copied ? 'Copied' : 'Copy'}
        </button>
      </figcaption>
      <pre className="overflow-x-auto p-4">
        <code className="whitespace-pre font-mono text-[13px] leading-[1.75] text-ink">{str}</code>
      </pre>
    </figure>
  );
};

const Img = ({ url, caption }: { url?: string; caption?: string }) => {
  if (!url) return null;
  return (
    <figure className="my-10">
      <a href={url} target="_blank" rel="noopener noreferrer" className="block border border-rule bg-panel">
        <img src={url} alt={caption || ''} loading="lazy" className="h-auto w-full" />
      </a>
      {caption && <figcaption className="mt-3 font-mono text-[12px] text-ink-muted">{caption}</figcaption>}
    </figure>
  );
};

const Video = ({ url }: { url?: string }) => {
  if (!url) return null;
  const isDirect = /\.(mp4|webm|mov)(\?|$)/i.test(url);
  return (
    <div className="my-10 border border-rule bg-ink">
      {isDirect ? (
        <video src={url} controls playsInline preload="metadata" className="max-h-[560px] w-full object-contain" />
      ) : (
        <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
          <iframe
            src={url}
            title="Embedded video"
            className="absolute inset-0 h-full w-full"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
    </div>
  );
};

export const Table = ({ rows }: { rows?: string[][] }) => {
  if (!rows?.length) return null;
  const cols = rows[0]?.length || 0;

  if (cols === 2) {
    return (
      <dl className="my-8 border-t border-rule">
        {rows.map((r, i) => (
          <div key={i} className="grid gap-1 border-b border-rule py-3 md:grid-cols-[160px_minmax(0,1fr)] md:gap-6">
            <dt className="label pt-0.5">{r[0]}</dt>
            <dd className="font-sans text-[15.5px] leading-relaxed text-ink">{r[1]}</dd>
          </div>
        ))}
      </dl>
    );
  }

  const [hdr, ...body] = rows;
  return (
    <div className="my-8 overflow-x-auto border border-rule">
      <table className="w-full min-w-[420px] text-left">
        <thead className="bg-panel">
          <tr>
            {hdr.map((h, ci) => (
              <th key={ci} className="border-b border-rule px-4 py-3 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((r, i) => (
            <tr key={i} className="border-b border-rule last:border-b-0">
              {r.map((cell, ci) => (
                <td
                  key={ci}
                  className={`px-4 py-3 font-mono text-[13.5px] tabular-nums ${
                    ci === 0 ? 'text-ink' : ci === r.length - 1 ? 'font-semibold text-ink' : 'text-ink-muted'
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const Quote = ({ children }: { children: React.ReactNode }) => (
  <blockquote className="my-10 border-l-2 border-ink pl-6 font-sans text-[20px] leading-[1.6] text-ink">{children}</blockquote>
);

export function renderBlocks(blocks: ContentBlock[]): React.ReactNode {
  const out: React.ReactNode[] = [];
  let i = 0;
  while (i < blocks.length) {
    const b = blocks[i];

    if (b.type === 'bulleted_list_item' || b.type === 'numbered_list_item') {
      const type = b.type;
      const group: ContentBlock[] = [];
      while (i < blocks.length && blocks[i].type === type) group.push(blocks[i++]);
      const ListTag = type === 'bulleted_list_item' ? 'ul' : 'ol';
      out.push(
        <ListTag key={`list-${group[0].id}`} className="mb-6 flex flex-col gap-2.5">
          {group.map((g, gi) => (
            <li key={g.id} className="grid grid-cols-[20px_minmax(0,1fr)] gap-2 font-sans text-[16.5px] leading-[1.75] text-ink/90">
              <span aria-hidden className="pt-[1px] font-mono text-[13px] text-signal">
                {type === 'bulleted_list_item' ? '—' : `${gi + 1}.`}
              </span>
              <span>{renderText(g.content)}</span>
            </li>
          ))}
        </ListTag>,
      );
      continue;
    }

    const text = richToString(b.content).trim();
    switch (b.type) {
      case 'paragraph':
        if (text) out.push(<P key={b.id} lead={b.isFirstBlock}>{renderText(b.content)}</P>);
        break;
      case 'heading_2':
        out.push(<H2 key={b.id} id={`h-${b.id}`}>{renderText(b.content)}</H2>);
        break;
      case 'heading_3':
        out.push(<H3 key={b.id} id={`h3-${b.id}`}>{renderText(b.content)}</H3>);
        break;
      case 'callout':
        if (text) out.push(<Callout key={b.id} lead={b.isFirstBlock}>{renderText(b.content)}</Callout>);
        break;
      case 'code':
        out.push(<Code key={b.id} content={b.content} language={b.language} />);
        break;
      case 'image':
        out.push(<Img key={b.id} url={b.url} caption={b.caption} />);
        break;
      case 'video':
      case 'embed':
        out.push(<Video key={b.id} url={b.url} />);
        break;
      case 'table':
        out.push(<Table key={b.id} rows={b.rows} />);
        break;
      case 'divider':
        out.push(<hr key={b.id} className="my-12 border-rule" />);
        break;
      case 'quote':
        out.push(<Quote key={b.id}>{renderText(b.content)}</Quote>);
        break;
      case 'toggle':
        out.push(
          <details key={b.id} className="group my-4 border border-rule">
            <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-3 px-4 py-3 font-mono text-[14px] text-ink marker:hidden">
              <span aria-hidden className="text-signal transition-transform group-open:rotate-90">›</span>
              {renderText(b.content)}
            </summary>
            <div className="border-t border-rule px-5 py-4">{renderBlocks(b.children || [])}</div>
          </details>,
        );
        break;
      default:
        break;
    }
    i++;
  }
  return <>{out}</>;
}

/** Where a project is: it changes the headings ("What it is" vs "What I built"). */
export type StoryStage = 'planned' | 'building' | 'done';

const Dashes = ({ lines }: { lines: string[] }) => (
  <ul className="mb-6 flex flex-col gap-2.5">
    {lines.map((line, i) => (
      <li key={i} className="grid grid-cols-[20px_minmax(0,1fr)] gap-2 font-sans text-[16.5px] leading-[1.75] text-ink/90">
        <span aria-hidden className="font-mono text-[13px] text-signal">—</span>
        <span>{line}</span>
      </li>
    ))}
  </ul>
);

const Paras = ({ text }: { text: string }) => (
  <>
    {text
      .split('\n')
      .filter(Boolean)
      .map((para, i) => (
        <P key={i}>{para}</P>
      ))}
  </>
);

interface StorySection {
  id: string;
  label: string;
  node: React.ReactNode;
}

/** One ordered list of sections, shared by the renderer and the table of contents. */
function legacySections(story: NotionProjectStory, stage: StoryStage): StorySection[] {
  const out: StorySection[] = [];
  const plan = story.plan;
  const add = (id: string, label: string, node: React.ReactNode | false | undefined | '') => {
    if (node) out.push({ id, label, node });
  };

  const problem = story.problem || story.overview?.problem;
  const what = story.approach || story.overview?.solution;
  const how = story.how_i_built_it || story.how_it_works;

  add('the-problem', 'The problem', problem && <Paras text={problem} />);
  add('what-i-built', stage === 'planned' ? 'What it is' : stage === 'building' ? 'What I’m building' : 'What I built', what && <Paras text={what} />);
  add('the-question', 'The question', plan?.question && <P>{plan.question}</P>);
  add('how-i-built-it', stage === 'planned' ? 'How it will work' : stage === 'building' ? 'How it works' : 'How I built it', how && <Paras text={how} />);
  add(
    'results',
    'Results',
    story.results?.length > 0 && (
      <Table rows={[['Metric', 'Baseline', 'Result'], ...story.results.map((r: ProjectResultRow) => [r.metric, r.baseline, r.my_model])]} />
    ),
  );
  add('setup', 'Setup: environment, data, models', plan?.setup?.length && <Dashes lines={plan.setup} />);
  add('rules', plan?.rules?.title || 'Rules', plan?.rules?.items.length && <Dashes lines={plan.rules.items} />);
  add('what-i-want-to-learn', 'What I’m trying to learn', plan?.learning?.length && <Dashes lines={plan.learning} />);
  add('what-i-learned', 'What I learned', story.key_insight && <Dashes lines={story.key_insight.split(/\n+/).filter(Boolean)} />);
  add(
    'roadmap',
    stage === 'done' ? 'How it went' : 'The way forward',
    plan?.roadmap?.length && (
      <ol className="mb-6 flex flex-col border-t border-rule">
        {plan.roadmap.map((m, i) => (
          <li key={i} className="grid grid-cols-[40px_minmax(0,1fr)] gap-3 border-b border-rule py-4">
            <span className={`pt-0.5 font-mono text-[13px] tabular-nums ${m.done ? 'text-signal' : 'text-ink-muted'}`}>
              {m.done ? (
                <>
                  <span aria-hidden>✓</span>
                  <span className="sr-only">Done:</span>
                </>
              ) : (
                String(i + 1).padStart(2, '0')
              )}
            </span>
            <div className="flex flex-col gap-1">
              <span className="font-sans text-[16px] leading-snug text-ink">{m.step}</span>
              <span className="font-mono text-[12.5px] leading-relaxed text-ink-muted">
                {m.done ? 'Done · ' : 'Done when: '}
                {m.done_when}
              </span>
            </div>
          </li>
        ))}
      </ol>
    ),
  );
  add('done-looks-like', 'What done looks like', plan?.success?.length && <Dashes lines={plan.success} />);
  add(
    'papers',
    'Papers it builds on',
    plan?.papers?.length && (
      <ul className="mb-6 flex flex-col border-t border-rule">
        {plan.papers.map((p, i) => (
          <li key={i} className="border-b border-rule">
            <a
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-[44px] items-baseline justify-between gap-4 py-3 font-sans text-[15.5px] leading-snug text-ink transition-colors hover:text-signal"
            >
              <span>{p.title}</span>
              <span aria-hidden className="font-mono text-[12px] text-ink-muted group-hover:text-signal">
                ↗
              </span>
            </a>
          </li>
        ))}
      </ul>
    ),
  );
  return out;
}

/** Sections for projects that come from the local data (no Notion blocks). */
export function renderLegacyStory(story: NotionProjectStory, stage: StoryStage = 'done'): React.ReactNode {
  return (
    <>
      {story.hook && <Callout lead>{story.hook}</Callout>}
      {legacySections(story, stage).map((s) => (
        <section key={s.id}>
          <H2 id={s.id}>{s.label}</H2>
          {s.node}
        </section>
      ))}
    </>
  );
}

export interface TocItem {
  id: string;
  label: string;
}

export function tocFromBlocks(blocks: ContentBlock[]): TocItem[] {
  return blocks.filter((b) => b.type === 'heading_2').map((b) => ({ id: `h-${b.id}`, label: richToString(b.content) }));
}

export function tocFromLegacy(story: NotionProjectStory, stage: StoryStage = 'done'): TocItem[] {
  return legacySections(story, stage).map(({ id, label }) => ({ id, label }));
}
