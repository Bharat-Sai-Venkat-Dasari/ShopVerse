import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ORDER_STATUSES } from '../constants/orderStatuses';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { inventoryService } from '../services/inventoryService';
import { orderService } from '../services/orderService';
import { paymentService } from '../services/paymentService';
import { pricingService } from '../services/pricingService';
import { storageService } from '../services/storageService';
import { generateId } from '../utils/format';
import { useAuth } from './AuthContext';
import { useCart } from './CartContext';
import { useCoupons } from './CouponContext';
import { useInventory } from './InventoryContext';
import { useNotifications } from './NotificationContext';
import { useProducts } from './ProductContext';
import { useSettings } from './SettingsContext';

const OrderContext = createContext(null);

export function OrderProvider({ children }) {
  const { resetEpoch, settings } = useSettings();
  const { currentUser } = useAuth();
  const { products } = useProducts();
  const { deductForOrder, restoreForOrder } = useInventory();
  const { coupons, incrementCouponUsage } = useCoupons();
  const { pushNotification } = useNotifications();
  const { removePurchasedItems, clearBuyNow, setAppliedCoupon } = useCart();

  const [orders, setOrders] = useState(() => storageService.get(STORAGE_KEYS.ORDERS, []));
  const [returns, setReturns] = useState(() => storageService.get(STORAGE_KEYS.RETURNS, []));
  const [refunds, setRefunds] = useState(() => storageService.get(STORAGE_KEYS.REFUNDS, []));

  useEffect(() => {
    setOrders(storageService.get(STORAGE_KEYS.ORDERS, []));
    setReturns(storageService.get(STORAGE_KEYS.RETURNS, []));
    setRefunds(storageService.get(STORAGE_KEYS.REFUNDS, []));
  }, [resetEpoch]);

  useEffect(() => {
    return storageService.subscribe((key) => {
      if (key === STORAGE_KEYS.ORDERS) setOrders(storageService.get(STORAGE_KEYS.ORDERS, []));
      if (key === STORAGE_KEYS.RETURNS) setReturns(storageService.get(STORAGE_KEYS.RETURNS, []));
      if (key === STORAGE_KEYS.REFUNDS) setRefunds(storageService.get(STORAGE_KEYS.REFUNDS, []));
    });
  }, []);

  const persistOrders = useCallback((next) => {
    storageService.set(STORAGE_KEYS.ORDERS, next);
    setOrders(next);
  }, []);

  const persistReturns = useCallback((next) => {
    storageService.set(STORAGE_KEYS.RETURNS, next);
    setReturns(next);
  }, []);

  const persistRefunds = useCallback((next) => {
    storageService.set(STORAGE_KEYS.REFUNDS, next);
    setRefunds(next);
  }, []);

  const placeOrder = useCallback(
    async ({
      items,
      address,
      couponCode = '',
      deliveryMode = 'standard',
      deliveryEstimate = '',
      paymentMethod,
      paymentOption,
      simulatePaymentFailure = false,
      isBuyNow = false,
    }) => {
      if (!currentUser || currentUser.isActive === false) {
        return { ok: false, error: 'Active customer sign-in is required to place an order.' };
      }
      if (!items || items.length === 0) {
        return { ok: false, error: 'No items selected for checkout.' };
      }
      if (!address) {
        return { ok: false, error: 'Please select or add a delivery address.' };
      }

      // 1. Revalidate stock immediately before payment/order creation
      const stockCheck = inventoryService.validateItemsStock(items, products);
      if (!stockCheck.valid) {
        return { ok: false, error: stockCheck.errors[0] };
      }

      // 2. Recompute authoritative pricing & coupon validation
      const pricing = pricingService.calculateSummary({
        items,
        couponCode,
        coupons,
        orders,
        customerId: currentUser.id,
        deliveryMode,
        settings,
      });

      if (couponCode && pricing.couponError) {
        return { ok: false, error: pricing.couponError };
      }

      // 3. Process simulated payment before mutating stock or creating order
      const payResult = await paymentService.processSimulatedPayment({
        method: paymentMethod,
        option: paymentOption,
        amount: pricing.finalPayable,
        simulateFailure: simulatePaymentFailure,
      });

      if (!payResult.success) {
        return { ok: false, error: payResult.error };
      }

      // 4. Create immutable order snapshot and commit stock + cart cleanup atomically
      const newOrder = orderService.buildOrder({
        customer: currentUser,
        items,
        address,
        pricing,
        payment: payResult,
        deliveryEstimate,
        deliveryMode,
      });

      deductForOrder(newOrder);
      persistOrders([newOrder, ...orders]);

      if (pricing.couponCode) {
        incrementCouponUsage(pricing.couponCode);
      }

      if (isBuyNow) {
        clearBuyNow();
      } else {
        removePurchasedItems(items);
        setAppliedCoupon('');
      }

      pushNotification({
        audience: 'customer',
        userId: currentUser.id,
        type: 'success',
        title: `Order ${newOrder.id} Confirmed`,
        message: `Thank you for shopping with NovaCart! Total payable ₹${newOrder.pricing.finalPayable.toLocaleString('en-IN')}.`,
        link: `/account/orders/${newOrder.id}`,
      });

      pushNotification({
        audience: 'admin',
        type: 'info',
        title: `New Order ${newOrder.id}`,
        message: `${currentUser.name} placed an order worth ₹${newOrder.pricing.finalPayable.toLocaleString('en-IN')}.`,
        link: `/admin/orders/${newOrder.id}`,
      });

      return { ok: true, order: newOrder };
    },
    [
      clearBuyNow,
      coupons,
      currentUser,
      deductForOrder,
      incrementCouponUsage,
      orders,
      persistOrders,
      products,
      pushNotification,
      removePurchasedItems,
      setAppliedCoupon,
      settings,
    ]
  );

  const updateOrderStatus = useCallback(
    (orderId, nextStatus, { note = '', location = 'NovaCart Fulfillment Hub' } = {}) => {
      const target = orders.find((o) => o.id === orderId);
      const transition = orderService.transitionOrderStatus(target, nextStatus, { note, location });
      if (!transition.ok) return transition;

      let finalOrder = transition.order;

      if (nextStatus === ORDER_STATUSES.CANCELLED && !finalOrder.inventoryRestored) {
        const res = restoreForOrder(finalOrder, 'Order Cancelled');
        if (res.restored) {
          finalOrder = { ...finalOrder, inventoryRestored: true };
        }
      }

      if (nextStatus === ORDER_STATUSES.DELIVERED && finalOrder.payment?.method === 'cod') {
        finalOrder = {
          ...finalOrder,
          payment: { ...finalOrder.payment, status: 'Paid', paidAt: new Date().toISOString() },
        };
      }

      persistOrders(orders.map((o) => (o.id === orderId ? finalOrder : o)));

      pushNotification({
        audience: 'customer',
        userId: finalOrder.customerId,
        type: nextStatus === ORDER_STATUSES.CANCELLED ? 'warning' : 'info',
        title: `Order ${orderId}: ${nextStatus}`,
        message: note || `Your order status has been updated to ${nextStatus}.`,
        link: `/account/orders/${orderId}`,
      });

      return { ok: true, order: finalOrder };
    },
    [orders, persistOrders, pushNotification, restoreForOrder]
  );

  const cancelCustomerOrder = useCallback(
    (orderId, reason, actor = 'customer') => {
      const target = orders.find((o) => o.id === orderId);
      if (!target) return { ok: false, error: 'Order not found.' };
      if (!orderService.canCancelOrder(target)) {
        return { ok: false, error: `Orders in "${target.status}" state cannot be cancelled.` };
      }

      const res = updateOrderStatus(orderId, ORDER_STATUSES.CANCELLED, {
        note: `Cancelled by ${actor}. Reason: ${reason || 'Changed mind'}`,
      });
      if (!res.ok) return res;

      const withCancelMeta = {
        ...res.order,
        cancellation: {
          reason: reason || 'Changed mind',
          cancelledAt: new Date().toISOString(),
        },
      };

      // Automatically record refund if prepaid
      let finalOrder = withCancelMeta;
      if (target.payment?.status === 'Paid' && !refunds.some((r) => r.orderId === orderId)) {
        const refundRec = {
          id: generateId('RFD'),
          orderId,
          customerId: target.customerId,
          customerName: target.customerName,
          amount: target.pricing.finalPayable,
          reason: 'Cancelled Prepaid Order Refund',
          status: 'Pending',
          createdAt: new Date().toISOString(),
          completedAt: null,
        };
        persistRefunds([refundRec, ...refunds]);
        finalOrder = {
          ...withCancelMeta,
          refundInfo: {
            refundId: refundRec.id,
            amount: refundRec.amount,
            status: 'Pending',
          },
        };
      }

      persistOrders(orders.map((o) => (o.id === orderId ? finalOrder : o)));
      return { ok: true, order: finalOrder };
    },
    [orders, persistOrders, persistRefunds, refunds, updateOrderStatus]
  );

  const requestOrderReturn = useCallback(
    (orderId, reason) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target) return { ok: false, error: 'Order not found.' };
      if (!orderService.canRequestReturn(target, settings.returnWindowDays)) {
        return { ok: false, error: 'This order is not eligible for return.' };
      }

      const res = updateOrderStatus(orderId, ORDER_STATUSES.RETURN_REQUESTED, {
        note: `Return requested by customer: ${reason}`,
      });
      if (!res.ok) return res;

      const returnRecord = {
        id: generateId('RET'),
        orderId,
        customerId: target.customerId,
        customerName: target.customerName,
        reason,
        conditionNote: '',
        status: 'Pending',
        restocked: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      persistReturns([returnRecord, ...returns]);

      const updated = {
        ...res.order,
        returnInfo: { returnId: returnRecord.id, reason, requestedAt: returnRecord.createdAt },
      };
      persistOrders(orders.map((o) => (o.id === orderId ? updated : o)));

      pushNotification({
        audience: 'admin',
        type: 'warning',
        title: `New Return Request (${orderId})`,
        message: `${target.customerName} requested a return: ${reason}`,
        link: '/admin/returns',
      });

      return { ok: true, returnRecord };
    },
    [orders, persistOrders, persistReturns, pushNotification, returns, settings.returnWindowDays, updateOrderStatus]
  );

  const processReturnDecision = useCallback(
    (returnId, { decision, conditionNote = '', restock = true }) => {
      const ret = returns.find((r) => r.id === returnId);
      if (!ret) return { ok: false, error: 'Return record not found.' };
      const order = orders.find((o) => o.id === ret.orderId);
      if (!order) return { ok: false, error: 'Linked order not found.' };

      const now = new Date().toISOString();

      if (decision === 'Approved') {
        const res = updateOrderStatus(order.id, ORDER_STATUSES.RETURN_APPROVED, {
          note: 'Return approved by admin; pickup scheduled.',
        });
        if (!res.ok) return res;
        persistReturns(
          returns.map((r) => (r.id === returnId ? { ...r, status: 'Approved', updatedAt: now } : r))
        );
        return { ok: true };
      }

      if (decision === 'Rejected') {
        const res = updateOrderStatus(order.id, ORDER_STATUSES.RETURN_REJECTED, {
          note: conditionNote || 'Return rejected by admin policy check.',
        });
        if (!res.ok) return res;
        persistReturns(
          returns.map((r) =>
            r.id === returnId ? { ...r, status: 'Rejected', conditionNote, updatedAt: now } : r
          )
        );
        return { ok: true };
      }

      if (decision === 'Completed') {
        const res = updateOrderStatus(order.id, ORDER_STATUSES.RETURNED, {
          note: `Returned item received (${conditionNote || 'Good condition'}).`,
        });
        if (!res.ok) return res;

        let nextOrder = res.order;
        let didRestock = false;
        if (restock && !nextOrder.inventoryRestored) {
          const invRes = restoreForOrder(nextOrder, 'Return Completed');
          if (invRes.restored) {
            nextOrder = { ...nextOrder, inventoryRestored: true };
            didRestock = true;
          }
        }

        // Create pending refund if not already created
        if (!refunds.some((rf) => rf.orderId === order.id)) {
          const refundRec = {
            id: generateId('RFD'),
            orderId: order.id,
            customerId: order.customerId,
            customerName: order.customerName,
            amount: order.pricing.finalPayable,
            reason: `Return Refund (${ret.id})`,
            status: 'Pending',
            createdAt: now,
            completedAt: null,
          };
          persistRefunds([refundRec, ...refunds]);
          nextOrder = {
            ...nextOrder,
            refundInfo: { refundId: refundRec.id, amount: refundRec.amount, status: 'Pending' },
          };
        }

        persistOrders(orders.map((o) => (o.id === order.id ? nextOrder : o)));
        persistReturns(
          returns.map((r) =>
            r.id === returnId
              ? { ...r, status: 'Completed', conditionNote, restocked: didRestock, updatedAt: now }
              : r
          )
        );
        return { ok: true };
      }

      return { ok: false, error: 'Unsupported return action.' };
    },
    [orders, persistOrders, persistRefunds, persistReturns, refunds, restoreForOrder, returns, updateOrderStatus]
  );

  const completeRefund = useCallback(
    (refundId) => {
      const target = refunds.find((r) => r.id === refundId);
      if (!target) return { ok: false, error: 'Refund record not found.' };
      if (target.status === 'Completed') {
        return { ok: false, error: 'Refund has already been completed (duplicate prevented).' };
      }
      const now = new Date().toISOString();
      persistRefunds(
        refunds.map((r) =>
          r.id === refundId ? { ...r, status: 'Completed', completedAt: now } : r
        )
      );

      const linkedOrder = orders.find((o) => o.id === target.orderId);
      if (linkedOrder) {
        const canMoveToRefunded =
          linkedOrder.status === ORDER_STATUSES.RETURNED ||
          linkedOrder.status === ORDER_STATUSES.CANCELLED;
        let nextOrder = linkedOrder;
        if (canMoveToRefunded) {
          const trans = orderService.transitionOrderStatus(linkedOrder, ORDER_STATUSES.REFUNDED, {
            note: `Simulated refund of ₹${target.amount.toLocaleString('en-IN')} completed.`,
          });
          if (trans.ok) nextOrder = trans.order;
        }
        nextOrder = {
          ...nextOrder,
          payment: { ...nextOrder.payment, status: 'Refunded' },
          refundInfo: {
            refundId: target.id,
            amount: target.amount,
            status: 'Completed',
            refundedAt: now,
          },
        };
        persistOrders(orders.map((o) => (o.id === linkedOrder.id ? nextOrder : o)));
        pushNotification({
          audience: 'customer',
          userId: linkedOrder.customerId,
          type: 'success',
          title: `Refund Completed (${linkedOrder.id})`,
          message: `Simulated refund of ₹${target.amount.toLocaleString('en-IN')} has been processed.`,
          link: `/account/orders/${linkedOrder.id}`,
        });
      }
      return { ok: true };
    },
    [orders, persistOrders, persistRefunds, pushNotification, refunds]
  );

  const createRefundForOrder = useCallback(
    (orderId, reason = 'Admin Issued Refund') => {
      const order = orders.find((o) => o.id === orderId);
      if (!order) return { ok: false, error: 'Order not found.' };
      if (refunds.some((r) => r.orderId === orderId)) {
        return { ok: false, error: 'A refund record already exists for this order.' };
      }
      const refundRec = {
        id: generateId('RFD'),
        orderId,
        customerId: order.customerId,
        customerName: order.customerName,
        amount: order.pricing.finalPayable,
        reason,
        status: 'Pending',
        createdAt: new Date().toISOString(),
        completedAt: null,
      };
      persistRefunds([refundRec, ...refunds]);
      return { ok: true, refund: refundRec };
    },
    [orders, persistRefunds, refunds]
  );

  const getOrdersForUser = (userId) =>
    userId && userId === currentUser?.id ? orders.filter(o => o.customerId === userId) : [];
  const getOrderById = (id) => getOrdersForUser(currentUser?.id).find(o => o.id === id);

  return (
    <OrderContext.Provider
      value={{
        orders, getOrdersForUser, getOrderById,
        returns,
        refunds,
        placeOrder,
        updateOrderStatus,
        cancelCustomerOrder,
        requestOrderReturn,
        processReturnDecision,
        completeRefund,
        createRefundForOrder,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error('useOrders must be used inside OrderProvider');
  return ctx;
}
