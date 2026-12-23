import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { storageService } from '../services/storageService';
import { calculateDiscountPercentage, generateId, slugify } from '../utils/format';
import { useSettings } from './SettingsContext';

const ProductContext = createContext(null);

export function ProductProvider({ children }) {
  const { resetEpoch } = useSettings();
  const [products, setProducts] = useState(() => storageService.get(STORAGE_KEYS.PRODUCTS, []));

  useEffect(() => {
    setProducts(storageService.get(STORAGE_KEYS.PRODUCTS, []));
  }, [resetEpoch]);

  useEffect(() => {
    return storageService.subscribe((key) => {
      if (key === STORAGE_KEYS.PRODUCTS) {
        setProducts(storageService.get(STORAGE_KEYS.PRODUCTS, []));
      }
    });
  }, []);

  const replaceProducts = useCallback((nextProducts) => {
    storageService.set(STORAGE_KEYS.PRODUCTS, nextProducts);
    setProducts(nextProducts);
  }, []);

  const saveProduct = useCallback(
    (payload) => {
      const now = new Date().toISOString();
      const id = payload.id || generateId('PRD');
      const cleanSku = String(payload.sku || '').trim().toUpperCase();
      const duplicateSku = products.some(
        (p) => p.id !== id && String(p.sku || '').toUpperCase() === cleanSku
      );
      if (duplicateSku) {
        return { ok: false, error: `SKU "${cleanSku}" already belongs to another product.` };
      }

      const mrp = Math.max(1, Math.round(Number(payload.mrp || 0)));
      const price = Math.max(1, Math.round(Number(payload.price || 0)));
      if (price > mrp) {
        return { ok: false, error: 'Selling price cannot exceed MRP.' };
      }

      const cleanVariants = Array.isArray(payload.variants) ? payload.variants : [];
      const totalStock =
        cleanVariants.length > 0
          ? cleanVariants.reduce((sum, v) => sum + Math.max(0, Number(v.stock || 0)), 0)
          : Math.max(0, Number(payload.stock || 0));

      const existing = products.find((p) => p.id === id);
      const record = {
        ...(existing || {}),
        ...payload,
        id,
        sku: cleanSku,
        slug: payload.slug ? slugify(payload.slug) : `${slugify(payload.name)}-${id.toLowerCase()}`,
        mrp,
        price,
        discountPercentage: calculateDiscountPercentage(mrp, price),
        stock: totalStock,
        lowStockThreshold: Math.max(1, Number(payload.lowStockThreshold || 5)),
        thumbnail: payload.thumbnail || payload.images?.[0] || '/images/fallback-product.svg',
        images:
          Array.isArray(payload.images) && payload.images.length > 0
            ? payload.images
            : [payload.thumbnail || '/images/fallback-product.svg'],
        variants: cleanVariants,
        rating: Number(existing?.rating ?? payload.rating ?? 4.3),
        ratingCount: Number(existing?.ratingCount ?? payload.ratingCount ?? 12),
        reviewCount: Number(existing?.reviewCount ?? payload.reviewCount ?? 0),
        isActive: payload.isActive !== false,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };

      const next = existing
        ? products.map((p) => (p.id === id ? record : p))
        : [record, ...products];
      replaceProducts(next);
      return { ok: true, product: record };
    },
    [products, replaceProducts]
  );

  const bulkUpdateStatus = useCallback(
    (ids, isActive) => {
      const idSet = new Set(ids);
      const now = new Date().toISOString();
      const next = products.map((p) =>
        idSet.has(p.id) ? { ...p, isActive: Boolean(isActive), updatedAt: now } : p
      );
      replaceProducts(next);
    },
    [products, replaceProducts]
  );

  const reassignCategory = useCallback(
    (fromCatId, toCatId, toSubId) => {
      const next = products.map((p) =>
        p.categoryId === fromCatId
          ? {
              ...p,
              categoryId: toCatId,
              subcategoryId: toSubId || p.subcategoryId,
              updatedAt: new Date().toISOString(),
            }
          : p
      );
      replaceProducts(next);
    },
    [products, replaceProducts]
  );

  const activeProducts = useMemo(() => products.filter((p) => p.isActive !== false), [products]);
  const productsById = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);

  return (
    <ProductContext.Provider
      value={{
        products,
        activeProducts,
        productsById,
        replaceProducts,
        saveProduct,
        bulkUpdateStatus,
        reassignCategory,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductContext);
  if (!ctx) throw new Error('useProducts must be used inside ProductProvider');
  return ctx;
}
