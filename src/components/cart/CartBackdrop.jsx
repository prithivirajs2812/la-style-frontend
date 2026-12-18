// src/components/cart/CartBackdrop.jsx
// Soft drifting colour blobs + a faint dot grid behind the cart. Decorative only; sits behind
// the content (parent must be `relative isolate`) and stops moving for reduced-motion users.
export default function CartBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="cart-dots absolute inset-0" />
      <span className="cart-blob cart-blob-a absolute -left-24 top-24 h-80 w-80 rounded-full bg-brand-pink/20 blur-3xl" />
      <span className="cart-blob cart-blob-b absolute -right-20 top-1/3 h-96 w-96 rounded-full bg-brand-purple/20 blur-3xl" />
      <span className="cart-blob cart-blob-c absolute bottom-10 left-1/3 h-72 w-72 rounded-full bg-[#C9A24A]/15 blur-3xl" />
    </div>
  );
}
