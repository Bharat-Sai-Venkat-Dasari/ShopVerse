import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  CheckCircle2,
  Heart,
  MapPin,
  Maximize2,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  Tag,
  ThumbsUp,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { EmptyState } from '../../components/common/EmptyState';
import { RatingPill, StarRatingDisplay } from '../../components/common/RatingStars';
import { SafeImage } from '../../components/common/SafeImage';
import { ProductCard } from '../../components/products/ProductCard';
import {
  useAuth,
  useCart,
  useCategories,
  useCoupons,
  useDocumentTitle,
  useOrders,
  useProducts,
  useReviews,
  useUI,
  useWishlist,
} from '../../hooks';
import { deliveryService } from '../../services/deliveryService';
import { inventoryService } from '../../services/inventoryService';
import { recommendationService } from '../../services/recommendationService';
import { reviewService } from '../../services/reviewService';
import { calculateDiscountPercentage, formatDate, formatINR } from '../../utils/format';

export function ProductDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const { currentUser } = useAuth();
  const { products, activeProducts, productsById } = useProducts();
  const { categoriesById, subcategoriesById, brandsById, sellersById } = useCategories();
  const { coupons } = useCoupons();
  const { orders } = useOrders();
  const { reviews, submitReview, updateReview, deleteReview, toggleHelpful } = useReviews();
  const { addToCart, startBuyNow } = useCart();
  const { isInWishlist, toggleWishlist, compareIds, toggleCompare } = useWishlist();
  const { deliveryLocation, recentlyViewedIds, recordProductView } = useUI();

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug) || null,
    [products, slug]
  );

  useDocumentTitle(
    product ? product.name : 'Product Not Found',
    product ? product.shortDescription : ''
  );

  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const [pinInput, setPinInput] = useState(deliveryLocation.pinCode || '560034');
  const [pinCheck, setPinCheck] = useState(() =>
    deliveryService.checkPinCode(deliveryLocation.pinCode || '560034')
  );

  const [reviewSort, setReviewSort] = useState('recent');
  const [reviewStarFilter, setReviewStarFilter] = useState('all');
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revDesc, setRevDesc] = useState('');
  const [editingReviewId, setEditingReviewId] = useState(null);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants?.[0]?.id || null);
      setActiveImageIdx(0);
      setIsZoomed(false);
      setQuantity(1);
      recordProductView(product.id);
    }
  }, [product?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!product || product.isActive === false) {
    return (
      <div className="nc-container py-5">
        <EmptyState
          title="Product Not Found or Unavailable"
          description="This product may have been archived or moved."
          actionLabel="Browse Catalogue"
          actionTo="/products"
        />
      </div>
    );
  }

  const category = categoriesById[product.categoryId];
  const subcategory = subcategoriesById[product.subcategoryId];
  const brand = brandsById[product.brandId];
  const seller = sellersById[product.sellerId];

  const variants = product.variants || [];
  const activeVariant = variants.find((v) => v.id === selectedVariantId) || variants[0] || null;
  const gallery = [...new Set([...(activeVariant?.images || []), ...(product.images || [])].filter(Boolean))];

  const currentPrice = activeVariant ? activeVariant.price : product.price;
  const currentMrp = activeVariant ? activeVariant.mrp : product.mrp;
  const discount = calculateDiscountPercentage(currentMrp, currentPrice);
  const savings = Math.max(0, currentMrp - currentPrice);
  const currentStock = inventoryService.getAvailableStock(product, activeVariant?.id);
  const emiMonthly = Math.max(250, Math.round(currentPrice / 12));

  const applicableCoupons = coupons.filter((c) => {
    if (!c.isActive) return false;
    const catMatch =
      !c.eligibleCategories?.length || c.eligibleCategories.includes(product.categoryId);
    return catMatch;
  });

  const approvedReviews = reviewService.getApprovedForProduct(reviews, product.id);
  const myPendingOrApprovedReview = currentUser
    ? reviews.find((r) => r.productId === product.id && r.customerId === currentUser.id)
    : null;

  const ratingStats = reviewService.computeProductRatingStats(
    reviews,
    product.id,
    product.rating,
    Math.max(10, (product.ratingCount || 50) - (product.reviewCount || 0))
  );

  const visibleReviews = approvedReviews
    .filter((r) => reviewStarFilter === 'all' || Number(r.rating) === Number(reviewStarFilter))
    .sort((a, b) => {
      if (reviewSort === 'helpful') return (b.helpfulVotes || 0) - (a.helpfulVotes || 0);
      if (reviewSort === 'highest') return b.rating - a.rating;
      if (reviewSort === 'lowest') return a.rating - b.rating;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  const fbtProducts = recommendationService.getFrequentlyBoughtTogether(product, activeProducts, 3);
  const similarProducts = recommendationService.getSimilarProducts(product, activeProducts, 8);
  const recentProducts = recentlyViewedIds
    .filter((id) => id !== product.id)
    .map((id) => productsById[id])
    .filter(Boolean)
    .slice(0, 8);

  const handleAddToCart = () => {
    const res = addToCart(product, { variant: activeVariant, quantity });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(`Added ${quantity} × "${product.name}" to cart`);
  };

  const handleBuyNow = () => {
    if (currentStock <= 0) {
      toast.error('This variant is out of stock.');
      return;
    }
    startBuyNow(product, { variant: activeVariant, quantity });
    navigate('/checkout?mode=buynow');
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href);
      toast.success('Product link copied to clipboard!');
    } catch {
      toast.success('Share link ready: ' + window.location.pathname);
    }
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!currentUser) {
      toast.error('Please log in to write a review.');
      navigate('/login');
      return;
    }
    if (!revTitle.trim() || !revDesc.trim()) {
      toast.error('Please enter both a review title and description.');
      return;
    }
    if (editingReviewId) {
      updateReview(editingReviewId, {
        rating: revRating,
        title: revTitle,
        description: revDesc,
      });
      toast.success('Review updated and submitted for moderation.');
      setEditingReviewId(null);
    } else {
      const res = submitReview({
        productId: product.id,
        customer: currentUser,
        rating: revRating,
        title: revTitle,
        description: revDesc,
        orders,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success('Review submitted! It will appear publicly once approved by Admin.');
    }
    setRevTitle('');
    setRevDesc('');
  };

  const handleAddBundle = () => {
    const items = [product, ...fbtProducts];
    let added = 0;
    items.forEach((item) => {
      const res = addToCart(item, { quantity: 1 });
      if (res.ok) added += 1;
    });
    toast.success(`Added ${added} bundled item(s) to cart!`);
  };

  return (
    <div className="nc-container py-4">
      <Breadcrumbs
        items={[
          ...(category ? [{ label: category.name, to: `/category/${category.slug}` }] : []),
          ...(subcategory
            ? [{ label: subcategory.name, to: `/category/${category.slug}/${subcategory.slug}` }]
            : []),
          { label: product.name },
        ]}
      />

      {/* Main 3-Column PDP Layout */}
      <div className="nc-card p-3 p-md-4 mb-4">
        <div className="row g-4">
          {/* Left: Gallery */}
          <div className="col-lg-5">
            <div
              className={`nc-pdp-main-img-box ${isZoomed ? 'is-zoomed' : ''}`}
              onClick={() => setIsZoomed((z) => !z)}
              title="Click to toggle zoom"
            >
              <SafeImage
                src={gallery[activeImageIdx] || product.thumbnail}
                alt={product.name}
                loading="eager"
              />
              <button
                type="button"
                className="nc-icon-circle-btn position-absolute bottom-0 end-0 m-2"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxOpen(true);
                }}
                aria-label="Open full screen image viewer"
              >
                <Maximize2 size={15} />
              </button>
            </div>

            {gallery.length > 1 && (
              <div className="d-flex gap-2 mt-2 overflow-x-auto pb-1">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={imgUrl}
                    type="button"
                    onClick={() => {
                      setActiveImageIdx(idx);
                      setIsZoomed(false);
                    }}
                    className={`p-1 rounded border bg-white ${
                      idx === activeImageIdx ? 'border-primary border-2' : ''
                    }`}
                    style={{ width: 68, height: 68, flexShrink: 0 }}
                    aria-label={`View image ${idx + 1}`}
                  >
                    <SafeImage
                      src={imgUrl}
                      alt=""
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Center: Info, Variants & Offers */}
          <div className="col-lg-4">
            {brand && (
              <Link to={`/brand/${brand.slug}`} className="small fw-bold text-uppercase">
                Visit the {brand.name} Store
              </Link>
            )}
            <h1 className="h4 fw-bold mt-1 mb-2">{product.name}</h1>

            <div className="d-flex flex-wrap align-items-center gap-3 mb-3 pb-3 border-bottom">
              <RatingPill rating={ratingStats.average} count={ratingStats.ratingCount} />
              <span className="small text-secondary">{ratingStats.reviewCount} verified review(s)</span>
              <span className="small text-secondary">SKU: {activeVariant?.sku || product.sku}</span>
            </div>

            {/* Pricing Block */}
            <div className="mb-3">
              <div className="d-flex align-items-baseline gap-2 flex-wrap">
                {discount > 0 && <span className="fs-5 fw-bold text-danger">-{discount}%</span>}
                <span className="fs-3 fw-bold text-dark">{formatINR(currentPrice)}</span>
                {currentMrp > currentPrice && (
                  <span className="nc-price-mrp fs-6">MRP {formatINR(currentMrp)}</span>
                )}
              </div>
              {savings > 0 && (
                <div className="small fw-semibold text-success">
                  You save {formatINR(savings)} ({discount}%)
                </div>
              )}
              <div className="text-secondary mt-1" style={{ fontSize: '12px' }}>
                Inclusive of all taxes (18% GST included · Demo pricing)
              </div>
            </div>

            {/* Variants */}
            {variants.length > 0 && (
              <div className="mb-3 pb-3 border-bottom">
                <div className="small fw-bold mb-2">
                  Selected Option: <span className="text-primary">{activeVariant?.label}</span>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  {variants.map((v) => {
                    const out = Number(v.stock || 0) <= 0;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariantId(v.id);
                          setActiveImageIdx(0);
                          setQuantity(1);
                        }}
                        className={`nc-btn nc-btn-sm ${
                          activeVariant?.id === v.id ? 'nc-btn-navy' : 'nc-btn-outline'
                        } ${out ? 'opacity-50' : ''}`}
                      >
                        {activeVariant?.id === v.id && <Check size={13} />}
                        <span>{v.label}</span>
                        {out && <span className="ms-1 text-danger">(Out)</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Simulated Offers & EMI */}
            <div className="mb-3 pb-3 border-bottom">
              <div className="fw-bold small mb-2 d-flex align-items-center gap-1">
                <Tag size={14} className="text-warning" /> Available Demo Offers
              </div>
              <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
                <li className="p-2 rounded bg-light border">
                  <strong>No-Cost EMI (Simulated):</strong> Starting at {formatINR(emiMonthly)}/month on select cards.
                </li>
                <li className="p-2 rounded bg-light border">
                  <strong>Bank Offer (Demo):</strong> Instant 10% simulated savings with NovaBank Debit/Credit profiles.
                </li>
                {applicableCoupons.slice(0, 2).map((cp) => (
                  <li key={cp.id} className="p-2 rounded bg-light border">
                    <strong>Coupon {cp.code}:</strong> {cp.description}
                  </li>
                ))}
              </ul>
            </div>

            {/* Highlights */}
            <div>
              <div className="fw-bold small mb-2">Key Highlights</div>
              <ul className="small text-secondary ps-3 mb-0">
                {(product.highlights || []).map((h) => (
                  <li key={h} className="mb-1">
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: Purchase & Delivery Box */}
          <div className="col-lg-3">
            <div className="border rounded-3 p-3 bg-light">
              <div className="fs-4 fw-bold text-dark mb-1">{formatINR(currentPrice)}</div>
              <div
                className={`fw-bold small mb-3 ${
                  currentStock <= 0
                    ? 'text-danger'
                    : currentStock <= 5
                    ? 'text-warning'
                    : 'text-success'
                }`}
              >
                {currentStock <= 0
                  ? 'Currently Out of Stock'
                  : currentStock <= 5
                  ? `Hurry! Only ${currentStock} left in stock`
                  : 'In Stock — Ready to Ship'}
              </div>

              {/* Quantity */}
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="small fw-semibold">Quantity:</span>
                <select
                  className="nc-select form-select-sm"
                  style={{ width: 90 }}
                  value={quantity}
                  disabled={currentStock <= 0}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  aria-label="Quantity"
                >
                  {Array.from({ length: Math.min(10, Math.max(1, currentStock)) }, (_, i) => i + 1).map(
                    (num) => (
                      <option key={num} value={num}>
                        {num}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="d-flex flex-column gap-2 mb-3">
                <button
                  type="button"
                  disabled={currentStock <= 0}
                  onClick={handleAddToCart}
                  className="nc-btn nc-btn-amber w-100"
                >
                  <ShoppingCart size={16} /> Add to Cart
                </button>
                <button
                  type="button"
                  disabled={currentStock <= 0}
                  onClick={handleBuyNow}
                  className="nc-btn nc-btn-orange w-100"
                >
                  <Zap size={16} /> Buy Now
                </button>
              </div>

              <div className="d-flex gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => {
                    const added = toggleWishlist(product);
                    toast.success(added ? 'Saved to wishlist' : 'Removed from wishlist');
                  }}
                  className="nc-btn nc-btn-outline nc-btn-sm flex-grow-1"
                >
                  <Heart size={14} fill={isInWishlist(product.id) ? '#dc2626' : 'none'} />
                  {isInWishlist(product.id) ? 'Wishlisted' : 'Wishlist'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const res = toggleCompare(product);
                    if (!res.ok) toast.error(res.error);
                    else toast.success(res.added ? 'Added to compare' : 'Removed from compare');
                  }}
                  className="nc-btn nc-btn-outline nc-btn-sm"
                  title="Compare product"
                >
                  <ArrowLeftRight size={14} />
                  {compareIds.includes(product.id) ? 'Added' : 'Compare'}
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="nc-btn nc-btn-outline nc-btn-sm"
                  aria-label="Share product"
                >
                  <Share2 size={14} />
                </button>
              </div>

              {/* Delivery PIN Checker */}
              <div className="border-top pt-3 mb-3">
                <div className="small fw-bold mb-2 d-flex align-items-center gap-1">
                  <MapPin size={14} className="text-primary" /> Check Delivery (Simulated)
                </div>
                <form
                  className="d-flex gap-2 mb-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setPinCheck(deliveryService.checkPinCode(pinInput));
                  }}
                >
                  <input
                    type="text"
                    maxLength={6}
                    className="nc-input py-1 px-2 small"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="6-digit PIN"
                    aria-label="Delivery PIN code"
                  />
                  <button type="submit" className="nc-btn nc-btn-navy nc-btn-sm">
                    Check
                  </button>
                </form>
                <div className={`small ${pinCheck.serviceable ? 'text-success' : 'text-danger'}`}>
                  {pinCheck.message}
                </div>
              </div>

              {/* Seller, Warranty, Return */}
              <div className="border-top pt-3 small text-secondary d-flex flex-column gap-2">
                <div className="d-flex align-items-center gap-2">
                  <Store size={15} className="text-dark flex-shrink-0" />
                  <span>
                    Sold by <strong className="text-dark">{seller?.name || 'NovaCart Direct'}</strong> ({seller?.rating || 4.7}★)
                  </span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <ShieldCheck size={15} className="text-dark flex-shrink-0" />
                  <span>{product.warranty || '1 Year Demo Warranty'}</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <RotateCcw size={15} className="text-dark flex-shrink-0" />
                  <span>{product.returnPolicy || '7 Days Easy Return (Demo)'}</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <Truck size={15} className="text-dark flex-shrink-0" />
                  <span>Pay on Delivery eligible (Demo)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Frequently Bought Together */}
      {fbtProducts.length > 0 && (
        <section className="nc-card p-3 p-md-4 mb-4">
          <h2 className="h5 fw-bold mb-3">Frequently Bought Together</h2>
          <div className="d-flex flex-wrap align-items-center gap-3">
            {[product, ...fbtProducts].map((item, idx) => (
              <div key={item.id} className="d-flex align-items-center gap-3">
                {idx > 0 && <span className="fs-4 fw-bold text-secondary">+</span>}
                <Link to={`/product/${item.slug}`} className="text-decoration-none text-dark" style={{ width: 150 }}>
                  <div className="border rounded p-2 bg-light mb-1" style={{ height: 110 }}>
                    <SafeImage src={item.thumbnail} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </div>
                  <div className="small fw-semibold nc-line-clamp-1">{item.name}</div>
                  <div className="small fw-bold">{formatINR(item.price)}</div>
                </Link>
              </div>
            ))}
            <div className="ms-md-auto">
              <div className="small text-secondary">Bundle Total:</div>
              <div className="fs-5 fw-bold mb-2">
                {formatINR([product, ...fbtProducts].reduce((s, p) => s + p.price, 0))}
              </div>
              <button type="button" onClick={handleAddBundle} className="nc-btn nc-btn-amber nc-btn-sm">
                Add All to Cart
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Description & Technical Specifications */}
      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div className="nc-card p-4 h-100">
            <h2 className="h5 fw-bold mb-3">Product Description</h2>
            <p className="text-secondary mb-3">{product.description}</p>
            <div className="alert alert-light border small mb-0">
              <strong>Demo Notice:</strong> Product details, specifications, and offers are illustrative demonstration entries for the NovaCart frontend marketplace.
            </div>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="nc-card p-4 h-100">
            <h2 className="h5 fw-bold mb-3">Technical Specifications</h2>
            <table className="table table-sm table-striped mb-0 small">
              <tbody>
                {Object.entries(product.specifications || {}).map(([k, v]) => (
                  <tr key={k}>
                    <th scope="row" className="text-secondary fw-semibold" style={{ width: '40%' }}>
                      {k}
                    </th>
                    <td>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Customer Ratings & Reviews */}
      <section className="nc-card p-4 mb-4" id="reviews">
        <div className="row g-4">
          <div className="col-lg-4 border-end">
            <h2 className="h5 fw-bold mb-2">Customer Reviews</h2>
            <div className="d-flex align-items-center gap-3 mb-3">
              <span className="display-6 fw-bold">{ratingStats.average}</span>
              <div>
                <StarRatingDisplay rating={ratingStats.average} size={18} />
                <div className="small text-secondary">
                  Based on {ratingStats.ratingCount} rating(s) & {ratingStats.reviewCount} approved review(s)
                </div>
              </div>
            </div>

            {[5, 4, 3, 2, 1].map((star) => {
              const count = ratingStats.distribution[star] || 0;
              const pct =
                ratingStats.reviewCount > 0 ? Math.round((count / ratingStats.reviewCount) * 100) : 0;
              return (
                <div key={star} className="d-flex align-items-center gap-2 small mb-2">
                  <span style={{ width: 32 }}>{star}★</span>
                  <div className="progress flex-grow-1" style={{ height: 8 }}>
                    <div className="progress-bar bg-warning" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-secondary" style={{ width: 36 }}>
                    {count}
                  </span>
                </div>
              );
            })}

            {/* Write or Edit Review */}
            <div className="mt-4 pt-3 border-top">
              <h3 className="h6 fw-bold mb-2">
                {editingReviewId ? 'Edit Your Review' : 'Write a Customer Review'}
              </h3>
              {myPendingOrApprovedReview && !editingReviewId ? (
                <div className="p-3 rounded bg-light border small">
                  <div className="fw-semibold mb-1">
                    You reviewed this product ({myPendingOrApprovedReview.status})
                  </div>
                  <div className="text-secondary mb-2">{myPendingOrApprovedReview.title}</div>
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="nc-btn nc-btn-outline nc-btn-sm"
                      onClick={() => {
                        setEditingReviewId(myPendingOrApprovedReview.id);
                        setRevRating(myPendingOrApprovedReview.rating);
                        setRevTitle(myPendingOrApprovedReview.title);
                        setRevDesc(myPendingOrApprovedReview.description);
                      }}
                    >
                      Edit Review
                    </button>
                    <button
                      type="button"
                      className="nc-btn nc-btn-outline nc-btn-sm text-danger"
                      onClick={() => {
                        deleteReview(myPendingOrApprovedReview.id);
                        toast.success('Review deleted');
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="d-flex flex-column gap-2">
                  <div>
                    <label className="nc-form-label mb-1">Rating</label>
                    <div className="d-flex gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          className="btn btn-sm p-1 border-0"
                          onClick={() => setRevRating(s)}
                          aria-label={`Rate ${s} stars`}
                        >
                          <Star
                            size={20}
                            fill={s <= revRating ? '#F59E0B' : 'none'}
                            color={s <= revRating ? '#F59E0B' : '#94A3B8'}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    type="text"
                    className="nc-input py-2 small"
                    placeholder="Headline (e.g. Great build quality)"
                    value={revTitle}
                    onChange={(e) => setRevTitle(e.target.value)}
                  />
                  <textarea
                    rows={3}
                    className="nc-textarea small"
                    placeholder="Share your experience with this product..."
                    value={revDesc}
                    onChange={(e) => setRevDesc(e.target.value)}
                  />
                  <div className="d-flex gap-2">
                    <button type="submit" className="nc-btn nc-btn-primary nc-btn-sm">
                      {editingReviewId ? 'Update Review' : 'Submit Review'}
                    </button>
                    {editingReviewId && (
                      <button
                        type="button"
                        className="nc-btn nc-btn-outline nc-btn-sm"
                        onClick={() => {
                          setEditingReviewId(null);
                          setRevTitle('');
                          setRevDesc('');
                        }}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          </div>

          <div className="col-lg-8">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <div className="fw-bold small">Showing {visibleReviews.length} Approved Review(s)</div>
              <div className="d-flex gap-2">
                <select
                  className="nc-select form-select-sm"
                  style={{ width: 'auto' }}
                  value={reviewStarFilter}
                  onChange={(e) => setReviewStarFilter(e.target.value)}
                  aria-label="Filter reviews by stars"
                >
                  <option value="all">All Stars</option>
                  {[5, 4, 3, 2, 1].map((s) => (
                    <option key={s} value={s}>
                      {s} Stars
                    </option>
                  ))}
                </select>
                <select
                  className="nc-select form-select-sm"
                  style={{ width: 'auto' }}
                  value={reviewSort}
                  onChange={(e) => setReviewSort(e.target.value)}
                  aria-label="Sort reviews"
                >
                  <option value="recent">Most Recent</option>
                  <option value="helpful">Most Helpful</option>
                  <option value="highest">Highest Rating</option>
                  <option value="lowest">Lowest Rating</option>
                </select>
              </div>
            </div>

            {visibleReviews.length === 0 ? (
              <div className="p-4 text-center bg-light rounded border small text-secondary">
                No approved reviews match this filter yet.
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {visibleReviews.map((rev) => (
                  <div key={rev.id} className="border-bottom pb-3">
                    <div className="d-flex align-items-center justify-content-between mb-1">
                      <div className="d-flex align-items-center gap-2">
                        <RatingPill rating={rev.rating} showCount={false} />
                        <strong className="small">{rev.title}</strong>
                      </div>
                      <span className="text-secondary small">{formatDate(rev.createdAt)}</span>
                    </div>
                    <div className="small text-secondary mb-2">
                      By <strong className="text-dark">{rev.reviewerName}</strong>
                      {rev.verifiedPurchase && (
                        <span className="ms-2 text-success fw-semibold d-inline-flex align-items-center gap-1">
                          <CheckCircle2 size={13} /> Verified Purchase
                        </span>
                      )}
                    </div>
                    <p className="small mb-2">{rev.description}</p>
                    <button
                      type="button"
                      className="nc-btn nc-btn-outline nc-btn-sm"
                      onClick={() => {
                        const res = toggleHelpful(rev.id, currentUser?.id);
                        if (!res.ok) toast.error(res.error);
                      }}
                    >
                      <ThumbsUp size={13} /> Helpful ({rev.helpfulVotes || 0})
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="nc-card p-4 mb-4">
        <h2 className="h5 fw-bold mb-3">Frequently Asked Questions</h2>
        <div className="accordion" id="pdpFaq">
          {[
            {
              q: 'Is cash on delivery available for this product?',
              a: 'Yes, simulated Cash on Delivery along with UPI, cards, net banking, and NovaPay wallet are supported at checkout.',
            },
            {
              q: 'How does the warranty and return policy work?',
              a: `${product.warranty}. Eligible delivered orders can request a return within ${product.returnPolicy} directly from My Orders.`,
            },
            {
              q: 'Are prices inclusive of taxes?',
              a: 'Yes, all MRP and selling prices in INR are inclusive of applicable GST.',
            },
          ].map((faq, i) => (
            <div className="accordion-item" key={faq.q}>
              <h3 className="accordion-header">
                <button
                  className={`accordion-button ${i > 0 ? 'collapsed' : ''} fw-semibold small`}
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target={`#faqCollapse${i}`}
                >
                  {faq.q}
                </button>
              </h3>
              <div
                id={`faqCollapse${i}`}
                className={`accordion-collapse collapse ${i === 0 ? 'show' : ''}`}
                data-bs-parent="#pdpFaq"
              >
                <div className="accordion-body small text-secondary">{faq.a}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <section className="nc-card p-3 p-md-4 mb-4">
          <h2 className="h5 fw-bold mb-3">Similar & Related Products</h2>
          <div className="nc-shelf-track nc-scroll-x">
            {similarProducts.map((p) => (
              <ProductCard key={p.id} product={p} variant="compact" />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentProducts.length > 0 && (
        <section className="nc-card p-3 p-md-4 mb-4">
          <h2 className="h5 fw-bold mb-3">Recently Viewed</h2>
          <div className="nc-shelf-track nc-scroll-x">
            {recentProducts.map((p) => (
              <ProductCard key={p.id} product={p} variant="compact" />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Purchase Bar */}
      <div className="nc-pdp-sticky-mobile-bar">
        <button
          type="button"
          disabled={currentStock <= 0}
          onClick={handleAddToCart}
          className="nc-btn nc-btn-amber flex-grow-1"
        >
          Add to Cart
        </button>
        <button
          type="button"
          disabled={currentStock <= 0}
          onClick={handleBuyNow}
          className="nc-btn nc-btn-orange flex-grow-1"
        >
          Buy Now · {formatINR(currentPrice)}
        </button>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="nc-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxOpen(false)}
        >
          <div className="bg-white rounded-3 p-3 position-relative" style={{ maxWidth: 680, width: '95%' }}>
            <button
              type="button"
              className="nc-btn nc-btn-ghost position-absolute top-0 end-0 m-2"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close lightbox"
            >
              <X size={20} />
            </button>
            <SafeImage
              src={gallery[activeImageIdx] || product.thumbnail}
              alt={product.name}
              style={{ width: '100%', maxHeight: '75vh', objectFit: 'contain' }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
