import NavAnchor from './NavAnchor';

/**
 * Uppercase label + optional title + optional right-aligned action link.
 * The accent rule underneath draws itself in as the section scrolls into view
 * (a "new chapter" marker); where scroll-driven animation isn't supported it
 * is simply there.
 */
const SectionHeader = ({
  label,
  title,
  intro,
  action,
}: {
  label: string;
  title?: string;
  intro?: string;
  action?: { label: string; to: string };
}) => (
  <div className="mb-8 flex flex-col gap-3 md:mb-10">
    <div className="flex items-baseline justify-between gap-4">
      <h2 className="label !text-ink">{label}</h2>
      {action && (
        <NavAnchor to={action.to} className="link font-mono text-[12px] uppercase tracking-[0.08em]">
          {action.label} →
        </NavAnchor>
      )}
    </div>
    {title && <p className="display text-[22px] leading-snug md:text-[28px]">{title}</p>}
    {intro && <p className="max-w-prose font-sans text-[15px] leading-relaxed text-ink-muted">{intro}</p>}
    <span aria-hidden className="reveal-rule mt-1 block h-[2px] w-full bg-signal" />
  </div>
);

export default SectionHeader;
