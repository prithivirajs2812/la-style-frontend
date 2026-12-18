// src/hooks/useProductBlurb.js
// Short description for a cart row. The cart payload has none, so fetch the product once and
// cache it for the session; failures just mean no blurb.
import { useEffect, useState } from 'react';
import { getProductById } from '../api/productApi';

const cache = new Map();

export default function useProductBlurb(productId) {
  const [text, setText] = useState(() => cache.get(productId) || '');

  useEffect(() => {
    if (!productId || cache.has(productId)) return undefined;
    let ignore = false;
    getProductById(productId)
      .then((res) => {
        const desc = String(res.data?.description || '').replace(/\s+/g, ' ').trim();
        cache.set(productId, desc);
        if (!ignore) setText(desc);
      })
      .catch(() => cache.set(productId, ''));
    return () => {
      ignore = true;
    };
  }, [productId]);

  return text;
}
