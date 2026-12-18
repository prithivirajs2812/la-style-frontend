// src/components/home/PromoBanner.jsx
import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from 'framer-motion';
import { getActiveBanners } from '../../api/bannerApi';
import BannerSlide from './banner/BannerSlide';

const SLIDE_MS = 7000;
const SWIPE_DISTANCE = 80;
const SWIPE_VELOCITY = 500;

const slideVariants = {
  enter: (dir) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0, scale: 0.96 }),
  center: { x: 0, opacity: 1, scale: 1, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
  exit: (dir) => ({
    x: dir > 0 ? '-35%' : '35%',
    opacity: 0,
    scale: 0.96,
    transition: { duration: 0.5, ease: 'easeIn' },
  }),
};

function ArrowButton({ direction, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === 'prev' ? 'Previous promotion' : 'Next promotion'}
      className={`press absolute top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-xl text-white backdrop-blur-md ring-1 ring-white/30 transition-colors hover:bg-white/35 md:flex ${
        direction === 'prev' ? 'left-4' : 'right-4'
      }`}
    >
      <span aria-hidden="true">{direction === 'prev' ? '‹' : '›'}</span>
    </button>
  );
}

/**
 * The big admin-controlled promo carousel. Renders nothing when no banner is live, so an
 * empty admin panel never leaves a hole on the home page.
 */
export default function PromoBanner() {
  const reduceMotion = useReducedMotion();

  const [banners, setBanners] = useState([]);
  const [expiredIds, setExpiredIds] = useState(() => new Set());
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  const progress = useMotionValue(0);

  useEffect(() => {
    const controller = new AbortController();
    getActiveBanners({ signal: controller.signal })
      .then((res) => setBanners(Array.isArray(res.data) ? res.data : []))
      .catch(() => {
        // The banner is a nicety: if it can't load, the home page simply goes without it.
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const slides = banners.filter((b) => !expiredIds.has(b.id));
  const count = slides.length;
  // Slides can disappear (countdown ends), so clamp at render time instead of fixing state in an effect.
  const safeIndex = index < count ? index : 0;

  const goTo = useCallback(
    (target, dir) => {
      progress.set(0);
      setDirection(dir);
      setIndex(target);
    },
    [progress]
  );

  const goNext = useCallback(() => {
    if (count < 2) return;
    goTo((safeIndex + 1) % count, 1);
  }, [count, safeIndex, goTo]);

  const goPrev = useCallback(() => {
    if (count < 2) return;
    goTo((safeIndex - 1 + count) % count, -1);
  }, [count, safeIndex, goTo]);

  // Autoplay drives a 0→1 progress value that also paints the progress bar, so pausing
  // (hover, focus, hidden tab, pause button) freezes the bar and resumes where it left off.
  const autoplay = count > 1 && !reduceMotion && !userPaused && !hovered && !focused && !tabHidden;

  useEffect(() => {
    if (!autoplay) return;
    const controls = animate(progress, 1, {
      duration: (SLIDE_MS / 1000) * (1 - progress.get()),
      ease: 'linear',
      onComplete: goNext,
    });
    return () => controls.stop();
  }, [autoplay, goNext, progress]);

  const handleExpire = useCallback((id) => {
    setExpiredIds((prev) => new Set(prev).add(id));
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') goNext();
    if (e.key === 'ArrowLeft') goPrev();
  };

  const handleDragEnd = (_, info) => {
    if (info.offset.x < -SWIPE_DISTANCE || info.velocity.x < -SWIPE_VELOCITY) goNext();
    else if (info.offset.x > SWIPE_DISTANCE || info.velocity.x > SWIPE_VELOCITY) goPrev();
  };

  if (count === 0) return null;

  const active = slides[safeIndex];

  return (
    <motion.section
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      aria-roledescription="carousel"
      aria-label="Promotions"
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
      className="w-full px-3 pb-2 pt-6 sm:px-4"
    >
      <div className="relative h-[500px] overflow-hidden rounded-3xl shadow-2xl ring-1 ring-black/5 md:h-[460px]">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={active.id}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            drag={count > 1 ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={handleDragEnd}
            role="group"
            aria-roledescription="slide"
            aria-label={`${safeIndex + 1} of ${count}`}
            aria-live={autoplay ? 'off' : 'polite'}
            className="absolute inset-0"
          >
            <BannerSlide banner={active} onExpire={() => handleExpire(active.id)} />
          </motion.div>
        </AnimatePresence>

        {count > 1 && (
          <>
            <ArrowButton direction="prev" onClick={goPrev} />
            <ArrowButton direction="next" onClick={goNext} />

            <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
              {slides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goTo(i, i > safeIndex ? 1 : -1)}
                  aria-label={`Go to promotion ${i + 1}`}
                  aria-current={i === safeIndex}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    i === safeIndex ? 'w-9 bg-white' : 'w-2.5 bg-white/50 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>

            {!reduceMotion && (
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? 'Play promotions' : 'Pause promotions'}
                className="press absolute bottom-3.5 right-5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/25 text-sm text-white backdrop-blur-md hover:bg-black/40"
              >
                <span aria-hidden="true">{userPaused ? '▶' : '❚❚'}</span>
              </button>
            )}

            <div className="absolute inset-x-0 bottom-0 z-20 h-1 bg-white/15">
              <motion.div style={{ scaleX: progress }} className="h-full origin-left bg-white/80" />
            </div>
          </>
        )}
      </div>
    </motion.section>
  );
}
