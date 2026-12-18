// src/components/home/WhyShop.jsx
import { Link } from 'react-router-dom';

const svg = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  className: 'h-8 w-8 transition-transform duration-300 group-hover:scale-110',
};

const POINTS = [
  {
    title: 'Track every order',
    text: 'Follow your order from placed to delivered, right from your Orders page.',
    to: '/orders',
    icon: (
      <svg {...svg}>
        <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" />
        <circle cx="12" cy="9.5" r="2.5" />
      </svg>
    ),
  },
  {
    title: 'Easy cancellation',
    text: 'Changed your mind? Cancel an eligible order yourself and stock is returned instantly.',
    to: '/orders',
    icon: (
      <svg {...svg}>
        <circle cx="12" cy="12" r="9" />
        <path d="m9 9 6 6M15 9l-6 6" />
      </svg>
    ),
  },
  {
    title: '7-day returns',
    text: 'Not the right fit? Send it back within 7 days, no long forms.',
    to: '/about',
    icon: (
      <svg {...svg}>
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
        <path d="M3 3v5h5" />
      </svg>
    ),
  },
  {
    title: 'Help when you need it',
    text: 'Questions about an order or a product? Our team is a message away.',
    to: '/contact',
    icon: (
      <svg {...svg}>
        <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
      </svg>
    ),
  },
];

export default function WhyShop() {
  return (
    <section className="w-full px-3 pt-8 sm:px-4">
      <p className="eyebrow mb-1">OUR PROMISE</p>
      <h2 className="font-display font-medium text-3xl text-brand-deep mb-4">Why shop with us</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {POINTS.map((p) => (
          <Link
            key={p.title}
            to={p.to}
            className="group flex flex-col gap-3 rounded-2xl border border-brand-deep/10 bg-white p-6 text-brand-deep shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-brand-pink hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink focus-visible:ring-offset-2"
          >
            <span className="text-brand-pink">{p.icon}</span>
            <h3 className="font-display text-xl font-bold">{p.title}</h3>
            <p className="text-sm leading-relaxed text-brand-deep/70">{p.text}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
