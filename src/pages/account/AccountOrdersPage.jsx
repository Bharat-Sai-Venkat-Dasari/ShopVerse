import { ORDER_STATUS_LIST } from '../../constants/orderStatuses';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { useAuth, useDocumentTitle, useOrders } from '../../hooks';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { formatCurrency, formatDate } from '../../utils/format';

export function AccountOrdersPage() {
  useDocumentTitle('My Orders — ShopVerse');
  const { currentUser } = useAuth();
  const { getOrdersForUser } = useOrders();
  const [statusFilter, setStatusFilter] = useState('all');

  const orders = currentUser ? getOrdersForUser(currentUser.id) : [];
  const filtered =
    statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <div className="nc-card p-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h4 fw-bold mb-1">My Orders</h1>
          <p className="text-secondary small mb-0">Track shipments, view invoices, or manage returns.</p>
        </div>
        <select
          className="form-select form-select-sm"
          style={{ width: 180 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter orders by status"
        >
          <option value="all">All Statuses</option>
          {ORDER_STATUS_LIST.map(status => <option key={status}>{status}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders found"
          description="Try changing the status filter or explore products to place your first order."
          actionLabel="Browse Products"
          actionTo="/products"
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {filtered.map((order) => (
            <div key={order.id} className="border rounded-3 p-3">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-2 mb-2 border-bottom">
                <div className="d-flex align-items-center gap-3">
                  <span className="fw-bold">{order.id}</span>
                  <span className="text-secondary small">{formatDate(order.createdAt)}</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <StatusBadge status={order.status} />
                  <Link to={`/account/orders/${order.id}`} className="btn btn-sm btn-outline-primary">
                    View Details
                  </Link>
                </div>
              </div>
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 small">
                <span className="text-secondary">
                  {order.items?.length || 0} item(s) • Payment: {order.payment.method.toUpperCase()}
                </span>
                <span className="fw-bold fs-6">{formatCurrency(order.pricing.finalPayable)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
