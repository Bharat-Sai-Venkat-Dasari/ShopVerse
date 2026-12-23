import { calculateDiscountPercentage } from '../utils/format';

export const productService = {
  filterProducts(
    products,
    {
      categoryId = null,
      subcategoryId = null,
      brandIds = [],
      sellerIds = [],
      minPrice = null,
      maxPrice = null,
      minRating = null,
      minDiscount = null,
      inStockOnly = false,
      colors = [],
      sizes = [],
      rams = [],
      storages = [],
      materials = [],
      capacities = [],
      tags = [],
      includeInactive = false,
    } = {}
  ) {
    return products.filter((p) => {
      if (!includeInactive && p.isActive === false) return false;
      if (categoryId && p.categoryId !== categoryId) return false;
      if (subcategoryId && p.subcategoryId !== subcategoryId) return false;
      if (brandIds.length > 0 && !brandIds.includes(p.brandId)) return false;
      if (sellerIds.length > 0 && !sellerIds.includes(p.sellerId)) return false;
      if (minPrice !== null && minPrice !== '' && Number(p.price) < Number(minPrice)) return false;
      if (maxPrice !== null && maxPrice !== '' && Number(p.price) > Number(maxPrice)) return false;
      if (minRating !== null && minRating !== '' && Number(p.rating || 0) < Number(minRating)) {
        return false;
      }

      const disc = calculateDiscountPercentage(p.mrp, p.price);
      if (minDiscount !== null && minDiscount !== '' && disc < Number(minDiscount)) return false;
      if (inStockOnly && Number(p.stock || 0) <= 0) return false;

      if (tags.length > 0) {
        const pTags = new Set((p.tags || []).map((t) => String(t).toLowerCase()));
        if (!tags.some((t) => pTags.has(String(t).toLowerCase()))) return false;
      }

      const variants = p.variants || [];
      const specs = p.specifications || {};
      const matchAttr = (selected, attrKey, specKeys = []) => {
        if (!selected || selected.length === 0) return true;
        const selLower = selected.map((s) => String(s).toLowerCase());
        const varHit = variants.some((v) =>
          selLower.includes(String(v.attributes?.[attrKey] || '').toLowerCase())
        );
        if (varHit) return true;
        return specKeys.some((k) => {
          const val = String(specs[k] || '').toLowerCase();
          return selLower.some((s) => val.includes(s));
        });
      };

      if (!matchAttr(colors, 'color', ['Color', 'Finish'])) return false;
      if (!matchAttr(sizes, 'size', ['Size', 'Fit', 'Screen Size'])) return false;
      if (!matchAttr(rams, 'ram', ['RAM', 'Memory'])) return false;
      if (!matchAttr(storages, 'storage', ['Storage', 'SSD', 'Capacity'])) return false;
      if (!matchAttr(materials, 'material', ['Material', 'Fabric', 'Build'])) return false;
      if (!matchAttr(capacities, 'capacity', ['Capacity', 'Volume', 'Weight'])) return false;

      return true;
    });
  },

  sortProducts(products, sortBy = 'relevance') {
    const list = [...products];
    switch (sortBy) {
      case 'popularity':
        return list.sort((a, b) => Number(b.ratingCount || 0) - Number(a.ratingCount || 0));
      case 'price_asc':
        return list.sort((a, b) => Number(a.price) - Number(b.price));
      case 'price_desc':
        return list.sort((a, b) => Number(b.price) - Number(a.price));
      case 'rating_desc':
        return list.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
      case 'newest':
        return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      case 'discount_desc':
        return list.sort(
          (a, b) =>
            calculateDiscountPercentage(b.mrp, b.price) -
            calculateDiscountPercentage(a.mrp, a.price)
        );
      case 'relevance':
      default:
        return list;
    }
  },

  extractFilterFacets(products) {
    const brandCounts = new Map();
    const colorSet = new Set();
    const sizeSet = new Set();
    const ramSet = new Set();
    const storageSet = new Set();
    const materialSet = new Set();
    const capacitySet = new Set();
    let minPrice = Infinity;
    let maxPrice = 0;

    products.forEach((p) => {
      if (p.brandId) brandCounts.set(p.brandId, (brandCounts.get(p.brandId) || 0) + 1);
      if (p.price < minPrice) minPrice = p.price;
      if (p.price > maxPrice) maxPrice = p.price;

      (p.variants || []).forEach((v) => {
        const attrs = v.attributes || {};
        if (attrs.color) colorSet.add(attrs.color);
        if (attrs.size) sizeSet.add(attrs.size);
        if (attrs.ram) ramSet.add(attrs.ram);
        if (attrs.storage) storageSet.add(attrs.storage);
        if (attrs.material) materialSet.add(attrs.material);
        if (attrs.capacity) capacitySet.add(attrs.capacity);
      });

      const specs = p.specifications || {};
      if (specs.Material) materialSet.add(specs.Material);
      if (specs.Capacity) capacitySet.add(specs.Capacity);
    });

    return {
      brandCounts,
      colors: Array.from(colorSet).sort(),
      sizes: Array.from(sizeSet),
      rams: Array.from(ramSet),
      storages: Array.from(storageSet),
      materials: Array.from(materialSet).slice(0, 12),
      capacities: Array.from(capacitySet).slice(0, 12),
      priceBounds: {
        min: minPrice === Infinity ? 0 : minPrice,
        max: maxPrice || 100000,
      },
    };
  },
};
