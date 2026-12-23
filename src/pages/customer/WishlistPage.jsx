import { Heart, ShoppingCart, Trash2, TrendingDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { EmptyState } from '../../components/common/EmptyState';
import { RatingPill } from '../../components/common/RatingStars';
import { SafeImage } from '../../components/common/SafeImage';
import { useCart, useDocumentTitle, useWishlist } from '../../hooks';
import { calculateDiscountPercentage, formatINR } from '../../utils/format';

export function WishlistPage() {
  useDocumentTitle('My Wishlist');
  const { wishlistProducts, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = (product) => {
    const res = addToCart(product, { quantity: 1 });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toggleWishlist(product);
    toast.success(`Moved "${product.name}" to cart`);
  };

  return (
    <div className="nc-container py-4">
      <Breadcrumbs items={[{ label: 'My Wishlist' }]} />
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h1 className="h3 fw-bold mb-0">My Wishlist ({wishlistProducts.length})</h1>
      </div>

      {wishlistProducts.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your Wishlist is empty"
          description="Save items you love while browsing and track price changes here."
          actionLabel="Browse Products"
          actionTo="/products"
        />
      ) : (
        <div className="row g-3">
          {wishlistProducts.map((prod) => {
            const disc = calculateDiscountPercentage(prod.mrp, prod.price);
            const inStock = prod.stock > 0 && prod.isActive !== false;
            return (
              <div key={prod.id} className="col-sm-6 col-md-4 col-lg-3">
                <div className="nc-card p-3 d-flex flex-column h-100">
                  <Link
                    to={`/product/${prod.slug}`}
                    className="d-flex align-items-center justify-content-center bg-light rounded p-3 mb-2"
                    style={{ aspectRatio: '1 / 1' }}
                  >
                    <SafeImage
                      src={prod.thumbnail}
                      alt={prod.name}
                      style={{ maxHeight: '100%', objectFit: 'contain' }}
                    />
                  </Link>

                  {prod.priceDrop > 0 && (
                    <div className="mb-1">
                      <span className="nc-badge nc-badge-success">
                        <TrendingDown size={11} /> Price dropped by {formatINR(prod.priceDrop)}
                      </span>
                    </div>
                  )}

                  <Link
                    to={`/product/${prod.slug}`}
                    className="fw-semibold text-dark text-decoration-none nc-line-clamp-2 mb-1 small"
                  >
                    {prod.name}
                  </Link>

                  <div className="mb-2">
                    <RatingPill rating={prod.rating} count={prod.ratingCount} />
                  </div>

                  <div className="d-flex align-items-baseline gap-2 mt-auto mb-2">
                    <span className="fw-bold fs-6">{formatINR(prod.price)}</span>
                    {prod.mrp > prod.price && (
                      <span className="nc-price-mrp">{formatINR(prod.mrp)}</span>
                    )}
                    {disc > 0 && <span className="text-success small fw-bold">{disc}% off</span>}
                  </div>

                  <div className={`small fw-semibold mb-2 ${inStock ? 'text-success' : 'text-danger'}`}>
                    {inStock ? 'In Stock' : 'Out of Stock'}
                  </div>

                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      disabled={!inStock}
                      onClick={() => handleMoveToCart(prod)}
                      className="nc-btn nc-btn-amber nc-btn-sm flex-grow-1"
                    >
                      <ShoppingCart size={14} /> Move to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        toggleWishlist(prod);
                        toast.success('Removed from wishlist');
                      }}
                      className="nc-btn nc-btn-outline nc-btn-sm text-danger"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
