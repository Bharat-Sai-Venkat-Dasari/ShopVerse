import {
  Bell,
  Bookmark,
  Heart,
  LifeBuoy,
  LogOut,
  MapPin,
  MessageSquare,
  Package,
  Settings,
  Tag,
  User,
} from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth, useNotifications } from '../hooks';

const ACCOUNT_LINKS = [
  { label: 'Overview', to: '/account', end: true, icon: User },
  { label: 'My Profile', to: '/account/profile', icon: User },
  { label: 'My Orders', to: '/account/orders', icon: Package },
  { label: 'Saved Addresses', to: '/account/addresses', icon: MapPin },
  { label: 'Wishlist', to: '/wishlist', icon: Heart },
  { label: 'Saved for Later', to: '/cart#saved', icon: Bookmark },
  { label: 'My Reviews', to: '/account/reviews', icon: MessageSquare },
  { label: 'Notifications', to: '/account/notifications', icon: Bell },
  { label: 'Available Coupons', to: '/account/coupons', icon: Tag },
  { label: 'Help & Support', to: '/account/support', icon: LifeBuoy },
  { label: 'Account Settings', to: '/account/settings', icon: Settings },
];

export function AccountLayout() {
  const { currentUser, logout } = useAuth();
  const { getForAudience } = useNotifications();
  const navigate = useNavigate();

  const unreadCount = currentUser
    ? getForAudience('customer', currentUser.id).filter((n) => !n.read).length
    : 0;

  return (
    <div className="nc-container py-4">
      <div className="row g-4">
        <aside className="col-lg-3">
          <div className="nc-card p-3">
            <div className="d-flex align-items-center gap-3 pb-3 mb-3 border-bottom">
              <div
                className="rounded-circle bg-primary text-white fw-bold d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: 44, height: 44 }}
              >
                {currentUser?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="min-w-0">
                <div className="fw-bold text-truncate">{currentUser?.name}</div>
                <div className="text-secondary small text-truncate">{currentUser?.email}</div>
              </div>
            </div>

            <nav className="d-flex flex-row flex-lg-column gap-1 overflow-x-auto pb-2 pb-lg-0" aria-label="Account navigation">
              {ACCOUNT_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `d-flex align-items-center justify-content-between gap-2 px-3 py-2 rounded text-decoration-none small fw-semibold flex-shrink-0 ${
                        isActive ? 'bg-primary text-white' : 'text-dark'
                      }`
                    }
                  >
                    <span className="d-flex align-items-center gap-2">
                      <Icon size={15} />
                      <span>{item.label}</span>
                    </span>
                    {item.to === '/account/notifications' && unreadCount > 0 && (
                      <span className="badge rounded-pill bg-warning text-dark">{unreadCount}</span>
                    )}
                  </NavLink>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="nc-btn nc-btn-ghost nc-btn-sm justify-content-start text-danger mt-lg-2"
              >
                <LogOut size={15} /> Logout
              </button>
            </nav>
          </div>
        </aside>

        <section className="col-lg-9 min-w-0">
          <Outlet />
        </section>
      </div>
    </div>
  );
}
