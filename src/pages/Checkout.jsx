// src/pages/Checkout.jsx
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getCart } from '../api/cartApi';
import { getMyAddresses, createAddress } from '../api/addressApi';
import { checkout } from '../api/orderApi';
import useAuthStore from '../store/useAuthStore';
import NewAddressForm from '../components/checkout/NewAddressForm';
import PopTitle from '../components/common/PopTitle';
import { getCouponDraft, setCouponDraft } from '../utils/couponDraft';
import { CHECKOUT_LOOK } from '../config/checkoutLook';
import CheckoutSteps from '../components/checkout/CheckoutSteps';
import PriceDetails from '../components/cart/PriceDetails';

import { formatPrice } from '../utils/formatPrice';
const PAYMENT_OPTIONS = [
  { id: 'COD', label: 'Cash on Delivery', hint: 'Pay when your order arrives', icon: 'M3 7h18v10H3zM12 14a2 2 0 100-4 2 2 0 000 4zM6 10v.01M18 14v.01' },
  { id: 'UPI', label: 'UPI', hint: 'Pay with any UPI app', icon: 'M7 3h10a1 1 0 011 1v16a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1zM11 18h2' },
  { id: 'CARD', label: 'Credit / Debit Card', hint: 'Visa, Mastercard, RuPay', icon: 'M3 6h18v12H3zM3 10h18M7 15h3' },
];

function StepHeading({ n, children }) {
  return (
    <h2 className="mb-4 flex items-center gap-3 font-display text-xl font-medium text-brand-deep">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-purple text-sm font-bold text-white">{n}</span>
      {children}
    </h2>
  );
}

