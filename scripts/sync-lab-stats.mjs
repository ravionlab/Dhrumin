// ════════════════════════════════════════════════════════════════
// Lab notebook sync — counts what's really in the Obsidian vault and
// writes src/content/lab-stats.json for the Ravion Lab section.
//
//   npm run sync:lab                 (uses VAULT_PATH, else the default)
//
// Publishes COUNTS ONLY: no note titles, no content. Idea titles stay
// private — they are business ideas.
// ════════════════════════════════════════════════════════════════

import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const VAULT = process.env.VAULT_PATH || 'D:/Ravion-lab-vault';
const OUT = join(root, 'src/content/lab-stats.json');

if (!existsSync(VAULT)) {
  console.error(`Vault not found at ${VAULT}. Set VAULT_PATH to your Obsidian vault folder.`);
  process.exit(1);
}

/** All .md files under a folder (recursive). */
const notes = (dir) => {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return notes(p);
    return name.endsWith('.md') ? [p] : [];
  });
};

/** Reads `status:` from a note's frontmatter, if any. */
const status = (file) => {
  const head = readFileSync(file, 'utf8').slice(0, 600);
  const m = head.match(/^---[\s\S]*?^status:\s*([\w-]+)/m);
  return m ? m[1].toLowerCase() : 'seed';
};

// Folder name → public label. Folders not listed here are counted under their own name.
const AREA_LABELS = {
  ml: 'Machine learning',
  systems: 'Systems',
  agents: 'AI agents',
  business: 'Business',
  'web-dev': 'Web',
  math: 'Math',
  logic: 'Logic',
  tools: 'Tools',
  'code-snippets': 'Code',
};

const knowledgeDir = join(VAULT, '04 Knowledge');
const areas = existsSync(knowledgeDir)
  ? readdirSync(knowledgeDir)
      .filter((d) => statSync(join(knowledgeDir, d)).isDirectory() && d !== 'papers')
      .map((d) => ({ area: d, label: AREA_LABELS[d] || d, count: notes(join(knowledgeDir, d)).length }))
      .filter((a) => a.count > 0)
      .sort((a, b) => b.count - a.count)
  : [];

const ideaFiles = notes(join(VAULT, '07 Ideas'));
const byStage = {};
for (const f of ideaFiles) {
  const s = status(f);
  byStage[s] = (byStage[s] || 0) + 1;
}

const stats = {
  syncedAt: new Date().toISOString().slice(0, 10),
  sessions: notes(join(VAULT, 'Sessions')).length,
  ideas: { total: ideaFiles.length, byStage },
  knowledge: { total: areas.reduce((n, a) => n + a.count, 0), byArea: areas },
  papers: notes(join(knowledgeDir, 'papers')).length,
};

writeFileSync(OUT, JSON.stringify(stats, null, 2) + '\n');
console.log(`Lab notebook synced → ${OUT}`);
console.log(`  sessions ${stats.sessions} · ideas ${stats.ideas.total} · knowledge ${stats.knowledge.total} · papers ${stats.papers}`);
