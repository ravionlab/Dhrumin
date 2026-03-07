import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, useScroll, useSpring, AnimatePresence, useTransform } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, Github, ExternalLink,
  Home, ChevronRight, ArrowUpRight, Lock,
  Copy, Check, Zap, Clock, BookOpen, X,
  Hash, List, Terminal, Quote, Table2, Image, Play,
} from 'lucide-react';
import { DIFFICULTY_CONFIG } from '@/data/projectsData';
import { useProject } from '@/hooks/useProject';
import { useProjects } from '@/hooks/useProjects';
import PremiumGrid from '@/components/InteractiveGrid';
import type { ContentBlock, RichContent, TextSegment } from '@/types/blocks';

// ══════════════════════════════════════════════════════════════════
// DESIGN TOKENS
// ══════════════════════════════════════════════════════════════════
const T = {
  cyan: 'hsl(195 100% 55%)',
  violet: 'hsl(270 85% 68%)',
  glow: 'rgba(34,211,238,0.18)',
};

// ══════════════════════════════════════════════════════════════════
// READING PROGRESS BAR
// ══════════════════════════════════════════════════════════════════
const ReadingProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[2px] z-[200] origin-left pointer-events-none"
      style={{ scaleX, background: `linear-gradient(90deg,${T.cyan},${T.violet},${T.cyan})` }}
    />
  );
};

// ══════════════════════════════════════════════════════════════════
// RICH TEXT RENDERER
// ══════════════════════════════════════════════════════════════════
function renderText(content: RichContent | undefined): React.ReactNode {
  if (!content) return null;
  if (typeof content === 'string') return content;
  return (content as TextSegment[]).map((seg, i) => {
    if (seg.code) return (
      <code key={i} className="font-mono text-[13px] bg-black/[0.08] dark:bg-white/[0.08] border border-black/[0.06] dark:border-white/[0.06] px-1.5 py-0.5 rounded-md text-black/90 dark:text-cyan-300/90 mx-0.5">{seg.text}</code>
    );
    if (seg.href) return (
      <a key={i} href={seg.href} target="_blank" rel="noopener noreferrer"
        className="text-black/80 dark:text-cyan-400/80 underline decoration-black/30 dark:decoration-cyan-400/30 underline-offset-4 hover:text-black dark:hover:text-cyan-300 hover:decoration-black/70 dark:decoration-cyan-400/70 transition-all duration-200">{seg.text}</a>
    );
    let cls = '';
    if (seg.bold) cls += ' font-semibold text-black dark:text-white';
    if (seg.italic) cls += ' italic text-foreground/80';
    if (seg.strikethrough) cls += ' line-through opacity-50';
    return cls ? <span key={i} className={cls.trim()}>{seg.text}</span> : <React.Fragment key={i}>{seg.text}</React.Fragment>;
  });
}

function richToString(c: RichContent | undefined): string {
  if (!c) return '';
  if (typeof c === 'string') return c;
  return (c as TextSegment[]).map(s => s.text).join('');
}

// ══════════════════════════════════════════════════════════════════
// ANIMATION WRAPPER
// ══════════════════════════════════════════════════════════════════
const Reveal = ({
  children, delay = 0, className = '', as: Tag = 'div',
}: {
  children: React.ReactNode; delay?: number; className?: string; as?: any;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 28 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.65, ease: [0.21, 0.47, 0.32, 0.98], delay }}
    className={className}
  >
    {children}
  </motion.div>
);

// ══════════════════════════════════════════════════════════════════
// BLOCK RENDERERS
// ══════════════════════════════════════════════════════════════════

// --- Paragraph ---
const ParagraphBlock = ({ content, isFirstBlock }: { content?: RichContent; isFirstBlock?: boolean }) => {
  if (!content || richToString(content).trim() === '') return null;
  return (
    <Reveal className="mb-7">
      {isFirstBlock
        ? <p className="text-[1.25rem] leading-[1.95] text-foreground/80 font-light font-serif italic tracking-wide border-l-[3px] border-black/40 dark:border-cyan-500/40 pl-7 py-1 bg-gradient-to-r from-black/[0.03] dark:from-cyan-500/[0.03] to-transparent rounded-r-lg">{renderText(content)}</p>
        : <p className="text-[15.5px] leading-[1.95] text-black/55 dark:text-white/55 font-sans">{renderText(content)}</p>
      }
    </Reveal>
  );
};

// --- Headings ---
const Heading2Block = ({ content, id }: { content?: RichContent; id: string }) => {
  if (!content) return null;
  return (
    <Reveal className="mt-20 mb-8 scroll-mt-28" >
      <div id={id} className="group relative">
        <div className="absolute -left-5 md:-left-8 top-1/2 -translate-y-1/2 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <Hash size={14} className="text-black/60 dark:text-cyan-500/60" />
        </div>
        <h2 className="text-[1.8rem] md:text-[2.2rem] font-black text-black dark:text-white tracking-tight leading-[1.15] font-serif">
          {renderText(content)}
        </h2>
        <div className="mt-4 flex items-center gap-2">
          <div className="h-[2px] w-10 bg-gradient-to-r from-black/60 dark:from-cyan-500/60 to-black/10 dark:to-cyan-500/10 rounded-full" />
          <div className="w-1 h-1 rounded-full bg-black/30 dark:bg-cyan-500/30" />
        </div>
      </div>
    </Reveal>
  );
};

const Heading3Block = ({ content, id }: { content?: RichContent; id: string }) => {
  if (!content) return null;
  return (
    <Reveal className="mt-10 mb-4 scroll-mt-28">
      <div id={id}>
        <h3 className="text-[1.2rem] font-semibold text-black/90 dark:text-white/90 tracking-tight leading-snug font-serif">{renderText(content)}</h3>
      </div>
    </Reveal>
  );
};

