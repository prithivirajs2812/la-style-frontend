// src/pages/Wishlist.jsx
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getWishlist, removeFromWishlist, addToWishlist } from '../api/wishlistApi';
import useAuthStore from '../store/useAuthStore';
import toast from '../utils/toast';
import useWishlistStore from '../store/useWishlistStore';
import Skeleton from '../components/common/Skeleton';
import PopTitle from '../components/common/PopTitle';
import EmptyState from '../components/common/EmptyState';

function PageBackground({ children }) {
  return (
    <div className="page-pop relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(50%_40%_at_0%_0%,_rgba(245,197,66,0.08)_0%,_transparent_70%)] pointer-events-none" />
      <div className="relative">{children}</div>
    </div>
  );
}

export default function Wishlist() {
  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthenticated = !!accessToken;

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removingId, setRemovingId] = useState(null);

  // Effect 1: auth guard only.
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // Effect 2: fetch wishlist.
  useEffect(() => {
    if (!isAuthenticated) return;

    let ignore = false;

    async function loadWishlist() {
      setLoading(true);
      setError('');
      try {
        const res = await getWishlist();
        if (!ignore) setItems(res.data);
      } catch {
        if (!ignore) setError('Failed to load your wishlist. Please try again.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadWishlist();

    return () => {
      ignore = true;
    };
  }, [isAuthenticated]);

  const handleRemove = async (productId) => {
    setRemovingId(productId);
    setError('');
    try {
      await removeFromWishlist(productId);
      setItems((prev) => prev.filter((item) => item.productId !== productId));
      useWishlistStore.getState().mark(productId, false);
      toast.success('Removed from wishlist', {
        action: {
          label: 'Undo',
          onClick: async () => {
            try {
              await addToWishlist(productId);
              useWishlistStore.getState().mark(productId, true);
              const res = await getWishlist();
              setItems(res.data);
            } catch {
              toast.error('Could not restore that item.');
            }
          },
        },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove item.');
    } finally {
      setRemovingId(null);
    }
  };

  if (!isAuthenticated) return null;

  if (loading) {
    return (
      <PageBackground>
        <div className="max-w-5xl mx-auto px-6 py-10">
          <Skeleton className="h-9 w-52 mb-8" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="pop-card overflow-hidden">
                <Skeleton className="aspect-square rounded-none" />
                <div className="p-4 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </PageBackground>
    );
  }

  return (
    <PageBackground>
      <div className="max-w-5xl mx-auto px-6 py-10">
        <PopTitle className="mb-8">My Wishlist</PopTitle>

        {error && (
          <div className="alert-error mb-6">
            {error}
          </div>
        )}

        {items.length === 0 ? (
          <EmptyState
            art="heart"
            eyebrow="SAVED FOR LATER"
            title="Your wishlist is empty"
            text="Tap the heart on anything you love and it will wait for you here."
            actions={[{ label: 'Browse products', to: '/shop' }]}
          />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {items.map((item) => (
              <div
                key={item.id}
                className="pop-card hover:shadow-md transition-shadow overflow-hidden"
              >
                <Link to={`/products/${item.productId}`} className="block">
                  <div className="aspect-square bg-gray-100 overflow-hidden">
                    {item.productImage ? (
                      <img
                        src={item.productImage}
                        alt={item.productTitle}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">
                        No image
                      </div>
                    )}
                  </div>
                </Link>

                <div className="p-4">
                  <Link
                    to={`/products/${item.productId}`}
                    className="font-medium text-gray-800 hover:text-brand-pink transition-colors truncate block"
                  >
                    {item.productTitle}
                  </Link>

                  <div className="flex items-center justify-between mt-2">
                    <span className="font-[700] text-brand-deep">₹{item.price}</span>
                    {!item.inStock && (
                      <span className="text-xs text-red-500 font-medium">Out of stock</span>
                    )}
                  </div>

                  <button
                    onClick={() => handleRemove(item.productId)}
                    disabled={removingId === item.productId}
                    className="w-full mt-3 text-sm text-gray-500 hover:text-red-500 disabled:opacity-50 transition-colors border border-gray-200 hover:border-red-200 rounded-lg py-2"
                  >
                    {removingId === item.productId ? 'Removing...' : 'Remove'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageBackground>
  );
}