export default function Checkout() {
  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthenticated = !!accessToken;

  const [cart, setCart] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [couponCode, setCouponCode] = useState(getCouponDraft);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (!isAuthenticated) return;

    let ignore = false;

    async function loadCheckoutData() {
      setLoading(true);
      setError('');
      try {
        const [cartRes, addressRes] = await Promise.all([getCart(), getMyAddresses()]);
        if (ignore) return;

        if (cartRes.data.items.length === 0) {
          navigate('/cart');
          return;
        }

        setCart(cartRes.data);
        setAddresses(addressRes.data);
        if (addressRes.data.length > 0) {
          setSelectedAddressId(addressRes.data[0].id);
        } else {
          setShowNewAddressForm(true);
        }
      } catch {
        if (!ignore) setError('Failed to load checkout details. Please try again.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadCheckoutData();

    return () => {
      ignore = true;
    };
  }, [isAuthenticated, navigate]);

  const handleSaveAddress = async (addressData) => {
    setSavingAddress(true);
    setError('');
    try {
      const res = await createAddress(addressData);
      setAddresses((prev) => [...prev, res.data]);
      setSelectedAddressId(res.data.id);
      setShowNewAddressForm(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save address.');
    } finally {
      setSavingAddress(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      setError('Please select or add a shipping address.');
      return;
    }

    setPlacingOrder(true);
    setError('');

    try {
      const res = await checkout({
        addressId: selectedAddressId,
        paymentMethod,
        couponCode: couponCode.trim() || null,
      });
      setCouponDraft('');
      navigate(`/orders/${res.data.id}`, { state: { justPlaced: true } });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place your order. Please try again.');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (!isAuthenticated) return null;

  if (loading) {
    return (
      <div className="page-pop">
        <div className="max-w-4xl mx-auto px-6 py-20 text-center text-[#2A0F4A] text-xl font-bold">
          Loading checkout...
        </div>
      </div>
    );
  }

  if (!cart) {
    return (
      <div className="page-pop max-w-4xl mx-auto px-6 py-20 text-center">
        <p className="text-red-500 text-lg mb-4">{error}</p>
        <Link to="/cart" className="text-lg font-bold text-brand-deep underline underline-offset-4 hover:text-brand-pink">
          Back to Cart
        </Link>
      </div>
    );
  }

  return (
    // Flat — no gradient. Conversion flow, keep it distraction-free.
    <div className="page-pop" data-look={CHECKOUT_LOOK}>
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-6">
      <div className="mb-5 grid items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
        <PopTitle compact>Checkout</PopTitle>
        <CheckoutSteps current={2} className="w-full md:w-[26rem]" />
      </div>

      {error && (
        <div className="animate-pop-in bg-red-50 text-red-600 text-base rounded-lg px-4 py-3 mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_24rem] items-start gap-6">
        <div className="min-w-0 space-y-4">
          <section className="pop-card p-5 md:p-6">
            <StepHeading n={1}>Delivery address</StepHeading>
            <div className="space-y-3">
              {addresses.map((addr) => (
                <label
                  key={addr.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-colors ${
                    selectedAddressId === addr.id ? 'border-link bg-link/5 ring-1 ring-[#C9A24A]' : 'border-gray-200 hover:border-brand-purple/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="address"
                    checked={selectedAddressId === addr.id}
                    onChange={() => setSelectedAddressId(addr.id)}
                    className="mt-1 h-5 w-5 accent-[#2A0F4A]"
                  />
                  <div className="text-base font-medium text-brand-deep">
                    <p>{addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}</p>
                    <p>{addr.city}, {addr.state} {addr.zip}</p>
                    <p>{addr.country}</p>
                  </div>
                </label>
              ))}

              {showNewAddressForm ? (
                <div className="animate-pop-in">
                  <NewAddressForm
                    onSave={handleSaveAddress}
                    onCancel={() => setShowNewAddressForm(false)}
                    saving={savingAddress}
                  />
                </div>
              ) : (
                <button
                  onClick={() => setShowNewAddressForm(true)}
                  className="inline-block text-base font-semibold text-[#8B6B2E] underline underline-offset-4 hover:text-[#2A0F4A]"
                >
                  + Add a new address
                </button>
              )}
            </div>
          </section>

          <section className="pop-card p-5 md:p-6">
            <StepHeading n={2}>Payment method</StepHeading>
            <div className="grid gap-3 sm:grid-cols-3">
              {PAYMENT_OPTIONS.map((opt) => {
                const active = paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id)}
                    aria-pressed={active}
                    className={`press flex flex-col items-start gap-2 rounded-xl border-2 p-4 text-left transition-all ${
                      active
                        ? 'border-link bg-link/5 ring-1 ring-[#C9A24A]'
                        : 'border-gray-200 bg-white hover:border-brand-purple/50'
                    }`}
                  >
                    <svg viewBox="0 0 24 24" className={`h-6 w-6 ${active ? 'text-link' : 'text-gold-ink'}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={opt.icon} />
                    </svg>
                    <span className="text-base font-semibold text-brand-deep">{opt.label}</span>
                    <span className="text-xs text-gray-500">{opt.hint}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="pop-card p-5 md:p-6">
            <StepHeading n={3}>Review items &amp; offers</StepHeading>
            <ul className="divide-y divide-gray-200">
              {cart.items.map((item) => (
                <li key={item.id} className="flex items-center gap-4 py-3 first:pt-0">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100 ring-1 ring-black/5">
                    {item.productImage && <img src={item.productImage} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-brand-deep">{item.productTitle}</p>
                    <p className="text-sm text-gray-500">
                      {item.variantLabel ? `${item.variantLabel} · ` : ''}Qty {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 font-semibold text-brand-deep">{formatPrice(item.subtotal)}</p>
                </li>
              ))}
            </ul>

            <div className="mt-5 border-t border-dashed border-gray-300 pt-5">
              <label htmlFor="coupon" className="mb-2 block text-sm font-semibold text-gray-700">Have a coupon?</label>
              <input
                id="coupon"
                value={couponCode}
                onChange={(e) => {
                  setCouponCode(e.target.value);
                  setCouponDraft(e.target.value);
                }}
                placeholder="Enter coupon code (optional)"
                className="w-full max-w-xs pop-input uppercase placeholder:normal-case"
              />
              <p className="mt-1.5 text-xs text-gray-500">Discounts from your coupon are applied when you place the order.</p>
            </div>
          </section>
        </div>

        <PriceDetails cart={cart}>
          <button
            onClick={handlePlaceOrder}
            disabled={placingOrder}
            className="pop-btn mt-6 w-full text-center text-lg shadow-md disabled:opacity-60"
          >
            {placingOrder ? 'Placing Order...' : 'Place Order'}
          </button>
          <p className="mt-3 text-center text-xs text-gray-500">
            By placing your order you agree to our Terms of Service.
          </p>
        </PriceDetails>
      </div>
    </div>
    </div>
  );
}