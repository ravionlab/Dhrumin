// ════════════════════════════════════════════════════════════════
// Netlify Function: getProjects
// Fetches all published projects from Notion, with 5-min cache
// ════════════════════════════════════════════════════════════════

import type { Handler, HandlerEvent, HandlerContext } from '@netlify/functions';
import { mapNotionPage, type NotionProject } from './notion-parser';

const NOTION_API_KEY = process.env.NOTION_API_KEY || '';
const NOTION_DATABASE_ID = process.env.NOTION_DATABASE_ID || '';
const NOTION_API_VERSION = '2022-06-28';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

// Simple in-memory cache
let cachedProjects: NotionProject[] | null = null;
let cachedAt = 0;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Content-Type': 'application/json',
};

async function notionFetch(url: string, options: RequestInit = {}): Promise<any> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${NOTION_API_KEY}`,
      'Notion-Version': NOTION_API_VERSION,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Notion API Error ${res.status}: ${errorText}`);
  }

  return res.json();
}

/** Fetch all children blocks for a page (handles pagination) */
async function fetchPageBlocks(pageId: string): Promise<any[]> {
  const blocks: any[] = [];
  let cursor: string | undefined;

  do {
    const url = `https://api.notion.com/v1/blocks/${pageId}/children?page_size=100${cursor ? `&start_cursor=${cursor}` : ''}`;
    const data = await notionFetch(url);
    blocks.push(...(data.results || []));
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);

  // For table blocks, also fetch table rows (children)
  const expandedBlocks: any[] = [];
  for (const block of blocks) {
    expandedBlocks.push(block);
    if (block.type === 'table' && block.has_children) {
      const tableChildren = await notionFetch(
        `https://api.notion.com/v1/blocks/${block.id}/children?page_size=100`
      );
      expandedBlocks.push(...(tableChildren.results || []));
    }
  }

  return expandedBlocks;
}

/** Query the database for published projects, sorted by Order */
async function fetchAllProjects(): Promise<NotionProject[]> {
  // Check cache
  if (cachedProjects && Date.now() - cachedAt < CACHE_TTL_MS) {
    return cachedProjects;
  }

  // Query database
  const queryData = await notionFetch(
    `https://api.notion.com/v1/databases/${NOTION_DATABASE_ID}/query`,
    {
      method: 'POST',
      body: JSON.stringify({
        filter: {
          property: 'Published',
          checkbox: { equals: true },
        },
        sorts: [
          { property: 'Order', direction: 'ascending' },
        ],
      }),
    }
  );

  const pages = queryData.results || [];
  const projects: NotionProject[] = [];

  // For each page, fetch blocks and build full project
  for (const page of pages) {
    try {
      const blocks = await fetchPageBlocks(page.id);
      const project = await mapNotionPage(page, blocks, notionFetch);
      projects.push(project);
    } catch (err) {
      console.error(`Error processing page ${page.id}:`, err);
      // Skip this project but continue with others
    }
  }

  // Update cache
  cachedProjects = projects;
  cachedAt = Date.now();

  return projects;
}

const handler: Handler = async (event: HandlerEvent, context: HandlerContext) => {
  // Handle CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS_HEADERS, body: '' };
  }

  // Validate environment
  if (!NOTION_API_KEY || !NOTION_DATABASE_ID) {
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({
        error: 'Missing NOTION_API_KEY or NOTION_DATABASE_ID environment variables',
      }),
    };
  }

  try {
    const projects = await fetchAllProjects();
    return {
      statusCode: 200,
      headers: {
        ...CORS_HEADERS,
        'Cache-Control': 'public, max-age=300', // 5 min browser cache
      },
      body: JSON.stringify(projects),
    };
  } catch (error: any) {
    console.error('getProjects error:', error);
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({
        error: 'Failed to fetch projects from Notion',
        message: error.message || 'Unknown error',
      }),
    };
  }
};

export { handler };
