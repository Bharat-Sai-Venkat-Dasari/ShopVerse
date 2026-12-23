import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCoupons, useDocumentTitle } from '../../hooks';
import { formatCurrency } from '../../utils/format';

export function AdminCouponsPage() {
  useDocumentTitle('Coupons — Admin — ShopVerse');
  const { coupons, saveCoupon, deleteCoupon } = useCoupons();
  const [code, setCode] = useState('');
  const [discountValue, setDiscountValue] = useState('10');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    const result = saveCoupon({
      code: code.trim().toUpperCase(),
      discountType: 'percentage',
      discountValue: Number(discountValue) || 10,
      minPurchaseAmount: 499,
      description: `${discountValue}% off on orders above ₹499`,
      isActive: true,
    });
    if (!result.ok) return toast.error(result.error);
    toast.success('Coupon created.');
    setCode('');
  };

  return (
    <div className="nc-card p-4">
      <h1 className="h4 fw-bold mb-1">Coupons ({coupons?.length || 0})</h1>
      <p className="text-secondary small mb-4">Create and manage promotional discount codes.</p>

      <form onSubmit={handleAdd} className="d-flex flex-wrap gap-2 mb-4">
        <input
          type="text"
          className="form-control form-control-sm"
          style={{ width: 180 }}
          placeholder="CODE (e.g. SAVE20)"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
        />
        <input
          type="number"
          className="form-control form-control-sm"
          style={{ width: 120 }}
          placeholder="% Off"
          value={discountValue}
          onChange={(e) => setDiscountValue(e.target.value)}
          min={1}
          max={90}
          required
        />
        <button type="submit" className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1">
          <Plus size={14} /> Add Coupon
        </button>
      </form>

      <div className="table-responsive">
        <table className="table align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th>Code</th>
              <th>Description</th>
              <th>Min. Order</th>
              <th className="text-end">Action</th>
            </tr>
          </thead>
          <tbody>
            {(coupons || []).map((c) => (
              <tr key={c.id || c.code}>
                <td className="fw-bold text-primary">{c.code}</td>
                <td className="small">{c.description}</td>
                <td className="small">{formatCurrency(c.minPurchaseAmount || 0)}</td>
                <td className="text-end">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => {
                      deleteCoupon?.(c.id || c.code);
                      toast.success('Coupon deleted.');
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
