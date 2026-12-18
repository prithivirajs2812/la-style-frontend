// src/components/common/ErrorBoundary.jsx
// Catches render crashes so a bug shows a calm recovery screen instead of a blank page.
import { Component } from 'react';
import EmptyState from './EmptyState';

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error('Page crashed:', error);
  }

  // leaving the broken page (any navigation) clears the error
  componentDidUpdate(prev) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <EmptyState
        role="alert"
        art="alert"
        eyebrow="SOMETHING WENT WRONG"
        title="We hit a snag"
        text="This page didn't load properly. Your cart and account are safe. Try again, or head back home."
        as="h1"
        actions={[
          { label: 'Try again', onClick: () => window.location.reload() },
          { label: 'Back to Home', to: '/', secondary: true },
        ]}
      />
    );
  }
}
