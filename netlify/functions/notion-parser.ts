// ════════════════════════════════════════════════════════════════
// Notion API Response Parser — helper module (not a function)
// Parses Notion property types and page blocks into Project data
// ════════════════════════════════════════════════════════════════

import type { ContentBlock } from '../../src/types/blocks';

// ─── Property Extractors ────────────────────────────────────────

/** Extract plain text from a Notion title property */
export function getTitle(prop: any): string {
  if (!prop?.title) return '';
  return prop.title.map((t: any) => t.plain_text || '').join('').trim();
}

/** Extract plain text from a Notion rich_text property */
export function getRichText(prop: any): string {
  if (!prop?.rich_text) return '';
  return prop.rich_text.map((t: any) => t.plain_text || '').join('').trim();
}

/** Extract value from a Notion select property */
export function getSelect(prop: any): string {
  return prop?.select?.name || '';
}

/** Extract values from a Notion multi_select property */
export function getMultiSelect(prop: any): string[] {
  if (!prop?.multi_select) return [];
  return prop.multi_select.map((s: any) => s.name);
}

/** Extract boolean from a Notion checkbox property */
export function getCheckbox(prop: any): boolean {
  return prop?.checkbox === true;
}

/** Extract number from a Notion number property */
export function getNumber(prop: any): number {
  return prop?.number ?? 0;
}

/** Extract URL from a Notion url property */
export function getUrl(prop: any): string {
  return prop?.url || '';
}

// ─── Slug Generator ─────────────────────────────────────────────

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')  // remove special chars (incl. colons, emojis)
    .trim()
    .replace(/\s+/g, '-')           // spaces → hyphens
    .replace(/-+/g, '-')            // collapse multiple hyphens
    .replace(/^-|-$/g, '');          // trim leading/trailing hyphens
}

// ─── Block Helpers ──────────────────────────────────────────────

/** Extract plain text from a block's rich_text array */
function blockText(block: any): string {
  const richText = block?.paragraph?.rich_text
    || block?.bulleted_list_item?.rich_text
    || block?.numbered_list_item?.rich_text
    || block?.heading_3?.rich_text
    || [];
  return richText.map((t: any) => t.plain_text || '').join('');
}

/** Get heading text from an H2 block */
function getH2Text(block: any): string {
  if (block.type !== 'heading_2') return '';
  return (block.heading_2?.rich_text || [])
    .map((t: any) => t.plain_text || '')
    .join('')
    .trim();
}

/** Strip emojis and special chars, normalize whitespace, lowercase */
function normalizeHeading(text: string): string {
  return text
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{200D}\u{20E3}\u{E0020}-\u{E007F}✅⏱️📊🔴💡🏗️💥🧠⚡🎥📐🗃️🧪🔭🏆]/gu, '')
    .replace(/[^a-zA-Z0-9\s]/g, '')  // remove remaining special chars
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');           // normalize whitespace
}

/**
 * Fuzzy heading-to-key mapping. Handles typos, missing letters, emojis.
 * Matches by checking if the normalized heading CONTAINS or STARTS WITH key phrases.
 */
const HEADING_PATTERNS: { patterns: string[]; key: string }[] = [
  { patterns: ['overview'],                       key: 'overview' },
  { patterns: ['demo video', 'video'],            key: 'demo_video' },
  { patterns: ['screenshot'],                     key: 'screenshots' },
  { patterns: ['how it work'],                    key: 'how_it_works' },
  { patterns: ['result'],                         key: 'results' },
  { patterns: ['key insight', 'one thing', 'learned', 'key-insight', 'keyinsight'], key: 'key_insight' },
  { patterns: ['link'],                           key: 'links' },
  // New template headings
  { patterns: ['opening', 'hook'],                                        key: 'hook' },
  { patterns: ['the problem', 'problem'],                                 key: 'problem' },
  { patterns: ['my approach', 'approach'],                                key: 'approach' },
  { patterns: ['how i built', 'how i build', 'built it', 'building it'], key: 'how_i_built_it' },
  { patterns: ['quick facts', 'facts', 'quick fact'],                    key: 'quick_facts' },
];

function matchHeadingToKey(heading: string): string {
  const normalized = normalizeHeading(heading);
  for (const { patterns, key } of HEADING_PATTERNS) {
    for (const pattern of patterns) {
      if (normalized.includes(pattern)) return key;
    }
  }
  return '';
}

