import { ORDER_STATUSES } from '../constants/orderStatuses';
import { generateId } from '../utils/format';

export const reviewService = {
  getApprovedForProduct(reviews, productId) {
    return reviews.filter((r) => r.productId === productId && r.status === 'Approved');
  },

  computeProductRatingStats(reviews, productId, baselineRating = 4.3, baselineCount = 0) {
    const approved = this.getApprovedForProduct(reviews, productId);
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    approved.forEach((r) => {
      const star = Math.min(5, Math.max(1, Math.round(Number(r.rating || 5))));
      distribution[star] += 1;
    });

    if (approved.length === 0) {
      return {
        average: Number(baselineRating || 0),
        reviewCount: 0,
        ratingCount: Number(baselineCount || 0),
        distribution,
      };
    }

    const reviewSum = approved.reduce((sum, r) => sum + Number(r.rating || 0), 0);
    const totalRatings = Number(baselineCount || 0) + approved.length;
    const weightedSum = Number(baselineRating || 4.2) * Number(baselineCount || 0) + reviewSum;
    const average = totalRatings > 0 ? Number((weightedSum / totalRatings).toFixed(1)) : 0;

    return {
      average,
      reviewCount: approved.length,
      ratingCount: totalRatings,
      distribution,
    };
  },

  hasVerifiedPurchase(orders, customerId, productId) {
    if (!customerId) return false;
    return orders.some(
      (o) =>
        o.customerId === customerId &&
        o.status === ORDER_STATUSES.DELIVERED &&
        (o.items || []).some((i) => i.productId === productId)
    );
  },

  createReview({ productId, customer, rating, title, description, orders }) {
    const now = new Date().toISOString();
    return {
      id: generateId('REV'),
      productId,
      customerId: customer.id,
      reviewerName: customer.name,
      rating: Math.min(5, Math.max(1, Number(rating || 5))),
      title: String(title || '').trim(),
      description: String(description || '').trim(),
      verifiedPurchase: this.hasVerifiedPurchase(orders, customer.id, productId),
      helpfulVotes: 0,
      helpfulVoterIds: [],
      status: 'Pending', // Requires admin moderation before public aggregation
      createdAt: now,
      updatedAt: now,
    };
  },
};
