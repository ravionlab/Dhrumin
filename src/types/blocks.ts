// ════════════════════════════════════════════════════════════════
// ContentBlock — shared Notion block type
// Used by: notion-parser.ts (serverless) and all frontend files
// ════════════════════════════════════════════════════════════════

export interface TextSegment {
  text: string;
  bold?: boolean;
  italic?: boolean;
  code?: boolean;
  strikethrough?: boolean;
  href?: string;
}

export type RichContent = string | TextSegment[];

export interface ContentBlock {
  id: string;
  type:
    | 'paragraph'
    | 'heading_2'
    | 'heading_3'
    | 'code'
    | 'callout'
    | 'image'
    | 'video'
    | 'embed'
    | 'table'
    | 'divider'
    | 'quote'
    | 'bulleted_list_item'
    | 'numbered_list_item'
    | 'toggle';
  content?: RichContent;   // rich content for most block types
  language?: string;       // code blocks only
  url?: string;            // image / video / embed
  caption?: string;        // image blocks
  color?: string;          // callout blocks
  rows?: string[][];       // table blocks
  children?: ContentBlock[]; // toggle children
  isFirstBlock?: boolean;  // first paragraph or callout on the page
}
