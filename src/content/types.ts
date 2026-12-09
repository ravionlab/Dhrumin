// ════════════════════════════════════════════════════════════════
// Content types — the shape the site renders.
// Today these are filled from src/content/*.ts (and Notion for
// projects). When the CMS (Sanity) lands, it fills the same shapes.
// ════════════════════════════════════════════════════════════════

export type DirectionId = 'edge-robotics' | 'agentic-infra';

export interface Direction {
  id: DirectionId;
  title: string;
  summary: string;
  /** What is concretely happening in this direction right now */
  now: string;
}

/** One curated question/answer pair for an "Ask" console. */
export interface AskEntry {
  q: string;
  /** Extra words that let a typed question match this curated answer */
  keywords?: string[];
  /** Mono "→ step" lines shown before the answer */
  steps: string[];
  answer: string;
  links?: { label: string; href: string }[];
}

export interface LiveEvent {
  name: string;
  event: string;
  date: string;
  href?: string;
}

export type PaperStatus = 'implemented' | 'idea' | 'draft';

/**
 * One paper note. Written in Obsidian (04 Knowledge/papers/), published by
 * `npm run sync:papers` into papers.generated.json. Text fields are markdown.
 */
export interface Paper {
  slug: string;
  title: string;
  authors: string;
  year: number;
  arxiv?: string;
  /** Non-arXiv source (blog, course, book) */
  link?: string;
  direction: DirectionId | 'foundations';
  /** What it's used for; the Research page groups by the first one */
  applications: string[];
  status: PaperStatus;
  /** Project slug this paper went into */
  usedIn?: string;
  updated: string;
  essence?: string;
  explanation?: string;
  whatItDoes?: string;
  evidence?: string;
  view?: string;
  apply?: string;
  questions?: string;
  video?: { src?: string; poster?: string; summary?: string };
}

/** Extra presentation data per project, keyed by slug (Notion has no fields for these yet). */
export interface ProjectExtras {
  direction?: DirectionId | 'foundations';
  video?: { src?: string; poster?: string; summary?: string };
  glance?: { problem?: string; role?: string; time?: string; result?: string };
  ask?: AskEntry[];
}

export interface ExperienceItem {
  role: string;
  org: string;
  period: string;
  detail: string;
}
