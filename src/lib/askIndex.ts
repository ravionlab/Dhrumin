// ════════════════════════════════════════════════════════════════
// Ask RAV, file-backed version (no language model yet).
//
// Every question is answered by LOOKING UP the site's own content:
//   • the curated answers in content/site.ts (homeAsk)
//   • profile, directions, experience and toolbox (content/site.ts)
//   • every project, section by section (data/projectsData.ts and
//     data/researchProjects.ts: plan, roadmap, build log, results)
//   • every published paper note (content/papers.generated.json)
//
// Search is BM25 keyword ranking, plus two rule-based boosts:
//   entity: the question names a project or paper → its sections rank higher
//   intent: "how does it work", "what will he learn", "what's next" … →
//           the section that answers that kind of question ranks higher
//
// The answer is the best section itself, trimmed, with a link to where it
// lives. Nothing is generated, so nothing can be made up: a project's status
// is always stated, opinions come only from "My view" in his own notes, and
// when nothing matches well enough RAV says so.
//
// The live agent (later) keeps this exact index for retrieval and adds a
// model on top. See active/experiments/dhrumin-portfolio/research-program.md §6.
// ════════════════════════════════════════════════════════════════

import { projectsData, type Project } from '@/data/projectsData';
import { applicationLabel, papers } from '@/content/papers';
import { experience, homeAsk, profile, toolbox, vision } from '@/content/site';
import { plainText } from '@/lib/markdown';
import type { AskEntry, Paper } from '@/content/types';

type Intent =
  | 'what'
  | 'status'
  | 'how'
  | 'learn'
  | 'results'
  | 'papers'
  | 'next'
  | 'updates'
  | 'opinion'
  | 'contact'
  | 'experience';

interface Doc {
  /** project:<slug> · paper:<slug> · faq:<n> · profile:<part> */
  entity: string;
  title: string;
  section: string;
  intents: Intent[];
  text: string;
  answer: string;
  url: string;
  links?: AskEntry['links'];
  steps?: string[];
  /** Curated question this doc came from, if any */
  faq?: string;
  boost?: number;
}

export type AskResult = Omit<AskEntry, 'q'> & { faq?: string };

// ── Text helpers ───────────────────────────────────────────────

const STOPWORDS = new Set(
  'a an and are about any as at be been but by can could did do does doing for from had has have he her here him his how i if in into is it its just me more most my no not of on or our out over should so some such tell than that the their them then there these they this those to too up very was we were what whats when where which while whom why will with would you your yours dhrumin dhrumins upadhyay'.split(
    ' ',
  ),
);

const stem = (w: string) => (w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);

const tokenize = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9π]+/g, ' ')
    .split(' ')
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    .map(stem);

const ABBREV = /\b(e\.g|i\.e|vs|etc|al|approx|fig|no)\.$/i;

/**
 * Splits into sentences at . ! ? followed by a space and a capital, digit or
 * quote, so "0.5B", "1.2 m" and "e.g." stay whole. (No regex lookbehind:
 * older Safari can't parse it.)
 */
