import { useState } from 'react';

/** Shows the first `limit` characters followed by "..."; the rest appears on "Read more". */
export default function ExpandableText({ text = '', limit = 140, className = '' }) {
  const [open, setOpen] = useState(false);
  // keep the seller's own line breaks and blank lines; long lines still wrap
  const clean = text.replace(/\r\n/g, '\n').trim();
  const pre = `${className} whitespace-pre-line`;

  if (clean.length <= limit) return <p className={pre}>{clean}</p>;

  // cut at the last full word so we don't chop mid-word
  const short = clean.slice(0, limit).replace(/\s+\S*$/, '').replace(/\s+$/, '');

  return (
    <p className={pre}>
      {open ? clean : `${short}...`}{' '}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="font-semibold text-brand-pink hover:underline"
      >
        {open ? 'Show less' : 'Read more'}
      </button>
    </p>
  );
}