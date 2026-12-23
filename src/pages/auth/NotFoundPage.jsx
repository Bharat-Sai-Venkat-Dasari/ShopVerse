import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useDocumentTitle } from '../../hooks';

export function NotFoundPage() {
  useDocumentTitle('Page Not Found — ShopVerse');

  return (
    <div className="nc-container py-5 text-center">
      <div className="nc-card p-5 mx-auto" style={{ maxWidth: 520 }}>
        <div className="text-primary mb-3">
          <Compass size={48} />
        </div>
        <h1 className="display-6 fw-bold mb-2">404</h1>
        <h2 className="h5 fw-semibold mb-2">Page Not Found</h2>
        <p className="text-secondary mb-4">
          The page you are looking for might have been moved or no longer exists.
        </p>
        <div className="d-flex justify-content-center gap-2 flex-wrap">
          <Link to="/" className="btn btn-primary">
            Back to Home
          </Link>
          <Link to="/products" className="btn btn-outline-secondary">
            Browse Products
          </Link>
        </div>
      </div>
    </div>
  );
}
