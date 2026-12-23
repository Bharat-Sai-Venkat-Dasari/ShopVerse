import { Link, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useDocumentTitle, useOrders, useSettings } from '../../hooks';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatCurrency as money, formatDateTime } from '../../utils/format';
import { orderService } from '../../services/orderService';

export function AccountOrderDetailPage() {
  const { orderId } = useParams();
  const [params] = useSearchParams();
  const invoice = params.get('print') === 'true';
  useDocumentTitle(`${invoice ? 'Invoice' : 'Order'} ${orderId} — ShopVerse`);
  const { getOrderById, cancelCustomerOrder, requestOrderReturn } = useOrders();
  const { settings } = useSettings();
  const order = getOrderById(orderId);
  if (!order)
    return (
      <div className="nc-card p-4">
        <h1 className="h4">Order Not Found</h1>
        <Link to="/account/orders">Back to Orders</Link>
      </div>
    );

  const { pricing, addressSnapshot: addr, payment } = order;
  const act = (action, label) => {
    const reason = window.prompt(label + ' — enter your reason');
    if (!reason?.trim()) return;
    const result = action(order.id, reason.trim());
    if (!result.ok) return toast.error(result.error);
    toast.success('Order updated');
  };
  return (
    <article className="nc-card p-4 nc-invoice-sheet">
      <div className="nc-no-print d-flex gap-2 flex-wrap mb-4">
        <Link to="/account/orders" className="btn btn-sm btn-outline-secondary">
          My Orders
        </Link>
        <Link
          className="btn btn-sm btn-outline-primary"
          to={invoice ? locationPath(order.id) : locationPath(order.id) + '?print=true'}
        >
          {invoice ? 'Track Order' : 'View Invoice'}
        </Link>
        <button className="btn btn-sm btn-primary" onClick={() => window.print()}>
          Print Invoice
        </button>
        {orderService.canCancelOrder(order) && (
          <button
            className="btn btn-sm btn-outline-danger"
            onClick={() => act(cancelCustomerOrder, 'Cancel order')}
          >
            Cancel Order
          </button>
        )}
        {orderService.canRequestReturn(order, settings.returnWindowDays) && (
          <button
            className="btn btn-sm btn-outline-secondary"
            onClick={() => act(requestOrderReturn, 'Request return')}
          >
            Request Return
          </button>
        )}
      </div>
      <h1 className="h4 fw-bold">ShopVerse · {invoice ? 'Invoice' : 'Order tracking'}</h1>
      <p>
        Demo invoice {order.invoiceNumber} · Order {order.id}
        <br />
        {formatDateTime(order.createdAt)} · <StatusBadge status={order.status} />
      </p>
      {!invoice && (
        <section className="nc-no-print bg-light p-3 rounded mb-4">
          <h2 className="h6 fw-bold">Tracking history</h2>
          {order.trackingHistory.map((event) => (
            <div key={event.id || event.status} className="border-start border-primary ps-3 py-2">
              <strong>{event.status}</strong> · {formatDateTime(event.timestamp)}
              <div className="small text-secondary">
                {event.message} {event.location}
              </div>
            </div>
          ))}
          {['Order Placed', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery'].includes(
            order.status,
          ) && <p className="mt-2 mb-0">Estimated delivery · {order.deliveryEstimate}</p>}
        </section>
      )}
      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Product</th>
              <th>Qty</th>
              <th>Price</th>
              <th className="text-end">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, i) => (
              <tr key={i}>
                <td>
                  {item.name}
                  <div className="text-secondary small">
                    {item.variantLabel} · {item.sellerName}
                  </div>
                </td>
                <td>{item.quantity}</td>
                <td>{money(item.unitPrice)}</td>
                <td className="text-end">{money(item.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="row g-4 mt-1">
        <div className="col-md-6">
          <h2 className="h6 fw-bold">Delivery address</h2>
          <address>
            {addr.fullName}
            <br />
            {[addr.houseNo, addr.street, addr.area, addr.city, addr.state, addr.pinCode]
              .filter(Boolean)
              .join(', ')}
            <br />
            {addr.mobile}
          </address>
          Payment · {payment.method.toUpperCase()} ({payment.status})
          {order.refundInfo && (
            <p>
              Refund · {money(order.refundInfo.amount)} ({order.refundInfo.status})
            </p>
          )}
        </div>
        <div className="col-md-6">
          {[
            ['Subtotal', pricing.subtotal],
            ['Coupon', -pricing.couponDiscount],
            ['Delivery', pricing.deliveryCharge],
            ['Total', pricing.finalPayable],
          ].map(([label, value]) => (
            <div
              key={label}
              className={
                'd-flex justify-content-between py-1 ' + (label === 'Total' ? 'border-top fw-bold' : '')
              }
            >
              <span>{label}</span>
              {money(value)}
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

function locationPath(id) {
  return '/account/orders/' + id;
}
