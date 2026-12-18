// src/components/home/NewsletterBand.jsx
import { useState } from 'react';
import { subscribeNewsletter } from '../../api/newsletterApi';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function NewsletterBand() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [message, setMessage] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL_RE.test(value)) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }
    setStatus('loading');
    try {
      await subscribeNewsletter(value);
      setStatus('done');
      setMessage("You're on the list. Watch your inbox for new drops and offers.");
      setEmail('');
    } catch {
      setStatus('error');
      setMessage('Something went wrong. Please try again in a moment.');
    }
  };

  return (
    <section className="w-full px-3 pt-8 sm:px-4">
      <div className="flex flex-col gap-6 rounded-3xl border border-brand-deep/10 bg-white p-6 shadow-sm md:flex-row md:items-center md:justify-between md:p-10">
        <div className="md:max-w-md">
          <p className="eyebrow mb-1">STAY IN THE LOOP</p>
          <h2 className="font-display text-3xl font-medium text-brand-deep">Get new drops first</h2>
          <p className="mt-2 text-sm text-brand-deep/70">
            Join our list for new arrivals and offers. No spam, and you can leave any time.
          </p>
        </div>

        <form onSubmit={submit} noValidate className="w-full md:max-w-md">
          {status === 'done' ? (
            <p role="status" className="rounded-xl bg-brand-cream px-4 py-3 text-sm font-medium text-brand-deep">
              {message}
            </p>
          ) : (
            <>
              <div className="flex flex-col gap-3 sm:flex-row">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === 'error') setStatus('idle');
                  }}
                  placeholder="you@example.com"
                  aria-invalid={status === 'error'}
                  aria-describedby="newsletter-msg"
                  className="min-w-0 flex-1 rounded-xl border border-brand-deep/20 bg-white px-4 py-3 text-base text-brand-deep outline-none transition-colors placeholder:text-brand-deep/40 focus:border-brand-pink focus:ring-2 focus:ring-brand-pink/30"
                />
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="rounded-xl bg-brand-deep px-6 py-3 font-semibold text-white transition-all hover:bg-brand-purple active:scale-95 disabled:opacity-60"
                >
                  {status === 'loading' ? 'Joining…' : 'Subscribe'}
                </button>
              </div>
              <p id="newsletter-msg" role="alert" className="mt-2 min-h-5 text-sm text-red-600">
                {status === 'error' ? message : ''}
              </p>
            </>
          )}
        </form>
      </div>
    </section>
  );
}