// --- Callout ---
const CalloutBlock = ({ content, isFirstBlock, color }: { content?: RichContent; isFirstBlock?: boolean; color?: string }) => {
  if (!content || richToString(content).trim() === '') return null;
  if (isFirstBlock) return (
    <Reveal className="mb-12">
      <div className="py-7 pl-7 border-l-[4px] border-black/50 dark:border-cyan-500/50 bg-gradient-to-r from-black/5 dark:from-cyan-500/5 to-transparent rounded-r-2xl">
        <p className="text-[1.15rem] font-light leading-[1.8] text-foreground/80 font-serif italic">{renderText(content)}</p>
      </div>
    </Reveal>
  );
  const borderColor = color?.includes('blue') ? 'border-black/20 dark:border-blue-500/50' : color?.includes('yellow') ? 'border-black/20 dark:border-amber-500/50' : color?.includes('red') ? 'border-black/20 dark:border-red-500/50' : color?.includes('green') ? 'border-black/20 dark:border-emerald-500/50' : 'border-black/30 dark:border-cyan-500/30';
  const bgColor = color?.includes('blue') ? 'from-black/5 dark:from-blue-500/5' : color?.includes('yellow') ? 'from-black/5 dark:from-amber-500/5' : color?.includes('red') ? 'from-black/5 dark:from-red-500/5' : color?.includes('green') ? 'from-black/5 dark:from-emerald-500/5' : 'from-black/[0.04] dark:from-cyan-500/[0.04]';
  return (
    <Reveal className="my-8">
      <div className={`p-6 md:p-8 rounded-[2rem] bg-gradient-to-br ${bgColor} to-transparent border ${borderColor} backdrop-blur-sm relative overflow-hidden`}>
        <p className="text-[15.5px] leading-[1.85] text-foreground/80 relative z-10">{renderText(content)}</p>
      </div>
    </Reveal>
  );
};

