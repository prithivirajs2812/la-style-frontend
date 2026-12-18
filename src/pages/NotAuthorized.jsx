// src/pages/NotAuthorized.jsx
import EmptyState from '../components/common/EmptyState';

export default function NotAuthorized() {
  return (
    <div className="page-pop">
      <EmptyState
        as="h1"
        art="lock"
        eyebrow="ACCESS DENIED"
        title="This area is private"
        text="Your account doesn't have permission to view this page."
        actions={[{ label: 'Back to Home', to: '/' }]}
      />
    </div>
  );
}
