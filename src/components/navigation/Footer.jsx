import { useState } from 'react';
import { CheckCircle2, Headphones, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { STORAGE_KEYS } from '../../constants/storageKeys';
import { useSettings } from '../../hooks';
import { storageService } from '../../services/storageService';
import { isValidEmail } from '../../utils/validators';
import { NovaCartLogo } from '../common/NovaCartLogo';

export function Footer() {
  const { settings } = useSettings();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      toast.error('Please enter a valid email address.');
      return;
    }
    const existing = storageService.get(STORAGE_KEYS.NEWSLETTER, []);
    if (!existing.includes(email.toLowerCase())) {
      storageService.set(STORAGE_KEYS.NEWSLETTER, [...existing, email.toLowerCase()]);
    }
    toast.success('Subscribed to NovaCart demo newsletter!');
    setEmail('');
  };

  return (
    <footer className="nc-footer nc-no-print">
      <button
        type="button"
        className="nc-footer-backtop"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        Back to top ↑
      </button>

      {/* Trust Indicators Bar */}
      <div className="border-bottom border-secondary border-opacity-25 py-4">
        <div className="nc-container">
          <div className="row g-3 text-center text-md-start">
            <div className="col-6 col-lg-3 d-flex align-items-center gap-3">
              <ShieldCheck size={28} className="text-warning flex-shrink-0" />
              <div>
                <div className="text-white fw-bold small">Simulated Checkout</div>
                <div className="small text-secondary">Demo payment options only</div>
              </div>
            </div>
            <div className="col-6 col-lg-3 d-flex align-items-center gap-3">
              <RotateCcw size={28} className="text-warning flex-shrink-0" />
              <div>
                <div className="text-white fw-bold small">7-Day Return Policy</div>
                <div className="small text-secondary">Simulated easy return flow</div>
              </div>
            </div>
            <div className="col-6 col-lg-3 d-flex align-items-center gap-3">
              <Truck size={28} className="text-warning flex-shrink-0" />
              <div>
                <div className="text-white fw-bold small">Pan-India Delivery</div>
                <div className="small text-secondary">Free above ₹{settings.freeDeliveryThreshold}</div>
              </div>
            </div>
            <div className="col-6 col-lg-3 d-flex align-items-center gap-3">
              <Headphones size={28} className="text-warning flex-shrink-0" />
              <div>
                <div className="text-white fw-bold small">Help & Ticket Desk</div>
                <div className="small text-secondary">{settings.supportEmail}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Columns */}
      <div className="nc-container py-5">
        <div className="row g-4">
          <div className="col-lg-3">
            <NovaCartLogo variant="light" size="md" showTagline />
            <p className="small mt-3 mb-3 text-secondary">
              Enterprise-grade Indian e-commerce marketplace frontend showcase featuring 320+ illustrative products across 20 categories and an integrated Admin Dashboard.
            </p>
            <div className="small text-secondary">
              Support: <span className="text-light">{settings.supportPhone}</span>
            </div>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <h6>Shop Categories</h6>
            <ul className="nc-footer-links">
              <li><Link to="/category/smartphones">Smartphones</Link></li>
              <li><Link to="/category/laptops">Laptops</Link></li>
              <li><Link to="/category/electronics">Electronics</Link></li>
              <li><Link to="/category/mens-fashion">Men's Fashion</Link></li>
              <li><Link to="/category/womens-fashion">Women's Fashion</Link></li>
              <li><Link to="/category/home-kitchen">Home & Kitchen</Link></li>
            </ul>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <h6>My Account</h6>
            <ul className="nc-footer-links">
              <li><Link to="/account">Account Overview</Link></li>
              <li><Link to="/account/orders">My Orders</Link></li>
              <li><Link to="/wishlist">Wishlist</Link></li>
              <li><Link to="/cart">Shopping Cart</Link></li>
              <li><Link to="/track-order">Track Order</Link></li>
              <li><Link to="/account/support">Support Tickets</Link></li>
            </ul>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <h6>Customer Care</h6>
            <ul className="nc-footer-links">
              <li><Link to="/about">About NovaCart</Link></li>
              <li><Link to="/help">Help Center & FAQs</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><Link to="/shipping">Shipping Policy</Link></li>
              <li><Link to="/returns">Returns & Refunds</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms of Use</Link></li>
            </ul>
          </div>

          <div className="col-md-8 col-lg-3">
            <h6>Deals & Newsletter (Demo)</h6>
            <p className="small text-secondary mb-2">
              Receive simulated festival deal alerts and coupon updates directly in this demo store.
            </p>
            <form onSubmit={handleSubscribe} className="d-flex gap-2 mb-3">
              <input
                type="email"
                className="nc-input py-2"
                placeholder="Enter email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Newsletter email"
              />
              <button type="submit" className="nc-btn nc-btn-amber nc-btn-sm">
                Join
              </button>
            </form>
            <div className="small text-secondary mb-2">Simulated Payment Methods:</div>
            <div className="d-flex flex-wrap gap-2">
              {['UPI', 'RuPay / Visa', 'NetBanking', 'NovaPay', 'COD'].map((pm) => (
                <span
                  key={pm}
                  className="badge bg-dark border border-secondary text-light fw-semibold"
                >
                  <CheckCircle2 size={10} className="me-1 text-warning" />
                  {pm}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-top border-secondary border-opacity-25 py-3">
        <div className="nc-container d-flex flex-column flex-md-row align-items-center justify-content-between gap-2 small text-secondary">
          <div>
            © {new Date().getFullYear()} NovaCart Demo Marketplace. All catalog listings and payments are illustrative frontend demonstrations.
          </div>
          <div className="d-flex gap-3">
            <Link to="/admin/login" className="text-secondary">
              Admin Portal
            </Link>
            <Link to="/brands" className="text-secondary">
              All Brands
            </Link>
            <Link to="/products" className="text-secondary">
              Full Catalogue
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
