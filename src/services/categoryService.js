export const categoryService = {
  getActiveCategories(categories = []) {
    return [...categories]
      .filter((c) => c.isActive !== false)
      .sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0));
  },

  getSubcategoriesByCategory(subcategories = [], categoryId) {
    return subcategories.filter((s) => s.categoryId === categoryId && s.isActive !== false);
  },

  canDeleteCategory(categoryId, products = []) {
    return !products.some((p) => p.categoryId === categoryId);
  },
};
