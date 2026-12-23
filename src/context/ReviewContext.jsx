import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { reviewService } from '../services/reviewService';
import { storageService } from '../services/storageService';
import { useNotifications } from './NotificationContext';
import { useProducts } from './ProductContext';
import { useSettings } from './SettingsContext';

const ReviewContext = createContext(null);

export function ReviewProvider({ children }) {
  const { resetEpoch } = useSettings();
  const { products, replaceProducts } = useProducts();
  const { pushNotification } = useNotifications();
  const [reviews, setReviews] = useState(() => storageService.get(STORAGE_KEYS.REVIEWS, []));

  useEffect(() => {
    setReviews(storageService.get(STORAGE_KEYS.REVIEWS, []));
  }, [resetEpoch]);

  useEffect(() => {
    return storageService.subscribe((key) => {
      if (key === STORAGE_KEYS.REVIEWS) {
        setReviews(storageService.get(STORAGE_KEYS.REVIEWS, []));
      }
    });
  }, []);

  const syncProductSummary = useCallback(
    (nextReviews, productId) => {
      const target = products.find((p) => p.id === productId);
      if (!target) return;
      const stats = reviewService.computeProductRatingStats(
        nextReviews,
        productId,
        target.rating || 4.3,
        Math.max(10, (target.ratingCount || 50) - (target.reviewCount || 0))
      );
      replaceProducts(
        products.map((p) =>
          p.id === productId
            ? {
                ...p,
                rating: stats.average,
                ratingCount: stats.ratingCount,
                reviewCount: stats.reviewCount,
              }
            : p
        )
      );
    },
    [products, replaceProducts]
  );

  const persist = useCallback((nextReviews, affectedProductId = null) => {
    storageService.set(STORAGE_KEYS.REVIEWS, nextReviews);
    setReviews(nextReviews);
    if (affectedProductId) {
      syncProductSummary(nextReviews, affectedProductId);
    }
  }, [syncProductSummary]);

  const submitReview = useCallback(
    ({ productId, customer, rating, title, description, orders }) => {
      if (!customer) return { ok: false, error: 'Please log in to submit a review.' };
      const existing = reviews.find(
        (r) => r.productId === productId && r.customerId === customer.id
      );
      if (existing) {
        return { ok: false, error: 'You have already submitted a review for this product.' };
      }
      const review = reviewService.createReview({
        productId,
        customer,
        rating,
        title,
        description,
        orders,
      });
      persist([review, ...reviews], productId);
      pushNotification({
        audience: 'admin',
        type: 'info',
        title: 'New Review Awaiting Moderation',
        message: `${customer.name} submitted a ${review.rating}-star review.`,
        link: '/admin/reviews',
      });
      return { ok: true, review };
    },
    [persist, pushNotification, reviews]
  );

  const updateReview = useCallback(
    (reviewId, updates) => {
      const target = reviews.find((r) => r.id === reviewId);
      if (!target) return;
      const next = reviews.map((r) =>
        r.id === reviewId
          ? { ...r, ...updates, status: 'Pending', updatedAt: new Date().toISOString() }
          : r
      );
      persist(next, target.productId);
    },
    [persist, reviews]
  );

  const moderateReview = useCallback(
    (reviewId, status) => {
      const target = reviews.find((r) => r.id === reviewId);
      if (!target) return;
      const next = reviews.map((r) =>
        r.id === reviewId ? { ...r, status, updatedAt: new Date().toISOString() } : r
      );
      persist(next, target.productId);
    },
    [persist, reviews]
  );

  const deleteReview = useCallback(
    (reviewId) => {
      const target = reviews.find((r) => r.id === reviewId);
      const next = reviews.filter((r) => r.id !== reviewId);
      persist(next, target?.productId || null);
    },
    [persist, reviews]
  );

  const toggleHelpful = useCallback(
    (reviewId, userId) => {
      if (!userId) return { ok: false, error: 'Sign in to vote helpful.' };
      const next = reviews.map((r) => {
        if (r.id !== reviewId) return r;
        const voters = r.helpfulVoterIds || [];
        const hasVoted = voters.includes(userId);
        const nextVoters = hasVoted ? voters.filter((id) => id !== userId) : [...voters, userId];
        return {
          ...r,
          helpfulVoterIds: nextVoters,
          helpfulVotes: nextVoters.length,
        };
      });
      persist(next, null);
      return { ok: true };
    },
    [persist, reviews]
  );

  return (
    <ReviewContext.Provider
      value={{
        reviews,
        submitReview,
        updateReview,
        moderateReview,
        deleteReview,
        toggleHelpful,
      }}
    >
      {children}
    </ReviewContext.Provider>
  );
}

export function useReviews() {
  const ctx = useContext(ReviewContext);
  if (!ctx) throw new Error('useReviews must be used inside ReviewProvider');
  return ctx;
}
