import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useDocumentTitle } from '../../hooks';

export function UnauthorizedPage() {
  useDocumentTitle('Access Denied — ShopVerse');

  return (
    <div className="nc-container py-5 text-center">
      <div className="nc-card p-5 mx-auto" style={{ maxWidth: 520 }}>
        <div className="text-danger mb-3">
          <ShieldAlert size={48} />
        </div>
        <h1 className="h3 fw-bold mb-2">Access Restricted</h1>
        <p className="text-secondary mb-4">
          You do not have permission to view this page with your current account role.
        </p>
        <div className="d-flex justify-content-center gap-2 flex-wrap">
          <Link to="/" className="btn btn-primary">
            Go to Home
          </Link>
          <Link to="/login" className="btn btn-outline-secondary">
            Switch Account
          </Link>
        </div>
      </div>
    </div>
  );
}
