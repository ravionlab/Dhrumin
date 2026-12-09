// ════════════════════════════════════════════════════════════════
// Research papers.
// Don't edit papers here. Each paper is a note in the Obsidian vault
// (04 Knowledge/papers/), published with `npm run sync:papers`, which
// writes papers.generated.json. See scripts/sync-papers.mjs.
// ════════════════════════════════════════════════════════════════

import generated from './papers.generated.json';
import type { Paper } from './types';

export const papers = generated as Paper[];

export const DIRECTION_LABEL: Record<Paper['direction'], string> = {
  'edge-robotics': 'Edge robotics',
  'agentic-infra': 'Agentic infrastructure',
  foundations: 'Foundations',
};

/** Application tags → headings on the Research page, in display order. */
export const APPLICATION_LABEL: Record<string, string> = {
  robotics: 'Robotics',
  agents: 'Agents',
  'language-models': 'Language models',
  'generative-models': 'Generative models',
  vision: 'Vision',
  'reinforcement-learning': 'Reinforcement learning',
  retrieval: 'Retrieval and memory',
  systems: 'Systems and scaling',
  theory: 'Theory',
};

const titleCase = (tag: string) => tag.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

export const applicationLabel = (tag: string) => APPLICATION_LABEL[tag] ?? titleCase(tag);

/** Papers grouped by their first application tag, known tags first. */
export function papersByApplication(list: Paper[] = papers) {
  const groups = new Map<string, Paper[]>();
  for (const p of list) {
    const tag = p.applications[0] ?? 'other';
    groups.set(tag, [...(groups.get(tag) ?? []), p]);
  }
  const order = Object.keys(APPLICATION_LABEL);
  const rank = (t: string) => (order.includes(t) ? order.indexOf(t) : order.length);
  return [...groups.entries()]
    .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
    .map(([tag, items]) => ({ tag, label: applicationLabel(tag), papers: items }));
}

export const paperSource = (p: Paper) =>
  p.arxiv ? { href: `https://arxiv.org/abs/${p.arxiv}`, label: `arXiv:${p.arxiv}` } : p.link ? { href: p.link, label: 'Source' } : null;

export const getPaper = (slug: string) => papers.find((p) => p.slug === slug);
