import { Link, useLocation } from 'react-router-dom';
import type { CSSProperties, ReactNode, MouseEvent } from 'react';

/**
 * A link that understands in-page anchors ("/#work").
 * On the homepage it scrolls smoothly without a route change;
 * elsewhere it navigates to "/" and PageShell scrolls to the hash.
 * External URLs render a plain <a> that opens in a new tab.
 */
const NavAnchor = ({
  to,
  children,
  className,
  onNavigate,
  ...rest
}: {
  to: string;
  children: ReactNode;
  className?: string;
  onNavigate?: () => void;
  style?: CSSProperties;
  'aria-current'?: 'page' | undefined;
}) => {
  const { pathname } = useLocation();

  if (/^https?:\/\//.test(to) || to.startsWith('mailto:')) {
    return (
      <a href={to} target="_blank" rel="noopener noreferrer" className={className} {...rest}>
        {children}
      </a>
    );
  }

  const [path, hash] = to.split('#');
  const targetPath = path || '/';

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onNavigate?.();
    if (hash && pathname === targetPath) {
      const el = document.getElementById(hash);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.replaceState(null, '', `#${hash}`);
      }
    }
  };

  return (
    <Link to={to} className={className} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
};

export default NavAnchor;
