export const sellerService = {
  getActiveSellers(sellers = []) {
    return [...sellers].filter((s) => s.isActive !== false);
  },

  canArchiveOrDeleteSeller(sellerId, products = []) {
    return !products.some((p) => p.sellerId === sellerId && p.isActive !== false);
  },
};
