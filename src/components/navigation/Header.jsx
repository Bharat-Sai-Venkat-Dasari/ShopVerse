import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Clock,
  Heart,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  Search,
  ShoppingCart,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import {
  useAuth,
  useCart,
  useCategories,
  useDebouncedValue,
  useNotifications,
  useProducts,
  useSettings,
  useUI,
  useWishlist,
} from '../../hooks';
import { searchService } from '../../services/searchService';
import { formatINR } from '../../utils/format';
import { NovaCartLogo } from '../common/NovaCartLogo';
import { SafeImage } from '../common/SafeImage';

export function Header() {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const { currentUser, isAdmin, logout } = useAuth();
  const { activeCategories, subcategories, brands, categoriesById, subcategoriesById, brandsById } =
    useCategories();
  const { activeProducts } = useProducts();
  const { totalCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { getForAudience, markAsRead } = useNotifications();
  const {
    deliveryLocation,
    openLocationModal,
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
  } = useUI();

  const [query, setQuery] = useState('');
  const [searchCat, setSearchCat] = useState('all');
  const [searchFocused, setSearchFocused] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [megaOpen, setMegaOpen] = useState(false);
  const [activeMegaCatId, setActiveMegaCatId] = useState(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const searchRef = useRef(null);
  const accountRef = useRef(null);
  const notifRef = useRef(null);
  const debouncedQuery = useDebouncedValue(query, 180);

  const customerNotifications = useMemo(
    () => (currentUser ? getForAudience('customer', currentUser.id) : []),
    [currentUser, getForAudience]
  );
  const unreadNotifCount = customerNotifications.filter((n) => !n.read).length;

  const suggestions = useMemo(() => {
    if (!debouncedQuery.trim()) return [];
    return searchService.getAutocompleteSuggestions(
      activeProducts,
      debouncedQuery,
      { brandsById, categoriesById, subcategoriesById, categoryFilter: searchCat },
      6
    );
  }, [activeProducts, brandsById, categoriesById, debouncedQuery, searchCat, subcategoriesById]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const submitSearch = (text) => {
    const clean = String(text ?? query).trim();
    if (!clean) return;
    addRecentSearch(clean);
    setSearchFocused(false);
    const params = new URLSearchParams();
    params.set('q', clean);
    if (searchCat !== 'all') params.set('category', searchCat);
    navigate(`/search?${params.toString()}`);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex((prev) => Math.min(suggestions.length - 1, prev + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex((prev) => Math.max(-1, prev - 1));
    } else if (e.key === 'Escape') {
      setSearchFocused(false);
    } else if (e.key === 'Enter' && focusedIndex >= 0 && suggestions[focusedIndex]) {
      e.preventDefault();
      setSearchFocused(false);
      navigate(`/product/${suggestions[focusedIndex].slug}`);
    }
  };

  const currentMegaCat =
    activeCategories.find((c) => c.id === activeMegaCatId) || activeCategories[0] || null;

  const quickNavLinks = [
    { label: 'Mobiles', to: '/category/smartphones' },
    { label: 'Laptops', to: '/category/laptops' },
    { label: 'Electronics', to: '/category/electronics' },
    { label: 'Fashion', to: '/category/mens-fashion' },
    { label: 'Appliances', to: '/category/home-appliances' },
    { label: 'Home & Kitchen', to: '/category/home-kitchen' },
    { label: 'Beauty', to: '/category/beauty-personal-care' },
    { label: 'Grocery', to: '/category/grocery' },
    { label: 'Sports', to: '/category/sports-fitness' },
    { label: "Today's Deals", to: '/deals' },
    { label: 'Flash Sale', to: '/flash-sale' },
    { label: 'New Arrivals', to: '/new-arrivals' },
  ];

  return (
    <>
      <a href="#main-content" className="nc-skip-link">
        Skip to main content
      </a>

      {/* Top Utility Bar */}
      <div className="nc-utility-bar d-none d-md-block">
        <div className="nc-container nc-utility-inner">
          <div className="nc-line-clamp-1">
            {settings.announcementBar || 'Mega Shopping Festival · Free Delivery ₹499+'}
          </div>
          <div className="nc-utility-links flex-shrink-0">
            <Link to="/track-order">
              <Package size={13} /> Track Order
            </Link>
            <Link to="/help">
              <HelpCircle size={13} /> Customer Support
            </Link>
            {isAdmin && (
              <Link to="/admin/dashboard" className="text-warning fw-semibold">
                <LayoutDashboard size={13} /> Admin Panel
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Navy Header */}
      <header className="nc-main-header">
        <div className="nc-container">
          <div className="nc-header-row flex-wrap flex-lg-nowrap">
            <Link to="/" className="nc-logo-link" aria-label="NovaCart Home">
              <NovaCartLogo variant="light" size="md" />
            </Link>

            <button
              type="button"
              className="nc-location-btn d-none d-xl-flex"
              onClick={openLocationModal}
            >
              <MapPin size={17} className="text-warning flex-shrink-0" />
              <div className="lh-sm">
                <div style={{ fontSize: '10px', color: '#94A3B8' }}>Deliver to</div>
                <div style={{ fontSize: '12px', fontWeight: 700 }}>
                  {deliveryLocation.city} {deliveryLocation.pinCode}
                </div>
              </div>
            </button>

            {/* Dominant Search Bar */}
            <div className="nc-search-wrapper order-3 order-lg-0 w-100" ref={searchRef}>
              <form
                className="nc-search-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  submitSearch();
                }}
              >
                <select
                  className="nc-search-cat-select d-none d-sm-block"
                  value={searchCat}
                  onChange={(e) => setSearchCat(e.target.value)}
                  aria-label="Search category"
                >
                  <option value="all">All Categories</option>
                  {activeCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <input
                  type="search"
                  className="nc-search-input"
                  placeholder="Search smartphones, laptops, shoes, kitchen essentials..."
                  value={query}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setFocusedIndex(-1);
                    setSearchFocused(true);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  aria-label="Search NovaCart products"
                />
                {query && (
                  <button
                    type="button"
                    className="btn btn-link text-secondary px-2"
                    onClick={() => setQuery('')}
                    aria-label="Clear search text"
                  >
                    <X size={16} />
                  </button>
                )}
                <button type="submit" className="nc-search-submit" aria-label="Submit search">
                  <Search size={18} />
                </button>
              </form>

              {searchFocused && (
                <div className="nc-search-dropdown" role="listbox">
                  {query.trim() ? (
                    suggestions.length > 0 ? (
                      <>
                        {suggestions.map((prod, idx) => (
                          <Link
                            key={prod.id}
                            to={`/product/${prod.slug}`}
                            className={`nc-search-suggestion-item ${idx === focusedIndex ? 'is-focused' : ''}`}
                            onClick={() => {
                              addRecentSearch(prod.name);
                              setSearchFocused(false);
                            }}
                          >
                            <SafeImage
                              src={prod.thumbnail}
                              alt=""
                              style={{ width: 40, height: 40, objectFit: 'contain' }}
                            />
                            <div className="flex-grow-1 min-w-0">
                              <div className="fw-semibold small text-truncate">{prod.name}</div>
                              <div className="text-secondary" style={{ fontSize: '11px' }}>
                                {brandsById[prod.brandId]?.name} · {categoriesById[prod.categoryId]?.name}
                              </div>
                            </div>
                            <span className="fw-bold small text-dark">{formatINR(prod.price)}</span>
                          </Link>
                        ))}
                        <button
                          type="button"
                          className="w-100 text-start btn btn-link text-primary fw-semibold px-3 py-2 text-decoration-none small"
                          onClick={() => submitSearch()}
                        >
                          View all results for “{query}” →
                        </button>
                      </>
                    ) : (
                      <div className="p-3 small text-secondary">
                        No instant match for “{query}”. Press Enter to search with typo tolerance.
                      </div>
                    )
                  ) : (
                    <div className="p-3">
                      {recentSearches.length > 0 && (
                        <div className="mb-3">
                          <div className="d-flex align-items-center justify-content-between mb-2">
                            <span className="small fw-bold text-secondary">Recent Searches</span>
                            <button
                              type="button"
                              className="btn btn-link p-0 text-danger small text-decoration-none d-inline-flex align-items-center gap-1"
                              onClick={clearRecentSearches}
                            >
                              <Trash2 size={12} /> Clear
                            </button>
                          </div>
                          <div className="d-flex flex-wrap gap-2">
                            {recentSearches.map((term) => (
                              <button
                                key={term}
                                type="button"
                                className="nc-btn nc-btn-outline nc-btn-sm"
                                onClick={() => {
                                  setQuery(term);
                                  submitSearch(term);
                                }}
                              >
                                <Clock size={12} /> {term}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="small fw-bold text-secondary mb-2">Popular on NovaCart</div>
                      <div className="d-flex flex-wrap gap-2">
                        {searchService.getPopularSearches().map((term) => (
                          <button
                            key={term}
                            type="button"
                            className="nc-btn nc-btn-ghost nc-btn-sm border"
                            onClick={() => {
                              setQuery(term);
                              submitSearch(term);
                            }}
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Header Actions */}
            <div className="nc-header-actions ms-auto">
              {/* Notifications */}
              {currentUser && (
                <div className="position-relative d-none d-md-block" ref={notifRef}>
                  <button
                    type="button"
                    className="nc-header-action-btn"
                    onClick={() => setNotifOpen((o) => !o)}
                    aria-label="Notifications"
                  >
                    <Bell size={19} />
                    {unreadNotifCount > 0 && <span className="nc-count-pill">{unreadNotifCount}</span>}
                  </button>
                  {notifOpen && (
                    <div
                      className="nc-card shadow-lg position-absolute end-0 mt-2 p-2"
                      style={{ width: 320, zIndex: 'var(--nc-z-dropdown)', color: 'var(--nc-text-primary)' }}
                    >
                      <div className="d-flex justify-content-between align-items-center px-2 py-1 border-bottom mb-1">
                        <span className="fw-bold small">Notifications</span>
                        <Link
                          to="/account/notifications"
                          className="small"
                          onClick={() => setNotifOpen(false)}
                        >
                          View All
                        </Link>
                      </div>
                      {customerNotifications.length === 0 ? (
                        <div className="p-3 text-center text-secondary small">No notifications yet.</div>
                      ) : (
                        customerNotifications.slice(0, 4).map((n) => (
                          <Link
                            key={n.id}
                            to={n.link || '/account/notifications'}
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
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Account Dropdown */}
              <div className="position-relative" ref={accountRef}>
                <button
                  type="button"
                  className="nc-header-action-btn"
                  onClick={() => setAccountOpen((o) => !o)}
                  aria-expanded={accountOpen}
                >
                  <User size={19} />
                  <span className="d-none d-sm-inline text-start lh-sm">
                    <span className="d-block" style={{ fontSize: '10px', color: '#94A3B8' }}>
                      {currentUser ? 'Hello,' : 'Sign in'}
                    </span>
                    <span className="d-block" style={{ fontSize: '12px' }}>
                      {currentUser ? currentUser.name.split(' ')[0] : 'Account'}
                    </span>
                  </span>
                  <ChevronDown size={14} className="d-none d-sm-inline" />
                </button>

                {accountOpen && (
                  <div
                    className="nc-card shadow-lg position-absolute end-0 mt-2 p-2"
                    style={{ width: 240, zIndex: 'var(--nc-z-dropdown)', color: 'var(--nc-text-primary)' }}
                  >
                    {!currentUser ? (
                      <div className="p-2">
                        <Link
                          to="/login"
                          className="nc-btn nc-btn-amber w-100 mb-2"
                          onClick={() => setAccountOpen(false)}
                        >
                          Customer Sign In
                        </Link>
                        <Link
                          to="/register"
                          className="nc-btn nc-btn-outline nc-btn-sm w-100 mb-2"
                          onClick={() => setAccountOpen(false)}
                        >
                          Create New Account
                        </Link>
                        <hr className="my-2" />
                        <Link
                          to="/admin/login"
                          className="d-flex align-items-center gap-2 p-2 rounded text-decoration-none text-dark small fw-semibold"
                          onClick={() => setAccountOpen(false)}
                        >
                          <LayoutDashboard size={15} /> Admin Dashboard Login
                        </Link>
                      </div>
                    ) : (
                      <div className="d-flex flex-column gap-1">
                        <div className="px-2 py-1 border-bottom mb-1">
                          <div className="fw-bold small">{currentUser.name}</div>
                          <div className="text-secondary" style={{ fontSize: '11px' }}>
                            {currentUser.email}
                          </div>
                        </div>
                        {isAdmin ? (
                          <Link
                            to="/admin/dashboard"
                            className="nc-btn nc-btn-primary nc-btn-sm justify-content-start"
                            onClick={() => setAccountOpen(false)}
                          >
                            <LayoutDashboard size={14} /> Open Admin Dashboard
                          </Link>
                        ) : (
                          <>
                            <Link
                              to="/account"
                              className="nc-btn nc-btn-ghost nc-btn-sm justify-content-start text-dark"
                              onClick={() => setAccountOpen(false)}
                            >
                              My Account Dashboard
                            </Link>
                            <Link
                              to="/account/orders"
                              className="nc-btn nc-btn-ghost nc-btn-sm justify-content-start text-dark"
                              onClick={() => setAccountOpen(false)}
                            >
                              My Orders
                            </Link>
                            <Link
                              to="/account/addresses"
                              className="nc-btn nc-btn-ghost nc-btn-sm justify-content-start text-dark"
                              onClick={() => setAccountOpen(false)}
                            >
                              Saved Addresses
                            </Link>
                            <Link
                              to="/account/coupons"
                              className="nc-btn nc-btn-ghost nc-btn-sm justify-content-start text-dark"
                              onClick={() => setAccountOpen(false)}
                            >
                              Available Coupons
                            </Link>
                          </>
                        )}
                        <button
                          type="button"
                          className="nc-btn nc-btn-ghost nc-btn-sm justify-content-start text-danger"
                          onClick={() => {
                            logout();
                            setAccountOpen(false);
                            navigate('/');
                          }}
                        >
                          <LogOut size={14} /> Sign Out
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <Link to="/account/orders" className="nc-header-action-btn d-none d-xl-inline-flex">
                <Package size={18} />
                <span>Orders</span>
              </Link>

              <Link to="/wishlist" className="nc-header-action-btn" aria-label="Wishlist">
                <Heart size={19} />
                <span className="d-none d-md-inline">Wishlist</span>
                {wishlistCount > 0 && <span className="nc-count-pill">{wishlistCount}</span>}
              </Link>

              <Link to="/cart" className="nc-header-action-btn" aria-label="Shopping Cart">
                <ShoppingCart size={20} />
                <span className="d-none d-md-inline">Cart</span>
                {totalCount > 0 && <span className="nc-count-pill">{totalCount}</span>}
              </Link>
            </div>
          </div>
        </div>

        {/* Secondary Navigation Bar + Mega Menu */}
        <nav
          className="nc-subnav"
          aria-label="Category Navigation"
          onMouseLeave={() => setMegaOpen(false)}
        >
          <div className="nc-container">
            <ul className="nc-subnav-list">
              <li>
                <button
                  type="button"
                  className={`nc-subnav-link fw-bold ${megaOpen ? 'is-active' : ''}`}
                  onClick={() => setMegaOpen((o) => !o)}
                  onMouseEnter={() => setMegaOpen(true)}
                  aria-expanded={megaOpen}
                >
                  <Menu size={16} /> All Categories
                </button>
              </li>
              {quickNavLinks.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="nc-subnav-link">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/brands" className="nc-subnav-link">
                  Brands
                </Link>
              </li>
              <li>
                <Link to="/compare" className="nc-subnav-link">
                  Compare
                </Link>
              </li>
            </ul>
          </div>

          {megaOpen && (
            <div className="nc-megamenu d-none d-lg-block">
              <div className="nc-container">
                <div className="row g-4">
                  <div className="col-lg-3 border-end" style={{ maxHeight: 380, overflowY: 'auto' }}>
                    <div className="small fw-bold text-uppercase text-secondary mb-2">
                      Browse Categories
                    </div>
                    <div className="d-flex flex-column gap-1">
                      {activeCategories.map((cat) => (
                        <Link
                          key={cat.id}
                          to={`/category/${cat.slug}`}
                          onMouseEnter={() => setActiveMegaCatId(cat.id)}
                          onClick={() => setMegaOpen(false)}
                          className={`d-flex align-items-center justify-content-between px-2 py-2 rounded text-decoration-none small fw-semibold ${
                            currentMegaCat?.id === cat.id
                              ? 'bg-primary text-white'
                              : 'text-dark'
                          }`}
                        >
                          <span>{cat.name}</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {currentMegaCat && (
                    <div className="col-lg-9">
                      <div className="row g-4 align-items-start">
                        <div className="col-md-5">
                          <h6 className="fw-bold mb-2">{currentMegaCat.name}</h6>
                          <p className="text-secondary small mb-3">{currentMegaCat.description}</p>
                          <div className="small fw-bold text-uppercase text-secondary mb-2">
                            Subcategories
                          </div>
                          <ul className="list-unstyled d-flex flex-column gap-2">
                            {subcategories
                              .filter((s) => s.categoryId === currentMegaCat.id && s.isActive !== false)
                              .map((sub) => (
                                <li key={sub.id}>
                                  <Link
                                    to={`/category/${currentMegaCat.slug}/${sub.slug}`}
                                    className="text-dark small fw-medium"
                                    onClick={() => setMegaOpen(false)}
                                  >
                                    {sub.name}
                                  </Link>
                                </li>
                              ))}
                          </ul>
                          <Link
                            to={`/category/${currentMegaCat.slug}`}
                            className="nc-btn nc-btn-primary nc-btn-sm mt-2"
                            onClick={() => setMegaOpen(false)}
                          >
                            Shop All {currentMegaCat.name}
                          </Link>
                        </div>

                        <div className="col-md-4">
                          <div className="small fw-bold text-uppercase text-secondary mb-2">
                            Popular Brands
                          </div>
                          <div className="d-flex flex-wrap gap-2">
                            {brands.slice(0, 10).map((b) => (
                              <Link
                                key={b.id}
                                to={`/brand/${b.slug}`}
                                className="nc-btn nc-btn-outline nc-btn-sm"
                                onClick={() => setMegaOpen(false)}
                              >
                                {b.name}
                              </Link>
                            ))}
                          </div>
                        </div>

                        <div className="col-md-3 text-center">
                          <div className="p-3 rounded border bg-light">
                            <SafeImage
                              src={currentMegaCat.image}
                              alt={currentMegaCat.name}
                              className="mx-auto mb-2"
                              style={{ width: 120, height: 120, objectFit: 'contain' }}
                            />
                            <div className="fw-bold small">{currentMegaCat.name}</div>
                            <Link
                              to="/deals"
                              className="small fw-semibold"
                              onClick={() => setMegaOpen(false)}
                            >
                              Explore Featured Offers →
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>
    </>
  );
}
