// src/pages/BecomeSeller.jsx
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerAsSeller, getMySellerProfile } from '../api/sellerApi';
import useAuthStore from '../store/useAuthStore';
import PopTitle from '../components/common/PopTitle';

function BecomeSellerInner() {
  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);
  const logout = useAuthStore((state) => state.logout);
  const isAuthenticated = !!accessToken;

  const [checking, setChecking] = useState(true);
  const [existingProfile, setExistingProfile] = useState(null);

  const [form, setForm] = useState({ businessName: '', gstNumber: '', address: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Effect 1: auth guard.
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // Effect 2: check if the user already has a seller profile.
  useEffect(() => {
    if (!isAuthenticated) return;

    let ignore = false;

    async function checkExisting() {
      setChecking(true);
      try {
        const res = await getMySellerProfile();
        if (!ignore) setExistingProfile(res.data);
      } catch {
        // 404 means no profile yet — that's the expected "eligible to apply" case.
        if (!ignore) setExistingProfile(null);
      } finally {
        if (!ignore) setChecking(false);
      }
    }

    checkExisting();

    return () => {
      ignore = true;
    };
  }, [isAuthenticated]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await registerAsSeller(form);
      setExistingProfile(res.data);
      setSubmitted(true);
    } catch (err) {
      const validationErrors = err.response?.data?.validationErrors;
      if (validationErrors) {
        setError(Object.values(validationErrors)[0]);
      } else {
        setError(err.response?.data?.message || 'Could not submit your application. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleReLogin = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated) return null;

  if (checking) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center text-[#2A0F4A] font-bold">
        Checking your seller status...
      </div>
    );
  }

  if (existingProfile) {
    return (
      <div className="max-w-xl mx-auto px-6 py-10">
        <PopTitle className="mb-6">Seller Account</PopTitle>

        {submitted && (
          <div className="alert-success mb-6">
            Application submitted! An admin needs to verify your account before you can list products.
          </div>
        )}

        <div className="pop-card p-6 space-y-3">
          <div>
            <p className="text-sm text-ink-soft">Business Name</p>
            <p className="font-medium text-ink">{existingProfile.businessName}</p>
          </div>
          <div>
            <p className="text-sm text-ink-soft">GST Number</p>
            <p className="font-medium text-ink">{existingProfile.gstNumber}</p>
          </div>
          <div>
            <p className="text-sm text-ink-soft">Status</p>
            <p className={`font-medium ${existingProfile.verified ? 'text-ok' : 'text-amber-700'}`}>
              {existingProfile.verified ? 'Verified' : 'Pending verification'}
            </p>
          </div>
        </div>

        <div className="bg-yellow-50 text-yellow-800 text-sm rounded-lg px-4 py-3 mt-6">
          Seller permissions are attached to your login session. If you were just approved or just
          registered, log out and log back in for full seller access to take effect.
          <button
            onClick={handleReLogin}
            className="block mt-2 btn-link"
          >
            Log out and log back in
          </button>
        </div>

        <Link to="/profile" className="inline-block mt-6 text-lg font-bold text-ink underline underline-offset-4 hover:text-link">
          ← Back to Profile
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-6 py-10">
      <PopTitle className="mb-2">Become a Seller</PopTitle>
      <p className="text-ink-soft text-sm mb-6">
        Fill out your business details below. An admin will review and verify your account before
        you can start listing products.
      </p>

      {error && (
        <div className="alert-error mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="pop-card p-6 space-y-4">
        <div>
          <label className="label">Business Name</label>
          <input
            name="businessName"
            value={form.businessName}
            onChange={handleChange}
            required
            className="pop-input"
          />
        </div>

        <div>
          <label className="label">GST Number</label>
          <input
            name="gstNumber"
            value={form.gstNumber}
            onChange={handleChange}
            required
            className="pop-input"
          />
        </div>

        <div>
          <label className="label">Business Address</label>
          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            rows={3}
            className="pop-input resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="pop-btn text-center w-full disabled:opacity-60"
        >
          {submitting ? 'Submitting...' : 'Submit Application'}
        </button>
      </form>
    </div>
  );
}

export default function BecomeSeller() {
  return (
    <div className="page-pop">
      <BecomeSellerInner />
    </div>
  );
}
