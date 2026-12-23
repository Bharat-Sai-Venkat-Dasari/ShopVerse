import { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  Boxes,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderTree,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  RefreshCcw,
  RotateCcw,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { NovaCartLogo } from '../components/common/NovaCartLogo';
import { useAuth, useNotifications } from '../hooks';

const NAV_GROUPS = [
  {
    group: 'Overview',
    items: [
      { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
      { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
    ],
  },
  {
    group: 'Catalog & Stock',
    items: [
      { label: 'Products', to: '/admin/products', icon: ShoppingBag },
      { label: 'Categories', to: '/admin/categories', icon: FolderTree },
      { label: 'Subcategories', to: '/admin/subcategories', icon: Layers },
      { label: 'Brands', to: '/admin/brands', icon: Award },
      { label: 'Sellers', to: '/admin/sellers', icon: Store },
      { label: 'Inventory', to: '/admin/inventory', icon: Boxes },
    ],
  },
  {
    group: 'Orders & Service',
    items: [
      { label: 'Orders', to: '/admin/orders', icon: Package },
      { label: 'Returns', to: '/admin/returns', icon: RotateCcw },
      { label: 'Refunds', to: '/admin/refunds', icon: RefreshCcw },
      { label: 'Customers', to: '/admin/customers', icon: Users },
      { label: 'Reviews', to: '/admin/reviews', icon: MessageSquare },
      { label: 'Support Tickets', to: '/admin/support', icon: LifeBuoy },
    ],
  },
  {
    group: 'Growth & System',
    items: [
      { label: 'Coupons', to: '/admin/coupons', icon: Tag },
      { label: 'Promotions', to: '/admin/promotions', icon: Sparkles },
      { label: 'Banners', to: '/admin/banners', icon: ImageIcon },
      { label: 'Notifications', to: '/admin/notifications', icon: Bell },
      { label: 'Settings', to: '/admin/settings', icon: Settings },
    ],
  },
];

export function AdminLayout() {
  const { currentUser, logout } = useAuth();
  const { getForAudience, markAsRead } = useNotifications();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [adminSearch, setAdminSearch] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  const adminNotifications = useMemo(() => getForAudience('admin'), [getForAudience]);
  const unreadCount = adminNotifications.filter((n) => !n.read).length;

  const currentBreadcrumb = useMemo(() => {
    const seg = pathname.replace('/admin/', '').split('/').filter(Boolean);
    return seg.map((s) => s.replace(/-/g, ' ')).join(' / ') || 'Dashboard';
  }, [pathname]);

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    const q = adminSearch.trim();
    if (!q) return;
    if (q.toUpperCase().startsWith('NC26')) {
      navigate(`/admin/orders?q=${encodeURIComponent(q)}`);
    } else {
      navigate(`/admin/products?q=${encodeURIComponent(q)}`);
    }
    setAdminSearch('');
  };

  return (
    <div className="nc-admin-shell">
      {mobileOpen && (
        <div
          className="position-fixed inset-0 bg-dark bg-opacity-50 d-lg-none"
          style={{ zIndex: 190 }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`nc-admin-sidebar ${collapsed ? 'is-collapsed' : ''} ${
          mobileOpen ? 'is-mobile-open' : ''
        }`}
      >
        <div className="nc-admin-sidebar-header">
          {!collapsed ? (
            <Link to="/admin/dashboard" className="text-decoration-none">
              <NovaCartLogo variant="light" size="sm" />
            </Link>
          ) : (
            <span className="fw-bold text-warning mx-auto">NC</span>
          )}
          <button
            type="button"
            className="btn btn-link text-light p-1 d-none d-lg-inline-flex"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
          <button
            type="button"
            className="btn btn-link text-light p-1 d-lg-none"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="nc-admin-nav" aria-label="Admin Navigation">
          {NAV_GROUPS.map((grp) => (
            <div key={grp.group}>
              {!collapsed && <div className="nc-admin-nav-group">{grp.group}</div>}
              {grp.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) => `nc-admin-nav-link ${isActive ? 'is-active' : ''}`}
                    title={item.label}
                  >
                    <Icon size={16} className="flex-shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          ))}

          <div className="mt-auto pt-3 border-top border-secondary border-opacity-25">
            <Link to="/" className="nc-admin-nav-link">
              <ExternalLink size={16} className="flex-shrink-0" />
              {!collapsed && <span>View Storefront</span>}
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/admin/login');
              }}
              className="nc-admin-nav-link w-100 border-0 bg-transparent text-danger"
            >
              <LogOut size={16} className="flex-shrink-0" />
              {!collapsed && <span>Logout</span>}
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="nc-admin-main">
        <header className="nc-admin-topbar">
          <div className="d-flex align-items-center gap-3 min-w-0">
            <button
              type="button"
              className="nc-btn nc-btn-ghost p-2 d-lg-none"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu size={20} />
            </button>
            <div className="text-capitalize fw-bold text-dark small text-truncate">
              Admin / {currentBreadcrumb}
            </div>
          </div>

          <form
            onSubmit={handleGlobalSearch}
            className="d-none d-md-flex align-items-center bg-light border rounded px-2"
            style={{ width: 300 }}
          >
            <Search size={15} className="text-secondary" />
            <input
              type="search"
              className="form-control form-control-sm border-0 bg-transparent shadow-none"
              placeholder="Search products or order ID (NC26...)"
              value={adminSearch}
              onChange={(e) => setAdminSearch(e.target.value)}
              aria-label="Global admin search"
            />
          </form>

          <div className="d-flex align-items-center gap-2">
            <div className="position-relative">
              <button
                type="button"
                className="nc-btn nc-btn-outline nc-btn-sm position-relative"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Admin notifications"
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span className="badge rounded-pill bg-danger ms-1">{unreadCount}</span>
                )}
              </button>

              {notifOpen && (
                <div
                  className="nc-card shadow-lg position-absolute end-0 mt-2 p-2"
                  style={{ width: 320, zIndex: 'var(--nc-z-dropdown)' }}
                >
                  <div className="d-flex justify-content-between align-items-center px-2 py-1 border-bottom mb-1">
                    <span className="fw-bold small">Admin Alerts</span>
                    <Link
                      to="/admin/notifications"
                      className="small"
                      onClick={() => setNotifOpen(false)}
                    >
                      View All
                    </Link>
                  </div>
                  {adminNotifications.slice(0, 5).map((n) => (
                    <Link
                      key={n.id}
                      to={n.link || '/admin/notifications'}
                      onClick={() => {
                        markAsRead(n.id);
                        setNotifOpen(false);
                      }}
                      className={`d-block p-2 rounded text-decoration-none mb-1 ${
                        n.read ? 'text-secondary' : 'bg-light text-dark fw-semibold'
                      }`}
                    >
                      <div className="small">{n.title}</div>
                      <div className="text-secondary" style={{ fontSize: '11px' }}>
                        {n.message}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="d-none d-sm-flex align-items-center gap-2 border-start ps-3">
              <div
                className="rounded-circle bg-dark text-white small fw-bold d-flex align-items-center justify-content-center"
                style={{ width: 32, height: 32 }}
              >
                {currentUser?.name?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="lh-1">
                <div className="small fw-bold">{currentUser?.name || 'Admin'}</div>
                <div className="text-secondary" style={{ fontSize: '10px' }}>
                  Administrator
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="nc-admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
