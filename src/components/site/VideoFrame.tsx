import { useRef } from 'react';

/**
 * Explainer-video slot.
 * - variant "hero": full controls, poster first, never autoplays with sound.
 * - variant "card": muted preview that plays on hover/focus and rewinds on leave.
 * With no `src` yet it renders a labelled placeholder, so layouts can be judged
 * before the videos are made.
 */
const VideoFrame = ({
  src,
  poster,
  title,
  summary,
  variant = 'hero',
}: {
  src?: string;
  poster?: string;
  title: string;
  summary?: string;
  variant?: 'hero' | 'card';
}) => {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const aspect = variant === 'hero' ? 'aspect-video' : 'aspect-[16/10]';

  // Illustration now, explainer video later.
  if (!src && poster) {
    return (
      <figure className="flex flex-col gap-2">
        <div className={`relative w-full ${aspect} overflow-hidden border border-rule bg-[#FBFBFC]`}>
          <img
            src={poster}
            alt={`${title} — illustration`}
            loading={variant === 'hero' ? 'eager' : 'lazy'}
            decoding="async"
            width={1200}
            height={800}
            className="media-art h-full w-full object-cover"
          />
          <span
            className={`absolute left-3 top-3 inline-flex items-center gap-1.5 border border-rule bg-paper/95 font-mono text-ink-muted ${
              variant === 'hero' ? 'px-2.5 py-1 text-[12px]' : 'px-2 py-0.5 text-[10.5px] uppercase tracking-[0.08em]'
            }`}
          >
            <svg aria-hidden viewBox="0 0 24 24" className="h-3 w-3" fill="currentColor">
              <path d="M8 5.5v13l11-6.5z" />
            </svg>
            {variant === 'hero' ? 'Explainer video — coming soon' : 'Video soon'}
          </span>
        </div>
        {summary && variant === 'hero' && <figcaption className="sr-only">{summary}</figcaption>}
      </figure>
    );
  }

  if (!src) {
    return (
      <div className={`hatch relative w-full ${aspect} overflow-hidden border border-rule`}>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
          <span
            aria-hidden
            className={`flex items-center justify-center rounded-full border border-ink/70 bg-paper ${
              variant === 'hero' ? 'h-14 w-14' : 'h-10 w-10'
            }`}
          >
            <svg viewBox="0 0 24 24" className={variant === 'hero' ? 'h-5 w-5' : 'h-4 w-4'} fill="currentColor">
              <path d="M8 5.5v13l11-6.5z" />
            </svg>
          </span>
          {variant === 'hero' ? (
            <span className="font-mono text-[12px] text-ink-muted">Explainer video — coming soon</span>
          ) : (
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">Video soon</span>
          )}
        </div>
        {summary && variant === 'hero' && <span className="sr-only">{summary}</span>}
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className={`relative w-full ${aspect} overflow-hidden border border-rule bg-panel`}>
        <video
          ref={ref}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={`${title} — preview`}
          className="h-full w-full object-cover"
          onMouseEnter={() => !reduced && ref.current?.play().catch(() => undefined)}
          onMouseLeave={() => {
            if (!ref.current) return;
            ref.current.pause();
            ref.current.currentTime = 0;
          }}
        />
      </div>
    );
  }

  return (
    <figure className="flex flex-col gap-2">
      <div className={`relative w-full ${aspect} overflow-hidden border border-rule bg-ink`}>
        <video
          src={src}
          poster={poster}
          controls
          muted
          playsInline
          preload="metadata"
          aria-label={`${title} — explainer video`}
          className="h-full w-full object-contain"
        />
      </div>
      {summary && <figcaption className="font-mono text-[12px] text-ink-muted">{summary}</figcaption>}
    </figure>
  );
};

export default VideoFrame;
