// src/components/home/banner/BannerSlide.jsx
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { getTheme } from '../../../utils/bannerThemes';
import BannerEffects from './BannerEffects';
import BannerLink from './BannerLink';
import Countdown from './Countdown';

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.2 } },
};

const word = {
  hidden: { y: '110%', rotate: 7, opacity: 0 },
  show: { y: 0, rotate: 0, opacity: 1, transition: { type: 'spring', stiffness: 240, damping: 20 } },
};

const fadeUp = {
  hidden: { y: 22, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 220, damping: 22 } },
};

const sticker = {
  hidden: { scale: 0, rotate: -40, opacity: 0 },
  show: { scale: 1, rotate: -6, opacity: 1, transition: { type: 'spring', stiffness: 380, damping: 14 } },
};

// 12-point starburst used when a banner has no image.
const STARBURST = Array.from({ length: 24 }, (_, i) => {
  const angle = (i * Math.PI) / 12;
  const radius = i % 2 === 0 ? 50 : 39;
  return `${(50 + radius * Math.sin(angle)).toFixed(1)}% ${(50 - radius * Math.cos(angle)).toFixed(1)}%`;
}).join(', ');

function ImageStage({ banner, link, preview, reduceMotion, tiltX, tiltY }) {
  if (banner.imageUrl) {
    return (
      <motion.div style={reduceMotion ? undefined : { rotateX: tiltX, rotateY: tiltY, transformPerspective: 900 }}>
        <BannerLink to={link} preview={preview} tabIndex={-1} aria-hidden="true" className="block">
          <img
            src={banner.imageUrl}
            alt=""
            draggable={false}
            className="banner-float max-h-[340px] w-auto max-w-full object-contain drop-shadow-[0_25px_35px_rgba(0,0,0,0.35)]"
          />
        </BannerLink>
      </motion.div>
    );
  }

  // No image: a spinning gold starburst carrying the badge text.
  return (
    <div className="relative h-64 w-64 lg:h-72 lg:w-72">
      <motion.div
        aria-hidden="true"
        animate={reduceMotion ? undefined : { rotate: 360 }}
        transition={{ repeat: Infinity, duration: 28, ease: 'linear' }}
        className="absolute inset-0 bg-brand-gold"
        style={{ clipPath: `polygon(${STARBURST})` }}
      />
      <div className="banner-float absolute inset-6 flex items-center justify-center rounded-full bg-white/95 text-center shadow-2xl">
        <span className="px-3 font-display text-3xl lg:text-4xl font-medium leading-tight text-brand-deep">
          {banner.badgeText || '✦'}
        </span>
      </div>
    </div>
  );
}

/**
 * One slide of the home-page promo carousel. Also used for the admin's live preview
 * (`preview` turns links into plain spans). Fills its parent's height.
 */
export default function BannerSlide({ banner, onExpire, preview = false }) {
  const reduceMotion = useReducedMotion();
  const theme = getTheme(banner.theme);
  const hasCta = Boolean(banner.ctaText && banner.ctaLink);
  const words = (banner.title || '').trim().split(/\s+/).filter(Boolean);

  // Pointer parallax: the image tilts a few degrees toward the cursor.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const tiltY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-10, 10]), { stiffness: 120, damping: 18 });
  const tiltX = useSpring(useTransform(pointerY, [-0.5, 0.5], [8, -8]), { stiffness: 120, damping: 18 });
  const blobX = useSpring(useTransform(pointerX, [-0.5, 0.5], [30, -30]), { stiffness: 60, damping: 20 });

  const handlePointerMove = (e) => {
    if (reduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="banner-gradient relative h-full w-full overflow-hidden text-white"
      style={{ backgroundImage: theme.gradient }}
    >
      {/* soft drifting light blobs */}
      <motion.div aria-hidden="true" style={{ x: blobX }} className="absolute -left-20 -top-24 h-80 w-80">
        <div className="banner-blob h-full w-full rounded-full bg-white/20 blur-3xl" />
      </motion.div>
      <div
        aria-hidden="true"
        className="banner-blob absolute -bottom-28 right-1/4 h-96 w-96 rounded-full bg-black/20 blur-3xl"
        style={{ animationDelay: '-5s' }}
      />

      <BannerEffects effect={banner.effect} />

      {/* mobile: image sits faded behind the copy */}
      {banner.imageUrl && (
        <img
          src={banner.imageUrl}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="md:hidden absolute -right-6 bottom-0 h-3/4 w-auto max-w-[70%] object-contain opacity-30"
        />
      )}

      <div className="relative z-10 mx-auto grid h-full max-w-[1600px] items-center gap-6 px-8 py-10 md:grid-cols-[1.15fr_0.85fr] md:px-14">
        <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col items-start gap-4">
          {banner.badgeText && (
            <motion.span
              variants={sticker}
              className="inline-block rounded-full bg-brand-gold px-4 py-1.5 text-sm font-extrabold uppercase tracking-wider text-brand-deep shadow-lg"
            >
              {banner.badgeText}
            </motion.span>
          )}

          <h2 className="font-display text-4xl font-medium leading-[1.05] md:text-6xl [text-shadow:0_2px_18px_rgba(0,0,0,0.25)]">
            {words.map((w, i) => (
              <span key={`${w}-${i}`} className="inline-block overflow-hidden pb-1.5 pr-[0.28em] align-bottom">
                <motion.span variants={word} className="inline-block">
                  {w}
                </motion.span>
              </span>
            ))}
          </h2>

          {banner.subtitle && (
            <motion.p variants={fadeUp} className="max-w-xl text-lg text-white/90 md:text-xl">
              {banner.subtitle}
            </motion.p>
          )}

          {banner.endsAt && (
            <motion.div variants={fadeUp}>
              <Countdown endsAt={banner.endsAt} onExpire={onExpire} />
            </motion.div>
          )}

          {hasCta && (
            <motion.div variants={fadeUp} className="mt-2">
              <BannerLink
                to={banner.ctaLink}
                preview={preview}
                className="banner-cta press group inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-lg font-bold shadow-xl"
                style={{ color: theme.ink }}
              >
                {banner.ctaText}
                <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1.5">
                  →
                </span>
              </BannerLink>
            </motion.div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8, x: 60 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 16, delay: 0.25 }}
          className="hidden items-center justify-center md:flex"
        >
          <ImageStage
            banner={banner}
            link={hasCta ? banner.ctaLink : null}
            preview={preview}
            reduceMotion={reduceMotion}
            tiltX={tiltX}
            tiltY={tiltY}
          />
        </motion.div>
      </div>
    </div>
  );
}
