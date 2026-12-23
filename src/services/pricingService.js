import { couponService } from './couponService';

/**
 * Centralized pricing calculation used across Cart, Checkout, Order creation, and Invoices.
 * Tax Representation Note: In accordance with Indian retail MRP regulations,
 * all displayed selling prices are inclusive of applicable GST (estimated 18% GST share
 * is surfaced purely for informational breakdown without double-counting).
 */
export const pricingService = {
  calculateSummary({
    items = [],
    couponCode = '',
    coupons = [],
    orders = [],
    customerId = null,
    deliveryMode = 'standard',
    settings = { standardDeliveryCharge: 49, freeDeliveryThreshold: 499, expressDeliveryCharge: 99 },
    now = new Date(),
  }) {
    const selectedItems = items.filter((item) => item.selected !== false && item.quantity > 0);

    const totalMrp = selectedItems.reduce(
      (sum, item) => sum + Math.round(Number(item.mrp || item.unitPrice || 0)) * Number(item.quantity || 0),
      0
    );

    const subtotal = selectedItems.reduce(
      (sum, item) => sum + Math.round(Number(item.unitPrice || 0)) * Number(item.quantity || 0),
      0
    );

    const productDiscount = Math.max(0, totalMrp - subtotal);

    let couponResult = { valid: false, discountAmount: 0, freeShipping: false, code: '' };
    if (couponCode && selectedItems.length > 0) {
      couponResult = couponService.evaluateCoupon({
        code: couponCode,
        coupons,
        items: selectedItems,
        customerId,
        orders,
        now,
      });
    }

    const couponDiscount = couponResult.valid
      ? Math.min(couponResult.discountAmount, subtotal)
      : 0;

    const discountedSubtotal = Math.max(0, subtotal - couponDiscount);
    const standardFee = Number(settings?.standardDeliveryCharge ?? 49);
    const freeThreshold = Number(settings?.freeDeliveryThreshold ?? 499);
    const expressFee = Number(settings?.expressDeliveryCharge ?? 99);

    let deliveryCharge = 0;
    if (selectedItems.length > 0) {
      if (deliveryMode === 'express') {
        deliveryCharge = expressFee;
      } else if (couponResult.valid && couponResult.freeShipping) {
        deliveryCharge = 0;
      } else if (discountedSubtotal >= freeThreshold) {
        deliveryCharge = 0;
      } else {
        deliveryCharge = standardFee;
      }
    }

    const finalPayable = Math.max(0, discountedSubtotal + deliveryCharge);
    const includedGst = Math.round(discountedSubtotal - discountedSubtotal / 1.18);
    const deliverySaved =
      selectedItems.length > 0 && deliveryMode !== 'express' && deliveryCharge === 0 ? standardFee : 0;
    const totalSavings = productDiscount + couponDiscount + deliverySaved;

    return {
      itemCount: selectedItems.reduce((sum, i) => sum + Number(i.quantity || 0), 0),
      totalMrp,
      subtotal,
      productDiscount,
      couponCode: couponResult.valid ? couponResult.code : '',
      couponDiscount,
      couponError: couponCode && !couponResult.valid ? couponResult.error : null,
      couponFreeShipping: Boolean(couponResult.valid && couponResult.freeShipping),
      deliveryMode,
      deliveryCharge,
      deliverySaved,
      includedGst,
      finalPayable,
      totalSavings,
    };
  },
};
