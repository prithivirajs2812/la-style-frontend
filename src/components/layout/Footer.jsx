// src/components/layout/Footer.jsx
import { Link } from 'react-router-dom';
import logo from '../../assets/logo.png';

// Only real destinations are listed. Add a link here once its page exists.
// Category links use the shop search, so they work for any catalogue.
const SHOP_LINKS = [
  { label: 'All products', to: '/shop' },
  { label: 'New arrivals', to: '/shop?sortBy=newest' },
  { label: 'Top deals', to: '/deals' },
  { label: 'Top rated', to: '/shop?sortBy=rating&minRating=4' },
  { label: 'Men', to: '/shop?q=men' },
  { label: 'Women', to: '/shop?q=women' },
];
const HELP_LINKS = [
  { label: 'Contact us', to: '/contact' },
  { label: 'Shipping & delivery', to: '/policy/shipping' },
  { label: 'Returns & refunds', to: '/policy/returns' },
  { label: 'Track your order', to: '/orders' },
  { label: 'My wishlist', to: '/wishlist' },
  { label: 'My account', to: '/profile' },
];
const COMPANY_LINKS = [
  { label: 'About us', to: '/about' },
  { label: 'Sell on LA Style', to: '/become-seller' },
  { label: 'Privacy policy', to: '/policy/privacy' },
  { label: 'Terms of service', to: '/policy/terms' },
];

// Paste your real profile URLs here. A network with an empty URL is simply not shown,
// so there are no dead "#" links.
const SOCIAL_LINKS = [
  { label: 'Instagram', href: '' },
  { label: 'Facebook', href: '' },
  { label: 'Twitter', href: '' },
].filter((s) => s.href);

export default function Footer() {
  return (
    <footer className="bg-brand-deep text-purple-100">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-2 md:grid-cols-4 gap-10">
        <div className="col-span-2 md:col-span-1">
          <Link to="/" className="inline-block transition-transform duration-300 hover:opacity-80">
            <img src={logo} alt="LA Style" className="h-10 w-auto" />
          </Link>
          <p className="mt-5 text-base text-purple-200 max-w-xs leading-relaxed">
            Your style. Your statement. Premium fashion for every wardrobe.
          </p>
        </div>

        <FooterColumn title="Shop" links={SHOP_LINKS} />
        <FooterColumn title="Help" links={HELP_LINKS} />
        <FooterColumn title="Company" links={COMPANY_LINKS} />
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-7 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-purple-200">
          <p>&copy; {new Date().getFullYear()} LA Style. All rights reserved.</p>
          <ul className="flex flex-wrap items-center justify-center gap-2 text-xs" aria-label="Accepted payment methods">
            {['UPI', 'Visa', 'Mastercard', 'RuPay', 'Net banking', 'Cash on delivery'].map((m) => (
              <li key={m} className="rounded border border-white/20 px-2.5 py-1 text-purple-200">{m}</li>
            ))}
          </ul>
          {SOCIAL_LINKS.length > 0 && (
            <div className="flex gap-6">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brand-gold transition-all duration-200 hover:-translate-y-0.5 inline-block"
                >
                  {s.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }) {
  return (
    <nav aria-label={title}>
      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-brand-gold">{title}</p>
      <ul className="space-y-2.5 text-sm">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              to={link.to}
              className="hover:text-brand-gold hover:underline underline-offset-4 transition-colors duration-200 inline-block"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
