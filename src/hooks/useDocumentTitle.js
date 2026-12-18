// src/hooks/useDocumentTitle.js
import { useEffect } from 'react';

export const SITE_NAME = 'LA Style';

/** Sets the browser tab title to "<title> – LA Style". Pass a falsy value to leave it alone. */
export default function useDocumentTitle(title) {
  useEffect(() => {
    if (!title) return;
    document.title = `${title} – ${SITE_NAME}`;
  }, [title]);
}
