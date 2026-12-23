export const ORDER_STATUSES = {
  ORDER_PLACED: 'Order Placed',
  CONFIRMED: 'Confirmed',
  PACKED: 'Packed',
  SHIPPED: 'Shipped',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  RETURN_REQUESTED: 'Return Requested',
  RETURN_APPROVED: 'Return Approved',
  RETURN_REJECTED: 'Return Rejected',
  RETURNED: 'Returned',
  REFUNDED: 'Refunded',
};

export const ORDER_STATUS_LIST = Object.values(ORDER_STATUSES);

export const ORDER_STATUS_TRANSITIONS = {
  [ORDER_STATUSES.ORDER_PLACED]: [ORDER_STATUSES.CONFIRMED, ORDER_STATUSES.CANCELLED],
  [ORDER_STATUSES.CONFIRMED]: [ORDER_STATUSES.PACKED, ORDER_STATUSES.CANCELLED],
  [ORDER_STATUSES.PACKED]: [ORDER_STATUSES.SHIPPED, ORDER_STATUSES.CANCELLED],
  [ORDER_STATUSES.SHIPPED]: [ORDER_STATUSES.OUT_FOR_DELIVERY],
  [ORDER_STATUSES.OUT_FOR_DELIVERY]: [ORDER_STATUSES.DELIVERED],
  [ORDER_STATUSES.DELIVERED]: [ORDER_STATUSES.RETURN_REQUESTED],
  [ORDER_STATUSES.RETURN_REQUESTED]: [ORDER_STATUSES.RETURN_APPROVED, ORDER_STATUSES.RETURN_REJECTED],
  [ORDER_STATUSES.RETURN_APPROVED]: [ORDER_STATUSES.RETURNED],
  [ORDER_STATUSES.RETURN_REJECTED]: [],
  [ORDER_STATUSES.RETURNED]: [ORDER_STATUSES.REFUNDED],
  [ORDER_STATUSES.CANCELLED]: [ORDER_STATUSES.REFUNDED],
  [ORDER_STATUSES.REFUNDED]: [],
};

export const CANCELLABLE_STATUSES = [
  ORDER_STATUSES.ORDER_PLACED,
  ORDER_STATUSES.CONFIRMED,
  ORDER_STATUSES.PACKED,
];

export const ORDER_TIMELINE_STEPS = [
  ORDER_STATUSES.ORDER_PLACED,
  ORDER_STATUSES.CONFIRMED,
  ORDER_STATUSES.PACKED,
  ORDER_STATUSES.SHIPPED,
  ORDER_STATUSES.OUT_FOR_DELIVERY,
  ORDER_STATUSES.DELIVERED,
];

export function isValidOrderTransition(fromStatus, toStatus) {
  if (!fromStatus || !toStatus) return false;
  const allowed = ORDER_STATUS_TRANSITIONS[fromStatus] || [];
  return allowed.includes(toStatus);
}

export function getStatusBadgeTone(status) {
  switch (status) {
    case ORDER_STATUSES.DELIVERED:
    case ORDER_STATUSES.REFUNDED:
    case 'Approved':
    case 'Completed':
    case 'Resolved':
    case 'Active':
      return 'success';
    case ORDER_STATUSES.CANCELLED:
    case ORDER_STATUSES.RETURN_REJECTED:
    case 'Rejected':
    case 'Failed':
    case 'Inactive':
    case 'Out of Stock':
      return 'danger';
    case ORDER_STATUSES.RETURN_REQUESTED:
    case ORDER_STATUSES.RETURN_APPROVED:
    case ORDER_STATUSES.RETURNED:
    case 'Pending':
    case 'Low Stock':
    case 'Waiting for Customer':
      return 'warning';
    default:
      return 'info';
  }
}
