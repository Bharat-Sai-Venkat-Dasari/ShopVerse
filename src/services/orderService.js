import {
  CANCELLABLE_STATUSES,
  ORDER_STATUSES,
  isValidOrderTransition,
} from '../constants/orderStatuses';
import { generateId } from '../utils/format';

export const orderService = {
  canCancelOrder(order) {
    if (!order) return false;
    return CANCELLABLE_STATUSES.includes(order.status);
  },

  canRequestReturn(order, returnWindowDays = 7) {
    if (!order || order.status !== ORDER_STATUSES.DELIVERED) return false;
    const deliveredEvent = [...(order.trackingHistory || [])]
      .reverse()
      .find((e) => e.status === ORDER_STATUSES.DELIVERED);
    const refDate = new Date(deliveredEvent?.timestamp || order.updatedAt || order.createdAt);
    const diffDays = (Date.now() - refDate.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays <= Number(returnWindowDays || 7);
  },

  buildOrder({
    customer,
    items,
    address,
    pricing,
    payment,
    deliveryEstimate,
    deliveryMode = 'standard',
  }) {
    const now = new Date().toISOString();
    const orderId = `NC${new Date().getFullYear().toString().slice(-2)}${Math.floor(
      100000 + Math.random() * 900000
    )}`;

    return {
      id: orderId,
      invoiceNumber: `INV-${orderId}`,
      customerId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email,
      items: items.map((item) => ({
        productId: item.productId,
        sku: item.sku,
        name: item.name,
        brandName: item.brandName || '',
        sellerId: item.sellerId || '',
        sellerName: item.sellerName || 'NovaCart Retail',
        categoryId: item.categoryId,
        variantId: item.variantId || null,
        variantLabel: item.variantLabel || '',
        thumbnail: item.thumbnail,
        quantity: Number(item.quantity),
        mrp: Number(item.mrp),
        unitPrice: Number(item.unitPrice),
        lineTotal: Number(item.unitPrice) * Number(item.quantity),
      })),
      addressSnapshot: { ...address },
      pricing: { ...pricing },
      payment: {
        transactionId: payment.transactionId || generateId('PAY'),
        method: payment.method,
        methodOption: payment.methodOption || '',
        status: payment.status,
        paidAt: payment.paidAt || null,
      },
      deliveryMode,
      deliveryEstimate: deliveryEstimate || '3–5 business days (Simulated)',
      status: ORDER_STATUSES.ORDER_PLACED,
      inventoryRestored: false,
      cancellation: null,
      returnInfo: null,
      refundInfo: null,
      trackingHistory: [
        {
          id: generateId('TRK'),
          status: ORDER_STATUSES.ORDER_PLACED,
          message: 'Order placed successfully and queued for confirmation.',
          location: 'NovaCart Fulfillment Hub',
          timestamp: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
  },

  transitionOrderStatus(order, nextStatus, { note = '', location = 'NovaCart Logistics Hub' } = {}) {
    if (!order) return { ok: false, error: 'Order not found.' };
    if (!isValidOrderTransition(order.status, nextStatus)) {
      return {
        ok: false,
        error: `Invalid transition from "${order.status}" to "${nextStatus}".`,
      };
    }

    const now = new Date().toISOString();
    const defaultMessages = {
      [ORDER_STATUSES.CONFIRMED]: 'Order confirmed by seller and awaiting packaging.',
      [ORDER_STATUSES.PACKED]: 'Items securely packed and labeled for dispatch.',
      [ORDER_STATUSES.SHIPPED]: 'Package handed over to simulated carrier.',
      [ORDER_STATUSES.OUT_FOR_DELIVERY]: 'Delivery partner is out for delivery today.',
      [ORDER_STATUSES.DELIVERED]: 'Order delivered successfully.',
      [ORDER_STATUSES.CANCELLED]: 'Order cancelled.',
      [ORDER_STATUSES.RETURN_REQUESTED]: 'Customer requested a return.',
      [ORDER_STATUSES.RETURN_APPROVED]: 'Return request approved; pickup scheduled.',
      [ORDER_STATUSES.RETURN_REJECTED]: 'Return request rejected after policy check.',
      [ORDER_STATUSES.RETURNED]: 'Returned item received and inspected.',
      [ORDER_STATUSES.REFUNDED]: 'Simulated refund completed.',
    };

    const updatedOrder = {
      ...order,
      status: nextStatus,
      updatedAt: now,
      trackingHistory: [
        ...(order.trackingHistory || []),
        {
          id: generateId('TRK'),
          status: nextStatus,
          message: note || defaultMessages[nextStatus] || `Status updated to ${nextStatus}`,
          location,
          timestamp: now,
        },
      ],
    };

    return { ok: true, order: updatedOrder };
  },
};
