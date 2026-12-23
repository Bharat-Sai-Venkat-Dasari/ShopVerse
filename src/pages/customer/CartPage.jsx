import { useMemo, useState } from 'react';
import {
  Bookmark,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { EmptyState } from '../../components/common/EmptyState';
import { SafeImage } from '../../components/common/SafeImage';
import {
  useAuth,
  useCart,
  useCoupons,
  useDocumentTitle,
  useOrders,
  useProducts,
  useSettings,
  useWishlist,
} from '../../hooks';
import { pricingService } from '../../services/pricingService';
import { calculateDiscountPercentage, formatINR } from '../../utils/format';

export function CartPage() {
  useDocumentTitle('Shopping Cart');
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { productsById } = useProducts();
  const {
    items,
    selectedItems,
    appliedCoupon,
    setAppliedCoupon,
    updateQuantity,
    removeFromCart,
    toggleItemSelected,
    toggleSelectAll,
    changeItemVariant,
    addToCart,
  } = useCart();
  const { savedForLater, saveForLater, removeSavedItem, toggleWishlist, isInWishlist } = useWishlist();
  const { coupons } = useCoupons();
  const { orders } = useOrders();
  const { settings } = useSettings();

  const [couponInput, setCouponInput] = useState(appliedCoupon || '');

  const summary = useMemo(
    () =>
      pricingService.calculateSummary({
        items,
        couponCode: appliedCoupon,
        coupons,
        orders,
        customerId: currentUser?.id || null,
        deliveryMode: 'standard',
        settings,
      }),
    [appliedCoupon, coupons, currentUser, items, orders, settings]
  );

  const eligibleItems = items.filter((i) => i.isAvailable);
  const allSelected =
    eligibleItems.length > 0 && eligibleItems.every((i) => i.selected !== false);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const clean = couponInput.trim().toUpperCase();
    if (!clean) return;
    const test = pricingService.calculateSummary({
      items,
      couponCode: clean,
      coupons,
      orders,
      customerId: currentUser?.id || null,
      settings,
    });
    if (test.couponError) {
      toast.error(test.couponError);
      return;
    }
    setAppliedCoupon(clean);
    toast.success(`Coupon ${clean} applied!`);
  };

  const handleRestoreSaved = (savedItem) => {
    const prod = productsById[savedItem.productId];
    if (!prod || prod.isActive === false || prod.stock <= 0) {
      toast.error('This product is currently unavailable or out of stock.');
      return;
    }
    const variant = savedItem.variantId
      ? prod.variants?.find((v) => v.id === savedItem.variantId) || null
      : null;
    const res = addToCart(prod, { variant, quantity: 1 });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    removeSavedItem(savedItem.productId, savedItem.variantId);
    toast.success('Moved back to cart');
  };

  return (
    <div className="nc-container py-4">
      <Breadcrumbs items={[{ label: 'Shopping Cart' }]} />

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="Your NovaCart is empty"
          description="Discover smartphones, laptops, home appliances, fashion, and everyday essentials across 20 categories."
          actionLabel="Explore Marketplace"
          actionTo="/products"
        />
      ) : (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="nc-card p-3 p-md-4">
              <div className="d-flex align-items-center justify-content-between border-bottom pb-3 mb-3 flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                  <input
                    type="checkbox"
                    id="select-all-cart"
                    checked={allSelected}
                    onChange={(e) => toggleSelectAll(e.target.checked)}
                  />
                  <label htmlFor="select-all-cart" className="fw-bold mb-0">
                    Shopping Cart ({items.length} item{items.length > 1 ? 's' : ''})
                  </label>
                </div>
                <Link to="/products" className="small fw-semibold">
                  + Continue Shopping
                </Link>
              </div>

              <div className="d-flex flex-column gap-3">
                {items.map((item) => {
                  const prod = productsById[item.productId];
                  const variants = prod?.variants || [];
                  const discount = calculateDiscountPercentage(item.mrp, item.unitPrice);

                  return (
                    <div
                      key={`${item.productId}-${item.variantId || 'def'}`}
                      className="border rounded-3 p-3 bg-white"
                    >
                      <div className="d-flex gap-3">
                        <div className="pt-1">
                          <input
                            type="checkbox"
                            disabled={!item.isAvailable}
                            checked={item.selected !== false && item.isAvailable}
                            onChange={() => toggleItemSelected(item.productId, item.variantId)}
                            aria-label={`Select ${item.name}`}
                          />
                        </div>

                        <Link
                          to={`/product/${item.slug || item.productId}`}
                          className="border rounded bg-light p-2 flex-shrink-0"
                          style={{ width: 92, height: 92 }}
                        >
                          <SafeImage
                            src={item.thumbnail}
                            alt={item.name}
                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                          />
                        </Link>

                        <div className="flex-grow-1 min-w-0">
                          <div className="d-flex justify-content-between gap-2 flex-wrap">
                            <div>
                              <div className="text-secondary" style={{ fontSize: '11px' }}>
                                {item.brandName} · Sold by {item.sellerName}
                              </div>
                              <Link
                                to={`/product/${item.slug || item.productId}`}
                                className="fw-bold text-dark text-decoration-none d-block"
                              >
                                {item.name}
                              </Link>
                            </div>
                            <div className="text-end">
                              <div className="fw-bold fs-6">{formatINR(item.unitPrice)}</div>
                              {item.mrp > item.unitPrice && (
                                <div className="small">
                                  <span className="nc-price-mrp me-1">{formatINR(item.mrp)}</span>
                                  <span className="text-success fw-semibold">{discount}% off</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="mt-2 d-flex flex-wrap align-items-center gap-2">
                            {variants.length > 1 ? (
                              <select
                                className="nc-select form-select-sm"
                                style={{ width: 'auto', maxWidth: 230 }}
                                value={item.variantId || ''}
                                onChange={(e) => {
                                  const nextVar = variants.find((v) => v.id === e.target.value);
                                  if (nextVar) {
                                    changeItemVariant(item.productId, item.variantId, nextVar);
                                    toast.success('Updated variant option');
                                  }
                                }}
                                aria-label="Change variant"
                              >
                                {variants.map((v) => (
                                  <option key={v.id} value={v.id} disabled={v.stock <= 0}>
                                    {v.label} {v.stock <= 0 ? '(Out)' : ''}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              item.variantLabel && (
                                <span className="badge bg-light text-dark border">
                                  {item.variantLabel}
                                </span>
                              )
                            )}

                            {!item.isAvailable ? (
                              <span className="badge bg-danger">Unavailable / Out of Stock</span>
                            ) : (
                              <span className="text-success small">{item.deliveryEstimate}</span>
                            )}
                          </div>

                          <div className="d-flex flex-wrap align-items-center gap-2 mt-3">
                            <div className="d-inline-flex align-items-center border rounded">
                              <button
                                type="button"
                                className="nc-btn nc-btn-ghost nc-btn-sm"
                                disabled={item.quantity <= 1}
                                onClick={() =>
                                  updateQuantity(item.productId, item.variantId, item.quantity - 1)
                                }
                                aria-label="Decrease quantity"
                              >
                                <Minus size={13} />
                              </button>
                              <span className="px-3 small fw-bold">{item.quantity}</span>
                              <button
                                type="button"
                                className="nc-btn nc-btn-ghost nc-btn-sm"
                                disabled={!item.isAvailable || item.quantity >= item.availableStock}
                                onClick={() => {
                                  const res = updateQuantity(
                                    item.productId,
                                    item.variantId,
                                    item.quantity + 1
                                  );
                                  if (!res.ok) toast.error(res.error);
                                }}
                                aria-label="Increase quantity"
                              >
                                <Plus size={13} />
                              </button>
                            </div>

                            <button
                              type="button"
                              className="nc-btn nc-btn-outline nc-btn-sm"
                              onClick={() => {
                                saveForLater(item);
                                removeFromCart(item.productId, item.variantId);
                                toast.success('Saved for later');
                              }}
                            >
                              <Bookmark size={13} /> Save for later
                            </button>

                            {prod && (
                              <button
                                type="button"
                                className="nc-btn nc-btn-outline nc-btn-sm"
                                onClick={() => {
                                  if (!isInWishlist(prod.id)) toggleWishlist(prod);
                                  removeFromCart(item.productId, item.variantId);
                                  toast.success('Moved to wishlist');
                                }}
                              >
                                <Heart size={13} /> Move to Wishlist
                              </button>
                            )}

                            <button
                              type="button"
                              className="nc-btn nc-btn-ghost nc-btn-sm text-danger ms-auto"
                              onClick={() => {
                                removeFromCart(item.productId, item.variantId);
                                toast.success('Removed from cart');
                              }}
                            >
                              <Trash2 size={14} /> Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Price Summary & Coupons */}
          <div className="col-lg-4">
            <div className="nc-card p-3 p-md-4 position-sticky" style={{ top: 88 }}>
              <h2 className="h5 fw-bold mb-3 border-bottom pb-2">Price Summary</h2>

              {/* Coupon Box */}
              <div className="mb-3 pb-3 border-bottom">
                <label className="small fw-bold mb-2 d-flex align-items-center gap-1">
                  <Tag size={14} className="text-primary" /> Apply Coupon Code
                </label>
                {appliedCoupon && !summary.couponError ? (
                  <div className="d-flex align-items-center justify-content-between p-2 rounded bg-success bg-opacity-10 border border-success border-opacity-25">
                    <div>
                      <div className="fw-bold small text-success">{appliedCoupon} applied</div>
                      <div className="text-secondary" style={{ fontSize: '11px' }}>
                        Saved {formatINR(summary.couponDiscount + (summary.couponFreeShipping ? settings.standardDeliveryCharge : 0))}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-link text-danger p-0"
                      onClick={() => {
                        setAppliedCoupon('');
                        setCouponInput('');
                      }}
                      aria-label="Remove coupon"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="d-flex gap-2">
                    <input
                      type="text"
                      className="nc-input py-1 px-2 small text-uppercase"
                      placeholder="e.g. SAVE200, FESTIVAL20"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                    />
                    <button type="submit" className="nc-btn nc-btn-navy nc-btn-sm">
                      Apply
                    </button>
                  </form>
                )}

                <div className="d-flex flex-wrap gap-1 mt-2">
                  {coupons
                    .filter((c) => c.isActive)
                    .slice(0, 4)
                    .map((cp) => (
                      <button
                        key={cp.id}
                        type="button"
                        className="badge bg-light text-dark border"
                        style={{ cursor: 'pointer' }}
                        onClick={() => setCouponInput(cp.code)}
                      >
                        {cp.code}
                      </button>
                    ))}
                </div>
              </div>

              <div className="d-flex flex-column gap-2 small mb-3">
                <div className="d-flex justify-content-between">
                  <span className="text-secondary">Total MRP ({summary.itemCount} items)</span>
                  <span>{formatINR(summary.totalMrp)}</span>
                </div>
                <div className="d-flex justify-content-between text-success">
                  <span>Product Discount</span>
                  <span>− {formatINR(summary.productDiscount)}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-secondary">Subtotal</span>
                  <span className="fw-semibold">{formatINR(summary.subtotal)}</span>
                </div>
                {summary.couponDiscount > 0 && (
                  <div className="d-flex justify-content-between text-success">
                    <span>Coupon ({summary.couponCode})</span>
                    <span>− {formatINR(summary.couponDiscount)}</span>
                  </div>
                )}
                <div className="d-flex justify-content-between">
                  <span className="text-secondary">Delivery Charges</span>
                  <span className={summary.deliveryCharge === 0 ? 'text-success fw-semibold' : ''}>
                    {summary.deliveryCharge === 0 ? 'FREE' : formatINR(summary.deliveryCharge)}
                  </span>
                </div>
              </div>

              <div className="d-flex justify-content-between align-items-center border-top border-bottom py-3 mb-3">
                <span className="fw-bold fs-6">Total Payable</span>
                <span className="fw-bold fs-4">{formatINR(summary.finalPayable)}</span>
              </div>

              {summary.totalSavings > 0 && (
                <div className="alert alert-success py-2 px-3 small fw-semibold mb-3">
                  You will save {formatINR(summary.totalSavings)} on this order!
                </div>
              )}

              <button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={() => navigate('/checkout')}
                className="nc-btn nc-btn-amber nc-btn-lg w-100"
              >
                Proceed to Checkout ({selectedItems.length})
              </button>

              <div className="small text-secondary text-center mt-3 d-flex align-items-center justify-content-center gap-1">
                <ShieldCheck size={14} /> Simulated safe & secure checkout demo
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Saved For Later Section */}
      {savedForLater.length > 0 && (
        <section id="saved" className="nc-card p-3 p-md-4 mt-4">
          <h2 className="h5 fw-bold mb-3">Saved for Later ({savedForLater.length})</h2>
          <div className="row g-3">
            {savedForLater.map((item) => (
              <div key={`${item.productId}-${item.variantId || 'def'}`} className="col-md-6 col-lg-4">
                <div className="border rounded p-3 d-flex gap-3 align-items-center h-100">
                  <SafeImage
                    src={item.thumbnail}
                    alt={item.name}
                    style={{ width: 64, height: 64, objectFit: 'contain' }}
                  />
                  <div className="flex-grow-1 min-w-0">
                    <div className="fw-semibold small text-truncate">{item.name}</div>
                    <div className="fw-bold small mb-2">{formatINR(item.unitPrice)}</div>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="nc-btn nc-btn-primary nc-btn-sm"
                        onClick={() => handleRestoreSaved(item)}
                      >
                        Move to Cart
                      </button>
                      <button
                        type="button"
                        className="nc-btn nc-btn-ghost nc-btn-sm text-danger"
                        onClick={() => removeSavedItem(item.productId, item.variantId)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
