import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth, useDocumentTitle } from '../../hooks';
import { ShopVerseLogo } from '../../components/common/NovaCartLogo';

export function LoginPage() {
  useDocumentTitle('Sign In — ShopVerse');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = login({ email, password, rememberMe, expectedRole: 'customer' });
    if (!res.ok) {
      setError(res.error || 'Invalid credentials');
      return;
    }
    toast.success(`Welcome back, ${res.user.name}!`);
    navigate(from, { replace: true });
  };

  const fillDemoCustomer = () => {
    setEmail('customer@novacart.demo');
    setPassword('Customer@123');
    setError('');
  };

  return (
    <div className="nc-container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="nc-card p-4 p-md-5">
            <div className="text-center mb-4">
              <div className="mb-3 d-inline-block">
                <ShopVerseLogo variant="dark" size="md" />
              </div>
              <h1 className="h4 fw-bold mb-1">Welcome Back</h1>
              <p className="text-secondary small mb-0">
                Sign in to manage orders, wishlist, and faster checkout
              </p>
            </div>

            {error && (
              <div className="alert alert-danger py-2 small" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small fw-semibold" htmlFor="login-email">
                  Email Address
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-light">
                    <Mail size={16} className="text-secondary" />
                  </span>
                  <input
                    id="login-email"
                    type="email"
                    className="form-control"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="form-label small fw-semibold" htmlFor="login-password">
                  Password
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-light">
                    <Lock size={16} className="text-secondary" />
                  </span>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-control"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="d-flex align-items-center justify-content-between">
                <div className="form-check">
                  <input
                    id="remember-me"
                    type="checkbox"
                    className="form-check-input"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <label className="form-check-label small" htmlFor="remember-me">
                    Keep me signed in
                  </label>
                </div>
                <button
                  type="button"
                  className="btn btn-link btn-sm p-0 text-decoration-none d-inline-flex align-items-center gap-1"
                  onClick={fillDemoCustomer}
                >
                  <Sparkles size={14} /> Use Demo Account
                </button>
              </div>

              <button type="submit" className="btn btn-primary fw-semibold py-2">
                Sign In
              </button>
            </form>

            <hr className="my-4" />

            <div className="text-center small d-flex flex-column gap-2">
              <div>
                New to ShopVerse?{' '}
                <Link to="/register" className="fw-semibold text-decoration-none">
                  Create an account
                </Link>
              </div>
              <div>
                <Link to="/admin/login" className="text-secondary text-decoration-none">
                  Sign in as Administrator →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
