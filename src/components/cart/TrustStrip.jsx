// src/components/cart/TrustStrip.jsx
const ITEMS = [
  { icon: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4', title: 'Secure checkout', text: 'Your payment details are protected.' },
  { icon: 'M3 12a9 9 0 109-9M3 4v5h5', title: '7-day easy returns', text: 'Changed your mind? Send it back.' },
  { icon: 'M4 13v-1a8 8 0 0116 0v1M4 13h3v5H5a1 1 0 01-1-1zM20 13h-3v5h2a1 1 0 001-1z', title: 'Friendly support', text: 'Questions? We reply quickly.' },
];

export default function TrustStrip() {
  return (
    <ul className="mt-4 grid gap-3 sm:grid-cols-3">
      {ITEMS.map((i) => (
        <li key={i.title} className="pop-card flex items-center gap-3 px-4 py-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-purple/10 text-brand-purple">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={i.icon} />
            </svg>
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-brand-deep">{i.title}</span>
            <span className="block text-xs text-gray-500">{i.text}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