// --- Code ---
const CodeBlock = ({ content, language }: { content?: RichContent; language?: string }) => {
  const [copied, setCopied] = useState(false);
  const str = richToString(content);
  const copy = useCallback(() => {
    navigator.clipboard.writeText(str).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  }, [str]);
  return (
    <Reveal className="my-10">
      <div className="rounded-[2rem] overflow-hidden border border-black/[0.07] dark:border-white/[0.07] bg-card shadow-2xl group">
        {/* Header bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-black/[0.05] dark:border-white/[0.05] bg-muted">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#ff5f56] shadow-[0_0_6px_#ff5f5680]" />
            <div className="w-3 h-3 rounded-full bg-[#ffbd2e] shadow-[0_0_6px_#ffbd2e80]" />
            <div className="w-3 h-3 rounded-full bg-[#27c93f] shadow-[0_0_6px_#27c93f80]" />
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono text-black/20 dark:text-white/20 uppercase tracking-[0.2em]"><Terminal size={10} className="inline mr-1 opacity-60" />{language || 'code'}</span>
            <button onClick={copy}
              className="flex items-center gap-1.5 text-[11px] font-mono text-black/25 dark:text-white/25 hover:text-black dark:hover:text-cyan-400 transition-colors bg-black/[0.02] dark:bg-white/[0.02] hover:bg-black/[0.06] dark:hover:bg-white/[0.06] px-2.5 py-1 rounded-md">
              {copied ? <><Check size={11} /> Copied</> : <><Copy size={11} /> Copy</>}
            </button>
          </div>
        </div>
        <pre className="p-6 overflow-x-auto">
          <code className="font-mono text-[13.5px] text-zinc-300 leading-[1.9] whitespace-pre">{str}</code>
        </pre>
      </div>
    </Reveal>
  );
};

// --- Image with Lightbox (Full-width editorial bleed) ---
const ImageBlock = ({ url, caption }: { url?: string; caption?: string }) => {
  const [open, setOpen] = useState(false);
  if (!url) return null;
  return (
    <Reveal className="my-14 -mx-4 md:-mx-6">
      <figure>
        <div className="rounded-[2rem] overflow-hidden border border-black/[0.06] dark:border-white/[0.06] cursor-zoom-in group shadow-2xl relative" onClick={() => setOpen(true)}>
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 z-10 flex items-center justify-center">
            <span className="opacity-0 group-hover:opacity-100 transition-opacity text-black dark:text-white bg-black/50 backdrop-blur-md px-4 py-2 rounded-full text-xs tracking-wider uppercase flex items-center gap-2">
              <Image size={12} /> Expand
            </span>
          </div>
          <img src={url} alt={caption || ''} className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-[1.02]" loading="lazy" />
        </div>
        {caption && <figcaption className="text-[12px] text-center text-black/25 dark:text-white/25 mt-4 italic font-serif px-4">{caption}</figcaption>}
        <AnimatePresence>
          {open && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-[300] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6 cursor-zoom-out"
              onClick={() => setOpen(false)}>
              <button onClick={() => setOpen(false)} className="absolute top-6 right-6 w-10 h-10 rounded-full bg-black/10 dark:bg-white/10 flex items-center justify-center text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white hover:bg-black/20 dark:hover:bg-white/20 transition-all z-10">
                <X size={18} />
              </button>
              <motion.img initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.92, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                src={url} alt={caption || ''} className="max-h-[90vh] max-w-[92vw] object-contain rounded-xl shadow-2xl" onClick={e => e.stopPropagation()} />
            </motion.div>
          )}
        </AnimatePresence>
      </figure>
    </Reveal>
  );
};

// --- Video / Embed ---
const VideoBlock = ({ url }: { url?: string }) => {
  if (!url) return null;
  const isDirect = /\.(mp4|webm|mov)(\?|$)/i.test(url);
  return (
    <Reveal className="my-12">
      <div className="rounded-[2rem] overflow-hidden border border-black/[0.07] dark:border-white/[0.07] shadow-2xl bg-black">
        <div className="px-4 py-2.5 bg-muted border-b border-black/[0.05] dark:border-white/[0.05] flex items-center gap-2">
          <Play size={11} className="text-black/60 dark:text-cyan-400/60" />
          <span className="text-[10px] font-mono text-black/25 dark:text-white/25 uppercase tracking-widest">Video</span>
        </div>
        {isDirect
          ? <video src={url} controls className="w-full max-h-[560px] object-contain" preload="metadata" />
          : <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
              <iframe src={url} className="absolute inset-0 w-full h-full" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen title="Video" />
            </div>
        }
      </div>
    </Reveal>
  );
};

// --- Table ---
const TableBlock = ({ rows }: { rows?: string[][] }) => {
  if (!rows?.length) return null;
  const cols = rows[0]?.length || 0;

  if (cols === 2) return (
    <Reveal className="my-10">
      <div className="rounded-[2rem] overflow-hidden border border-black/[0.07] dark:border-white/[0.07] bg-black/[0.01] dark:bg-white/[0.01] shadow-xl">
        <table className="w-full text-left">
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className={`group hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors flex flex-col sm:table-row ${i !== rows.length - 1 ? 'border-b border-black/[0.04] dark:border-white/[0.04]' : ''}`}>
                <td className="px-6 pt-4 pb-1 sm:py-4 text-[12px] font-semibold text-muted-foreground uppercase tracking-wider sm:w-48 sm:border-r sm:border-white/[0.04]">{r[0]}</td>
                <td className="px-6 pb-4 pt-1 sm:py-4 text-[14.5px] text-black/75 dark:text-white/75 leading-relaxed">{r[1]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Reveal>
  );

  if (cols >= 3) {
    const [hdr, ...body] = rows;
    return (
      <Reveal className="my-10">
        <div className="rounded-[2rem] overflow-x-auto border border-black/[0.07] dark:border-white/[0.07] bg-black/[0.01] dark:bg-white/[0.01] shadow-xl">
          <table className="w-full text-left min-w-[480px]">
            <thead>
              <tr className="border-b border-black/[0.08] dark:border-white/[0.08] bg-black/[0.025] dark:bg-white/[0.025]">
                {hdr.map((h, ci) => (
                  <th key={ci} className={`px-6 py-4 text-[11px] uppercase tracking-[0.15em] font-semibold ${ci === hdr.length - 1 ? 'text-black/70 dark:text-cyan-400/70' : 'text-black/25 dark:text-white/25'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((r, i) => (
                <tr key={i} className={`group hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors ${i !== body.length - 1 ? 'border-b border-black/[0.04] dark:border-white/[0.04]' : ''}`}>
                  {r.map((cell, ci) => (
                    <td key={ci} className={`px-6 py-4 text-[14px] ${ci === 0 ? 'text-black/80 dark:text-white/80 font-medium' : ci === r.length - 1 ? 'text-black dark:text-cyan-400 font-semibold drop-shadow-sm dark:shadow-[0_0_6px_rgba(34,211,238,0.5)]' : 'text-muted-foreground'}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Reveal>
    );
  }
  return null;
};

// --- Divider (Editorial Section Break) ---
const DividerBlock = () => (
  <Reveal className="my-16">
    <div className="flex items-center justify-center gap-3">
      <div className="flex-1 max-w-[120px] h-px bg-gradient-to-r from-transparent to-white/[0.08]" />
      <div className="flex items-center gap-1.5">
        <div className="w-1 h-1 rounded-full bg-black/30 dark:bg-cyan-500/30" />
        <div className="w-1.5 h-1.5 rotate-45 bg-black/40 dark:bg-cyan-500/40" />
        <div className="w-1 h-1 rounded-full bg-black/30 dark:bg-cyan-500/30" />
      </div>
      <div className="flex-1 max-w-[120px] h-px bg-gradient-to-l from-transparent to-white/[0.08]" />
    </div>
  </Reveal>
);

// --- Quote (Editorial Pull Quote) ---
const QuoteBlock = ({ content }: { content?: RichContent }) => {
  if (!content) return null;
  return (
    <Reveal className="my-16">
      <blockquote className="relative py-10 px-8 md:px-12 text-center">
        {/* Decorative quote marks */}
        <Quote size={48} className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 text-black/15 dark:text-cyan-500/15 rotate-180" />
        {/* Top and bottom rules */}
        <div className="absolute top-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-black/30 dark:via-cyan-500/30 to-transparent" />
        <div className="absolute bottom-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-black/30 dark:via-cyan-500/30 to-transparent" />
        <p className="text-[1.3rem] md:text-[1.5rem] font-serif italic text-black/60 dark:text-white/60 leading-[1.8] max-w-2xl mx-auto">{renderText(content)}</p>
      </blockquote>
    </Reveal>
  );
};

// --- List Items (with grouping) ---
const BulletItem = ({ content, index }: { content?: RichContent; index: number }) => {
  if (!content) return null;
  return (
    <motion.li
      initial={{ opacity: 0, x: -12 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: 'easeOut' }}
      className="flex items-start gap-3.5 mb-3.5 group"
    >
      <div className="w-1.5 h-1.5 rounded-full bg-black/50 dark:bg-cyan-500/50 mt-[0.6rem] flex-shrink-0 group-hover:scale-[1.8] group-hover:bg-black dark:bg-cyan-400 transition-all duration-200 shadow-sm dark:shadow-[0_0_6px_rgba(34,211,238,0.3)]" />
      <span className="text-[15px] text-black/55 dark:text-white/55 leading-[1.85]">{renderText(content)}</span>
    </motion.li>
  );
};

const NumberedItem = ({ content, index }: { content?: RichContent; index: number }) => {
  if (!content) return null;
  return (
    <motion.li
      initial={{ opacity: 0, x: -12 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: 'easeOut' }}
      className="flex items-start gap-4 mb-4 group"
    >
      <span className="font-mono text-[12px] text-black/50 dark:text-cyan-500/50 mt-1 flex-shrink-0 w-5 text-right font-bold tabular-nums">{index + 1}.</span>
      <span className="text-[15px] text-black/55 dark:text-white/55 leading-[1.85]">{renderText(content)}</span>
    </motion.li>
  );
};

