import { useEffect, useId, useState, type FormEvent } from 'react';
import NavAnchor from './NavAnchor';
import type { AskEntry } from '@/content/types';

// Long enough to see each tool step working before it completes.
const STEP_MS = 420;
const WORD_MS = 28;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const STOPWORDS = new Set(
  'a an and are about any can could did do does for from has have he her him his how i if in is it its me my of on or should tell that the their them there this to was what whats when where which why will with would you your'.split(' '),
);

const tokens = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));

/**
 * Finds the curated answer closest to a typed question: keyword hits count
 * most, then words from the curated question, then words from the answer.
 * Returns null when nothing is a confident match.
 */
export function bestMatch(query: string, entries: AskEntry[]): AskEntry | null {
  const q = tokens(query);
  if (!q.length) return null;
  let best: AskEntry | null = null;
  let bestScore = 0;
  for (const e of entries) {
    const kw = new Set((e.keywords || []).map((k) => k.toLowerCase()));
    const qs = new Set(tokens(e.q));
    const as = new Set(tokens(e.answer));
    const score = q.reduce((sum, t) => sum + (kw.has(t) ? 2 : qs.has(t) ? 1.5 : as.has(t) ? 0.5 : 0), 0);
    if (score > bestScore) {
      best = e;
      bestScore = score;
    }
  }
  return bestScore >= 2 ? best : null;
}

const DEFAULT_FALLBACK: Omit<AskEntry, 'q'> = {
  steps: ['→ searching the notes on this site'],
  answer: 'That isn’t in his notes yet. I only answer from what’s written on this site, so I won’t guess. Try one of the questions below.',
};

/**
 * The "Ask" console. Visitors type a question or pick a suggested one; the
 * tool steps tick through, then the answer streams word by word the way the
 * live agent will. Until that agent ships, answers are curated by Dhrumin and
 * typed questions are matched to them — nothing is invented. Phase 3 swaps
 * only the answer source; this interface stays.
 */
