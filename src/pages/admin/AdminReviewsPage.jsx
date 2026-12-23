import { Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useDocumentTitle, useReviews } from '../../hooks';
import { RatingStars } from '../../components/common/RatingStars';
import { formatDate } from '../../utils/format';

export function AdminReviewsPage() {
  useDocumentTitle('Reviews — Admin — ShopVerse');
  const { reviews, deleteReview } = useReviews();

  return (
    <div className="nc-card p-4">
      <h1 className="h4 fw-bold mb-1">Customer Reviews ({reviews?.length || 0})</h1>
      <p className="text-secondary small mb-4">Moderate product ratings and feedback.</p>

      <div className="table-responsive">
        <table className="table align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th>Product</th>
              <th>User</th>
              <th>Rating</th>
              <th>Comment</th>
              <th>Date</th>
              <th className="text-end">Action</th>
            </tr>
          </thead>
          <tbody>
            {(reviews || []).slice(0, 30).map((r) => (
              <tr key={r.id}>
                <td className="small fw-semibold">{r.productId}</td>
                <td className="small">{r.reviewerName || 'Customer'}</td>
                <td>
                  <RatingStars rating={r.rating} size={13} />
                </td>
                <td className="small text-secondary" style={{ maxWidth: 260 }}>
                  {r.description}
                </td>
                <td className="small text-secondary">{formatDate(r.createdAt)}</td>
                <td className="text-end">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => {
                      deleteReview?.(r.id);
                      toast.success('Review removed.');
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
