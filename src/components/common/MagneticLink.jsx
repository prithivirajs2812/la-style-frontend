// src/components/common/MagneticLink.jsx
// A link that leans a few pixels toward the cursor, then springs back. Mouse/trackpad only,
// off for reduced motion. Same props as react-router's <Link>.
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

const MotionLink = motion.create(Link);
const PULL = 0.28; // fraction of the cursor offset the button follows
const MAX = 10; // px cap

export default function MagneticLink({ children, ...props }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.4 });

  const onMove = (e) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    x.set(Math.max(-MAX, Math.min(MAX, dx * PULL)));
    y.set(Math.max(-MAX, Math.min(MAX, dy * PULL)));
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <MotionLink
      ref={ref}
      style={reduce ? undefined : { x, y }}
      onPointerMove={onMove}
      onPointerLeave={reset}
      {...props}
    >
      {children}
    </MotionLink>
  );
}
