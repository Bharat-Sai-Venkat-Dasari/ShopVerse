import { Grid, Heart, Home, ShoppingCart, User } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useCart, useWishlist } from '../../hooks';

export function MobileBottomNav() {
  const { pathname } = useLocation();
  const { totalCount } = useCart();
  const { wishlistCount } = useWishlist();

  const items = [
    { label: 'Home', to: '/', icon: Home, match: (p) => p === '/' },
    { label: 'Categories', to: '/products', icon: Grid, match: (p) => p.startsWith('/products') || p.startsWith('/category') },
    { label: 'Wishlist', to: '/wishlist', icon: Heart, badge: wishlistCount, match: (p) => p.startsWith('/wishlist') },
    { label: 'Cart', to: '/cart', icon: ShoppingCart, badge: totalCount, match: (p) => p.startsWith('/cart') },
    { label: 'Account', to: '/account', icon: User, match: (p) => p.startsWith('/account') || p.startsWith('/login') },
  ];

  return (
    <nav className="nc-mobile-bottom-nav" aria-label="Mobile Navigation">
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.match(pathname);
        return (
          <Link
            key={item.to}
            to={item.to}
            className={`nc-mobile-nav-item ${active ? 'is-active' : ''}`}
          >
            <span className="position-relative">
              <Icon size={20} />
              {item.badge > 0 && (
                <span
                  className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark"
                  style={{ fontSize: '9px' }}
                >
                  {item.badge}
                </span>
              )}
            </span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
