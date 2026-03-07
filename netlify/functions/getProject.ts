// ════════════════════════════════════════════════════════════════
// Netlify Function: getProject
// Fetches a single project by slug from Notion
// ════════════════════════════════════════════════════════════════

import type { Handler, HandlerEvent, HandlerContext } from '@netlify/functions';
import { mapNotionPage, generateSlug, type NotionProject } from './notion-parser';

const NOTION_API_KEY = process.env.NOTION_API_KEY || '';
const NOTION_DATABASE_ID = process.env.NOTION_DATABASE_ID || '';
const NOTION_API_VERSION = '2022-06-28';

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

async function fetchPageBlocks(pageId: string): Promise<any[]> {
  const blocks: any[] = [];
  let cursor: string | undefined;

  do {
    const url = `https://api.notion.com/v1/blocks/${pageId}/children?page_size=100${cursor ? `&start_cursor=${cursor}` : ''}`;
    const data = await notionFetch(url);
    blocks.push(...(data.results || []));
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);

  // Expand table children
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

const handler: Handler = async (event: HandlerEvent, context: HandlerContext) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS_HEADERS, body: '' };
  }

  if (!NOTION_API_KEY || !NOTION_DATABASE_ID) {
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 'Missing Notion environment variables' }),
    };
  }

  const slug = event.queryStringParameters?.slug;
  if (!slug) {
    return {
      statusCode: 400,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 'Missing required query parameter: slug' }),
    };
  }

  try {
    // Query all published projects (Notion doesn't support slug filtering directly)
    const queryData = await notionFetch(
      `https://api.notion.com/v1/databases/${NOTION_DATABASE_ID}/query`,
      {
        method: 'POST',
        body: JSON.stringify({
          filter: {
            property: 'Published',
            checkbox: { equals: true },
          },
        }),
      }
    );

    const pages = queryData.results || [];

    // Find the page whose title generates a matching slug
    let matchedPage: any = null;
    for (const page of pages) {
      const titleProp = page.properties?.['Title'];
      const title = titleProp?.title?.map((t: any) => t.plain_text || '').join('') || '';
      if (generateSlug(title) === slug) {
        matchedPage = page;
        break;
      }
    }

    if (!matchedPage) {
      return {
        statusCode: 404,
        headers: CORS_HEADERS,
        body: JSON.stringify({ error: `Project not found: ${slug}` }),
      };
    }

    // Fetch full page blocks and map
    const blocks = await fetchPageBlocks(matchedPage.id);
    const project = await mapNotionPage(matchedPage, blocks, notionFetch);

    return {
      statusCode: 200,
      headers: {
        ...CORS_HEADERS,
        'Cache-Control': 'public, max-age=300',
      },
      body: JSON.stringify(project),
    };
  } catch (error: any) {
    console.error('getProject error:', error);
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({
        error: 'Failed to fetch project from Notion',
        message: error.message || 'Unknown error',
      }),
    };
  }
};

export { handler };
