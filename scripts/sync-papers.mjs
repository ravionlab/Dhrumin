// ════════════════════════════════════════════════════════════════
// Paper notes sync: Obsidian vault → website.
//
//   npm run sync:papers            (uses VAULT_PATH, else the default)
//
// Reads every note in  <vault>/04 Knowledge/papers/  and publishes only
// the ones marked `public: true` to src/content/papers.generated.json.
// The Research pages and Ask RAV both read that file.
//
// How one paper goes live:
//   1. New note in 04 Knowledge/papers/ from "08 Templates/paper-note-template.md"
//   2. Write it (we learn the paper together; "My explanation" and
//      "My view" are in Dhrumin's own words)
//   3. Approve it: set `public: true`
//   4. npm run sync:papers   → check it on localhost
//   5. Commit + push to main → Netlify publishes it
//
// Only the known sections below are published. Any other heading
// (e.g. "For the website", "Private") stays in the vault.
// A public note with missing required fields is NOT published; the
// script lists what to fix and exits with an error.
// ════════════════════════════════════════════════════════════════

import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, basename, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const VAULT = process.env.VAULT_PATH || 'D:/Ravion-lab-vault';
const PAPERS_DIR = join(VAULT, '04 Knowledge', 'papers');
const OUT = join(root, 'src/content/papers.generated.json');

const DIRECTIONS = ['edge-robotics', 'agentic-infra', 'foundations'];
const STATUSES = ['implemented', 'idea', 'draft'];

// Note heading (lower-case, number stripped) → field on the site.
const SECTIONS = {
  essence: 'essence',
  'my explanation': 'explanation',
  'how it works': 'whatItDoes',
  'what it does': 'whatItDoes',
  evidence: 'evidence',
  'my view': 'view',
  "where i'd apply it": 'apply',
  'where i’d apply it': 'apply',
  'questions it raises': 'questions',
};

if (!existsSync(VAULT)) {
  console.error(`Vault not found at ${VAULT}. Set VAULT_PATH to your Obsidian vault folder.`);
  process.exit(1);
}

/** All .md files under a folder (recursive). Files starting with "_" are skipped. */
const notes = (dir) => {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return notes(p);
    return name.endsWith('.md') && !name.startsWith('_') ? [p] : [];
  });
};

/** Parses a scalar YAML value: quoted string, number, boolean, [a, b] list. */
const scalar = (raw) => {
  const v = raw.trim();
  if (v === '') return '';
  if (/^\[.*\]$/.test(v)) {
    return v
      .slice(1, -1)
      .split(',')
      .map((s) => scalar(s))
      .filter((s) => s !== '');
  }
  if (/^(['"]).*\1$/.test(v)) return v.slice(1, -1);
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return v;
};

/**
 * Minimal frontmatter reader: `key: value` lines, inline lists, and
 * block lists ("key:" followed by "  - item" lines). Comments after # are dropped.
 */
function parseNote(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  let listKey = null;
  // Drops a trailing "# comment" unless the value is quoted.
  const uncomment = (v) => (/^\s*['"]/.test(v) ? v : v.replace(/\s+#.*$/, ''));
  for (const line of m[1].split(/\r?\n/)) {
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) {
      meta[listKey].push(scalar(uncomment(item[1])));
      continue;
    }
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1];
    const value = uncomment(kv[2]);
    if (value.trim() === '') {
      meta[key] = [];
      listKey = key;
    } else {
      meta[key] = scalar(value);
      listKey = null;
    }
  }
  return { meta, body: m[2] };
}

/** Obsidian-only syntax → plain markdown. */
const cleanMarkdown = (md) =>
  md
    .replace(/%%[\s\S]*?%%/g, '') // Obsidian comments
    .replace(/<!--[\s\S]*?-->/g, '') // HTML comments
    .replace(/!\[\[[^\]]*\]\]/g, '') // embeds
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2') // [[target|alias]]
    .replace(/\[\[([^\]]+)\]\]/g, '$1') // [[target]]
    .replace(/\n{3,}/g, '\n\n')
    .trim();

/** Splits the body at "## " headings into the known fields. */
function sections(body) {
  const out = {};
  const parts = body.split(/^##\s+/m).slice(1);
  for (const part of parts) {
    const nl = part.indexOf('\n');
    const heading = (nl === -1 ? part : part.slice(0, nl))
      .trim()
      .toLowerCase()
      .replace(/^\d+[.)]\s*/, '');
    const field = SECTIONS[heading];
    if (!field) continue; // unknown or private section: stays in the vault
    // The template's guidance lives in %% comments %%, which cleanMarkdown removes,
    // so an untouched section comes out empty and is left off the page.
    const text = cleanMarkdown(nl === -1 ? '' : part.slice(nl + 1));
    if (text) out[field] = text;
  }
  return out;
}

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/\.md$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const str = (v) => (typeof v === 'string' ? v.trim() : v == null ? '' : String(v).trim());
const list = (v) => (Array.isArray(v) ? v.map(str).filter(Boolean) : str(v) ? [str(v)] : []);

const published = [];
const problems = [];
let privateCount = 0;

for (const file of notes(PAPERS_DIR)) {
  const where = relative(VAULT, file);
  const { meta, body } = parseNote(readFileSync(file, 'utf8'));
  if (meta.public !== true) {
    privateCount++;
    continue;
  }

  const fields = sections(body);
  const paper = {
    slug: slugify(str(meta.slug) || basename(file)),
    title: str(meta.title),
    authors: str(meta.authors),
    year: Number(meta.year) || 0,
    arxiv: str(meta.arxiv) || undefined,
    link: str(meta.link) || undefined,
    direction: str(meta.direction),
    applications: list(meta.applications).map(slugify),
    status: str(meta.status) || 'draft',
    usedIn: str(meta.used_in) || undefined,
    updated: str(meta.updated) || new Date().toISOString().slice(0, 10),
    ...fields,
  };

  const missing = [];
  if (!paper.title) missing.push('title');
  if (!paper.authors) missing.push('authors');
  if (!paper.year) missing.push('year');
  if (!paper.arxiv && !paper.link) missing.push('arxiv or link');
  if (!DIRECTIONS.includes(paper.direction)) missing.push(`direction (one of: ${DIRECTIONS.join(', ')})`);
  if (!STATUSES.includes(paper.status)) missing.push(`status (one of: ${STATUSES.join(', ')})`);
  if (!paper.applications.length) missing.push('applications (at least one)');
  if (!paper.essence) missing.push('an "Essence" section');
  if (paper.arxiv && !/^(\d{4}\.\d{4,5}|[a-z-]+(\.[A-Z]{2})?\/\d{7})(v\d+)?$/.test(paper.arxiv))
    missing.push(`arxiv id "${paper.arxiv}" (expected like 2006.11239)`);
  if (paper.link && !/^https:\/\//.test(paper.link)) missing.push('link (must start with https://)');

  if (missing.length) {
    problems.push(`  ${where}\n    fix: ${missing.join('; ')}`);
    continue;
  }
  if (published.some((p) => p.slug === paper.slug)) {
    problems.push(`  ${where}\n    fix: slug "${paper.slug}" is used by another note`);
    continue;
  }
  published.push(paper);
}

published.sort((a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title));
writeFileSync(OUT, JSON.stringify(published, null, 2) + '\n');

console.log(`Paper notes synced → ${OUT}`);
console.log(`  published ${published.length} · private ${privateCount} · not published (errors) ${problems.length}`);
if (problems.length) {
  console.error(`\nThese notes are marked public but weren't published:\n${problems.join('\n')}`);
  process.exit(1);
}
