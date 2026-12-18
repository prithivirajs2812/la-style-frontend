// src/pages/About.jsx
import { Link } from 'react-router-dom';
import PageHeading from '../components/common/PageHeading';
import useDocumentTitle from '../hooks/useDocumentTitle';
import usePageMeta from '../hooks/usePageMeta';

const VALUES = [
  {
    title: 'Independent sellers',
    text: 'We back small and growing fashion businesses, so you find pieces that are not on every high street.',
    icon: 'M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6',
  },
  {
    title: 'Verified before they sell',
    text: 'Every seller is verified before their products go live, so you shop with accountable, real businesses.',
    icon: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
  },
  {
    title: 'Easy, worry-free orders',
    text: 'Free delivery on every order and a 7-day returns policy, so trying something new carries no risk.',
    icon: 'M3 12a9 9 0 109-9M3 4v5h5',
  },
];

const DESCRIPTION =
  'LA Style is a fashion-forward marketplace connecting independent sellers with shoppers who want to express their own sense of style.';

export default function About() {
  useDocumentTitle('About Us');
  usePageMeta({ title: 'About Us – LA Style', description: DESCRIPTION });

  return (
    <div className="page-pop">
      <PageHeading
        eyebrow="Our story"
        title="Fashion with a point of"
        highlight="view"
        subtitle="A marketplace for people who want to express their own sense of style."
        width="max-w-4xl"
      />

      <div className="mx-auto max-w-4xl px-6 pb-16">
        <div className="space-y-5 text-lg leading-relaxed text-ink">
          <p>
            LA Style is a fashion-forward marketplace connecting independent sellers with shoppers who want to
            express their own sense of style. We built this platform to make it easy for small and growing
            fashion businesses to reach customers, and for shoppers to discover pieces they won&apos;t find
            everywhere else.
          </p>
          <p>
            Every seller on LA Style is verified before their products go live, so you can shop with confidence
            knowing you&apos;re supporting real, accountable businesses.
          </p>
        </div>

        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {VALUES.map((v) => (
            <li key={v.title} className="pop-card p-6">
              <svg viewBox="0 0 24 24" className="h-7 w-7 text-gold-ink" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={v.icon} />
              </svg>
              <h2 className="mt-4 font-display text-xl font-medium text-ink">{v.title}</h2>
              <p className="mt-2 text-base text-ink-soft">{v.text}</p>
            </li>
          ))}
        </ul>

        <div className="mt-12 flex flex-col items-start gap-4 border-t border-line/60 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-2xl font-medium text-ink">Ready to find something you love?</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/shop" className="pop-btn">Shop now</Link>
            <Link to="/become-seller" className="pop-btn pop-btn-light">Sell on LA Style</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
