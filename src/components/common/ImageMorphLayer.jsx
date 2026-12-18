// src/components/common/ImageMorphLayer.jsx
// A product photo that lifts off its card, rides over the page change and lands in the
// product gallery. Purely decorative: the real image is always in the page underneath.
import { useEffect } from 'react';
import { motion } from 'framer-motion';
import useImageMorphStore from '../../store/useImageMorphStore';

const GIVE_UP_MS = 6000; // product never loaded / user went elsewhere

export default function ImageMorphLayer() {
  const active = useImageMorphStore((s) => s.active);
  const target = useImageMorphStore((s) => s.target);
  const end = useImageMorphStore((s) => s.end);

  useEffect(() => {
    if (!active) return;
    const t = setTimeout(end, GIVE_UP_MS);
    return () => clearTimeout(t);
  }, [active, end]);

  if (!active) return null;
  const { from, src } = active;
  const to = target || from;

  return (
    <motion.img
      key={active.startedAt}
      src={src}
      alt=""
      aria-hidden="true"
      initial={{ left: from.left, top: from.top, width: from.width, height: from.height, opacity: 1 }}
      animate={
        target
          ? { left: to.left, top: to.top, width: to.width, height: to.height, opacity: 1 }
          : { opacity: 1 }
      }
      transition={{ type: 'spring', stiffness: 170, damping: 24, mass: 0.9 }}
      onAnimationComplete={() => {
        if (target) end();
      }}
      style={{ position: 'fixed', zIndex: 90, objectFit: 'cover', borderRadius: 14, pointerEvents: 'none' }}
      className="shadow-2xl"
    />
  );
}
