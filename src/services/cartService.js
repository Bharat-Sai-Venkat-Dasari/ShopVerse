import { inventoryService } from './inventoryService';

export const cartService = {
  makeItemKey(productId, variantId = null) {
    return `${productId}::${variantId || 'default'}`;
  },

  /**
   * Re-sync cart items against live product/variant pricing & availability.
   * Ensures price changes made by Admin immediately update Cart before checkout.
   */
  reconcileCartWithProducts(cartItems = [], products = [], sellersById = {}, brandsById = {}) {
    const productsById = new Map(products.map((p) => [p.id, p]));

    return cartItems.map((item) => {
      const product = productsById.get(item.productId);
      if (!product || product.isActive === false) {
        return {
          ...item,
          isAvailable: false,
          selected: false,
          availableStock: 0,
        };
      }

      const variant =
        item.variantId && Array.isArray(product.variants)
          ? product.variants.find((v) => v.id === item.variantId)
          : null;

      const availableStock = inventoryService.getAvailableStock(product, item.variantId);
      const unitPrice = variant ? Number(variant.price || product.price) : Number(product.price);
      const mrp = variant ? Number(variant.mrp || product.mrp) : Number(product.mrp);
      const safeQty = availableStock > 0 ? Math.min(Math.max(1, Number(item.quantity || 1)), availableStock) : item.quantity;

      return {
        ...item,
        sku: variant?.sku || product.sku,
        name: product.name,
        slug: product.slug,
        brandName: brandsById[product.brandId]?.name || item.brandName || '',
        sellerId: product.sellerId,
        sellerName: sellersById[product.sellerId]?.name || item.sellerName || 'NovaCart Retail',
        categoryId: product.categoryId,
        thumbnail: variant?.images?.[0] || product.thumbnail,
        variantLabel: variant?.label || item.variantLabel || '',
        mrp,
        unitPrice,
        availableStock,
        isAvailable: availableStock > 0,
        quantity: safeQty,
        selected: availableStock > 0 ? item.selected !== false : false,
        deliveryEstimate: product.deliveryEstimate || '2–4 days (Simulated)',
      };
    });
  },

  mergeGuestAndCustomerCart(guestItems = [], customerItems = [], products = []) {
    const mergedMap = new Map();
    const productsById = new Map(products.map((p) => [p.id, p]));

    const upsert = (item) => {
      const key = this.makeItemKey(item.productId, item.variantId);
      const product = productsById.get(item.productId);
      const maxStock = product
        ? inventoryService.getAvailableStock(product, item.variantId)
        : Number(item.availableStock || 10);

      if (mergedMap.has(key)) {
        const existing = mergedMap.get(key);
        const combinedQty = Number(existing.quantity || 1) + Number(item.quantity || 1);
        mergedMap.set(key, {
          ...existing,
          quantity: maxStock > 0 ? Math.min(combinedQty, maxStock) : existing.quantity,
        });
      } else {
        mergedMap.set(key, {
          ...item,
          quantity: maxStock > 0 ? Math.min(Math.max(1, Number(item.quantity || 1)), maxStock) : 1,
        });
      }
    };

    customerItems.forEach(upsert);
    guestItems.forEach(upsert);

    return Array.from(mergedMap.values());
  },
};