const AskConsole = ({
  title,
  entries,
  search,
  footnote = 'Answers come from the notes on this site. The live agent is coming soon.',
  className = '',
  startDelay = 0,
  fallback = DEFAULT_FALLBACK,
  placeholder = 'Ask anything about Dhrumin’s work…',
  greetingReply = 'Ask me what Dhrumin has built, what he’s working on now, or whether he’s open to work — or pick a question below.',
}: {
  title: string;
  entries: AskEntry[];
  /**
   * Looks a typed question up in the site's content (lib/askIndex.ts).
   * `faq` names the curated question it matched, if any. Without it, typed
   * questions are matched against `entries` only.
   */
  search?: (question: string) => (Omit<AskEntry, 'q'> & { faq?: string }) | null;
  footnote?: string;
  className?: string;
  /** Delay before the very first answer runs (lets the hero boot sequence finish). */
  startDelay?: number;
  /** What to say when a typed question has no curated answer. */
  fallback?: Omit<AskEntry, 'q'>;
  placeholder?: string;
  /** Reply to "hi" / "hello" and friends. */
  greetingReply?: string;
}) => {
  const inputId = useId();
  const [active, setActive] = useState(0);
  const [custom, setCustom] = useState<AskEntry | null>(null);
  const [draft, setDraft] = useState('');
  const [runKey, setRunKey] = useState(0);
  const [stepsShown, setStepsShown] = useState(0);
  const [wordsShown, setWordsShown] = useState(0);

  const entry = custom ?? entries[active];
  const words = entry ? entry.answer.split(' ') : [];
  const done = wordsShown >= words.length;

  // Tick the steps in, then stream the answer.
  useEffect(() => {
    if (!entry) return;
    if (prefersReducedMotion()) {
      setStepsShown(entry.steps.length);
      setWordsShown(entry.answer.split(' ').length);
      return;
    }
    setStepsShown(0);
    setWordsShown(0);
    const delay = runKey === 0 ? startDelay : 0;
    const timers: number[] = [];
    entry.steps.forEach((_, i) => {
      timers.push(window.setTimeout(() => setStepsShown(i + 1), delay + i * STEP_MS + 60));
    });
    const start = delay + entry.steps.length * STEP_MS + 60;
    const total = entry.answer.split(' ').length;
    timers.push(
      window.setTimeout(function tick() {
        setWordsShown((n) => {
          if (n + 1 < total) timers.push(window.setTimeout(tick, WORD_MS));
          return n + 1;
        });
      }, start),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
    // Keyed on the entry's text, not its object identity: callers may rebuild
    // the entries array every render, which would otherwise restart the stream.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry?.q, entry?.answer, runKey]);

  if (!entry) return null;

  const choose = (i: number) => {
    setCustom(null);
    setActive(i);
    setRunKey((k) => k + 1);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const question = draft.trim();
    if (!question) return;
    const greeting = /^(hi|hey|hello|hiya|yo|good (morning|afternoon|evening))\b/i.test(question);
    const match = greeting ? null : search ? search(question) : bestMatch(question, entries);
    setCustom(
      greeting
        ? { q: question, steps: ['→ listening'], answer: `Hi! ${greetingReply}` }
        : match
          ? { ...match, q: question }
          : { ...fallback, q: question },
    );
    // Highlight the suggestion chip when the answer is one of them.
    const chip = match ? entries.findIndex((e) => e.q === ('faq' in match ? match.faq : (match as AskEntry).q)) : -1;
    if (chip >= 0) setActive(chip);
    setDraft('');
    setRunKey((k) => k + 1);
  };

  return (
    <section aria-label={title} className={`flex flex-col border border-rule bg-panel ${done ? '' : 'is-thinking'} ${className}`}>
      <div className="flex items-center justify-between border-b border-rule px-5 py-3">
        <span className="label flex items-center gap-2.5 !text-ink">
          <span aria-hidden className="pulse-dot" />
          {title}
        </span>
        <span className="font-mono text-[11px] text-ink-muted">{done ? 'ready' : 'thinking…'}</span>
      </div>

      {/* Conversation */}
      <div className="flex flex-1 flex-col gap-4 px-5 py-5">
        <div className="max-w-[85%] self-end rounded-sm bg-ink px-3.5 py-2.5 font-mono text-[13.5px] text-paper">{entry.q}</div>

        <div className="flex flex-col gap-1" aria-hidden>
          {entry.steps.slice(0, stepsShown).map((s, i) => {
            // The latest step "works" until the answer starts, then shows as done.
            const running = i === stepsShown - 1 && wordsShown === 0;
            return (
              <span key={`${runKey}-${s}`} className="stage flex items-center gap-2 font-mono text-[12.5px] text-signal">
                <span className="inline-flex w-3 justify-center">
                  {running ? <span className="step-spinner" /> : <span className="text-[11px]">✓</span>}
                </span>
                <span className={running ? '' : 'text-ink-muted'}>{s.replace(/^→\s*/, '')}</span>
              </span>
            );
          })}
        </div>

        {/* Screen readers get the whole answer once; the streamed copy is visual only. */}
        <p className="sr-only" aria-live="polite">
          {entry.answer}
        </p>
        <div aria-hidden className="min-h-[5.5rem]">
          {wordsShown > 0 && (
            <p className="font-mono text-[13.5px] leading-[1.75] text-ink">
              {words.slice(0, wordsShown).join(' ')}
              <span className="cursor-block" />
            </p>
          )}
        </div>
        {done && entry.links && entry.links.length > 0 && (
          <div className="stage -mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {entry.links.map((l) => (
              <NavAnchor key={l.href} to={l.href} className="link font-mono text-[12.5px]">
                {l.label} →
              </NavAnchor>
            ))}
          </div>
        )}
      </div>

      {/* Suggestions + chat input */}
      <div className="flex flex-col gap-3 border-t border-rule px-5 py-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Suggested questions">
          {entries.map((e, i) => (
            <button
              key={e.q}
              type="button"
              onClick={() => choose(i)}
              aria-pressed={!custom && i === active}
              className={`press min-h-[34px] rounded-sm border px-3 py-1.5 text-left font-mono text-[12px] ${
                !custom && i === active
                  ? 'border-signal bg-signal text-on-signal'
                  : 'border-rule text-ink-muted hover:border-signal hover:text-signal active:bg-panel-deep'
              }`}
            >
              {e.q}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="flex items-center gap-2 border border-rule bg-paper px-3 focus-within:border-signal">
          <label htmlFor={inputId} className="sr-only">
            Ask {title.replace(/^Ask\s+/i, '')} a question
          </label>
          <span aria-hidden className="font-mono text-[13px] text-signal">
            ›
          </span>
          <input
            id={inputId}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={placeholder}
            autoComplete="off"
            maxLength={200}
            className="min-h-[46px] w-full bg-transparent font-mono text-[13.5px] text-ink placeholder:text-ink-muted focus:outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Send question"
            className="press flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-signal text-on-signal disabled:cursor-not-allowed disabled:opacity-40"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </form>
        <p className="font-mono text-[11px] text-ink-muted">{footnote}</p>
      </div>
    </section>
  );
};

export default AskConsole;
