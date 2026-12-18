// src/components/home/banner/BannerEffects.jsx
import { useMemo } from 'react';

const CONFETTI_COLORS = ['#F5C542', '#ffffff', '#EC1E63', '#38bdf8', '#a3e635', '#fb923c'];

// Deterministic "random" so particles don't jump around on every re-render.
const rand = (i, salt) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

function buildParticles(effect, count) {
  return Array.from({ length: count }, (_, i) => {
    const left = `${Math.round(rand(i, 1) * 100)}%`;
    const delay = `${(-rand(i, 2) * 9).toFixed(2)}s`; // negative: already mid-animation on load
    const drift = `${Math.round((rand(i, 3) - 0.5) * 120)}px`;

    if (effect === 'CONFETTI') {
      const w = 6 + Math.round(rand(i, 4) * 6);
      return {
        key: i,
        style: {
          left,
          width: w,
          height: w * (1.4 + rand(i, 5)),
          background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          animationDuration: `${(5 + rand(i, 6) * 4).toFixed(2)}s`,
          animationDelay: delay,
          '--drift': drift,
        },
      };
    }
    if (effect === 'BUBBLES') {
      const size = 14 + Math.round(rand(i, 4) * 46);
      return {
        key: i,
        style: {
          left,
          width: size,
          height: size,
          animationDuration: `${(7 + rand(i, 6) * 6).toFixed(2)}s`,
          animationDelay: delay,
          '--drift': drift,
        },
      };
    }
    // SPARKLES
    return {
      key: i,
      style: {
        left,
        top: `${Math.round(rand(i, 7) * 92)}%`,
        fontSize: 10 + Math.round(rand(i, 4) * 22),
        animationDuration: `${(2.2 + rand(i, 6) * 2.8).toFixed(2)}s`,
        animationDelay: delay,
      },
    };
  });
}

/** Decorative particles behind the banner copy. Purely visual: hidden from assistive tech. */
export default function BannerEffects({ effect }) {
  const particles = useMemo(() => {
    if (!effect || effect === 'NONE') return [];
    return buildParticles(effect, effect === 'SPARKLES' ? 16 : 22);
  }, [effect]);

  if (particles.length === 0) return null;

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) =>
        effect === 'CONFETTI' ? (
          <span key={p.key} className="banner-confetti" style={p.style} />
        ) : effect === 'BUBBLES' ? (
          <span key={p.key} className="banner-bubble" style={p.style} />
        ) : (
          <span key={p.key} className="banner-sparkle" style={p.style}>
            ✦
          </span>
        )
      )}
    </div>
  );
}
