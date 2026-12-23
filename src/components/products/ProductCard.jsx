import { ArrowLeftRight, Eye, Heart, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { useCart, useCategories, useUI, useWishlist } from '../../hooks';
import { calculateDiscountPercentage, formatINR } from '../../utils/format';
import { RatingPill } from '../common/RatingStars';
import { SafeImage } from '../common/SafeImage';

export function ProductCard({ product, variant = 'grid', showAddToCart = true }) {
  const { brandsById } = useCategories();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist, compareIds, toggleCompare } = useWishlist();
  const { openQuickView } = useUI();

  if (!product) return null;

  const brandName = brandsById[product.brandId]?.name || 'NovaCart';
  const discount = calculateDiscountPercentage(product.mrp, product.price);
  const inWishlist = isInWishlist(product.id);
  const inCompare = compareIds.includes(product.id);
  const isOutOfStock = Number(product.stock || 0) <= 0;
  const isLowStock = !isOutOfStock && Number(product.stock) <= Number(product.lowStockThreshold || 5);

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(product);
    toast.success(added ? 'Added to wishlist' : 'Removed from wishlist');
  };

  const handleCompare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = toggleCompare(product);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(res.added ? 'Added to comparison' : 'Removed from comparison');
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    openQuickView(product);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = addToCart(product, { quantity: 1 });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(`Added "${product.name}" to cart`);
  };

  if (variant === 'compact') {
    return (
      <Link to={`/product/${product.slug}`} className="nc-deal-card text-decoration-none">
        <div
          className="mb-2 d-flex align-items-center justify-content-center rounded"
          style={{ aspectRatio: '1 / 1', background: '#f8fafc', padding: 10 }}
        >
          <SafeImage src={product.thumbnail} alt={product.name} style={{ maxHeight: '100%', objectFit: 'contain' }} />
        </div>
        {discount > 0 && (
          <div className="mb-1">
            <span className="nc-badge nc-badge-discount">{discount}% OFF</span>
          </div>
        )}
        <div className="nc-line-clamp-2 text-dark fw-semibold" style={{ fontSize: '13px', minHeight: '2.6em' }}>
          {product.name}
        </div>
        <div className="d-flex align-items-baseline gap-2 mt-1">
          <span className="fw-bold text-dark">{formatINR(product.price)}</span>
          {product.mrp > product.price && (
            <span className="nc-price-mrp">{formatINR(product.mrp)}</span>
          )}
        </div>
      </Link>
    );
  }

  return (
    <article className={`nc-product-card ${variant === 'list' ? 'is-list' : ''}`}>
      <Link to={`/product/${product.slug}`} className="nc-product-media">
        <div className="nc-product-badges-top">
          {discount >= 15 && <span className="nc-badge nc-badge-discount">{discount}% OFF</span>}
          {product.isBestSeller && <span className="nc-badge nc-badge-bestseller">Bestseller</span>}
          {!product.isBestSeller && product.isNewArrival && (
            <span className="nc-badge nc-badge-new">New</span>
          )}
          {!product.isBestSeller && !product.isNewArrival && product.isTrending && (
            <span className="nc-badge nc-badge-trending">Trending</span>
          )}
        </div>

        <div className="nc-product-actions-float">
          <button
            type="button"
            className={`nc-icon-circle-btn ${inWishlist ? 'is-active' : ''}`}
            onClick={handleWishlist}
            aria-label={inWishlist ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            title={inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
          >
            <Heart size={15} fill={inWishlist ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            className="nc-icon-circle-btn"
            onClick={handleQuickView}
            aria-label={`Quick view ${product.name}`}
            title="Quick View"
          >
            <Eye size={15} />
          </button>
          <button
            type="button"
            className={`nc-icon-circle-btn ${inCompare ? 'is-compare' : ''}`}
            onClick={handleCompare}
            aria-label={`Compare ${product.name}`}
            title={inCompare ? 'In Compare List' : 'Add to Compare'}
          >
            <ArrowLeftRight size={14} />
          </button>
        </div>

        <SafeImage src={product.thumbnail} alt={product.name} />
      </Link>

      <div className="nc-product-body">
        <div className="nc-product-brand">{brandName}</div>
        <h3 className="nc-product-title nc-line-clamp-2">
          <Link to={`/product/${product.slug}`}>{product.name}</Link>
        </h3>

        <div>
          <RatingPill rating={product.rating} count={product.ratingCount} />
        </div>

        {variant === 'list' && product.highlights?.length > 0 && (
          <ul className="text-secondary small ps-3 mb-2 mt-1">
            {product.highlights.slice(0, 3).map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        )}

        <div className="nc-price-row">
          <span className="nc-price-current">{formatINR(product.price)}</span>
          {product.mrp > product.price && (
            <span className="nc-price-mrp">{formatINR(product.mrp)}</span>
          )}
          {discount > 0 && <span className="nc-price-off">{discount}% off</span>}
        </div>

        <div className="nc-product-delivery">
          {isOutOfStock ? (
            <span className="text-danger fw-semibold">Currently out of stock</span>
          ) : isLowStock ? (
            <span className="text-warning fw-semibold">Only {product.stock} left in stock</span>
          ) : (
            <span>{product.deliveryEstimate || 'Free delivery (Simulated)'}</span>
          )}
        </div>

        {showAddToCart && (
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAdd}
            className="nc-btn nc-btn-amber nc-btn-sm w-100 mt-2"
          >
            <ShoppingCart size={14} />
            {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
          </button>
        )}
      </div>
    </article>
  );
}
