// src/components/admin/BannerForm.jsx
import { useState } from 'react';
import { bannerSchema } from '../../schemas/bannerSchema';
import { validateForm } from '../../utils/validateForm';
import { BANNER_EFFECTS, BANNER_THEMES, DEFAULT_THEME } from '../../utils/bannerThemes';
import BannerSlide from '../home/banner/BannerSlide';

const pad = (n) => String(n).padStart(2, '0');

// ISO instant -> value for <input type="datetime-local"> in the admin's own timezone.
function toLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const toInstant = (local) => (local ? new Date(local).toISOString() : null);
const orNull = (value) => (value.trim() === '' ? null : value.trim());

const inputClass = (hasError) =>
  `input ${hasError ? 'input-error' : ''}`;

function Field({ label, hint, error, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {hint && !error && <p className="text-xs text-ink-soft mt-1">{hint}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export default function BannerForm({ initialValue, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState({
    title: initialValue?.title || '',
    subtitle: initialValue?.subtitle || '',
    badgeText: initialValue?.badgeText || '',
    ctaText: initialValue?.ctaText || '',
    ctaLink: initialValue?.ctaLink || '',
    imageUrl: initialValue?.imageUrl || '',
    theme: initialValue?.theme || DEFAULT_THEME,
    effect: initialValue?.effect || 'CONFETTI',
    startsAt: toLocalInput(initialValue?.startsAt),
    endsAt: toLocalInput(initialValue?.endsAt),
    displayOrder: initialValue?.displayOrder ?? 0,
    active: initialValue?.active ?? true,
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  // Bumping this remounts the preview so the entrance animation plays again.
  const [replayKey, setReplayKey] = useState(0);

  const set = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
  };
  const handleChange = (e) => set(e.target.name, e.target.value);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const { success, errors } = validateForm(bannerSchema, form);
    if (!success) {
      setFieldErrors(errors);
      setError(Object.values(errors)[0]);
      return;
    }
    setFieldErrors({});

    try {
      await onSubmit({
        title: form.title.trim(),
        subtitle: orNull(form.subtitle),
        badgeText: orNull(form.badgeText),
        ctaText: orNull(form.ctaText),
        ctaLink: orNull(form.ctaLink),
        imageUrl: orNull(form.imageUrl),
        theme: form.theme,
        effect: form.effect,
        startsAt: toInstant(form.startsAt),
        endsAt: toInstant(form.endsAt),
        displayOrder: Number(form.displayOrder),
        active: form.active,
      });
    } catch (err) {
      const validationErrors = err.response?.data?.validationErrors;
      setError(
        validationErrors ? Object.values(validationErrors)[0] : err.response?.data?.message || 'Could not save banner.'
      );
    }
  };

  // What the preview draws: the form as it is right now.
  const previewBanner = {
    title: form.title || 'Your headline goes here',
    subtitle: form.subtitle,
    badgeText: form.badgeText,
    ctaText: form.ctaText,
    ctaLink: form.ctaLink || '/',
    imageUrl: form.imageUrl,
    theme: form.theme,
    effect: form.effect,
    // The preview shouldn't tick down or disappear while you're editing: show the timer only
    // when an end time is set and still in the future.
    endsAt: form.endsAt && new Date(form.endsAt) > new Date() ? new Date(form.endsAt).toISOString() : null,
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">Live preview</h2>
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            className="btn-link"
          >
            ↻ Replay animation
          </button>
        </div>
        <div className="relative h-[460px] overflow-hidden rounded-3xl shadow-lg ring-1 ring-black/5 md:h-[400px]">
          <BannerSlide key={replayKey} banner={previewBanner} preview />
        </div>
      </div>

      <div className="card p-6 space-y-5">
        {error && <div className="alert-error">{error}</div>}

        <Field label="Headline" error={fieldErrors.title}>
          <input name="title" value={form.title} onChange={handleChange} maxLength={80} className={inputClass(fieldErrors.title)} />
        </Field>

        <Field label="Subtitle (optional)" error={fieldErrors.subtitle}>
          <input name="subtitle" value={form.subtitle} onChange={handleChange} maxLength={200} className={inputClass(fieldErrors.subtitle)} />
        </Field>

        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Sticker text (optional)" hint='Short and punchy, e.g. "50% OFF" or "NEW"' error={fieldErrors.badgeText}>
            <input name="badgeText" value={form.badgeText} onChange={handleChange} maxLength={30} className={inputClass(fieldErrors.badgeText)} />
          </Field>
          <Field label="Image URL (optional)" hint="A transparent PNG looks best. Without one, a spinning starburst is shown." error={fieldErrors.imageUrl}>
            <input name="imageUrl" value={form.imageUrl} onChange={handleChange} placeholder="https://..." className={inputClass(fieldErrors.imageUrl)} />
          </Field>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Button text (optional)" error={fieldErrors.ctaText}>
            <input name="ctaText" value={form.ctaText} onChange={handleChange} maxLength={30} className={inputClass(fieldErrors.ctaText)} />
          </Field>
          <Field label="Button link" hint="e.g. /deals, /shop?onSale=true or https://..." error={fieldErrors.ctaLink}>
            <input name="ctaLink" value={form.ctaLink} onChange={handleChange} className={inputClass(fieldErrors.ctaLink)} />
          </Field>
        </div>

        <div>
          <p className="label">Color theme</p>
          <div className="flex flex-wrap gap-3">
            {Object.entries(BANNER_THEMES).map(([key, theme]) => (
              <button
                key={key}
                type="button"
                onClick={() => set('theme', key)}
                aria-pressed={form.theme === key}
                className={`h-12 w-24 rounded-xl text-xs font-semibold text-white shadow-sm transition-transform ${
                  form.theme === key ? 'ring-2 ring-offset-2 ring-brand-pink' : ''
                }`}
                style={{ backgroundImage: theme.gradient }}
              >
                {theme.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="label">Animation effect</p>
          <div className="flex flex-wrap gap-2">
            {BANNER_EFFECTS.map((fx) => (
              <button
                key={fx.value}
                type="button"
                onClick={() => set('effect', fx.value)}
                aria-pressed={form.effect === fx.value}
                title={fx.hint}
                className="chip"
              >
                {fx.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Starts (optional)" error={fieldErrors.startsAt}>
            <input type="datetime-local" name="startsAt" value={form.startsAt} onChange={handleChange} className={inputClass(fieldErrors.startsAt)} />
          </Field>
          <Field label="Ends (optional)" hint="Setting this adds a live countdown to the slide." error={fieldErrors.endsAt}>
            <input type="datetime-local" name="endsAt" value={form.endsAt} onChange={handleChange} className={inputClass(fieldErrors.endsAt)} />
          </Field>
          <Field label="Position" hint="Lower numbers show first." error={fieldErrors.displayOrder}>
            <input type="number" min="0" max="9999" step="1" name="displayOrder" value={form.displayOrder} onChange={handleChange} className={inputClass(fieldErrors.displayOrder)} />
          </Field>
        </div>

        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => set('active', e.target.checked)}
            className="h-4 w-4 accent-brand-pink"
          />
          Show on the home page (untick to save as a draft)
        </label>

        <div className="flex gap-3 pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="btn"
          >
            {submitting ? 'Saving...' : initialValue ? 'Update Banner' : 'Create Banner'}
          </button>
          <button type="button" onClick={onCancel} className="btn btn-secondary">
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}
