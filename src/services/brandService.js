export const brandService = {
  getActiveBrands(brands = []) {
    return [...brands].filter((b) => b.isActive !== false).sort((a, b) => a.name.localeCompare(b.name));
  },

  canArchiveOrDeleteBrand(brandId, products = []) {
    return !products.some((p) => p.brandId === brandId && p.isActive !== false);
  },
};
