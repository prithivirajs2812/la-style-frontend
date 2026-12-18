// src/components/home/banner/BannerLink.jsx
import { Link } from 'react-router-dom';
import { isInternalLink } from '../../../utils/bannerThemes';

/**
 * In-app paths use the router (no full reload); absolute URLs open in a new tab with
 * noopener. In the admin preview nothing should navigate, so it renders a plain span.
 */
export default function BannerLink({ to, className, children, preview = false, ...rest }) {
  if (preview || !to) {
    return (
      <span className={className} {...rest}>
        {children}
      </span>
    );
  }
  if (isInternalLink(to)) {
    return (
      <Link to={to} className={className} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={to} target="_blank" rel="noopener noreferrer" className={className} {...rest}>
      {children}
    </a>
  );
}
