import { useEffect, useState } from 'react';
import { Check, ExternalLink, ShoppingCart, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { useCart, useCategories, useUI } from '../../hooks';
import { calculateDiscountPercentage, formatINR } from '../../utils/format';
import { RatingPill } from '../common/RatingStars';
import { SafeImage } from '../common/SafeImage';

export function QuickViewModal() {
  const { quickViewProduct, closeQuickView } = useUI();
  const { brandsById } = useCategories();
  const { addToCart } = useCart();

  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedVariantId(quickViewProduct.variants?.[0]?.id || null);
      setQuantity(1);
    }
  }, [quickViewProduct]);

  useEffect(() => {
    if (!quickViewProduct) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') closeQuickView();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quickViewProduct, closeQuickView]);

  if (!quickViewProduct) return null;

  const variants = quickViewProduct.variants || [];
  const activeVariant = variants.find((v) => v.id === selectedVariantId) || variants[0] || null;
  const price = activeVariant ? activeVariant.price : quickViewProduct.price;
  const mrp = activeVariant ? activeVariant.mrp : quickViewProduct.mrp;
  const stock = activeVariant ? activeVariant.stock : quickViewProduct.stock;
  const image = activeVariant?.images?.[0] || quickViewProduct.thumbnail;
  const discount = calculateDiscountPercentage(mrp, price);

  const handleAdd = () => {
    const res = addToCart(quickViewProduct, { variant: activeVariant, quantity });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(`Added ${quantity} × "${quickViewProduct.name}" to cart`);
    closeQuickView();
  };

  return (
    <div
      className="nc-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nc-quickview-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeQuickView();
      }}
    >
      <div className="nc-modal-dialog p-3 p-md-4">
        <button
          type="button"
          className="nc-btn nc-btn-ghost p-2 position-absolute top-0 end-0 m-2"
          onClick={closeQuickView}
          aria-label="Close quick view"
          autoFocus
        >
          <X size={20} />
        </button>

        <div className="row g-4 align-items-center">
          <div className="col-md-5">
            <div
              className="rounded border d-flex align-items-center justify-content-center p-3"
              style={{ aspectRatio: '1 / 1', background: '#f8fafc' }}
            >
              <SafeImage src={image} alt={quickViewProduct.name} style={{ maxHeight: '100%', objectFit: 'contain' }} />
            </div>
          </div>

          <div className="col-md-7">
            <div className="text-uppercase text-secondary fw-bold small mb-1">
              {brandsById[quickViewProduct.brandId]?.name || 'NovaCart'}
            </div>
            <h4 id="nc-quickview-title" className="fw-bold mb-2">
              {quickViewProduct.name}
            </h4>
            <div className="mb-3">
              <RatingPill rating={quickViewProduct.rating} count={quickViewProduct.ratingCount} />
            </div>

            <div className="d-flex align-items-baseline gap-2 mb-3">
              <span className="fs-4 fw-bold text-dark">{formatINR(price)}</span>
              {mrp > price && <span className="nc-price-mrp">{formatINR(mrp)}</span>}
              {discount > 0 && <span className="nc-badge nc-badge-discount">{discount}% OFF</span>}
            </div>

            {variants.length > 0 && (
              <div className="mb-3">
                <div className="small fw-semibold mb-2">Select Option:</div>
                <div className="d-flex flex-wrap gap-2">
                  {variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`nc-btn nc-btn-sm ${
                        activeVariant?.id === v.id ? 'nc-btn-navy' : 'nc-btn-outline'
                      }`}
                    >
                      {activeVariant?.id === v.id && <Check size={13} />}
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <ul className="small text-secondary ps-3 mb-3">
              {Object.entries(quickViewProduct.specifications || {})
                .slice(0, 4)
                .map(([k, v]) => (
                  <li key={k}>
                    <strong>{k}:</strong> {v}
                  </li>
                ))}
            </ul>

            <div className="d-flex align-items-center gap-3 mb-3">
              <div className="d-flex align-items-center border rounded">
                <button
                  type="button"
                  className="nc-btn nc-btn-ghost nc-btn-sm"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="px-3 fw-bold">{quantity}</span>
                <button
                  type="button"
                  className="nc-btn nc-btn-ghost nc-btn-sm"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, stock), q + 1))}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
              <span className={`small fw-semibold ${stock > 0 ? 'text-success' : 'text-danger'}`}>
                {stock > 0 ? `${stock} in stock` : 'Out of stock'}
              </span>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="nc-btn nc-btn-amber flex-grow-1"
                disabled={stock <= 0}
                onClick={handleAdd}
              >
                <ShoppingCart size={16} />
                {stock > 0 ? 'Add to Cart' : 'Unavailable'}
              </button>
              <Link
                to={`/product/${quickViewProduct.slug}`}
                onClick={closeQuickView}
                className="nc-btn nc-btn-outline"
              >
                View Full Details <ExternalLink size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
