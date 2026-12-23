import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, Phone, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth, useDocumentTitle } from '../../hooks';
import { ShopVerseLogo } from '../../components/common/NovaCartLogo';

export function RegisterPage() {
  useDocumentTitle('Create Account — ShopVerse');
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };


const handleSubmit = (e) => {
  e.preventDefault();
  setError('');

  if (form.password !== form.confirmPassword) {
    setError('Passwords do not match.');
    return;
  }

  const res = register({
    name: form.name.trim(),
    email: form.email.trim(),
    mobile: form.phone.trim(),
    password: form.password,
  });

  if (!res.ok) {
    setError(res.error || 'Registration failed.');
    return;
  }

  toast.success('Account created! Welcome to ShopVerse.');
  navigate('/account', { replace: true });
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
              <h1 className="h4 fw-bold mb-1">Create Your Account</h1>
              <p className="text-secondary small mb-0">
                Join ShopVerse for exclusive deals and fast order tracking
              </p>
            </div>

            {error && (
              <div className="alert alert-danger py-2 small" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small fw-semibold" htmlFor="reg-name">
                  Full Name
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-light">
                    <User size={16} className="text-secondary" />
                  </span>
                  <input
                    id="reg-name"
                    type="text"
                    className="form-control"
                    placeholder="e.g. Aarav Sharma"
                    value={form.name}
                    onChange={handleChange('name')}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="form-label small fw-semibold" htmlFor="reg-email">
                  Email Address
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-light">
                    <Mail size={16} className="text-secondary" />
                  </span>
                  <input
                    id="reg-email"
                    type="email"
                    className="form-control"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange('email')}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="form-label small fw-semibold" htmlFor="reg-phone">
                  Mobile Number
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-light">
                    <Phone size={16} className="text-secondary" />
                  </span>
                  <input
                    id="reg-phone"
                    type="tel"
                    className="form-control"
                    placeholder="10-digit mobile number"
                    value={form.phone}
                    maxLength={10}
                    inputMode="numeric"
                    autoComplete="tel-national"
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                      }))
                    }
                    required
                  />
                </div>
              </div>

              <div>
                <label className="form-label small fw-semibold" htmlFor="reg-password">
                  Password
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-light">
                    <Lock size={16} className="text-secondary" />
                  </span>
                  <input
                    id="reg-password"
                    type="password"
                    className="form-control"
                    placeholder="Minimum 6 characters"
                    value={form.password}
                    onChange={handleChange('password')}
                    minLength={6}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="form-label small fw-semibold" htmlFor="reg-confirm">
                  Confirm Password
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-light">
                    <Lock size={16} className="text-secondary" />
                  </span>
                  <input
                    id="reg-confirm"
                    type="password"
                    className="form-control"
                    placeholder="Re-enter password"
                    value={form.confirmPassword}
                    onChange={handleChange('confirmPassword')}
                    minLength={6}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary fw-semibold py-2 mt-1">
                Create Account
              </button>
            </form>

            <div className="text-center small mt-4">
              Already have an account?{' '}
              <Link to="/login" className="fw-semibold text-decoration-none">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