/** Get image URL from an image block */
function getImageUrl(block: any): string {
  if (block.type !== 'image') return '';
  if (block.image?.type === 'external') return block.image.external?.url || '';
  if (block.image?.type === 'file') return block.image.file?.url || '';
  return '';
}

/** Get video URL from a video block or embed block */
function getVideoUrl(block: any): string {
  if (block.type === 'video') {
    if (block.video?.type === 'external') return block.video.external?.url || '';
    if (block.video?.type === 'file') return block.video.file?.url || '';
  }
  if (block.type === 'embed') return block.embed?.url || '';
  return '';
}

/** Extract cell text from a table_row */
function getCellText(cells: any[], idx: number): string {
  if (!cells || !cells[idx]) return '';
  return cells[idx].map((t: any) => t.plain_text || '').join('').trim();
}

// ─── Story Section Parsers ──────────────────────────────────────

interface OverviewData {
  problem: string;
  solution: string;
  best_result: string;
  dataset: string;
  stack: string;
  built_in: string;
}

/**
 * Parse Overview section from blocks.
 * Handles BOTH formats:
 * 1. Notion table (2 columns: key, value) — most common
 * 2. Paragraph "Key: Value" lines — fallback
 */
function parseOverview(blocks: any[]): OverviewData {
  const result: OverviewData = {
    problem: '',
    solution: '',
    best_result: '',
    dataset: '',
    stack: '',
    built_in: '',
  };

  // Map of normalized key → result field
  const keyMap: Record<string, keyof OverviewData> = {
    'problem': 'problem',
    'solution': 'solution',
    'best result': 'best_result',
    'bestresult': 'best_result',
    'dataset': 'dataset',
    'stack': 'stack',
    'built in': 'built_in',
    'builtin': 'built_in',
  };

  function tryMapKey(rawKey: string, value: string): boolean {
    // Strip emojis + special chars, lowercase, trim
    const cleaned = rawKey
      .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{200D}\u{20E3}\u{E0020}-\u{E007F}✅⏱️📊🔴💡🏗️]/gu, '')
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .trim()
      .toLowerCase();

    for (const [pattern, field] of Object.entries(keyMap)) {
      if (cleaned.includes(pattern)) {
        result[field] = value;
        return true;
      }
    }
    return false;
  }

  for (const block of blocks) {
    // Handle table_row blocks (from expanded Notion tables)
    if (block.type === 'table_row') {
      const cells = block.table_row?.cells || [];
      if (cells.length >= 2) {
        const key = getCellText(cells, 0);
        const value = getCellText(cells, 1);
        tryMapKey(key, value);
      }
      continue;
    }

    // Handle paragraph "Key: Value" format (fallback)
    const text = blockText(block);
    if (!text) continue;
    const colonIdx = text.indexOf(':');
    if (colonIdx > 0) {
      const rawKey = text.substring(0, colonIdx).trim();
      const value = text.substring(colonIdx + 1).trim();
      tryMapKey(rawKey, value);
    }
  }

  return result;
}

interface ResultRow {
  metric: string;
  baseline: string;
  my_model: string;
}

/** Parse Results section: handles Notion tables AND pipe-separated text */
function parseResults(blocks: any[]): ResultRow[] {
  const results: ResultRow[] = [];

  for (const block of blocks) {
    // Handle Notion table_row blocks
    if (block.type === 'table_row') {
      const cells = block.table_row?.cells || [];
      if (cells.length >= 3) {
        const metric = getCellText(cells, 0);
        const baseline = getCellText(cells, 1);
        const myModel = getCellText(cells, 2);
        // Skip header row
        if (metric.toLowerCase() !== 'metric') {
          results.push({ metric, baseline, my_model: myModel });
        }
      }
      continue;
    }

    // Fallback: pipe-separated "Metric | Baseline | My Model"
    const text = blockText(block);
    if (!text) continue;
    const parts = text.split('|').map(s => s.trim());
    if (parts.length >= 3 && parts[0].toLowerCase() !== 'metric') {
      results.push({
        metric: parts[0],
        baseline: parts[1],
        my_model: parts[2],
      });
    }
  }

  return results;
}

