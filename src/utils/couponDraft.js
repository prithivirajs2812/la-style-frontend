// src/utils/couponDraft.js
// Coupon code typed in the cart, carried to checkout (per tab). Codes are only validated by the
// server when the order is placed, so this just remembers what the shopper entered.
const KEY = 'lastyle.coupon';

export function getCouponDraft() {
  try {
    return sessionStorage.getItem(KEY) || '';
  } catch {
    return '';
  }
}

export function setCouponDraft(code) {
  try {
    const c = String(code || '').trim().toUpperCase();
    if (c) sessionStorage.setItem(KEY, c);
    else sessionStorage.removeItem(KEY);
  } catch {
    // storage blocked: the code can still be typed again at checkout
  }
}
