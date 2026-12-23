import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import { useAuth, useDocumentTitle, useProducts, useReviews } from '../../hooks';
import { RatingStars } from '../../components/common/RatingStars';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDate } from '../../utils/format';

export function AccountReviewsPage() {
  useDocumentTitle('My Reviews — ShopVerse');
  const { currentUser } = useAuth();
  const { reviews } = useReviews();
  const { products } = useProducts();

  const myReviews = (reviews || []).filter((r) => r.customerId === currentUser?.id);

  return (
    <div className="nc-card p-4">
      <h1 className="h4 fw-bold mb-1">My Reviews</h1>
      <p className="text-secondary small mb-4">Your product ratings and feedback.</p>

      {myReviews.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No reviews yet"
          description="Share your experience on products you have purchased."
          actionLabel="Explore Products"
          actionTo="/products"
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {myReviews.map((rev) => {
            const product = products.find((p) => p.id === rev.productId);
            return (
              <div key={rev.id} className="border rounded-3 p-3">
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <div>
                    <Link
                      to={product ? `/products/${product.slug}` : '/products'}
                      className="fw-semibold text-decoration-none"
                    >
                      {product?.name || rev.productId}
                    </Link>
                    <div className="mt-1">
                      <RatingStars rating={rev.rating} size={14} />
                    </div>
                  </div>
                  <span className="text-secondary small">{formatDate(rev.createdAt)}</span>
                </div>
                {rev.title && <div className="fw-semibold small mb-1">{rev.title}</div>}
                <p className="small text-secondary mb-0">{rev.description}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
