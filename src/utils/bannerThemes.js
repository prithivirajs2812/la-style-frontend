// src/utils/bannerThemes.js
// Presets an admin can pick from. Every gradient keeps white text readable (WCAG large-text
// contrast), so admins can't accidentally build an unreadable banner.

export const BANNER_THEMES = {
  SUNSET: { label: 'Sunset', gradient: 'linear-gradient(120deg, #f43f5e 0%, #e11d48 45%, #ea580c 100%)', ink: '#9f1239' },
  OCEAN: { label: 'Ocean', gradient: 'linear-gradient(120deg, #0369a1 0%, #2563eb 55%, #4338ca 100%)', ink: '#1e3a8a' },
  BERRY: { label: 'Berry', gradient: 'linear-gradient(120deg, #6B21A8 0%, #a21caf 50%, #EC1E63 100%)', ink: '#6B21A8' },
  MIDNIGHT: { label: 'Midnight', gradient: 'linear-gradient(120deg, #1E0B36 0%, #4c1d95 55%, #7e22ce 100%)', ink: '#1E0B36' },
  FOREST: { label: 'Forest', gradient: 'linear-gradient(120deg, #064e3b 0%, #0f766e 55%, #0e7490 100%)', ink: '#064e3b' },
  GOLD: { label: 'Gold', gradient: 'linear-gradient(120deg, #78350f 0%, #b45309 50%, #d97706 100%)', ink: '#78350f' },
};

export const BANNER_EFFECTS = [
  { value: 'CONFETTI', label: 'Confetti', hint: 'Falling party paper' },
  { value: 'SPARKLES', label: 'Sparkles', hint: 'Twinkling stars' },
  { value: 'BUBBLES', label: 'Bubbles', hint: 'Rising bubbles' },
  { value: 'NONE', label: 'None', hint: 'Just the gradient' },
];

export const DEFAULT_THEME = 'BERRY';

export function getTheme(key) {
  return BANNER_THEMES[key] || BANNER_THEMES[DEFAULT_THEME];
}

// Same rule as the backend: an in-app path ("/shop") or an absolute http(s) URL.
// "//host" and schemes like javascript: are not allowed.
export const LINK_PATTERN = /^(\/(?!\/)\S*|https?:\/\/\S+)$/;

export const isInternalLink = (link) => typeof link === 'string' && link.startsWith('/');

/** LIVE | SCHEDULED | ENDED | PAUSED — what shoppers see for this banner at `now` (ms). */
export function getBannerStatus(banner, now) {
  if (!banner.active) return 'PAUSED';
  if (banner.startsAt && new Date(banner.startsAt).getTime() > now) return 'SCHEDULED';
  if (banner.endsAt && new Date(banner.endsAt).getTime() <= now) return 'ENDED';
  return 'LIVE';
}
