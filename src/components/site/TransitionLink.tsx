import { flushSync } from 'react-dom';
import { Link, useNavigate, type LinkProps } from 'react-router-dom';

type DocumentWithTransitions = Document & { startViewTransition?: (update: () => void) => unknown };

/**
 * A router Link that navigates inside a View Transition, so elements sharing a
 * `view-transition-name` (a project's media and title) morph between pages.
 * Falls back to a normal navigation where unsupported, for modified clicks,
 * and under reduced motion.
 */
const TransitionLink = ({ to, onClick, ...rest }: LinkProps & { to: string }) => {
  const navigate = useNavigate();

  return (
    <Link
      to={to}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const doc = document as DocumentWithTransitions;
        if (!doc.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        e.preventDefault();
        doc.startViewTransition(() => {
          flushSync(() => navigate(to));
        });
      }}
    />
  );
};

export default TransitionLink;
