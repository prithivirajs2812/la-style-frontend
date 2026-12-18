// src/components/common/EmptyState.jsx
// One calm, branded layout for "nothing here" and "went wrong" moments:
// a line illustration, a short headline, one sentence, one clear next step.
import { Link } from 'react-router-dom';

const G = '#C9A24A'; // gold accent

const ART = {
  bag: (
    <>
      <path d="M44 62h72l6 62a8 8 0 01-8 9H46a8 8 0 01-8-9l6-62z" />
      <path d="M62 62V52a18 18 0 0136 0v10" />
      <path d="M62 88c3 8 33 8 36 0" stroke={G} />
    </>
  ),
  heart: (
    <>
      <path d="M80 130S36 104 36 70a26 26 0 0144-18 26 26 0 0144 18c0 34-44 60-44 60z" transform="translate(0 -6) scale(1)" />
      <path d="M56 66c0-8 6-14 14-14" stroke={G} />
    </>
  ),
  parcel: (
    <>
      <path d="M40 58l40-20 40 20v56l-40 20-40-20V58z" />
      <path d="M40 58l40 20 40-20M80 78v56" />
      <path d="M60 48l40 20" stroke={G} />
    </>
  ),
  compass: (
    <>
      <circle cx="80" cy="84" r="46" />
      <path d="M100 64L88 92 60 104l12-28 28-12z" stroke={G} />
      <circle cx="80" cy="84" r="3" fill="currentColor" />
    </>
  ),
  lock: (
    <>
      <rect x="44" y="76" width="72" height="56" rx="10" />
      <path d="M60 76V62a20 20 0 0140 0v14" />
      <path d="M80 98v12" stroke={G} />
    </>
  ),
  alert: (
    <>
      <path d="M80 36l46 84H34L80 36z" />
      <path d="M80 70v26" stroke={G} />
      <circle cx="80" cy="108" r="2.5" fill={G} stroke="none" />
    </>
  ),
};

export function Illustration({ art = 'bag', className = '' }) {
  return (
    <svg
      viewBox="0 0 160 160"
      className={`h-36 w-36 empty-art text-[#6B21A8] ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="80" cy="84" r="62" fill="currentColor" fillOpacity="0.09" stroke="none" />
      <circle cx="132" cy="38" r="5" fill={G} fillOpacity="0.9" stroke="none" />
      <circle cx="26" cy="120" r="3.5" fill={G} fillOpacity="0.6" stroke="none" />
      {ART[art] || ART.bag}
    </svg>
  );
}

/**
 * @param actions  [{ label, to?, onClick?, secondary? }]
 * @param role     'status' for quiet empties, 'alert' for errors
 */
export default function EmptyState({ art = 'bag', eyebrow, title, text, actions = [], as: Heading = 'h2', role, className = '' }) {
  return (
    <div role={role} className={`mx-auto flex max-w-lg flex-col items-center px-6 py-16 text-center md:py-20 ${className}`}>
      <Illustration art={art} />
      {eyebrow && <p className="eyebrow mt-6">{eyebrow}</p>}
      <Heading className="mt-2 font-display text-3xl font-medium text-brand-deep md:text-4xl">{title}</Heading>
      <span className="mt-4 block h-px w-14 bg-[#C9A24A]" />
      {text && <p className="mt-4 max-w-sm text-ink-soft">{text}</p>}
      {actions.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {actions.map((a) => {
            const cls = `pop-btn inline-block text-center ${a.secondary ? 'pop-btn-light' : ''}`;
            return a.to ? (
              <Link key={a.label} to={a.to} className={cls}>
                {a.label}
              </Link>
            ) : (
              <button key={a.label} type="button" onClick={a.onClick} className={cls}>
                {a.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