// ══════════════════════════════════════════════════════════════════
// BLOCK RENDERER — exhaustive switch
// ══════════════════════════════════════════════════════════════════
function renderBlocks(blocks: ContentBlock[]): React.ReactNode {
  const out: React.ReactNode[] = [];
  let i = 0;

  while (i < blocks.length) {
    const block = blocks[i];

    // Group consecutive bulleted_list_items
    if (block.type === 'bulleted_list_item') {
      const group: ContentBlock[] = [];
      while (i < blocks.length && blocks[i].type === 'bulleted_list_item') {
        group.push(blocks[i++]);
      }
      out.push(
        <Reveal key={`ul-${group[0].id}`} className="mb-6">
          <ul className="list-none space-y-0">
            {group.map((b, gi) => <BulletItem key={b.id} content={b.content} index={gi} />)}
          </ul>
        </Reveal>
      );
      continue;
    }

    // Group consecutive numbered_list_items
    if (block.type === 'numbered_list_item') {
      const group: ContentBlock[] = [];
      while (i < blocks.length && blocks[i].type === 'numbered_list_item') {
        group.push(blocks[i++]);
      }
      out.push(
        <Reveal key={`ol-${group[0].id}`} className="mb-6">
          <ol className="list-none space-y-0">
            {group.map((b, gi) => <NumberedItem key={b.id} content={b.content} index={gi} />)}
          </ol>
        </Reveal>
      );
      continue;
    }

    // All other block types
    switch (block.type) {
      case 'paragraph':
        out.push(<ParagraphBlock key={block.id} content={block.content} isFirstBlock={block.isFirstBlock} />);
        break;
      case 'heading_2':
        out.push(<Heading2Block key={block.id} content={block.content} id={`h-${block.id}`} />);
        break;
      case 'heading_3':
        out.push(<Heading3Block key={block.id} content={block.content} id={`h3-${block.id}`} />);
        break;
      case 'callout':
        out.push(<CalloutBlock key={block.id} content={block.content} isFirstBlock={block.isFirstBlock} color={block.color} />);
        break;
      case 'code':
        out.push(<CodeBlock key={block.id} content={block.content} language={block.language} />);
        break;
      case 'image':
        out.push(<ImageBlock key={block.id} url={block.url} caption={block.caption} />);
        break;
      case 'video':
      case 'embed':
        out.push(<VideoBlock key={block.id} url={block.url} />);
        break;
      case 'table':
        out.push(<TableBlock key={block.id} rows={block.rows} />);
        break;
      case 'divider':
        out.push(<DividerBlock key={block.id} />);
        break;
      case 'quote':
        out.push(<QuoteBlock key={block.id} content={block.content} />);
        break;
      case 'toggle':
        out.push(
          <ToggleBlock key={block.id} label={block.content} children={block.children || []} />
        );
        break;
      default:
        break;
    }
    i++;
  }
  return <>{out}</>;
}

// --- Toggle ---
const ToggleBlock = ({ label, children }: { label?: RichContent; children: ContentBlock[] }) => {
  const [open, setOpen] = useState(false);
  return (
    <Reveal className="my-4">
      <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.06] overflow-hidden">
        <button onClick={() => setOpen(o => !o)}
          className="w-full flex items-center gap-3 px-5 py-4 bg-black/[0.02] dark:bg-white/[0.02] hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors text-left">
          <motion.div animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronRight size={14} className="text-black/60 dark:text-cyan-500/60" />
          </motion.div>
          <span className="text-[14px] font-medium text-black/70 dark:text-white/70">{renderText(label)}</span>
        </button>
        <AnimatePresence>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}
              className="overflow-hidden">
              <div className="px-8 py-4 border-t border-black/[0.04] dark:border-white/[0.04]">{renderBlocks(children)}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Reveal>
  );
};

// ══════════════════════════════════════════════════════════════════
// LEGACY SECTION RENDERER (for static/fallback data)
// ══════════════════════════════════════════════════════════════════
function renderLegacySections(story: any): React.ReactNode {
  const nodes: React.ReactNode[] = [];
  if (story.hook) nodes.push(<CalloutBlock key="hook" content={story.hook} isFirstBlock />);
  const sec = (key: string, id: string, label: string, text: string) => text ? (
    <section key={key} id={id} className="scroll-mt-28">
      <Heading2Block content={label} id={id} />
      <ParagraphBlock content={text} />
    </section>
  ) : null;
  nodes.push(sec('problem', 'the-problem', 'The Problem', story.problem));
  nodes.push(sec('approach', 'my-approach', 'My Approach', story.approach));
  nodes.push(sec('built', 'how-i-built-it', 'How I Built It', story.how_i_built_it));
  if (!story.hook && !story.problem && (story.overview?.problem || story.overview?.solution)) {
    nodes.push(
      <section key="overview" id="overview">
        <Heading2Block content="Overview" id="overview" />
        <TableBlock rows={([
          ['Problem', story.overview.problem],
          ['Solution', story.overview.solution],
          ['Best Result', story.overview.best_result],
          ['Dataset', story.overview.dataset],
          ['Stack', story.overview.stack],
          ['Built In', story.overview.built_in],
        ] as [string, string][]).filter(([, v]) => v?.trim())} />
      </section>
    );
  }
  if (!story.how_i_built_it && story.how_it_works) nodes.push(sec('how', 'how-it-works', 'How It Works', story.how_it_works));
  if (story.demo_video) nodes.push(<VideoBlock key="video" url={story.demo_video} />);
  if (story.results?.length) nodes.push(
    <section key="results" id="results">
      <Heading2Block content="Results" id="results" />
      <TableBlock rows={[['Metric', 'Baseline', 'Result'], ...story.results.map((r: any) => [r.metric, r.baseline, r.my_model])]} />
    </section>
  );
  if (story.key_insight) nodes.push(
    <section key="insight" id="key-insight">
      <Heading2Block content="Key Insight" id="key-insight" />
      <CalloutBlock content={story.key_insight} />
    </section>
  );
  if (story.quick_facts?.length) nodes.push(
    <section key="facts" id="quick-facts">
      <Heading2Block content="Quick Facts" id="quick-facts" />
      <TableBlock rows={story.quick_facts.map((f: any) => [f.key, f.value])} />
    </section>
  );
  return <>{nodes.filter(Boolean)}</>;
}