/** Parse Screenshots section: collect all image URLs */
function parseScreenshots(blocks: any[]): string[] {
  return blocks
    .map(getImageUrl)
    .filter(url => url.length > 0);
}

/** Parse Quick Facts section: 2-column table → {key, value}[] */
function parseQuickFacts(blocks: any[]): { key: string; value: string }[] {
  const facts: { key: string; value: string }[] = [];
  for (const block of blocks) {
    if (block.type === 'table_row') {
      const cells = block.table_row?.cells || [];
      if (cells.length >= 2) {
        const key = getCellText(cells, 0);
        const value = getCellText(cells, 1);
        if (key) facts.push({ key, value });
      }
    }
  }
  return facts;
}

/** Join paragraph blocks into a single string */
function parseTextBlocks(blocks: any[]): string {
  return blocks
    .map(blockText)
    .filter(Boolean)
    .join('\n\n');
}

/** Parse Links section from bullet points or bookmarks */
function parseLinks(blocks: any[]): { github?: string; demo?: string; dataset?: string } {
  const links: { github?: string; demo?: string; dataset?: string } = {};

  for (const block of blocks) {
    // Check bookmark blocks
    if (block.type === 'bookmark') {
      const url = block.bookmark?.url || '';
      if (url.includes('github')) links.github = url;
      else if (!links.demo) links.demo = url;
      continue;
    }

    // Check rich text for inline links (href)
    const richText = block?.paragraph?.rich_text
      || block?.bulleted_list_item?.rich_text
      || [];

    for (const rt of richText) {
      const url = rt.href || '';
      if (!url) continue;
      const label = (rt.plain_text || '').toLowerCase();
      if (label.includes('github') || url.includes('github')) links.github = url;
      else if (label.includes('demo') || label.includes('live')) links.demo = url;
      else if (label.includes('dataset') || label.includes('data')) links.dataset = url;
    }

    // Fallback: "Label → URL" or "Label: URL" in plain text
    const text = blockText(block);
    if (!text) continue;

    const separators = ['→', ':', '—', '-'];
    for (const sep of separators) {
      const sepIdx = text.indexOf(sep);
      if (sepIdx > 0) {
        const key = text.substring(0, sepIdx).trim().toLowerCase();
        const val = text.substring(sepIdx + sep.length).trim();

        if (key.includes('github')) {
          links.github = val.startsWith('http') ? val : (links.github || val);
        } else if (key.includes('demo') || key.includes('live')) {
          links.demo = val.startsWith('http') ? val : val;
        } else if (key.includes('dataset') || key.includes('data')) {
          links.dataset = val.startsWith('http') ? val : val;
        }
        break; // only use the first separator found
      }
    }
  }

  return links;
}

// ─── URL Normalizer ─────────────────────────────────────────────

function normalizeEmbedUrl(url: string): string {
  if (!url) return url;
  // YouTube watch → embed
  if (url.includes('youtube.com/watch?v=')) {
    return url.replace('watch?v=', 'embed/');
  }
  // YouTube short link
  if (url.includes('youtu.be/')) {
    const id = url.split('youtu.be/')[1]?.split('?')[0];
    return `https://www.youtube.com/embed/${id}`;
  }
  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch && !url.includes('player.vimeo.com')) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }
  // Loom
  if (url.includes('loom.com/share/')) {
    return url.replace('loom.com/share/', 'loom.com/embed/');
  }
  return url;
}

// ─── Rich Content Extractor ─────────────────────────────────────

import type { RichContent } from '../../src/types/blocks';

/**
 * Extract annotated rich text from a Notion rich_text array.
 * Returns a plain string when no annotations are present,
 * or a TextSegment[] when bold/italic/code/links are detected.
 */
function extractRichContent(richText: any[]): RichContent {
  if (!richText?.length) return '';

  const hasAnnotations = richText.some(rt =>
    rt.annotations?.bold ||
    rt.annotations?.italic ||
    rt.annotations?.code ||
    rt.annotations?.strikethrough ||
    rt.href
  );

  if (!hasAnnotations) {
    return richText.map(rt => rt.plain_text || '').join('');
  }

  return richText
    .map(rt => ({
      text: rt.plain_text || '',
      bold: rt.annotations?.bold || false,
      italic: rt.annotations?.italic || false,
      code: rt.annotations?.code || false,
      strikethrough: rt.annotations?.strikethrough || false,
      href: rt.href || undefined,
    }))
    .filter(s => s.text.length > 0);
}