function sentences(text: string) {
  const out: string[] = [];
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c !== '.' && c !== '!' && c !== '?') continue;
    let j = i + 1;
    while (j < text.length && /["”’)]/.test(text[j])) j++;
    if (j < text.length && text[j] !== ' ') continue;
    const nextChar = text[j + 1];
    if (j < text.length && nextChar && !/[A-Z0-9"“(]/.test(nextChar)) continue;
    const piece = text.slice(start, j).trim();
    if (ABBREV.test(piece)) continue;
    if (piece) out.push(piece);
    start = j;
  }
  const rest = text.slice(start).trim();
  if (rest) out.push(rest);
  return out;
}

/** Trims to whole sentences within ~maxWords. */
function clip(text: string, maxWords = 65) {
  const clean = plainText(text);
  let out = '';
  for (const s of sentences(clean)) {
    const next = (out + ' ' + s.trim()).trim();
    if (next.split(' ').length > maxWords) break;
    out = next;
  }
  if (!out) out = clean.split(' ').slice(0, maxWords).join(' ') + '…';
  return /[.!?…"”)]$/.test(out) ? out : `${out}.`;
}

const list = (items: string[], max = 4) => {
  const xs = items.slice(0, max).map((x) => plainText(x).replace(/\.$/, ''));
  return xs.length > 1 ? `${xs.slice(0, -1).join('; ')}; and ${xs[xs.length - 1]}` : (xs[0] ?? '');
};

// ── Intents (rules, no model) ──────────────────────────────────

const INTENT_RULES: [Intent, RegExp][] = [
  ['updates', /\b(update|updates|latest|recent|recently|news|this week|today|lately|log)\b/],
  ['status', /\b(status|done|finished|complete|completed|ready|started|shipped|live|progress|built|stage|working on|building|right now|currently)\b/],
  ['results', /\b(results?|accuracy|score|metrics?|numbers?|performance|benchmark|how well|measured)\b/],
  ['learn', /\b(learn|learning|learned|learnt|teach|lesson|lessons|insight|takeaway)\b/],
  ['next', /\b(next|roadmap|plan|plans|milestones?|steps?|timeline|todo|future|heading|direction|goals?)\b/],
  ['papers', /\b(papers?|reading|read|based on|builds on|research)\b/],
  ['opinion', /\b(think|thinks|opinion|view|take|agree|doubt|feel)\b/],
  ['how', /\bhow\b.*\b(work|works|built|build|made|does|do)\b|\b(architecture|approach|method|pipeline|mechanism|stack|tech)\b/],
  ['experience', /\b(experience|worked at|interned|intern|internship|background|cv|resume|did he)\b/],
  ['contact', /\b(hire|hiring|contact|email|reach|available|availability|jobs?|open to)\b/],
  ['what', /\b(what is|whats|what's|explain|overview|about|describe|who)\b/],
];

/** Question types, most specific first. "what" only counts when nothing more specific does. */
const intentsOf = (q: string) => {
  const found = INTENT_RULES.filter(([, re]) => re.test(q.toLowerCase())).map(([i]) => i);
  return found.length > 1 ? found.filter((i) => i !== 'what') : found;
};

// Requests to DO something (write code, essays…) are out of scope.
const TASK = /^(please\s+|can you\s+|could you\s+)?(write|code|build|make|create|generate|solve|fix|debug|translate|summari[sz]e)\b.*\b(me|my|for)\b/i;

const OFF_TOPIC: AskResult = {
  steps: ['→ checking what I can help with'],
  answer:
    'I can’t do tasks. I only answer questions about Dhrumin’s projects, paper notes and work. Try asking what he’s building, or how one of his projects works.',
  links: [{ label: 'All projects', href: '/projects' }],
};

// ── Documents ──────────────────────────────────────────────────

const STATUS_LABEL: Record<Project['status'], string> = {
  complete: 'shipped',
  'in-progress': 'in progress',
  planned: 'coming soon',
  private: 'private',
  archived: 'archived',
};

function projectDocs(p: Project): Doc[] {
  const entity = `project:${p.slug}`;
  const url = `/projects/${p.slug}`;
  const status = STATUS_LABEL[p.status];
  const t = `${p.title} (${status})`;
  const s = p.story;
  const planned = p.status === 'planned';
  const base = { entity, title: p.title, url, links: [{ label: p.title, href: url }] };
  const head = [p.title, p.title, p.algorithm, p.tags.join(' '), p.phase].join(' ');
  const docs: Doc[] = [];
  const add = (section: string, intents: Intent[], body: string, answer: string) => {
    if (!body.trim()) return;
    // The overview is the best default answer about a project, so it wins close calls.
    docs.push({ ...base, section, intents, text: `${head} ${body}`, answer, boost: section === 'Overview' ? 1.15 : 1 });
  };

  const result = s.overview.best_result || p.key_result;
  add(
    'Overview',
    result && p.status === 'complete' ? ['what', 'status', 'results'] : ['what', 'status'],
    [p.tagline, p.stack.join(' '), s.overview.problem, s.overview.solution, s.overview.best_result, s.hook ?? ''].join(' '),
    `${t}: ${clip(p.tagline, 55)}${
      p.status === 'complete' && result
        ? ` Result: ${clip(result, 25)}`
        : p.status === 'in-progress' && p.key_result
          ? ` Where it stands: ${clip(p.key_result, 25)}`
          : ''
    }`,
  );
  const problem = s.problem || s.overview.problem;
  add('The problem', ['what'], problem, `${t}. The problem: ${clip(problem)}`);
  const approach = s.approach || s.overview.solution;
  add(
    planned ? 'How it will work' : 'How it works',
    ['how', 'what'],
    approach,
    `${t}. ${planned ? 'The plan' : 'How it works'}: ${clip(approach)}`,
  );
  add('How it works', ['how'], s.how_it_works, `${t}. How it works: ${clip(s.how_it_works)}`);
  if (s.how_i_built_it)
    add(
      p.status === 'complete' ? 'What he built' : 'Where it stands',
      ['how', 'status'],
      s.how_i_built_it,
      `${t}. ${p.status === 'complete' ? 'What he built' : 'Where it stands'}: ${clip(s.how_i_built_it)}`,
    );
  if (s.results.length) {
    const rows = s.results.map((r) => `${r.metric}: ${r.my_model}${r.baseline ? ` (baseline ${r.baseline})` : ''}`);
    add('Results', ['results'], rows.join('. '), `${t}. Results: ${list(rows)}.`);
  }
  add('What he learned', ['learn', 'opinion'], s.key_insight, `What he learned from ${p.title}: ${clip(s.key_insight)}`);

  const plan = s.plan;
  if (plan) {
    if (plan.question) add('The question', ['what', 'how'], plan.question, `${t}. The question it answers: ${clip(plan.question)}`);
    if (plan.learning?.length)
      add('What he wants to learn', ['learn'], plan.learning.join('. '), `What he wants to learn from ${t}: ${list(plan.learning)}.`);
    if (plan.roadmap?.length) {
      const done = plan.roadmap.filter((r) => r.done);
      const next = plan.roadmap.find((r) => !r.done);
      add(
        'Roadmap',
        ['next', 'status'],
        `next milestone milestones roadmap plan ${plan.roadmap.map((r) => `${r.step} ${r.done_when}`).join('. ')}`,
        `${t}: ${done.length} of ${plan.roadmap.length} milestones done.${
          done.length ? ` Latest: ${done[done.length - 1].step}.` : ''
        }${next ? ` Next: ${next.step}.` : ''}`,
      );
    }
    if (plan.papers?.length)
      add('Papers it builds on', ['papers'], plan.papers.map((x) => x.title).join('. '), `${p.title} builds on: ${list(plan.papers.map((x) => x.title), 5)}.`);
  }

  const updates = s.updates ?? [];
  if (updates.length) {
    const latest = [...updates].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
    docs.push({
      ...base,
      section: 'Build log',
      intents: ['updates', 'status'],
      text: `${head} ${latest.map((u) => u.text).join(' ')}`,
      answer: `${t}, latest update (${latest[0].date}): ${clip(latest[0].text, 50)}`,
      links: [
        { label: p.title, href: `${url}#log` },
        ...(latest[0].href ? [{ label: 'The post', href: latest[0].href }] : []),
      ],
    });
  }
  return docs;
}

const PAPER_SECTIONS: { key: keyof Paper; label: string; intents: Intent[]; lead: (title: string) => string }[] = [
  { key: 'essence', label: 'Essence', intents: ['what'], lead: (t) => `${t}, the core idea:` },
  { key: 'explanation', label: 'His explanation', intents: ['what', 'how'], lead: (t) => `${t}, in his words:` },
  { key: 'whatItDoes', label: 'How it works', intents: ['how'], lead: (t) => `${t}, how it works:` },
  { key: 'evidence', label: 'Evidence', intents: ['results'], lead: (t) => `${t}, the evidence:` },
  { key: 'view', label: 'His view', intents: ['opinion'], lead: (t) => `In his notes on ${t}:` },
  { key: 'apply', label: 'Where he’d apply it', intents: ['next', 'what'], lead: (t) => `Where he’d apply ${t}:` },
  { key: 'questions', label: 'Questions it raises', intents: ['learn', 'next'], lead: (t) => `Questions ${t} raised for him:` },
];

function paperDocs(p: Paper): Doc[] {
  const url = `/research/${p.slug}`;
  const head = [p.title, p.title, p.authors, p.applications.map(applicationLabel).join(' ')].join(' ');
  return PAPER_SECTIONS.flatMap((f) => {
    const value = p[f.key] as string | undefined;
    if (!value) return [];
    return [
      {
        entity: `paper:${p.slug}`,
        title: p.title,
        section: f.label,
        intents: f.intents,
        text: `${head} ${plainText(value)}`,
        answer: `${f.lead(p.title)} ${clip(value)}`,
        url,
        links: [{ label: p.title, href: url }],
      },
    ];
  });
}

function profileDocs(): Doc[] {
  const visible = projectsData.filter((p) => p.status !== 'private' && p.status !== 'archived');
  const by = (s: Project['status']) => visible.filter((p) => p.status === s).map((p) => p.title.split(' — ')[0]);
  const shipped = by('complete');
  const building = by('in-progress');
  const soon = by('planned');
  const docs: Doc[] = [
    {
      entity: 'profile:about',
      title: profile.name,
      section: 'About',
      intents: ['what'],
      text: `who is he about him ${profile.role} ${profile.thesis} engineer student founder`,
      answer: `${profile.name}: ${profile.role}. ${profile.thesis}`,
      url: '/',
    },
    {
      entity: 'profile:projects',
      title: 'All projects',
      section: 'Projects',
      intents: ['status', 'what'],
      text: 'projects list all every built shipped coming soon portfolio how many',
      answer: `${visible.length} projects. Shipped: ${list(shipped, 5)}. In progress: ${list(building, 5)}. Coming soon: ${soon.length}, including ${list(soon, 3)}.`,
      url: '/projects',
      links: [{ label: 'All projects', href: '/projects' }],
    },
    {
      entity: 'profile:papers',
      title: 'Paper notes',
      section: 'Research',
      intents: ['papers'],
      text: 'papers paper notes reading research read reading list',
      answer: papers.length
        ? `He has published notes on ${papers.length} paper${papers.length === 1 ? '' : 's'}: ${list(papers.map((p) => p.title), 5)}.`
        : 'His first paper notes are being written. He works through one paper at a time, explains it in his own words and says where he’d use it; each note appears on the Research page when it’s done.',
      url: '/research',
      links: [{ label: 'Research', href: '/research' }],
    },
    {
      entity: 'profile:experience',
      title: 'Experience',
      section: 'Experience',
      intents: ['experience', 'what'],
      text: `experience worked internship intern job jobs background cv resume ${experience.map((e) => `${e.role} ${e.org} ${e.detail}`).join(' ')}`,
      answer: `Experience: ${list(experience.map((e) => `${e.role}, ${e.org} (${e.period}): ${e.detail}`), 4)}`,
      url: '/#experience',
    },
    {
      entity: 'profile:toolbox',
      title: 'Toolbox',
      section: 'Skills',
      intents: ['what', 'how'],
      text: `skills tools languages frameworks stack toolbox know use ${toolbox.map((t) => `${t.area} ${t.items.join(' ')}`).join(' ')}`,
      answer: `${toolbox.map((t) => `${t.area}: ${t.items.join(', ')}`).join('. ')}.`,
      url: '/#experience',
    },
  ];
  for (const d of vision.directions)
    docs.push({
      entity: `profile:direction-${d.id}`,
      title: d.title,
      section: 'Direction',
      intents: ['what', 'next'],
      text: `${d.title} ${d.title} ${d.summary} ${d.now} direction heading`,
      answer: `${d.title}: ${clip(d.summary, 40)} Now: ${d.now}`,
      url: '/#vision',
    });
  return docs;
}

const faqDocs = (): Doc[] =>
  homeAsk.map((e, i) => ({
    entity: `faq:${i}`,
    title: e.q,
    section: 'Answer',
    intents: intentsOf(e.q),
    text: `${e.q} ${(e.keywords ?? []).join(' ')} ${(e.keywords ?? []).join(' ')} ${e.answer}`,
    answer: e.answer,
    url: e.links?.[0]?.href ?? '/',
    links: e.links,
    steps: e.steps,
    faq: e.q,
    boost: 1.2,
  }));

// ── Index (built once, on the first question) ──────────────────

interface Indexed extends Doc {
  tf: Map<string, number>;
  len: number;
}

interface Index {
  docs: Indexed[];
  df: Map<string, number>;
  avgLen: number;
  /** distinctive name word → entities it names */
  names: Map<string, Set<string>>;
  projectCount: number;
}

// Words too common in titles to identify one project or paper.
const GENERIC = new Set(
  'ai model models agent agents project projects system assistant learning from scratch engine where data based small open new simple paper ask editor'.split(
    ' ',
  ),
);

// "Who is he?" goes straight to the profile (the word "who" alone is too weak to rank).
const WHO = /\bwho\s+(is|s)\s+(he|dhrumin|this|the owner)\b|\bwho'?s\s+(he|dhrumin)\b|\babout\s+(him|dhrumin)\b/i;

let built: Index | null = null;

function buildIndex(): Index {
  const visible = projectsData.filter((p) => p.status !== 'private' && p.status !== 'archived');
  const raw: Doc[] = [...faqDocs(), ...profileDocs(), ...visible.flatMap(projectDocs), ...papers.flatMap(paperDocs)];
  const docs: Indexed[] = raw.map((d) => {
    const toks = tokenize(d.text);
    const tf = new Map<string, number>();
    for (const t of toks) tf.set(t, (tf.get(t) ?? 0) + 1);
    return { ...d, tf, len: toks.length };
  });
  const df = new Map<string, number>();
  for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);

  const names = new Map<string, Set<string>>();
  const addName = (word: string, entity: string) => {
    if (GENERIC.has(word) || word.length < 3) return;
    if (!names.has(word)) names.set(word, new Set());
    names.get(word)!.add(entity);
  };
  for (const p of visible) for (const w of tokenize(`${p.title} ${p.slug} ${p.tags.join(' ')}`)) addName(w, `project:${p.slug}`);
  for (const p of papers) for (const w of tokenize(`${p.title} ${p.slug}`)) addName(w, `paper:${p.slug}`);

  return {
    docs,
    df,
    avgLen: docs.reduce((n, d) => n + d.len, 0) / Math.max(docs.length, 1),
    names,
    projectCount: visible.length,
  };
}

const index = () => (built ??= buildIndex());

// ── Search ─────────────────────────────────────────────────────

const K1 = 1.2;
const B = 0.75;
/** Below this, nothing on the site answers the question well enough. */
const MIN_SCORE = 3;

/**
 * Answers a question from the site's own content.
 * `focus` (e.g. "project:mlvault") ranks that entity's sections higher; use it
 * on a project or paper page. Returns null when nothing matches well enough.
 */
export function askSite(question: string, opts: { focus?: string } = {}): AskResult | null {
  if (TASK.test(question.trim())) return OFF_TOPIC;
  const ix = index();
  if (WHO.test(question)) {
    const about = ix.docs.find((d) => d.entity === 'profile:about')!;
    return {
      steps: ['→ reading his profile'],
      answer: about.answer,
      links: [{ label: 'Selected work', href: '/#work' }],
    };
  }
  const q = [...new Set(tokenize(question))];
  if (!q.length) return null;
  const intents = intentsOf(question);

  // Entities the question names (a word that names at most two things),
  // with the words that named each one.
  const namedBy = new Map<string, Set<string>>();
  for (const t of q) {
    const ents = ix.names.get(t);
    if (ents && ents.size <= 2) ents.forEach((e) => namedBy.set(e, (namedBy.get(e) ?? new Set()).add(t)));
  }
  const named = new Set(namedBy.keys());

  const N = ix.docs.length;
  const scored = ix.docs
    .map((d) => {
      let s = 0;
      for (const t of q) {
        const f = d.tf.get(t);
        if (!f) continue;
        const df = ix.df.get(t) ?? 0;
        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        s += idf * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * d.len) / ix.avgLen)));
      }
      if (!s) return { d, s: 0 };
      if (named.has(d.entity)) s *= 2;
      if (opts.focus && d.entity === opts.focus) s *= named.size && !named.has(opts.focus) ? 1.2 : 2;
      // On a project or paper page, general answers step back.
      if (opts.focus && d.faq) s *= 0.6;
      if (intents.length) s *= d.intents.some((i) => intents.includes(i)) ? 1.5 : 0.85;
      return { d, s: s * (d.boost ?? 1) };
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s);

  let best = scored[0];
  if (!best || best.s < MIN_SCORE) {
    // On a project or paper page, "what does he think of it?" has no keyword to
    // match, but the question type is clear: answer from this page's section.
    const local = opts.focus && intents.length
      ? ix.docs.find((x) => x.entity === opts.focus && x.intents.some((i) => intents.includes(i)))
      : undefined;
    if (!local) return null;
    best = { d: local, s: MIN_SCORE };
  }
  const d = best.d;

  // If the question separately names a second project or paper, link that one too.
  const bestWords = namedBy.get(d.entity) ?? new Set<string>();
  const runner = scored.find(
    (x) => x.d.entity !== d.entity && [...(namedBy.get(x.d.entity) ?? [])].some((w) => !bestWords.has(w)),
  );
  const links = [...(d.links ?? [{ label: d.title, href: d.url }])];
  if (runner && !d.faq && links.length < 3) links.push({ label: runner.d.title, href: runner.d.url });

  return {
    faq: d.faq,
    steps:
      d.steps ??
      [
        `→ searching ${ix.projectCount} projects and ${papers.length} paper note${papers.length === 1 ? '' : 's'}`,
        `→ reading ${d.title} · ${d.section}`,
      ],
    answer: d.answer,
    links,
  };
}