// ══════════════════════════════════════════════════════════════════
// READING TIME
// ══════════════════════════════════════════════════════════════════
function calcReadingTime(blocks: ContentBlock[]): number {
  let words = 0;
  const count = (b: ContentBlock) => {
    if (b.content) words += richToString(b.content).split(/\s+/).filter(Boolean).length;
    b.children?.forEach(count);
  };
  blocks.forEach(count);
  return Math.max(1, Math.ceil(words / 200));
}

// ══════════════════════════════════════════════════════════════════
// TABLE OF CONTENTS
// ══════════════════════════════════════════════════════════════════
interface TocItem { id: string; label: string; level: 2 | 3 }

function buildToc(blocks: ContentBlock[]): TocItem[] {
  return blocks.flatMap((b): TocItem[] => {
    if (b.type === 'heading_2') return [{ id: `h-${b.id}`, label: richToString(b.content), level: 2 }];
    if (b.type === 'heading_3') return [{ id: `h3-${b.id}`, label: richToString(b.content), level: 3 }];
    return [];
  });
}

const TableOfContents = ({ items, activeId }: { items: TocItem[]; activeId: string }) => (
  <nav className="space-y-0.5 relative border-l border-black/[0.04] dark:border-white/[0.04] ml-1">
    {items.map(item => {
      const isActive = activeId === item.id;
      return (
        <a key={item.id} href={`#${item.id}`}
          onClick={e => { e.preventDefault(); document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
          className={`block py-1.5 transition-all duration-200 relative group overflow-hidden ${item.level === 3 ? 'pl-8' : 'pl-4'} ${isActive ? 'text-black dark:text-white' : 'text-black/25 dark:text-white/25 hover:text-black/60 dark:hover:text-white/60'}`}>
          {isActive && <motion.div layoutId="tocLine" className="absolute left-0 top-0 bottom-0 w-[2px] bg-black dark:bg-cyan-500 shadow-xl dark:shadow-[0_0_8px_rgba(34,211,238,0.6)]" />}
          <span className={`text-[12px] leading-snug ${item.level === 3 ? 'text-[11px]' : ''}`}>{item.label}</span>
        </a>
      );
    })}
  </nav>
);

// ══════════════════════════════════════════════════════════════════
// SKELETON
// ══════════════════════════════════════════════════════════════════
const DetailSkeleton = () => (
  <div className="relative min-h-screen bg-background">
    <PremiumGrid />
    <div className="relative max-w-[1240px] mx-auto px-6 lg:px-12 pt-28 animate-pulse" style={{ zIndex: 2 }}>
      <div className="h-3 w-48 bg-black/[0.04] dark:bg-white/[0.04] rounded-full mb-16" />
      <div className="h-[480px] bg-black/[0.015] dark:bg-white/[0.015] rounded-[2.5rem] mb-10 border border-black/[0.03] dark:border-white/[0.03]" />
      <div className="flex gap-16 mt-8">
        <div className="w-56 space-y-3 flex-shrink-0 hidden lg:block">
          {[...Array(7)].map((_, i) => <div key={i} className="h-2.5 bg-black/[0.03] dark:bg-white/[0.03] rounded-full" style={{ width: `${60 + i * 5}%` }} />)}
        </div>
        <div className="flex-1 space-y-6">
          {[...Array(5)].map((_, i) => <div key={i} className="h-20 bg-black/[0.015] dark:bg-white/[0.015] rounded-2xl border border-black/[0.03] dark:border-white/[0.03]" />)}
        </div>
      </div>
    </div>
  </div>
);

// ══════════════════════════════════════════════════════════════════
// DIFFICULTY CONFIG
// ══════════════════════════════════════════════════════════════════
const PHASE_GRADIENT: Record<string, string> = {
  'Phase 1': 'from-black/10 dark:from-blue-500', 'Phase 2': 'from-black/10 dark:from-violet-500',
  'Phase 3': 'from-black/10 dark:from-cyan-500', 'Phase 4': 'from-black/10 dark:from-emerald-500',
  'Phase 5': 'from-black/10 dark:from-orange-500', 'Phase 6': 'from-black/10 dark:from-rose-500',
  'Phase 7': 'from-black/10 dark:from-indigo-500', 'Phase 8': 'from-black/10 dark:from-fuchsia-500',
};

// ══════════════════════════════════════════════════════════════════
// MAIN PAGE
// ══════════════════════════════════════════════════════════════════
const ProjectDetailPage = () => {
  const { scrollY } = useScroll();
  const yHero = useTransform(scrollY, [0, 900], [0, 240]);
  const opacityHero = useTransform(scrollY, [0, 500], [1, 0]);
  const yImg = useTransform(scrollY, [0, 900], [0, 140]);

  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { project, loading } = useProject(slug || '');
  const { projects: allProjects } = useProjects();
  const [activeSection, setActiveSection] = useState('');
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => { window.scrollTo(0, 0); }, [slug]);

  useEffect(() => {
    if (!contentRef.current) return;
    const els = contentRef.current.querySelectorAll('[id]');
    if (!els.length) return;
    const obs = new IntersectionObserver(
      entries => {
        const visible = entries.filter(e => e.isIntersecting);
        if (visible.length > 0) setActiveSection(visible[0].target.id);
      },
      { rootMargin: '-8% 0px -80% 0px', threshold: 0 }
    );
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, [project]);

  if (loading) return <DetailSkeleton />;
  if (!project) return (
    <div className="min-h-screen flex items-center justify-center bg-background relative">
      <PremiumGrid />
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-8 relative z-10">
        <h2 className="text-5xl font-bold text-black dark:text-white tracking-tight font-serif">Project Not Found</h2>
        <div className="w-12 h-0.5 bg-black/40 dark:bg-cyan-500/40 mx-auto rounded-full" />
        <button onClick={() => navigate('/projects')}
          className="text-sm text-black/50 dark:text-white/50 hover:text-black dark:hover:text-white transition-colors flex items-center gap-2 mx-auto border border-black/[0.07] dark:border-white/[0.07] px-6 py-3 rounded-full hover:bg-black/[0.04] dark:hover:bg-white/[0.04]">
          <ArrowLeft size={15} /> Return to Projects
        </button>
      </motion.div>
    </div>
  );

  const sorted = [...allProjects].sort((a, b) => a.order - b.order);
  const idx = sorted.findIndex(p => p.slug === slug);
  const prev = idx > 0 ? sorted[idx - 1] : null;
  const next = idx < sorted.length - 1 ? sorted[idx + 1] : null;
  const diff = DIFFICULTY_CONFIG[project.difficulty] || { color: 'text-amber-400', bg: '', border: '' };
  const story: any = project.story || {};
  const contentBlocks: ContentBlock[] = story.contentBlocks || [];
  const hasBlocks = contentBlocks.length > 0;
  const readingTime = hasBlocks ? calcReadingTime(contentBlocks) : null;

  // TOC
  const tocItems: TocItem[] = hasBlocks
    ? buildToc(contentBlocks)
    : [
        ...(story.hook ? [{ id: 'hook', label: 'Opening', level: 2 as const }] : []),
        ...(story.problem ? [{ id: 'the-problem', label: 'The Problem', level: 2 as const }] : []),
        ...(story.approach ? [{ id: 'my-approach', label: 'My Approach', level: 2 as const }] : []),
        ...(story.how_i_built_it ? [{ id: 'how-i-built-it', label: 'How I Built It', level: 2 as const }] : []),
        ...(!story.hook && (story.overview?.problem || story.overview?.solution) ? [{ id: 'overview', label: 'Overview', level: 2 as const }] : []),
        ...(!story.how_i_built_it && story.how_it_works ? [{ id: 'how-it-works', label: 'How It Works', level: 2 as const }] : []),
        ...(story.results?.length ? [{ id: 'results', label: 'Results', level: 2 as const }] : []),
        ...(story.key_insight ? [{ id: 'key-insight', label: 'Key Insight', level: 2 as const }] : []),
        ...(story.quick_facts?.length ? [{ id: 'quick-facts', label: 'Quick Facts', level: 2 as const }] : []),
      ];

  const phaseColor = PHASE_GRADIENT[project.phase] || 'from-black/10 dark:from-cyan-500';

  return (
    <div className="relative min-h-screen bg-transparent dark:bg-gradient-to-br dark:from-background dark:via-[hsl(240_12%_5%)] dark:to-[hsl(240_15%_8%)] selection:bg-black/20 dark:selection:bg-cyan-500/20 selection:text-black dark:selection:text-white">
      <ReadingProgress />

      {/* Atmospheric Glow Orbs (Matched to Homepage to fix darkness issue) */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[1000px] bg-primary/10 rounded-full blur-[150px] pointer-events-none animate-pulse" style={{ zIndex: 1 }} />
      <div className="fixed top-1/3 right-0 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" style={{ zIndex: 1 }} />

      {/* ── Atmospheric Background ── */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {project.thumbnail_url ? (
          <>
            {/* Cinematic Hero Image */}
            <div className="absolute inset-0 z-0">
              <img src={project.thumbnail_url} alt="" className="w-full h-full object-cover opacity-30 sm:opacity-[0.25]" />
              <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background xl:via-background/90" />
              <div className="absolute inset-0 bg-gradient-to-r from-background xl:from-background/80 via-background/50 to-transparent" />
            </div>
            {/* Grid overlay */}
            <div className="absolute inset-0 z-10">
              <PremiumGrid />
            </div>
          </>
        ) : (
          <>
            <PremiumGrid />
            <div className="absolute top-0 right-0 w-[900px] h-[900px] rounded-full blur-[180px] opacity-[0.07] bg-black dark:bg-cyan-400 translate-x-1/3 -translate-y-1/3" />
            <div className="absolute bottom-1/3 left-1/4 w-[600px] h-[600px] rounded-full blur-[150px] opacity-[0.05] bg-violet-500" />
          </>
        )}
      </div>

      <div className="relative max-w-[1260px] mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-36" style={{ zIndex: 2 }}>

        {/* ══ HERO ══ */}
        <motion.div style={{ y: yHero, opacity: opacityHero }} className="relative mb-20 max-w-[860px]">

          {/* Breadcrumb */}
          <motion.nav initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="flex items-center gap-1.5 text-[11.5px] text-black/25 dark:text-white/25 mb-10 flex-wrap">
            <Link to="/" className="hover:text-black/70 dark:hover:text-white/70 transition-colors flex items-center gap-1"><Home size={11} /> Home</Link>
            <ChevronRight size={10} className="opacity-40" />
            <Link to="/projects" className="hover:text-black/70 dark:hover:text-white/70 transition-colors">Projects</Link>
            <ChevronRight size={10} className="opacity-40" />
            <span className="text-black/55 dark:text-white/55 truncate max-w-[180px] md:max-w-none">{project.title}</span>
          </motion.nav>

          {/* Phase + Algorithm pills */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.08 }}
            className="flex items-center gap-3 mb-5 flex-wrap">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-black/80 dark:text-cyan-400/80">
              Case Study
            </span>
            <span className="text-black/10 dark:text-white/10">/</span>
            <span className="text-[10.5px] font-mono font-bold uppercase tracking-[0.22em] text-black/50 dark:text-cyan-400/50 bg-black/10 dark:bg-cyan-500/10 border border-black/20 dark:border-cyan-500/20 px-3 py-1.5 rounded-full">
              {project.phase}
            </span>
            {project.algorithm && (
              <>
                <span className="text-black/10 dark:text-white/10">/</span>
                <span className="text-[11px] font-mono text-black/20 dark:text-white/20 tracking-widest">{project.algorithm}</span>
              </>
            )}
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.15 }}
            className="text-[2.8rem] sm:text-[3.6rem] md:text-[4.2rem] lg:text-[4.8rem] font-black tracking-[-0.03em] leading-[1.04] text-black dark:text-white mb-6 font-serif"
          >
            {project.title}
          </motion.h1>

          {/* Tagline */}
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.22 }}
            className="text-[1.05rem] md:text-[1.15rem] text-muted-foreground font-serif italic leading-[1.8] max-w-2xl mb-10 border-l-[2px] border-black/20 dark:border-cyan-500/20 pl-6 py-1 bg-gradient-to-r from-black/[0.02] dark:from-cyan-500/[0.02] to-transparent rounded-r-lg">
            {project.tagline}
          </motion.p>

          {/* Meta row */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.28 }}
            className="flex flex-wrap items-center gap-3 mb-10">
            {project.key_result && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/10 dark:bg-cyan-500/10 border border-black/20 dark:border-cyan-500/20 shadow-sm dark:shadow-[0_0_18px_rgba(34,211,238,0.1)]">
                <Zap size={13} className="text-black dark:text-cyan-400" />
                <span className="text-[12.5px] font-semibold text-black/90 dark:text-cyan-400/90">{project.key_result}</span>
              </div>
            )}
            <span className={`text-[11.5px] font-bold px-3 py-1.5 rounded-full bg-black/[0.03] dark:bg-white/[0.03] border border-black/[0.07] dark:border-white/[0.07] ${diff.color}`}>{project.difficulty}</span>
            {project.year > 0 && <span className="text-[12px] font-mono text-black/25 dark:text-white/25 px-3 py-1.5 bg-black/[0.02] dark:bg-white/[0.02] rounded-full border border-black/[0.05] dark:border-white/[0.05]">{project.year}</span>}
            {project.duration && <span className="flex items-center gap-1.5 text-[12px] text-black/25 dark:text-white/25 px-3 py-1.5 bg-black/[0.02] dark:bg-white/[0.02] rounded-full border border-black/[0.05] dark:border-white/[0.05]"><Clock size={11} className="opacity-60" />{project.duration}</span>}
            {readingTime && <span className="flex items-center gap-1.5 text-[12px] text-black/20 dark:text-white/20 px-3 py-1.5 bg-black/[0.02] dark:bg-white/[0.02] rounded-full border border-black/[0.04] dark:border-white/[0.04]"><BookOpen size={11} className="opacity-60" />~{readingTime} min read</span>}
          </motion.div>

          {/* CTA row */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.34 }}
            className="flex flex-wrap items-center gap-4">
            {project.demo_url && (
              <a href={project.demo_url} target="_blank" rel="noopener noreferrer"
                className="group inline-flex items-center gap-2.5 text-[13.5px] font-bold px-6 py-3 rounded-full bg-white text-black hover:scale-105 active:scale-95 transition-all duration-200 shadow-[0_0_24px_rgba(255,255,255,0.15)]">
                Live Demo <ExternalLink size={14} className="group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
              </a>
            )}
            {project.github_url && (
              <a href={project.github_url} target="_blank" rel="noopener noreferrer"
                className="group inline-flex items-center gap-2.5 text-[13.5px] font-medium px-6 py-3 rounded-full bg-black/[0.04] dark:bg-white/[0.04] border border-black/[0.09] dark:border-white/[0.09] text-black/60 dark:text-white/60 hover:bg-black/[0.08] dark:hover:bg-white/[0.08] hover:text-black dark:hover:text-white transition-all duration-200">
                <Github size={15} /> Source Code <ArrowUpRight size={13} className="opacity-40 group-hover:opacity-100 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all" />
              </a>
            )}
            {project.status === 'Private' && (
              <span className="inline-flex items-center gap-2 text-[12px] font-medium text-black/25 dark:text-white/25 border border-black/[0.05] dark:border-white/[0.05] px-4 py-2.5 rounded-full">
                <Lock size={12} /> Repository Private
              </span>
            )}
          </motion.div>
        </motion.div>

        {/* ══ HERO IMAGE ══ */}
        {project.thumbnail_url && (
          <motion.div
            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2 }}
            className="relative w-full rounded-[2rem] overflow-hidden mb-20 border border-black/[0.06] dark:border-white/[0.06] shadow-2xl h-[360px] md:h-[480px] lg:h-[560px] group"
          >
            <motion.img
              src={project.thumbnail_url} alt={project.title}
              style={{ y: yImg }}
              className="absolute inset-0 w-full h-[120%] object-cover opacity-75 group-hover:opacity-90 transition-opacity duration-700"
            />
            {/* Gradient overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
            <div className={`absolute inset-0 bg-gradient-to-br ${phaseColor}/10 to-transparent opacity-60`} />
            {/* Bottom left accent */}
            <div className="absolute bottom-6 left-6 flex items-center gap-3">
              <div className="h-px w-8 bg-black/60 dark:bg-cyan-500/60" />
              <span className="text-[11px] font-mono text-black/30 dark:text-white/30 uppercase tracking-widest">{project.phase}</span>
            </div>
          </motion.div>
        )}

        {/* No thumbnail separator */}
        {!project.thumbnail_url && (
          <div className="my-16 h-px w-full bg-gradient-to-r from-transparent via-white/[0.07] to-transparent relative z-10" />
        )}

        {/* ══ TWO-COLUMN LAYOUT ══ */}
        <div className="flex flex-col lg:flex-row gap-14 xl:gap-20 relative max-w-[1100px] mx-auto">

          {/* ── Sidebar ── */}
          <aside className="hidden lg:block w-60 xl:w-64 flex-shrink-0">
            <div className="sticky top-28 space-y-8 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2 pb-12 scrollbar-none [&::-webkit-scrollbar]:hidden">

              {/* TOC */}
              {tocItems.length > 0 && (
                <div>
                  <p className="text-[9.5px] font-bold uppercase tracking-[0.22em] text-black/20 dark:text-white/20 mb-4 pl-1 flex items-center gap-2">
                    <List size={10} className="opacity-70" /> Contents
                  </p>
                  <TableOfContents items={tocItems} activeId={activeSection} />
                </div>
              )}

              {/* Meta Card */}
              <div className="p-5 rounded-2xl bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.05] dark:border-white/[0.05] backdrop-blur-sm space-y-5 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-28 h-28 bg-black/5 dark:bg-cyan-500/5 rounded-full blur-[36px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                <dl className="space-y-4 relative z-10">
                  <div>
                    <dt className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/20 dark:text-white/20 mb-1 flex items-center gap-1"><Zap size={9} /> Difficulty</dt>
                    <dd className={`text-[12.5px] font-semibold ${diff.color}`}>{project.difficulty}</dd>
                  </div>
                  {project.year > 0 && (
                    <div>
                      <dt className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/20 dark:text-white/20 mb-1">Year</dt>
                      <dd className="text-[12.5px] text-black/50 dark:text-white/50">{project.year}</dd>
                    </div>
                  )}
                  {project.role && (
                    <div>
                      <dt className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/20 dark:text-white/20 mb-1">Role</dt>
                      <dd className="text-[12.5px] text-black/50 dark:text-white/50 leading-snug">{project.role}</dd>
                    </div>
                  )}
                  {project.dataset && (
                    <div>
                      <dt className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/20 dark:text-white/20 mb-1">Dataset</dt>
                      <dd className="text-[12.5px] text-black/50 dark:text-white/50 leading-snug">{project.dataset}</dd>
                    </div>
                  )}
                  {project.duration && (
                    <div>
                      <dt className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/20 dark:text-white/20 mb-1">Duration</dt>
                      <dd className="text-[12.5px] text-black/50 dark:text-white/50">{project.duration}</dd>
                    </div>
                  )}
                </dl>

                {project.stack.length > 0 && (
                  <div className="pt-4 border-t border-black/[0.05] dark:border-white/[0.05] relative z-10">
                    <dt className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/20 dark:text-white/20 mb-3">Tech Stack</dt>
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.map((tech, i) => (
                        <span key={i} className="text-[10.5px] font-medium px-2.5 py-1 rounded-lg bg-black/[0.035] dark:bg-white/[0.035] text-black/45 dark:text-white/45 border border-black/[0.05] dark:border-white/[0.05] hover:border-black/25 dark:border-cyan-500/25 hover:text-black/75 dark:hover:text-white/75 transition-colors cursor-default">{tech}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Status badge */}
              <div className="pl-1 flex items-center gap-2">
                <div className={`w-1.5 h-1.5 rounded-full ${project.status === 'Complete' ? 'bg-emerald-400' : project.status === 'In Progress' ? 'bg-amber-400 animate-pulse' : 'bg-black/20 dark:bg-white/20'}`} />
                <span className="text-[11px] text-black/25 dark:text-white/25 font-mono">{project.status}</span>
              </div>

            </div>
          </aside>

          {/* ── Main Content ── */}
          <div ref={contentRef} className="flex-1 min-w-0 pb-10">
            {/* Render content */}
            {hasBlocks
              ? renderBlocks(contentBlocks)
              : renderLegacySections(story)
            }

            {/* Tags */}
            {project.tags.length > 0 && (
              <div className="mt-20 pt-8 border-t border-black/[0.06] dark:border-white/[0.06] flex flex-wrap gap-x-4 gap-y-2">
                {project.tags.map((tag, i) => (
                  <span key={i} className="text-[11.5px] font-mono text-black/20 dark:text-white/20 hover:text-black/60 dark:hover:text-white/60 transition-colors cursor-pointer before:content-['#'] before:text-black/30 dark:text-cyan-500/30 before:mr-0.5">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Prev / Next Navigation */}
            {(prev || next) && (
              <div className="mt-24">
                <div className="h-px w-full bg-gradient-to-r from-transparent via-white/[0.06] to-transparent mb-10" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {prev ? (
                    <Link to={`/projects/${prev.slug}`} className="group p-6 rounded-2xl border border-black/[0.06] dark:border-white/[0.06] bg-black/[0.01] dark:bg-white/[0.01] hover:bg-black/[0.03] dark:hover:bg-white/[0.03] hover:border-black/[0.1] dark:hover:border-white/[0.1] transition-all duration-300 text-left overflow-hidden relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-black/[0.03] dark:from-cyan-500/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/20 dark:text-white/20 flex items-center gap-2 mb-3 group-hover:text-black/60 dark:text-cyan-400/60 transition-colors relative z-10">
                        <ArrowLeft size={11} /> Previous
                      </span>
                      <p className="text-[15px] font-semibold text-black/60 dark:text-white/60 group-hover:text-black dark:hover:text-white transition-colors leading-snug relative z-10 line-clamp-2">{prev.title}</p>
                    </Link>
                  ) : <div />}
                  {next ? (
                    <Link to={`/projects/${next.slug}`} className="group p-6 rounded-2xl border border-black/[0.06] dark:border-white/[0.06] bg-black/[0.01] dark:bg-white/[0.01] hover:bg-black/[0.03] dark:hover:bg-white/[0.03] hover:border-black/[0.1] dark:hover:border-white/[0.1] transition-all duration-300 text-right overflow-hidden relative md:col-start-2">
                      <div className="absolute inset-0 bg-gradient-to-l from-black/[0.03] dark:from-cyan-500/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/20 dark:text-white/20 flex items-center justify-end gap-2 mb-3 group-hover:text-black/60 dark:text-cyan-400/60 transition-colors relative z-10">
                        Next <ArrowRight size={11} />
                      </span>
                      <p className="text-[15px] font-semibold text-black/60 dark:text-white/60 group-hover:text-black dark:hover:text-white transition-colors leading-snug relative z-10 line-clamp-2">{next.title}</p>
                    </Link>
                  ) : <div />}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailPage;
