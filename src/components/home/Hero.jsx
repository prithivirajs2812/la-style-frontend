// src/components/home/Hero.jsx
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import MagneticLink from '../common/MagneticLink';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { getDeals } from '../../api/productApi';
import heroImage from '../../assets/hero.png';
import { formatPrice } from '../../utils/formatPrice';

const AUTOPLAY_MS = 5000;

export default function Hero() {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef(null);
  // Scroll storytelling: as the hero leaves the screen the photo drifts slower and eases in,
  // while the headline lifts and fades. Compositor-only properties (transform / opacity).
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const [deals, setDeals] = useState([]);
  const [index, setIndex] = useState(0);
  const [hovering, setHovering] = useState(false); // pointer or keyboard focus is inside the hero
  const [userPaused, setUserPaused] = useState(false);

  // Pull the current top discounts — whatever a seller has active shows up here automatically.
  useEffect(() => {
    let ignore = false;
    getDeals(0, 5)
      .then((res) => {
        if (!ignore) setDeals(res.data.content.filter((p) => p.image));
      })
      .catch(() => {
        if (!ignore) setDeals([]);
      });
    return () => {
      ignore = true;
    };
  }, []);

  // Build the full rotation: the default brand slide first, then every active deal.
  // With one deal this gives [default, deal] so it still alternates back and forth
  // instead of freezing on a single slide.
  const slides = useMemo(
    () => [{ type: 'default' }, ...deals.map((d) => ({ type: 'deal', product: d }))],
    [deals]
  );

  const slideCount = slides.length;

  // Derived at render time instead of "corrected" inside an effect — deals can load
  // after the first render and shrink/grow the list, so this keeps index safe without
  // ever calling setState synchronously from an effect body.
  const safeIndex = index < slideCount ? index : 0;

  // Autoplay stops while the visitor is interacting with the hero, if they pressed pause,
  // or if their device asks for reduced motion.
  const playing = !hovering && !userPaused && !reduceMotion;

  useEffect(() => {
    if (slideCount <= 1 || !playing) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slideCount);
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [slideCount, playing]);

  const goTo = useCallback((i) => setIndex(i), []);

  const active = slides[safeIndex] || slides[0];
  const activeDeal = active?.type === 'deal' ? active.product : null;
  const bgImage = activeDeal?.image || heroImage;
  const classname = 'absolute inset-0 bg-top md:bg-[center_top_15%]';

  return (
    <>
      <section
        ref={sectionRef}
        aria-roledescription="carousel"
        aria-label="Featured offers"
        className="group/hero relative overflow-hidden h-[520px] md:h-[600px]"
        onPointerMove={(e) => {
          if (reduceMotion || e.pointerType !== 'mouse') return;
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
          e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
        }}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        onFocus={() => setHovering(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setHovering(false);
        }}
      >
        <motion.div
          className="absolute inset-0 will-change-transform"
          style={reduceMotion ? undefined : { y: bgY, scale: bgScale }}
        >
        <AnimatePresence mode="wait">
          {activeDeal ? (
            <motion.div
              key={activeDeal.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className={classname}
              style={{ backgroundImage: `url(${bgImage})` }}
            />
          ) : (
            // a real <img> (not a CSS background) so the browser loads it first: it's the page's biggest image
            <motion.img
              key="default-bg"
              src={heroImage}
              alt=""
              fetchPriority="high"
              decoding="async"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="absolute inset-0 h-full w-full object-cover object-top md:object-[center_15%]"
            />
          )}
        </AnimatePresence>
        </motion.div>

        {!reduceMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden opacity-0 transition-opacity duration-500 md:block group-hover/hero:opacity-100"
            style={{ background: 'radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(230,200,119,0.20), transparent 60%)' }}
          />
        )}

        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(30,11,54,0.82)_0%,rgba(30,11,54,0.5)_42%,rgba(30,11,54,0.08)_75%,rgba(30,11,54,0)_100%)]" />

        <motion.div
          aria-live={playing ? 'off' : 'polite'}
          style={reduceMotion ? undefined : { y: copyY, opacity: copyOpacity }}
          className="relative max-w-7xl mx-auto px-6 py-28 md:py-40 h-full flex items-center"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeDeal?.id ?? 'default-copy'}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="max-w-2xl text-white"
            >
              {activeDeal ? (
                <>
                  <span className="mb-6 inline-block border border-brand-gold/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                    {activeDeal.discountPercent}% off · Limited time
                  </span>
                  <h1 className="font-display font-medium text-4xl md:text-6xl leading-[1.08] mb-5">
                    {activeDeal.title}
                  </h1>
                  <p className="text-xl text-purple-100 mb-3">
                    Now <span className="font-semibold text-white">{formatPrice(activeDeal.effectivePrice)}</span>{' '}
                    <span className="line-through text-purple-200/80">{formatPrice(activeDeal.price)}</span>
                  </p>
                  <p className="text-base md:text-lg text-purple-100 mb-10">Grab this deal before it's gone.</p>
                  <div className="flex gap-4 flex-wrap">
                    <MagneticLink to={`/products/${activeDeal.id}`} className="press bg-white text-brand-deep hover:bg-brand-gold transition-colors duration-200 text-sm font-semibold uppercase tracking-[0.14em] px-8 py-4 rounded-md">
                      Shop This Deal
                    </MagneticLink>
                    <MagneticLink to={'/deals'} className="press border border-white/60 hover:bg-white/10 transition-colors duration-200 text-white text-sm font-semibold uppercase tracking-[0.14em] px-8 py-4 rounded-md">
                      Explore Deals
                    </MagneticLink>
                  </div>
                </>
              ) : (
                <>
                  <h1 className="font-display font-medium text-5xl md:text-7xl leading-[1.05] mb-6">
                    Your Style. <br /> Your Statement.
                  </h1>
                  <p className="text-lg md:text-xl text-purple-100 mb-10">Shop the latest trends in fashion.</p>
                  <div className="flex gap-4 flex-wrap">
                    <MagneticLink to={'/shop'} className="press bg-white text-brand-deep hover:bg-brand-gold transition-colors duration-200 text-sm font-semibold uppercase tracking-[0.14em] px-8 py-4 rounded-md">
                      Shop Now
                    </MagneticLink>
                    <MagneticLink to={'/deals'} className="press border border-white/60 hover:bg-white/10 transition-colors duration-200 text-white text-sm font-semibold uppercase tracking-[0.14em] px-8 py-4 rounded-md">
                      Explore Deals
                    </MagneticLink>
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {slideCount > 1 && (
          <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1">
            {slides.map((s, i) => (
              <button
                key={s.type === 'deal' ? s.product.id : 'default'}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === safeIndex ? 'true' : undefined}
                className="group flex h-8 items-center px-1"
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    i === safeIndex ? 'w-8 bg-brand-gold' : 'w-2 bg-white/50 group-hover:bg-white/80'
                  }`}
                />
              </button>
            ))}
            {!reduceMotion && (
              <button
                type="button"
                onClick={() => setUserPaused((v) => !v)}
                aria-label={userPaused ? 'Resume slideshow' : 'Pause slideshow'}
                className="ml-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/30 text-white hover:bg-black/50"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                  {userPaused ? <path d="M7 4.5v15l13-7.5z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}
                </svg>
              </button>
            )}
          </div>
        )}
      </section>

      <TrustBar />
    </>
  );
}

const TRUST_ICONS = {
  truck: 'M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 118 0v3',
  return: 'M9 7L4 12l5 5M4 12h11a5 5 0 010 10h-2',
  gem: 'M6 4h12l4 6-10 11L2 10zM2 10h20M9 4l3 6 3-6',
};

function TrustBar() {
  const items = [
    { icon: 'truck', title: 'Free Delivery', subtitle: 'On all orders' },
    { icon: 'lock', title: 'Secure Payments', subtitle: '100% safe & secure' },
    { icon: 'return', title: 'Easy Returns', subtitle: '7 days return policy' },
    { icon: 'gem', title: 'Best Quality', subtitle: 'Premium products' },
  ];

  return (
    <div className="border-b border-line/60 bg-surface">
      <ul className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-5">
        {items.map((item) => (
          <li key={item.title} className="flex items-center justify-center gap-3 text-left">
            <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 text-gold-ink" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={TRUST_ICONS[item.icon]} />
            </svg>
            <div>
              <p className="text-sm font-semibold text-ink">{item.title}</p>
              <p className="text-sm text-ink-soft">{item.subtitle}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
