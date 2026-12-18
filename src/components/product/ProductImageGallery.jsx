// src/components/product/ProductImageGallery.jsx
import { useState, useEffect, useRef } from 'react';
import { Swiper, SwiperSlide, useSwiper } from 'swiper/react';
import { Thumbs, Zoom } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/thumbs';
import 'swiper/css/zoom';
import ImageLightbox from './ImageLightbox';
import useImageMorphStore from '../../store/useImageMorphStore';

const ZOOM = 2.5;

// Desktop: the photo magnifies under the cursor; click opens the full-screen viewer.
function HoverZoomImage({ src, alt, eager, onOpen }) {
  const imgRef = useRef(null);
  const move = (e) => {
    const el = imgRef.current;
    if (!el) return;
    const r = e.currentTarget.getBoundingClientRect();
    el.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  };
  const set = (scale) => {
    if (imgRef.current) imgRef.current.style.transform = `scale(${scale})`;
  };
  return (
    <div
      className="h-full w-full cursor-zoom-in overflow-hidden"
      onMouseEnter={() => set(ZOOM)}
      onMouseMove={move}
      onMouseLeave={() => set(1)}
      onClick={onOpen}
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        className="h-full w-full object-cover transition-transform duration-150 ease-out"
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : 'auto'}
        draggable={false}
      />
    </div>
  );
}

/* ================= CUSTOM SWIPE BUTTONS ================= */
function SwipeButtons() {
  const swiper = useSwiper();
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const update = () => {
      setAtStart(swiper.isBeginning);
      setAtEnd(swiper.isEnd);
    };
    update();
    swiper.on('slideChange', update);
    swiper.on('update', update);
    return () => {
      swiper.off('slideChange', update);
      swiper.off('update', update);
    };
  }, [swiper]);

  const base =
    'absolute top-1/2 -translate-y-1/2 z-10 flex h-10 w-10 items-center justify-center rounded-full ' +
    'bg-white/70 backdrop-blur-md text-gray-800 shadow-lg ring-1 ring-black/5 ' +
    'transition-all duration-200 hover:bg-white active:scale-95 ' +
    '[@media(hover:hover)]:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 disabled:opacity-0 disabled:pointer-events-none';

  return (
    <>
      <button
        type="button"
        aria-label="Previous image"
        onClick={() => swiper.slidePrev()}
        disabled={atStart}
        className={`${base} left-3`}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>

      <button
        type="button"
        aria-label="Next image"
        onClick={() => swiper.slideNext()}
        disabled={atEnd}
        className={`${base} right-3`}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>
    </>
  );
}

export default function ProductImageGallery({
  images = [],
  title = '',
  productId,
}) {
  const rootRef = useRef(null);
  const morph = useImageMorphStore((st) => st.active);
  const landMorph = useImageMorphStore((st) => st.land);
  const endMorph = useImageMorphStore((st) => st.end);
  const morphing = !!morph && productId != null && morph.id === String(productId);
  const morphStart = morph?.startedAt;

  // Tell the flying image where to land, once the page transition has settled.
  useEffect(() => {
    if (!morphing) return;
    const wait = Math.max(0, 650 - (Date.now() - morphStart));
    const t = setTimeout(() => {
      const el = rootRef.current?.querySelector('.swiper');
      if (!el) return endMorph();
      if (window.scrollY > 2) window.scrollTo(0, 0);
      requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        landMorph({ left: r.left, top: r.top, width: r.width, height: r.height });
      });
    }, wait);
    return () => clearTimeout(t);
  }, [morphing, morphStart, landMorph, endMorph]);

  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [lightbox, setLightbox] = useState(null); // index of the open image, or null
  // Mouse users get hover-zoom + viewer; touch users keep swipe, pinch and double-tap zoom.
  const [hoverZoom] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches
  );

  // Remove null, undefined and empty URLs
  const slides = images.filter(
    (src) => typeof src === 'string' && src.trim() !== ''
  );

  if (slides.length === 0) {
    return (
      <div className="aspect-[4/5] bg-surface-2 rounded-[var(--radius-card)] flex items-center justify-center text-ink-soft text-lg">
        No image
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      data-morphing={morphing ? 'true' : undefined}
      className="product-gallery space-y-3 min-w-0"
    >

      {/* ================= MAIN IMAGE ================= */}
      <Swiper
        modules={[Thumbs, Zoom]}
        zoom={hoverZoom ? false : { maxRatio: 3 }}
        simulateTouch={!hoverZoom}
        thumbs={{
          swiper:
            thumbsSwiper && !thumbsSwiper.destroyed
              ? thumbsSwiper
              : null,
        }}
        className="group aspect-[4/5] bg-surface-2 rounded-[var(--radius-card)] overflow-hidden max-w-sm sm:max-w-md mx-auto"
      >
        {slides.map((src, index) => (
          <SwiperSlide key={`${src}-${index}`} zoom={!hoverZoom}>
            {hoverZoom ? (
              <HoverZoomImage
                src={src}
                alt={`${title} — view ${index + 1}`}
                eager={index === 0}
                onOpen={() => setLightbox(index)}
              />
            ) : (
              // SwiperSlide's `zoom` prop already adds the swiper-zoom-container wrapper
              <img
                src={src}
                alt={`${title} — view ${index + 1}`}
                className="w-full h-full object-cover"
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={index === 0 ? 'high' : 'auto'}
              />
            )}
          </SwiperSlide>
        ))}

        {slides.length > 1 && <SwipeButtons slot="container-end" />}
      </Swiper>

      {/* ================= THUMBNAILS ================= */}
      {slides.length > 1 && (
        <Swiper
          onSwiper={setThumbsSwiper}
          modules={[Thumbs]}
          watchSlidesProgress
          slidesPerView="auto"
          spaceBetween={8}
          centerInsufficientSlides
          className="product-gallery-thumbs !px-3 !py-3"
        >
          {slides.map((src, index) => (
            <SwiperSlide
              key={`thumb-${src}-${index}`}
              className="group !w-16 sm:!w-20 [&.swiper-slide-thumb-active_div]:border-[#2A0F4A] [&.swiper-slide-thumb-active_div]:opacity-100"
            >
              <div className="relative aspect-[4/5] rounded-md overflow-hidden border-2 border-transparent cursor-pointer opacity-70 transition-opacity duration-200 ease-out group-hover:opacity-100">
                <img
                  src={src}
                  alt=""
                  className="w-full h-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      )}

      {/* ================= MOBILE HINT ================= */}
      {slides.length >= 1 && (
        <p className="text-xs text-ink-soft text-center">
          {hoverZoom ? 'Hover to zoom · click to enlarge' : 'Pinch or double-tap the main image to zoom'}
        </p>
      )}

      {lightbox !== null && (
        <ImageLightbox
          images={slides}
          index={lightbox}
          title={title}
          onChange={setLightbox}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}