// ─── Full Block Builder ──────────────────────────────────────────

/**
 * Convert raw Notion blocks into ContentBlock[].
 * notionFetch is passed in so toggle children can be fetched.
 */
export async function buildContentBlocks(
  blocks: any[],
  notionFetch: (url: string) => Promise<any>
): Promise<ContentBlock[]> {
  const result: ContentBlock[] = [];
  let seenFirstBlock = false;

  for (const block of blocks) {
    const type = block.type as string;
    const id = block.id as string;

    switch (type) {
      case 'paragraph': {
        const richText = block.paragraph?.rich_text || [];
        const plainText = richText.map((t: any) => t.plain_text || '').join('');
        if (!plainText.trim()) break;
        const content = extractRichContent(richText);
        const cb: ContentBlock = { id, type: 'paragraph', content };
        if (!seenFirstBlock) { cb.isFirstBlock = true; seenFirstBlock = true; }
        result.push(cb);
        break;
      }

      case 'heading_2': {
        const richText = block.heading_2?.rich_text || [];
        const content = extractRichContent(richText);
        result.push({ id, type: 'heading_2', content });
        break;
      }

      case 'heading_3': {
        const richText = block.heading_3?.rich_text || [];
        const content = extractRichContent(richText);
        result.push({ id, type: 'heading_3', content });
        break;
      }

      case 'code': {
        const text = (block.code?.rich_text || [])
          .map((t: any) => t.plain_text || '').join('');
        const lang = block.code?.language || 'plaintext';
        result.push({ id, type: 'code', content: text, language: lang });
        break;
      }

      case 'callout': {
        const richText = block.callout?.rich_text || [];
        const plainText = richText.map((t: any) => t.plain_text || '').join('');
        if (!plainText.trim()) break;
        const content = extractRichContent(richText);
        const color = block.callout?.color || '';
        const cb: ContentBlock = { id, type: 'callout', content, color };
        if (!seenFirstBlock) { cb.isFirstBlock = true; seenFirstBlock = true; }
        result.push(cb);
        break;
      }

      case 'image': {
        let url = '';
        if (block.image?.type === 'file') url = block.image.file?.url || '';
        else if (block.image?.type === 'external') url = block.image.external?.url || '';
        if (!url) break;
        const caption = (block.image?.caption || [])
          .map((t: any) => t.plain_text || '').join('').trim();
        result.push({ id, type: 'image', url, caption: caption || undefined });
        break;
      }

      case 'video': {
        let url = '';
        if (block.video?.type === 'file') url = block.video.file?.url || '';
        else if (block.video?.type === 'external') url = block.video.external?.url || '';
        if (!url) break;
        result.push({ id, type: 'video', url: normalizeEmbedUrl(url) });
        break;
      }

      case 'embed': {
        const url = block.embed?.url || '';
        if (!url) break;
        result.push({ id, type: 'embed', url: normalizeEmbedUrl(url) });
        break;
      }

      case 'table': {
        // Collect immediately following table_row blocks
        const rows: string[][] = [];
        // table_row siblings are already in expanded blocks array
        // They appear right after the table block in our expanded list
        // Handled via table_row case below — attach to last table block
        result.push({ id, type: 'table', rows });
        break;
      }

      case 'table_row': {
        // Attach to the last table ContentBlock
        const cells = block.table_row?.cells || [];
        const row: string[] = cells.map((cell: any[]) =>
          cell.map((t: any) => t.plain_text || '').join('').trim()
        );
        // Find last table block and append
        for (let i = result.length - 1; i >= 0; i--) {
          if (result[i].type === 'table') {
            result[i].rows!.push(row);
            break;
          }
        }
        break;
      }

      case 'toggle': {
        const label = (block.toggle?.rich_text || [])
          .map((t: any) => t.plain_text || '').join('').trim();
        let children: ContentBlock[] = [];
        if (block.has_children) {
          try {
            const res = await notionFetch(
              `https://api.notion.com/v1/blocks/${id}/children?page_size=100`
            );
            const childBlocks = res.results || [];
            children = await buildContentBlocks(childBlocks, notionFetch);
          } catch {
            // skip on error
          }
        }
        result.push({ id, type: 'toggle', content: label, children });
        break;
      }

      case 'divider':
        result.push({ id, type: 'divider' });
        break;

      case 'quote': {
        const richText = block.quote?.rich_text || [];
        const content = extractRichContent(richText);
        const plainText = typeof content === 'string' ? content : content.map(s => s.text).join('');
        if (plainText.trim()) result.push({ id, type: 'quote', content });
        break;
      }

      case 'bulleted_list_item': {
        const richText = block.bulleted_list_item?.rich_text || [];
        const content = extractRichContent(richText);
        const plainText = typeof content === 'string' ? content : content.map(s => s.text).join('');
        if (plainText.trim()) result.push({ id, type: 'bulleted_list_item', content });
        break;
      }

      case 'numbered_list_item': {
        const richText = block.numbered_list_item?.rich_text || [];
        const content = extractRichContent(richText);
        const plainText = typeof content === 'string' ? content : content.map(s => s.text).join('');
        if (plainText.trim()) result.push({ id, type: 'numbered_list_item', content });
        break;
      }

      default:
        break;
    }
  }

  return result;
}

