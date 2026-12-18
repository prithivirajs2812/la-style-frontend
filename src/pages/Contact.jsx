// src/pages/Contact.jsx
import { useState } from 'react';
import { submitContactMessage } from '../api/contactApi';
import { contactSchema } from '../schemas/contactSchema';
import { validateForm } from '../utils/validateForm';
import PageHeading from '../components/common/PageHeading';
import useDocumentTitle from '../hooks/useDocumentTitle';

function ContactInner() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFieldErrors({ ...fieldErrors, [e.target.name]: undefined });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const { success, errors } = validateForm(contactSchema, form);
    if (!success) {
      setFieldErrors(errors);
      setError(Object.values(errors)[0]);
      return;
    }
    setFieldErrors({});

    setSubmitting(true);
    try {
      await submitContactMessage(form);
      setSubmitted(true);
    } catch (err) {
      const validationErrors = err.response?.data?.validationErrors;
      if (validationErrors) {
        setError(Object.values(validationErrors)[0]);
      } else {
        setError(err.response?.data?.message || 'Could not send your message. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-6 pb-16">
      <div aria-live="polite">
      {submitted ? (
        <div role="status" className="rounded-[var(--radius-card)] border border-green-200 bg-green-50 px-5 py-4 text-green-800">
          <p className="font-display text-xl font-medium">Message sent</p>
          <p className="mt-1 text-base">Thanks for reaching out! We'll respond to your message soon.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error && (
            <div role="alert" className="alert-error">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium text-ink">Your name</label>
            <input
              id="contact-name" autoComplete="name"
              name="name" placeholder="Your name" value={form.name}
              onChange={handleChange}
              className={`input ${fieldErrors.name ? 'input-error' : ''}`}
            />
            {fieldErrors.name && <p className="field-error">{fieldErrors.name}</p>}
          </div>

          <div>
            <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium text-ink">Your email</label>
            <input
              id="contact-email" autoComplete="email"
              name="email" type="email" placeholder="Your email" value={form.email}
              onChange={handleChange}
              className={`input ${fieldErrors.email ? 'input-error' : ''}`}
            />
            {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
          </div>

          <div>
            <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-ink">Your message</label>
            <textarea
              id="contact-message"
              name="message" placeholder="Your message" value={form.message}
              onChange={handleChange} rows={5} maxLength={2000}
              className={`input resize-none ${fieldErrors.message ? 'input-error' : ''}`}
            />
            {fieldErrors.message && <p className="field-error">{fieldErrors.message}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="pop-btn w-full text-center disabled:opacity-60 sm:w-auto"
          >
            {submitting ? 'Sending...' : 'Send message'}
          </button>
        </form>
      )}
      </div>
    </div>
  );
}

export default function Contact() {
  useDocumentTitle('Contact Us');
  return (
    <div className="page-pop">
      <PageHeading
        eyebrow="Get in touch"
        title="We'd love to"
        highlight="hear from you"
        subtitle="Have a question? Send us a message and we'll get back to you."
        width="max-w-xl"
      />
      <ContactInner />
    </div>
  );
}
