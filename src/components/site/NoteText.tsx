import { Fragment, type ReactNode } from 'react';

/**
 * Renders the small markdown subset used in paper notes, without
 * dangerouslySetInnerHTML: paragraphs, bullet and numbered lists, quotes,
 * fenced code, **bold**, *italic*, `code` and [links](https://…).
 * Links only work for https:// and site paths (/…); anything else shows as text.
 */

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\)|\*[^*\s][^*]*\*|_[^_\s][^_]*_)/g;

function inline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (!part) return null;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4)
      return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2)
      return (
        <code key={i} className="rounded-sm bg-panel px-1 py-0.5 font-mono text-[0.88em]">
          {part.slice(1, -1)}
        </code>
      );
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      const [, label, href] = link;
      if (/^https:\/\//.test(href))
        return (
          <a key={i} href={href} target="_blank" rel="noopener noreferrer" className="link">
            {label} ↗
          </a>
        );
      if (/^\/(?!\/)/.test(href))
        return (
          <a key={i} href={href} className="link">
            {label}
          </a>
        );
      return <Fragment key={i}>{label}</Fragment>;
    }
    if ((part.startsWith('*') && part.endsWith('*')) || (part.startsWith('_') && part.endsWith('_')))
      return <em key={i}>{part.slice(1, -1)}</em>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

type Block =
  | { kind: 'p'; text: string }
  | { kind: 'quote'; text: string }
  | { kind: 'ul' | 'ol'; items: string[] }
  | { kind: 'code'; text: string };

function blocks(md: string): Block[] {
  const out: Block[] = [];
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.trim().startsWith('```')) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) body.push(lines[i++]);
      i++; // closing fence
      out.push({ kind: 'code', text: body.join('\n') });
      continue;
    }
    const bullet = /^\s*[-*+]\s+/;
    const numbered = /^\s*\d+[.)]\s+/;
    if (bullet.test(line) || numbered.test(line)) {
      const re = bullet.test(line) ? bullet : numbered;
      const items: string[] = [];
      while (i < lines.length && re.test(lines[i])) items.push(lines[i++].replace(re, ''));
      out.push({ kind: re === bullet ? 'ul' : 'ol', items });
      continue;
    }
    if (line.startsWith('>')) {
      const body: string[] = [];
      while (i < lines.length && lines[i].startsWith('>')) body.push(lines[i++].replace(/^>\s?/, ''));
      out.push({ kind: 'quote', text: body.join(' ') });
      continue;
    }
    const body: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^\s*([-*+]|\d+[.)])\s+|^>|^```/.test(lines[i])) body.push(lines[i++].trim());
    out.push({ kind: 'p', text: body.join(' ') });
  }
  return out;
}

const NoteText = ({ text, className = '' }: { text: string; className?: string }) => (
  <div className={`flex flex-col gap-3 ${className}`}>
    {blocks(text).map((b, i) => {
      switch (b.kind) {
        case 'ul':
        case 'ol': {
          const List = b.kind === 'ul' ? 'ul' : 'ol';
          return (
            <List key={i} className={`flex flex-col gap-1.5 pl-5 ${b.kind === 'ul' ? 'list-disc' : 'list-decimal'} marker:text-ink-muted`}>
              {b.items.map((item, j) => (
                <li key={j}>{inline(item)}</li>
              ))}
            </List>
          );
        }
        case 'quote':
          return (
            <blockquote key={i} className="border-l-2 border-signal pl-4 text-ink-muted">
              {inline(b.text)}
            </blockquote>
          );
        case 'code':
          return (
            <pre key={i} className="overflow-x-auto border border-rule bg-panel p-4 font-mono text-[13px] leading-relaxed">
              <code>{b.text}</code>
            </pre>
          );
        default:
          return <p key={i}>{inline(b.text)}</p>;
      }
    })}
  </div>
);

export default NoteText;