// ─── Main Block Parser ──────────────────────────────────────────

export interface ProjectStory {
  overview: OverviewData;
  demo_video?: string;
  screenshots?: string[];
  how_it_works: string;
  results: ResultRow[];
  key_insight: string;
  links: { github?: string; demo?: string; dataset?: string };
  // New template fields (all optional for backwards compatibility)
  hook?: string;
  problem?: string;
  approach?: string;
  how_i_built_it?: string;
  quick_facts?: { key: string; value: string }[];
  // Full block renderer output
  contentBlocks?: ContentBlock[];
}

/**
 * Parse page blocks into a ProjectStory object.
 * 
 * Logic:
 * 1. Walk through blocks; when we hit an H2, start a new section.
 * 2. Blocks BEFORE the first H2 are treated as pre-header content.
 *    If they contain a table, that table is used as the Overview.
 * 3. H2 headings are fuzzy-matched to section keys.
 */
export async function parsePageBlocks(
  blocks: any[],
  notionFetch?: (url: string) => Promise<any>
): Promise<ProjectStory> {
  // Split blocks into sections by H2 headings
  const sections: { key: string; blocks: any[] }[] = [];
  let preHeaderBlocks: any[] = []; // blocks before any H2
  let currentKey: string | null = null; // null = before any H2, '' = unrecognized H2
  let currentBlocks: any[] = [];
  let foundFirstH2 = false;

  for (const block of blocks) {
    const h2 = getH2Text(block);
    if (h2 || block.type === 'heading_2') {
      // Save previous section
      if (currentKey !== null) {
        sections.push({ key: currentKey, blocks: currentBlocks });
      }
      currentKey = matchHeadingToKey(h2);
      currentBlocks = [];
      foundFirstH2 = true;
    } else if (foundFirstH2) {
      currentBlocks.push(block);
    } else {
      // Block before any H2
      preHeaderBlocks.push(block);
    }
  }
  // Push last section
  if (currentKey !== null) {
    sections.push({ key: currentKey, blocks: currentBlocks });
  }

  // Build story object
  const story: ProjectStory = {
    overview: { problem: '', solution: '', best_result: '', dataset: '', stack: '', built_in: '' },
    how_it_works: '',
    results: [],
    key_insight: '',
    links: {},
  };

  // Check pre-header blocks for overview table
  const preHeaderHasTable = preHeaderBlocks.some(b => b.type === 'table_row' || b.type === 'table');
  if (preHeaderHasTable) {
    story.overview = parseOverview(preHeaderBlocks);
  }

  // Process each H2 section
  for (const section of sections) {
    switch (section.key) {
      case 'overview':
        story.overview = parseOverview(section.blocks);
        break;

      case 'demo_video': {
        for (const b of section.blocks) {
          const videoUrl = getVideoUrl(b);
          if (videoUrl) { story.demo_video = videoUrl; break; }
          const text = blockText(b);
          if (text.startsWith('http')) { story.demo_video = text; break; }
        }
        break;
      }

      case 'screenshots':
        story.screenshots = parseScreenshots(section.blocks);
        break;

      case 'how_it_works':
        story.how_it_works = section.blocks
          .map(blockText)
          .filter(Boolean)
          .join('\n\n');
        break;

      case 'results':
        story.results = parseResults(section.blocks);
        break;

      case 'key_insight':
        story.key_insight = section.blocks
          .map(blockText)
          .filter(Boolean)
          .join('\n\n');
        break;

      case 'links':
        story.links = parseLinks(section.blocks);
        break;

      // ── New template sections ──
      case 'hook':
        story.hook = parseTextBlocks(section.blocks);
        break;

      case 'problem':
        story.problem = parseTextBlocks(section.blocks);
        break;

      case 'approach':
        story.approach = parseTextBlocks(section.blocks);
        break;

      case 'how_i_built_it':
        story.how_i_built_it = parseTextBlocks(section.blocks);
        break;

      case 'quick_facts':
        story.quick_facts = parseQuickFacts(section.blocks);
        break;

      case '':
        // Unrecognized/empty H2 — scan for orphaned image/video blocks
        for (const b of section.blocks) {
          if (!story.demo_video) {
            const videoUrl = getVideoUrl(b);
            if (videoUrl) { story.demo_video = videoUrl; continue; }
          }
          const imgUrl = getImageUrl(b);
          if (imgUrl) {
            if (!story.screenshots) story.screenshots = [];
            story.screenshots.push(imgUrl);
          }
        }
        break;
    }
  }

  // Also scan pre-header blocks for orphaned media
  for (const b of preHeaderBlocks) {
    if (!story.demo_video) {
      const videoUrl = getVideoUrl(b);
      if (videoUrl) { story.demo_video = videoUrl; continue; }
    }
    const imgUrl = getImageUrl(b);
    if (imgUrl) {
      if (!story.screenshots) story.screenshots = [];
      story.screenshots.push(imgUrl);
    }
  }

  // Build full ContentBlocks (new renderer)
  if (notionFetch) {
    story.contentBlocks = await buildContentBlocks(blocks, notionFetch);
  }

  return story;
}

