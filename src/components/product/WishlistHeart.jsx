// src/components/product/WishlistHeart.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/useAuthStore';
import useWishlistStore from '../../store/useWishlistStore';
import toast from '../../utils/toast';

/**
 * Round heart button for product cards. Safe to place inside a <Link>: it stops the click
 * from opening the product. Logged-out shoppers are sent to Login.
 */
export default function WishlistHeart({ productId, title, className = '' }) {
  const navigate = useNavigate();
  const isAuthenticated = !!useAuthStore((s) => s.accessToken);
  const saved = useWishlistStore((s) => !!s.ids[productId]);
  const busy = useWishlistStore((s) => !!s.pending[productId]);
  const toggle = useWishlistStore((s) => s.toggle);
  const [pop, setPop] = useState(false);

  const onClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.info('Log in to save items to your wishlist');
      navigate('/login');
      return;
    }
    setPop(true);
    setTimeout(() => setPop(false), 400);
    const res = await toggle(productId);
    if (!res.ok) toast.error('Could not update your wishlist. Please try again.');
    else if (res.saved) {
      toast.success('Saved to your wishlist', { action: { label: 'View', onClick: () => navigate('/wishlist') } });
    } else toast.info('Removed from wishlist');
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title || 'item'} from wishlist` : `Add ${title || 'item'} to wishlist`}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-md transition-colors hover:bg-white disabled:opacity-60 ${pop ? 'animate-heart-pop' : ''} ${className}`}
    >
      <svg viewBox="0 0 24 24" className={`h-5 w-5 ${saved ? 'text-brand-pink' : 'text-gray-500'}`} fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    </button>
  );
}
