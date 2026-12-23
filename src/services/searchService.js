function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 3;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function tokenMatches(token, targetText) {
  if (!token) return true;
  if (targetText.includes(token)) return true;
  if (token.length >= 4) {
    const words = targetText.split(/\s+/);
    return words.some((w) => w.length >= 4 && levenshtein(token, w) <= 1);
  }
  return false;
}

export const searchService = {
  scoreProduct(product, query, brandName = '', categoryName = '', subcategoryName = '') {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return 0;

    const name = String(product.name || '').toLowerCase();
    const sku = String(product.sku || '').toLowerCase();
    const brand = String(brandName || '').toLowerCase();
    const cat = String(categoryName || '').toLowerCase();
    const sub = String(subcategoryName || '').toLowerCase();
    const tags = (product.tags || []).join(' ').toLowerCase();
    const specs = Object.values(product.specifications || {}).join(' ').toLowerCase();
    const desc = String(product.shortDescription || '').toLowerCase();

    const combined = `${name} ${sku} ${brand} ${cat} ${sub} ${tags} ${specs} ${desc}`;
    const tokens = q.split(/\s+/).filter(Boolean);

    if (!tokens.every((t) => tokenMatches(t, combined))) {
      return 0;
    }

    let score = 10;
    if (sku === q) score += 120;
    if (name === q) score += 100;
    if (name.startsWith(q)) score += 60;
    if (name.includes(q)) score += 45;
    if (brand.includes(q)) score += 30;
    if (cat.includes(q) || sub.includes(q)) score += 25;
    if (tags.includes(q)) score += 20;
    tokens.forEach((t) => {
      if (name.includes(t)) score += 12;
      if (brand.includes(t)) score += 8;
    });
    if (product.isBestSeller) score += 4;
    if (product.rating >= 4.3) score += 3;
    return score;
  },

  searchProducts(products, query, { brandsById = {}, categoriesById = {}, subcategoriesById = {}, categoryFilter = 'all' } = {}) {
    const active = products.filter((p) => p.isActive !== false);
    const pool =
      categoryFilter && categoryFilter !== 'all'
        ? active.filter((p) => p.categoryId === categoryFilter)
        : active;

    const q = String(query || '').trim();
    if (!q) return pool;

    return pool
      .map((p) => ({
        product: p,
        score: this.scoreProduct(
          p,
          q,
          brandsById[p.brandId]?.name,
          categoriesById[p.categoryId]?.name,
          subcategoriesById[p.subcategoryId]?.name
        ),
      }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.product);
  },

  getAutocompleteSuggestions(products, query, lookupMaps = {}, limit = 7) {
    const q = String(query || '').trim();
    if (!q) return [];
    return this.searchProducts(products, q, lookupMaps).slice(0, limit);
  },

  getPopularSearches() {
    return [
      'iPhone',
      'Samsung 5G',
      'MacBook Pro',
      'Wireless Headphones',
      'Running Shoes',
      '4K Smart TV',
      'Air Fryer',
      'Travel Backpack',
    ];
  },
};
