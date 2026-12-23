import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth, useDocumentTitle } from '../../hooks';
import { ShopVerseLogo } from '../../components/common/NovaCartLogo';

export function AdminLoginPage() {
  useDocumentTitle('Admin Portal — ShopVerse');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/admin/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = login({ email, password, rememberMe: true, expectedRole: 'admin' });
    if (!res.ok) {
      setError(res.error || 'Invalid administrator credentials');
      return;
    }
    toast.success(`Signed in as ${res.user.name}`);
    navigate(from, { replace: true });
  };

  const fillDemoAdmin = () => {
    setEmail('admin@novacart.demo');
    setPassword('Admin@123');
    setError('');
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-dark py-5 px-3">
      <div className="nc-card p-4 p-md-5 w-100" style={{ maxWidth: 440 }}>
        <div className="text-center mb-4">
          <div className="mb-3 d-inline-block">
            <ShopVerseLogo variant="dark" size="md" />
          </div>
          <div className="d-inline-flex align-items-center gap-1 badge bg-primary-subtle text-primary mb-2">
            <ShieldCheck size={14} /> Admin Console
          </div>
          <h1 className="h4 fw-bold mb-1">Administrator Sign In</h1>
          <p className="text-secondary small mb-0">
            Access inventory, orders, analytics, and store settings
          </p>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          <div>
            <label className="form-label small fw-semibold" htmlFor="admin-email">
              Admin Email
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light">
                <Mail size={16} className="text-secondary" />
              </span>
              <input
                id="admin-email"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="form-label small fw-semibold" htmlFor="admin-password">
              Password
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light">
                <Lock size={16} className="text-secondary" />
              </span>
              <input
                id="admin-password"
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="d-flex justify-content-end">
            <button
              type="button"
              className="btn btn-link btn-sm p-0 text-decoration-none d-inline-flex align-items-center gap-1"
              onClick={fillDemoAdmin}
            >
              <Sparkles size={14} /> Fill Demo Admin
            </button>
          </div>

          <button type="submit" className="btn btn-primary fw-semibold py-2">
            Enter Admin Console
          </button>
        </form>

        <div className="text-center small mt-4">
          <Link to="/" className="text-secondary text-decoration-none">
            ← Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
