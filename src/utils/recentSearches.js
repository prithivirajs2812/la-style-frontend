// src/utils/recentSearches.js
const KEY = 'lastyle.recent-searches';
const MAX = 5;

export function getRecentSearches() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, MAX) : [];
  } catch {
    return [];
  }
}

function write(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* private mode: recent searches just won't persist */
  }
  return list;
}

export function addRecentSearch(term) {
  const t = term.trim();
  if (!t) return getRecentSearches();
  const rest = getRecentSearches().filter((x) => x.toLowerCase() !== t.toLowerCase());
  return write([t, ...rest].slice(0, MAX));
}

export const removeRecentSearch = (term) => write(getRecentSearches().filter((x) => x !== term));
export const clearRecentSearches = () => write([]);
