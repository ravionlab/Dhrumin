import { useRef, useState } from 'react';

/** Email shown as selectable text with a Copy button. Falls back to selecting the text. */
const CopyEmail = ({ email }: { email: string }) => {
  const [copied, setCopied] = useState(false);
  const textRef = useRef<HTMLSpanElement>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      const el = textRef.current;
      if (!el) return;
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span ref={textRef} className="select-all font-mono text-[15px] text-ink md:text-[17px]">
        {email}
      </span>
      <button
        type="button"
        onClick={copy}
        className="press min-h-[36px] rounded-sm border border-ink px-3 font-mono text-[12px] text-ink transition-colors hover:bg-ink hover:text-paper active:bg-ink/90"
        aria-live="polite"
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
};

export default CopyEmail;
