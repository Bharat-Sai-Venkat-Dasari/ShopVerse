import { Copy, Tag } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCoupons, useDocumentTitle } from '../../hooks';
import { formatCurrency } from '../../utils/format';

export function AccountCouponsPage() {
  useDocumentTitle('Available Coupons — ShopVerse');
  const { coupons } = useCoupons();
  const activeCoupons = (coupons || []).filter((c) => c.isActive !== false);

  const copyCode = (code) => {
    navigator.clipboard?.writeText(code);
    toast.success(`Coupon ${code} copied!`);
  };

  return (
    <div className="nc-card p-4">
      <h1 className="h4 fw-bold mb-1">Available Coupons</h1>
      <p className="text-secondary small mb-4">Apply these codes at checkout to save on your order.</p>

      <div className="row g-3">
        {activeCoupons.map((c) => (
          <div key={c.id || c.code} className="col-md-6">
            <div className="border rounded-3 p-3 h-100 d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="badge bg-primary-subtle text-primary fw-bold px-2 py-1">
                    <Tag size={12} className="me-1" />
                    {c.code}
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                    onClick={() => copyCode(c.code)}
                  >
                    <Copy size={13} /> Copy
                  </button>
                </div>
                <div className="fw-semibold small mb-1">{c.description || 'Special Storefront Offer'}</div>
                <div className="text-secondary" style={{ fontSize: '12px' }}>
                  Min. order: {formatCurrency(c.minPurchaseAmount || 0)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
