// src/pages/Home.jsx
import Hero from '../components/home/Hero';
import PromoBanner from '../components/home/PromoBanner';
import CategoryTiles from '../components/home/CategoryTiles';
import PriceTiles from '../components/home/PriceTiles';
import ColourBanner from '../components/home/ColourBanner';
import RecentlyViewed from '../components/home/RecentlyViewed';
import NewsletterBand from '../components/home/NewsletterBand';
import TrendingProducts from '../components/home/TrendingProducts';
import ProductRail from '../components/home/ProductRail';
import WhyShop from '../components/home/WhyShop';
import SellerCta from '../components/home/SellerCta';
import EditorialBand from '../components/home/EditorialBand';
import { filterProducts, getDeals } from '../api/productApi';

const fetchNew = () => filterProducts({ sortBy: 'newest', size: 12 });
const fetchDeals = () => getDeals(0, 12);
const fetchTop = () => filterProducts({ sortBy: 'rating', minRating: 4, size: 12 });

// Each band sits in a centred, max-width column with generous vertical rhythm (no hard grey rules).
function Band({ tone = 'canvas', children, className = '' }) {
  const bg = tone === 'tint' ? 'bg-surface-2' : 'bg-canvas';
  return (
    <div className={`${bg} ${className}`}>
      <div className="mx-auto max-w-[1400px] py-6 md:py-10">{children}</div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="bg-canvas">
      <Hero />
      <PromoBanner />
      <Band>
        <div className="flex flex-col lg:flex-row lg:gap-2">
          <CategoryTiles />
          <ColourBanner />
          <PriceTiles />
        </div>
      </Band>
      <EditorialBand />
      <Band tone="tint">
        <TrendingProducts />
        <RecentlyViewed />
      </Band>
      <Band>
        <ProductRail eyebrow="JUST LANDED" title="New Arrivals" to="/shop?sortBy=newest" fetcher={fetchNew} />
        <ProductRail eyebrow="LIMITED TIME" title="Top Deals" to="/deals" fetcher={fetchDeals} />
        <ProductRail eyebrow="LOVED BY SHOPPERS" title="Top Rated" to="/shop?sortBy=rating&minRating=4" fetcher={fetchTop} />
      </Band>
      <Band tone="tint">
        <WhyShop />
        <NewsletterBand />
      </Band>
      <SellerCta />
    </div>
  );
}
