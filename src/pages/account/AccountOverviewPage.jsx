import { Link } from 'react-router-dom';
import { Bell, Heart, MapPin, Package, ShoppingBag } from 'lucide-react';
import { useAuth, useDocumentTitle, useNotifications, useOrders, useWishlist } from '../../hooks';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/format';

export function AccountOverviewPage() {
  useDocumentTitle('My Account — ShopVerse');
  const { currentUser } = useAuth();
  const { getOrdersForUser } = useOrders();
  const { wishlistProducts: wishlistItems } = useWishlist();
  const { getForAudience } = useNotifications();

  const orders = currentUser ? getOrdersForUser(currentUser.id) : [];
  const unreadNotifications = currentUser
    ? getForAudience('customer', currentUser.id).filter((n) => !n.read).length
    : 0;
  const addressesCount = currentUser?.addresses?.length || 0;

  return (
    <div className="d-flex flex-column gap-4">
      <div className="nc-card p-4">
        <h1 className="h4 fw-bold mb-1">Welcome back, {currentUser?.name}</h1>
        <p className="text-secondary small mb-0">
          Manage your orders, saved addresses, wishlist, and account preferences from one place.
        </p>
      </div>

      <div className="row g-3">
        <div className="col-sm-6 col-xl-3">
          <Link to="/account/orders" className="nc-card p-3 d-block text-decoration-none text-body h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-secondary small fw-semibold">Total Orders</span>
              <Package size={18} className="text-primary" />
            </div>
            <div className="h4 fw-bold mb-0">{orders.length}</div>
          </Link>
        </div>
        <div className="col-sm-6 col-xl-3">
          <Link to="/wishlist" className="nc-card p-3 d-block text-decoration-none text-body h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-secondary small fw-semibold">Wishlist</span>
              <Heart size={18} className="text-danger" />
            </div>
            <div className="h4 fw-bold mb-0">{wishlistItems.length}</div>
          </Link>
        </div>
        <div className="col-sm-6 col-xl-3">
          <Link to="/account/addresses" className="nc-card p-3 d-block text-decoration-none text-body h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-secondary small fw-semibold">Saved Addresses</span>
              <MapPin size={18} className="text-success" />
            </div>
            <div className="h4 fw-bold mb-0">{addressesCount}</div>
          </Link>
        </div>
        <div className="col-sm-6 col-xl-3">
          <Link to="/account/notifications" className="nc-card p-3 d-block text-decoration-none text-body h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-secondary small fw-semibold">Unread Alerts</span>
              <Bell size={18} className="text-warning" />
            </div>
            <div className="h4 fw-bold mb-0">{unreadNotifications}</div>
          </Link>
        </div>
      </div>

      <div className="nc-card p-4">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h2 className="h5 fw-bold mb-0">Recent Orders</h2>
          <Link to="/account/orders" className="btn btn-sm btn-outline-primary">
            View All
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-4">
            <ShoppingBag size={36} className="text-secondary mb-2" />
            <p className="text-secondary small mb-3">You have not placed any orders yet.</p>
            <Link to="/products" className="btn btn-primary btn-sm">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map((order) => (
                  <tr key={order.id}>
                    <td className="fw-semibold">{order.id}</td>
                    <td className="small text-secondary">{formatDate(order.createdAt)}</td>
                    <td className="small">{order.items?.length || 0}</td>
                    <td className="fw-semibold">{formatCurrency(order.pricing.finalPayable)}</td>
                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="text-end">
                      <Link to={`/account/orders/${order.id}`} className="btn btn-sm btn-outline-secondary">
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
