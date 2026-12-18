// src/components/layout/IntroSplash.jsx
// Plays /intro.mp4 once. If the film can't load or autoplay is blocked, a short branded
// wordmark screen is shown instead of the intro vanishing silently.
import { useState, useRef, useEffect, useCallback } from 'react';

const FALLBACK_MS = 1600;
const MAX_MS = 12000; // never trap a visitor behind a stalled video

export default function IntroSplash({ onFinish }) {
  const [fadingOut, setFadingOut] = useState(false);
  const [fallback, setFallback] = useState(false);
  const videoRef = useRef(null);
  const doneRef = useRef(false);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setFadingOut(true);
    setTimeout(onFinish, 400);
  }, [onFinish]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const p = video.play();
    if (p && typeof p.catch === 'function') p.catch(() => setFallback(true));
  }, []);

  useEffect(() => {
    const t = setTimeout(finish, fallback ? FALLBACK_MS : MAX_MS);
    return () => clearTimeout(t);
  }, [fallback, finish]);

  return (
    <div
      role="dialog"
      aria-label="LA Style intro"
      className={`fixed inset-0 z-[100] bg-[#f2f2f2] overflow-hidden transition-opacity duration-400 ${
        fadingOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {fallback ? (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#2A0F4A]">
          <p className="font-display text-5xl md:text-7xl font-medium tracking-[0.2em] text-white animate-pop-in">
            LA STYLE
          </p>
          <span className="mt-4 h-px w-24 bg-[#C9A24A]" />
        </div>
      ) : (
        <video
          ref={videoRef}
          src="/intro.mp4"
          muted
          playsInline
          preload="auto"
          onEnded={finish}
          onError={() => setFallback(true)}
          className="w-full h-full portrait:object-contain landscape:object-cover"
        />
      )}

      <button
        onClick={finish}
        className={`absolute bottom-8 right-8 text-sm font-medium transition-colors ${
          fallback ? 'text-white/70 hover:text-white' : 'text-brand-deep/70 hover:text-brand-deep'
        }`}
      >
        Skip →
      </button>
    </div>
  );
}