// ─── Full Project Mapper ────────────────────────────────────────

export interface NotionProject {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  phase: string;
  algorithm: string;
  status: 'Complete' | 'In Progress' | 'Private' | 'Archived';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  featured: boolean;
  published: boolean;
  order: number;
  year: number;
  role: string;
  duration: string;
  key_result: string;
  dataset: string;
  employer_signal: string;
  stack: string[];
  tags: string[];
  github_url?: string;
  demo_url?: string;
  thumbnail_url?: string;
  has_video: boolean;
  has_live_demo: boolean;
  story: ProjectStory;
}

/**
 * Map a Notion page (properties) + blocks into a NotionProject.
 * Slug is ALWAYS generated from Title — never from Demo URL or any other field.
 */
export async function mapNotionPage(
  page: any,
  blocks: any[],
  notionFetch?: (url: string) => Promise<any>
): Promise<NotionProject> {
  const props = page.properties || {};
  const title = getTitle(props['Title']);

  return {
    id: page.id,
    slug: generateSlug(title),   // ← ALWAYS from title, never URL
    title,
    tagline: getRichText(props['Tagline']),
    phase: getSelect(props['Phase']),
    algorithm: getRichText(props['Algorithm']),
    status: (getSelect(props['Status']) || 'Complete') as NotionProject['status'],
    difficulty: (getSelect(props['Difficulty']) || 'Intermediate') as NotionProject['difficulty'],
    featured: getCheckbox(props['Featured']),
    published: getCheckbox(props['Published']),
    order: getNumber(props['Order']),
    year: getNumber(props['Year']),
    role: getRichText(props['Role']),
    duration: getRichText(props['Duration']),
    key_result: getRichText(props['Key Result']),
    dataset: getRichText(props['Dataset']),
    employer_signal: getRichText(props['Employer Signal']),
    stack: getMultiSelect(props['Stack']),
    tags: getMultiSelect(props['Tags']),
    github_url: getUrl(props['GitHub URL']) || undefined,
    demo_url: getUrl(props['Demo URL']) || undefined,
    thumbnail_url: getUrl(props['Thumbnail URL']) || undefined,
    has_video: getCheckbox(props['Has Video']),
    has_live_demo: getCheckbox(props['Has Live Demo']),
    story: await parsePageBlocks(blocks, notionFetch),
  };
}
