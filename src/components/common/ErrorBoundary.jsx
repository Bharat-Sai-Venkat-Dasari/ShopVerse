import React from 'react';
import { AlertOctagon, RotateCcw } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container py-5">
          <div className="nc-card p-5 text-center mx-auto" style={{ maxWidth: 540 }}>
            <div className="nc-empty-icon mx-auto mb-3" style={{ backgroundColor: '#FEE2E2', color: '#DC2626' }}>
              <AlertOctagon size={28} />
            </div>
            <h3 className="h4 mb-2">Something went wrong</h3>
            <p className="text-secondary mb-4">
              An unexpected display error occurred. You can reload the page or return to the homepage.
            </p>
            <div className="d-flex justify-content-center gap-2 flex-wrap">
              <button
                type="button"
                className="nc-btn nc-btn-primary"
                onClick={() => window.location.reload()}
              >
                <RotateCcw size={16} /> Reload Page
              </button>
              <a href="/" className="nc-btn nc-btn-outline">
                Go to Home
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
