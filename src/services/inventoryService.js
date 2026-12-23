import { generateId } from '../utils/format';

export const inventoryService = {
  getAvailableStock(product, variantId = null) {
    if (!product) return 0;
    if (variantId && Array.isArray(product.variants) && product.variants.length > 0) {
      const variant = product.variants.find((v) => v.id === variantId);
      if (variant) return Math.max(0, Number(variant.stock || 0));
    }
    return Math.max(0, Number(product.stock || 0));
  },

  validateItemsStock(items, products) {
    const errors = [];
    const productsById = new Map(products.map((p) => [p.id, p]));

    items.forEach((item) => {
      const product = productsById.get(item.productId);
      if (!product || product.isActive === false) {
        errors.push(`"${item.name || item.productId}" is no longer available.`);
        return;
      }
      const available = this.getAvailableStock(product, item.variantId);
      if (available <= 0) {
        errors.push(`"${product.name}" is currently out of stock.`);
      } else if (item.quantity > available) {
        errors.push(`Only ${available} unit(s) available for "${product.name}".`);
      }
    });

    return { valid: errors.length === 0, errors };
  },

  applyAdjustment({ products, transactions, productId, variantId = null, delta, reason, orderId = null }) {
    const now = new Date().toISOString();
    let transaction = null;

    const updatedProducts = products.map((product) => {
      if (product.id !== productId) return product;

      let prevQty = Number(product.stock || 0);
      let nextVariants = product.variants;

      if (variantId && Array.isArray(product.variants) && product.variants.length > 0) {
        const targetVariant = product.variants.find((v) => v.id === variantId);
        if (targetVariant) {
          prevQty = Number(targetVariant.stock || 0);
          const nextVarQty = Math.max(0, prevQty + delta);
          nextVariants = product.variants.map((v) =>
            v.id === variantId ? { ...v, stock: nextVarQty } : v
          );
          const totalVariantStock = nextVariants.reduce((sum, v) => sum + Number(v.stock || 0), 0);
          transaction = {
            id: generateId('TXN'),
            productId,
            variantId,
            previousQuantity: prevQty,
            quantityChange: nextVarQty - prevQty,
            newQuantity: nextVarQty,
            reason,
            orderId,
            timestamp: now,
          };
          return {
            ...product,
            variants: nextVariants,
            stock: totalVariantStock,
            updatedAt: now,
          };
        }
      }

      const nextQty = Math.max(0, prevQty + delta);
      transaction = {
        id: generateId('TXN'),
        productId,
        variantId: null,
        previousQuantity: prevQty,
        quantityChange: nextQty - prevQty,
        newQuantity: nextQty,
        reason,
        orderId,
        timestamp: now,
      };
      return {
        ...product,
        stock: nextQty,
        updatedAt: now,
      };
    });

    const nextTransactions = transaction ? [transaction, ...transactions] : transactions;
    return { products: updatedProducts, transactions: nextTransactions, transaction };
  },

  deductStockForOrder({ products, transactions, order }) {
    let curProducts = products;
    let curTxns = transactions;

    (order.items || []).forEach((item) => {
      const res = this.applyAdjustment({
        products: curProducts,
        transactions: curTxns,
        productId: item.productId,
        variantId: item.variantId || null,
        delta: -Math.abs(Number(item.quantity || 0)),
        reason: `Order Placed (${order.id})`,
        orderId: order.id,
      });
      curProducts = res.products;
      curTxns = res.transactions;
    });

    return { products: curProducts, transactions: curTxns };
  },

  restoreStockForOrder({ products, transactions, order, reasonPrefix = 'Order Cancelled' }) {
    if (!order || order.inventoryRestored) {
      return { products, transactions, restored: false };
    }

    // Double guard against duplicate stock restoration in transaction log
    const alreadyRestored = transactions.some(
      (t) =>
        t.orderId === order.id &&
        t.quantityChange > 0 &&
        (String(t.reason || '').startsWith('Order Cancelled') ||
          String(t.reason || '').startsWith('Return Completed'))
    );
    if (alreadyRestored) {
      return { products, transactions, restored: false };
    }

    let curProducts = products;
    let curTxns = transactions;

    (order.items || []).forEach((item) => {
      const res = this.applyAdjustment({
        products: curProducts,
        transactions: curTxns,
        productId: item.productId,
        variantId: item.variantId || null,
        delta: Math.abs(Number(item.quantity || 0)),
        reason: `${reasonPrefix} (${order.id})`,
        orderId: order.id,
      });
      curProducts = res.products;
      curTxns = res.transactions;
    });

    return { products: curProducts, transactions: curTxns, restored: true };
  },
};
