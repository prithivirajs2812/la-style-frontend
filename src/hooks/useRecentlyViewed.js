// src/hooks/useRecentlyViewed.js
// Recently viewed product ids, kept per browser in localStorage (newest first).
const KEY = 'lastyle.recentlyViewed';
const MAX = 12;

export function getViewedIds() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((id) => Number.isFinite(Number(id))).map(Number) : [];
  } catch {
    return [];
  }
}

export function recordViewed(id) {
  const n = Number(id);
  if (!Number.isFinite(n)) return;
  try {
    const next = [n, ...getViewedIds().filter((x) => x !== n)].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage blocked (private mode etc.): feature quietly does nothing
  }
}
