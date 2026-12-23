import { ORDER_STATUSES } from '../constants/orderStatuses';

/**
 * Validate and evaluate a coupon against cart/checkout line items.
 * Never allows negative totals or discounts exceeding eligible items.
 */
export const couponService = {
  evaluateCoupon({
    code,
    coupons = [],
    items = [],
    customerId = null,
    orders = [],
    now = new Date(),
  }) {
    const cleanCode = String(code || '').trim().toUpperCase();
    if (!cleanCode) {
      return { valid: false, error: 'Please enter a coupon code.' };
    }

    const coupon = coupons.find((c) => String(c.code || '').toUpperCase() === cleanCode);
    if (!coupon) {
      return { valid: false, error: `Coupon "${cleanCode}" is not recognized.` };
    }

    if (!coupon.isActive) {
      return { valid: false, error: `Coupon "${cleanCode}" is currently inactive.` };
    }

    const start = coupon.startDate ? new Date(coupon.startDate) : null;
    const expiry = coupon.expiryDate ? new Date(coupon.expiryDate) : null;
    if (start && now < start) {
      return { valid: false, error: `Coupon "${cleanCode}" is not active yet.` };
    }
    if (expiry && now > expiry) {
      return { valid: false, error: `Coupon "${cleanCode}" has expired.` };
    }

    if (coupon.usageLimit && Number(coupon.usedCount || 0) >= Number(coupon.usageLimit)) {
      return { valid: false, error: `Coupon "${cleanCode}" has reached its usage limit.` };
    }

    // Customer-specific restriction checks
    const customerOrders = customerId
      ? orders.filter(
          (o) => o.customerId === customerId && o.status !== ORDER_STATUSES.CANCELLED
        )
      : [];

    if (coupon.isFirstOrderOnly) {
      if (!customerId) {
        return { valid: false, error: `Sign in to verify first-order eligibility for "${cleanCode}".` };
      }
      if (customerOrders.length > 0) {
        return { valid: false, error: `Coupon "${cleanCode}" is valid only on your first order.` };
      }
    }

    if (coupon.perUserLimit && customerId) {
      const userUses = customerOrders.filter(
        (o) => String(o.pricing?.couponCode || '').toUpperCase() === cleanCode
      ).length;
      if (userUses >= coupon.perUserLimit) {
        return { valid: false, error: `You have already used "${cleanCode}" the maximum allowed times.` };
      }
    }

    const activeItems = items.filter((i) => i.selected !== false);
    const totalSubtotal = activeItems.reduce(
      (sum, item) => sum + Number(item.unitPrice || 0) * Number(item.quantity || 0),
      0
    );

    if (totalSubtotal <= 0) {
      return { valid: false, error: 'Add eligible items to apply a coupon.' };
    }

    const hasCatFilter = Array.isArray(coupon.eligibleCategories) && coupon.eligibleCategories.length > 0;
    const hasProdFilter = Array.isArray(coupon.eligibleProducts) && coupon.eligibleProducts.length > 0;

    const eligibleItems = activeItems.filter((item) => {
      if (!hasCatFilter && !hasProdFilter) return true;
      const catMatch = hasCatFilter && coupon.eligibleCategories.includes(item.categoryId);
      const prodMatch = hasProdFilter && coupon.eligibleProducts.includes(item.productId);
      return catMatch || prodMatch;
    });

    const eligibleSubtotal = eligibleItems.reduce(
      (sum, item) => sum + Number(item.unitPrice || 0) * Number(item.quantity || 0),
      0
    );

    if (eligibleSubtotal <= 0) {
      return {
        valid: false,
        error: `Coupon "${cleanCode}" does not apply to the selected items in your cart.`,
      };
    }

    const minPurchase = Number(coupon.minPurchaseAmount || 0);
    if (eligibleSubtotal < minPurchase) {
      return {
        valid: false,
        error: `Minimum eligible spend of ₹${minPurchase.toLocaleString('en-IN')} is required for "${cleanCode}".`,
      };
    }

    let discountAmount = 0;
    let freeShipping = false;

    if (coupon.discountType === 'free_shipping') {
      freeShipping = true;
      discountAmount = 0;
    } else if (coupon.discountType === 'percentage') {
      const rawDiscount = Math.round((eligibleSubtotal * Number(coupon.discountValue || 0)) / 100);
      const cap = coupon.maxDiscount ? Number(coupon.maxDiscount) : rawDiscount;
      discountAmount = Math.min(rawDiscount, cap, eligibleSubtotal);
    } else {
      discountAmount = Math.min(Number(coupon.discountValue || 0), eligibleSubtotal);
    }

    discountAmount = Math.max(0, Math.round(discountAmount));

    return {
      valid: true,
      coupon,
      code: cleanCode,
      discountAmount,
      freeShipping,
      eligibleSubtotal,
    };
  },
};
