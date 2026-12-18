// src/components/home/EditorialBand.jsx
// A full-bleed editorial moment: an oversized statement whose words light up as you scroll,
// then a slow marquee of the store's real categories. Decorative motion is off for reduced motion.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MagneticLink from '../common/MagneticLink';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { getAllCategories } from '../../api/categoryApi';

const STATEMENT = 'Made to be noticed. Cut for the way you move, finished with a little gold.';
const WORDS = STATEMENT.split(' ');

function Word({ children, progress, start, end, still }) {
  const opacity = useTransform(progress, [start, end], [0.5, 1]);
  return (
    <motion.span style={still ? undefined : { opacity }} className="mr-[0.28em] inline-block">
      {children}
    </motion.span>
  );
}

export default function EditorialBand() {
  const reduceMotion = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'center 45%'] });
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let ignore = false;
    getAllCategories()
      .then((res) => {
        if (!ignore) setCategories(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  const marquee = categories.length ? [...categories, ...categories] : [];

  return (
    <section ref={ref} aria-label="Our approach" className="overflow-hidden bg-[#2A0F4A] py-16 md:py-28 text-white">
      <div className="mx-auto max-w-[1100px] px-6">
        <p className="eyebrow !text-[#E6C877] mb-6">THE LA STYLE EDIT</p>
        <h2 className="font-display font-medium text-4xl leading-[1.12] sm:text-5xl md:text-7xl">
          {/* one readable sentence for screen readers; the animated words are decoration */}
          <span className="sr-only">{STATEMENT}</span>
          <span aria-hidden="true">
            {WORDS.map((w, i) => (
              <Word
                key={i}
                progress={scrollYProgress}
                start={(i / WORDS.length) * 0.8}
                end={(i / WORDS.length) * 0.8 + 0.2}
                still={reduceMotion}
              >
                {w}
              </Word>
            ))}
          </span>
        </h2>
        <MagneticLink
          to="/shop"
          className="press mt-10 inline-block border border-[#C9A24A] px-8 py-4 text-sm font-semibold uppercase tracking-[0.14em] text-[#E6C877] transition-colors duration-200 hover:bg-[#C9A24A] hover:text-[#2A0F4A]"
        >
          Explore the collection
        </MagneticLink>
      </div>

      {marquee.length > 0 && (
        <div className="marquee mt-14 md:mt-20 border-y border-white/15 py-5" aria-label="Categories">
          <ul className="marquee-track flex w-max items-center gap-10 whitespace-nowrap">
            {marquee.map((c, i) => (
              <li key={`${c.id}-${i}`} aria-hidden={i >= categories.length ? 'true' : undefined} className="flex items-center gap-10">
                <Link
                  to={`/shop?categoryId=${c.id}`}
                  tabIndex={i >= categories.length ? -1 : undefined}
                  className="font-display text-3xl font-medium text-white/85 transition-colors hover:text-[#E6C877] md:text-5xl"
                >
                  {c.name}
                </Link>
                <span aria-hidden="true" className="text-[#C9A24A]">✦</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
