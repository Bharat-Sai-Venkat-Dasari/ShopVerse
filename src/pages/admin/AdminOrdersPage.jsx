import { useState } from 'react';
import toast from 'react-hot-toast';
import { useDocumentTitle, useOrders } from '../../hooks';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/format';

import { ORDER_STATUS_LIST as STATUSES, ORDER_STATUS_TRANSITIONS } from '../../constants/orderStatuses';
import { useParams, useSearchParams } from 'react-router-dom';

export function AdminOrdersPage() {
  useDocumentTitle('Orders — Admin — ShopVerse');
  const { orders, updateOrderStatus, cancelCustomerOrder } = useOrders();
  const [filter, setFilter] = useState('all');

  const { orderId } = useParams();
  const [params] = useSearchParams();
  const q = (orderId || params.get('q') || '').toLowerCase();
  const filtered = orders.filter(
    (o) =>
      (filter === 'all' || o.status === filter) &&
      (o.id + ' ' + o.customerName).toLowerCase().includes(q),
  );

  return (
    <div className="nc-card p-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h4 fw-bold mb-1">Orders ({filtered.length})</h1>
          <p className="text-secondary small mb-0">Track and update customer order fulfillment.</p>
        </div>
        <select
          className="form-select form-select-sm"
          style={{ width: 180 }}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="table-responsive">
        <table className="table align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Total</th>
              <th>Status</th>
              <th>Update Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.id}>
                <td className="fw-semibold">{o.id}</td>
                <td className="small">{o.customerName || 'Customer'}</td>
                <td className="small text-secondary">{formatDate(o.createdAt)}</td>
                <td className="fw-semibold">{formatCurrency(o.pricing.finalPayable)}</td>
                <td>
                  <StatusBadge status={o.status} />
                </td>
                <td>
                  <select
                    className="form-select form-select-sm"
                    style={{ width: 140 }}
                    value={o.status}
                    onChange={(e) => {
                      const result =
                        e.target.value === 'Cancelled'
                          ? cancelCustomerOrder(o.id, 'Admin cancellation', 'admin')
                          : updateOrderStatus(o.id, e.target.value);
                      if (!result.ok) return toast.error(result.error);
                      toast.success(`Order ${o.id} updated to ${e.target.value}`);
                    }}
                  >
                    {[
                      o.status,
                      ...(ORDER_STATUS_TRANSITIONS[o.status] || []).filter(
                        (s) => !/Return|Refund/.test(s),
                      ),
                    ].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
