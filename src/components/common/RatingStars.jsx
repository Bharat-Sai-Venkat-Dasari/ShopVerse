import { Star } from 'lucide-react';
import { formatCount } from '../../utils/format';

export function RatingPill({ rating = 0, count = null, showCount = true }) {
  const r = Number(rating || 0).toFixed(1);
  const isMid = Number(rating) < 4.0;
  return (
    <span className="d-inline-flex align-items-center gap-2">
      <span className={`nc-rating-pill ${isMid ? 'is-mid' : ''}`}>
        <span>{r}</span>
        <Star size={11} fill="currentColor" aria-hidden="true" />
      </span>
      {showCount && count !== null && count !== undefined && (
        <span className="text-secondary" style={{ fontSize: '12px' }}>
          ({formatCount(count)})
        </span>
      )}
    </span>
  );
}

export function StarRatingDisplay({ rating = 0, size = 15 }) {
  const full = Math.round(Number(rating || 0));
  return (
    <span className="d-inline-flex align-items-center gap-1" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          fill={star <= full ? '#F59E0B' : 'none'}
          color={star <= full ? '#F59E0B' : '#CBD5E1'}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export const RatingStars = RatingPill;
