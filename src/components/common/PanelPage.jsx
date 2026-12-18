// src/components/common/PanelPage.jsx
import PopTitle from './PopTitle';

/**
 * Shared frame for the admin and seller screens: the same lavender page, serif title with gold
 * rule and content width as the storefront, with room for page actions on the right.
 */
export default function PanelPage({ title, actions, nav, width = 'max-w-6xl', children }) {
  return (
    <div className="page-pop">
      <div className={`${width} mx-auto px-6 py-10`}>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <PopTitle>{title}</PopTitle>
          {actions && <div className="flex flex-wrap items-center gap-4">{actions}</div>}
        </div>
        {nav}
        {children}
      </div>
    </div>
  );
}
