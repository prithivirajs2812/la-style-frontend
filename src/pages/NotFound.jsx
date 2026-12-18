// src/pages/NotFound.jsx
import EmptyState from '../components/common/EmptyState';

export default function NotFound() {
  return (
    <EmptyState
      as="h1"
      art="compass"
      eyebrow="ERROR 404"
      title="This page isn't in our collection"
      text="The link may be broken or the page may have moved. Let's get you back to something stylish."
      actions={[
        { label: 'Back to Home', to: '/' },
        { label: 'Browse the shop', to: '/shop', secondary: true },
      ]}
    />
  );
}
