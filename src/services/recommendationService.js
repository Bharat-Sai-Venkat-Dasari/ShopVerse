export const recommendationService = {
  getPersonalizedRecommendations({
    products = [],
    recentlyViewedIds = [],
    wishlistIds = [],
    cartItems = [],
    recentSearches = [],
    limit = 12,
  }) {
    const active = products.filter((p) => p.isActive !== false && p.stock > 0);
    if (active.length === 0) return [];

    const viewedSet = new Set(recentlyViewedIds);
    const wishlistSet = new Set(wishlistIds);
    const cartProdSet = new Set(cartItems.map((i) => i.productId));

    const preferredCategories = new Map();
    const bumpCat = (catId, weight) => {
      if (!catId) return;
      preferredCategories.set(catId, (preferredCategories.get(catId) || 0) + weight);
    };

    active.forEach((p) => {
      if (viewedSet.has(p.id)) bumpCat(p.categoryId, 3);
      if (wishlistSet.has(p.id)) bumpCat(p.categoryId, 4);
      if (cartProdSet.has(p.id)) bumpCat(p.categoryId, 5);
    });

    const searchTokens = recentSearches
      .join(' ')
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 2);

    return active
      .filter((p) => !cartProdSet.has(p.id))
      .map((p) => {
        let score = (preferredCategories.get(p.categoryId) || 0) * 10;
        if (p.isBestSeller) score += 8;
        if (p.isTrending) score += 6;
        if (p.isFeatured) score += 4;
        score += (p.rating || 4) * 2;
        const text = `${p.name} ${(p.tags || []).join(' ')}`.toLowerCase();
        searchTokens.forEach((t) => {
          if (text.includes(t)) score += 7;
        });
        return { product: p, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((item) => item.product);
  },

  getSimilarProducts(targetProduct, products = [], limit = 8) {
    if (!targetProduct) return [];
    const minPrice = targetProduct.price * 0.45;
    const maxPrice = targetProduct.price * 1.75;

    return products
      .filter((p) => p.isActive !== false && p.id !== targetProduct.id)
      .map((p) => {
        let score = 0;
        if (p.categoryId === targetProduct.categoryId) score += 40;
        if (p.subcategoryId === targetProduct.subcategoryId) score += 30;
        if (p.brandId === targetProduct.brandId) score += 10;
        if (p.price >= minPrice && p.price <= maxPrice) score += 15;
        score += p.rating || 0;
        return { product: p, score };
      })
      .filter((x) => x.score >= 40)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((x) => x.product);
  },

  getFrequentlyBoughtTogether(targetProduct, products = [], limit = 3) {
    if (!targetProduct) return [];
    const active = products.filter(
      (p) => p.isActive !== false && p.id !== targetProduct.id && p.stock > 0
    );

    // Pair accessories or complementary items from the same or companion category
    const sameCat = active.filter(
      (p) => p.categoryId === targetProduct.categoryId && p.price <= targetProduct.price * 0.8
    );
    const accessories = active.filter(
      (p) =>
        p.categoryId !== targetProduct.categoryId &&
        p.price <= Math.max(2500, targetProduct.price * 0.4)
    );

    return [...sameCat.slice(0, 2), ...accessories.slice(0, 2)].slice(0, limit);
  },
};
