// src/hooks/usePageMeta.js
// Per-page SEO: meta description, Open Graph / Twitter tags and (optionally) JSON-LD structured data.
// Everything is restored on unmount so the next page starts clean.
import { useEffect } from 'react';

function setMeta(attr, key, content) {
  if (!content) return () => {};
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  const created = !el;
  const previous = el ? el.getAttribute('content') : null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
  return () => {
    if (created) el.remove();
    else if (previous !== null) el.setAttribute('content', previous);
  };
}

/**
 * @param {{ title?: string, description?: string, image?: string, type?: string, jsonLd?: object|null }} meta
 */
export default function usePageMeta({ title, description, image, type = 'website', jsonLd = null }) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : null;

  useEffect(() => {
    const clean = (description || '').replace(/\s+/g, ' ').trim().slice(0, 160);
    const url = window.location.href;
    const undo = [
      setMeta('name', 'description', clean),
      setMeta('property', 'og:title', title),
      setMeta('property', 'og:description', clean),
      setMeta('property', 'og:type', type),
      setMeta('property', 'og:url', url),
      setMeta('property', 'og:image', image),
      setMeta('name', 'twitter:card', image ? 'summary_large_image' : 'summary'),
    ];

    let script = null;
    if (ld) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.text = ld;
      document.head.appendChild(script);
    }

    return () => {
      undo.forEach((fn) => fn());
      if (script) script.remove();
    };
  }, [title, description, image, type, ld]);
}
