import { CheckCircle2, FileText, MapPin, Package, ShoppingBag } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { useDocumentTitle, useOrders } from '../../hooks';
import { formatDateTime, formatINR } from '../../utils/format';

export function OrderSuccessPage() {
  const { orderId } = useParams();
  const { getOrderById } = useOrders();
  const order = getOrderById(orderId);

  useDocumentTitle(order ? `Order Confirmed (${order.id})` : 'Order Confirmation');

  if (!order) {
    return (
      <div className="nc-container py-5">
        <EmptyState
          title="Order record not found"
          description="We could not locate this order confirmation."
          actionLabel="Go to My Orders"
          actionTo="/account/orders"
        />
      </div>
    );
  }

  const addr = order.addressSnapshot;

  return (
    <div className="nc-container py-4">
      <div className="nc-card p-4 p-md-5 mx-auto" style={{ maxWidth: 820 }}>
        <div className="text-center mb-4">
          <div
            className="rounded-circle bg-success bg-opacity-10 text-success d-inline-flex align-items-center justify-content-center mb-3"
            style={{ width: 68, height: 68 }}
          >
            <CheckCircle2 size={38} />
          </div>
          <h1 className="h3 fw-bold mb-1">Order Placed Successfully!</h1>
          <p className="text-secondary mb-2">
            Thank you for shopping with ShopVerse. Your demonstration order has been recorded.
          </p>
          <span className="badge bg-primary fs-6 px-3 py-2">Order ID: {order.id}</span>
        </div>

        <div className="row g-3 border rounded p-3 bg-light mb-4 small">
          <div className="col-md-4">
            <div className="text-secondary fw-semibold">Placed On</div>
            <div className="fw-bold">{formatDateTime(order.createdAt)}</div>
          </div>
          <div className="col-md-4">
            <div className="text-secondary fw-semibold">Payment Method</div>
            <div className="fw-bold text-uppercase">
              {order.payment?.method} ({order.payment?.status})
            </div>
          </div>
          <div className="col-md-4">
            <div className="text-secondary fw-semibold">Estimated Delivery</div>
            <div className="fw-bold text-success">{order.deliveryEstimate}</div>
          </div>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-md-6">
            <h2 className="h6 fw-bold d-flex align-items-center gap-2 mb-2">
              <MapPin size={16} className="text-primary" /> Delivery Address
            </h2>
            <div className="small text-secondary border rounded p-3 h-100">
              <div className="fw-bold text-dark">{addr?.fullName}</div>
              <div>
                {[addr?.houseNo,addr?.street,addr?.area].filter(Boolean).join(", ")}
              </div>
              <div>
                {addr?.city}, {addr?.state} — {addr?.pinCode}
              </div>
              <div>Mobile: {addr?.mobile}</div>
            </div>
          </div>

          <div className="col-md-6">
            <h2 className="h6 fw-bold mb-2">Order Summary</h2>
            <div className="small border rounded p-3 h-100">
              <div className="d-flex justify-content-between mb-1">
                <span className="text-secondary">Items Subtotal</span>
                <span>{formatINR(order.pricing?.subtotal)}</span>
              </div>
              {order.pricing?.couponDiscount > 0 && (
                <div className="d-flex justify-content-between text-success mb-1">
                  <span>Coupon Discount</span>
                  <span>− {formatINR(order.pricing.couponDiscount)}</span>
                </div>
              )}
              <div className="d-flex justify-content-between mb-2">
                <span className="text-secondary">Delivery</span>
                <span>
                  {order.pricing?.deliveryCharge === 0
                    ? 'FREE'
                    : formatINR(order.pricing?.deliveryCharge)}
                </span>
              </div>
              <div className="d-flex justify-content-between fw-bold border-top pt-2 fs-6">
                <span>Total Paid / Payable</span>
                <span>{formatINR(order.pricing?.finalPayable)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex flex-wrap justify-content-center gap-2">
          <Link to={`/account/orders/${order.id}`} className="nc-btn nc-btn-primary">
            <Package size={16} /> Track Order
          </Link>
          <Link to={`/account/orders/${order.id}?print=true`} className="nc-btn nc-btn-outline">
            <FileText size={16} /> View / Print Invoice
          </Link>
          <Link to="/" className="nc-btn nc-btn-amber">
            <ShoppingBag size={16} /> Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
