// src/utils/flyToCart.js
// "Add to cart" feedback: a small product thumbnail arcs from the button to the cart icon,
// which then bounces. The Navbar is not touched: we find the cart link by its href.

function visibleCartLink() {
  return [...document.querySelectorAll('a[href="/cart"]')].find((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
  });
}

export function flyToCart({ fromEl, imageUrl } = {}) {
  try {
    if (typeof document === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const target = visibleCartLink();
    if (!target) return;

    // bounce the cart icon once the thumbnail arrives
    target.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }],
      { duration: 380, delay: fromEl ? 620 : 0, easing: 'ease-out' }
    );
    if (!fromEl) return;

    const from = fromEl.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const size = 56;
    const startX = from.left + from.width / 2 - size / 2;
    const startY = from.top + from.height / 2 - size / 2;
    const endX = to.left + to.width / 2 - size / 2;
    const endY = to.top + to.height / 2 - size / 2;

    const chip = document.createElement('div');
    Object.assign(chip.style, {
      position: 'fixed',
      left: '0',
      top: '0',
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: '9999px',
      background: imageUrl ? `center / cover no-repeat url("${imageUrl}")` : '#EC1E63',
      boxShadow: '0 8px 24px rgba(0,0,0,.25)',
      border: '2px solid #fff',
      pointerEvents: 'none',
      zIndex: '9999',
    });
    document.body.appendChild(chip);

    const arcY = Math.min(startY, endY) - 80;
    const anim = chip.animate(
      [
        { transform: `translate(${startX}px, ${startY}px) scale(1)`, opacity: 1 },
        { transform: `translate(${(startX + endX) / 2}px, ${arcY}px) scale(.8)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${endX}px, ${endY}px) scale(.25)`, opacity: 0.5 },
      ],
      { duration: 750, easing: 'cubic-bezier(.4,0,.2,1)' }
    );
    anim.onfinish = () => chip.remove();
    anim.oncancel = () => chip.remove();
  } catch {
    // purely decorative; never let it break adding to the cart
  }
}
