import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { storageService } from '../services/storageService';
import { wishlistService } from '../services/wishlistService';
import { useAuth } from './AuthContext';
import { useProducts } from './ProductContext';
import { useSettings } from './SettingsContext';

const WishlistContext = createContext(null);

function readBucket(key) {
  const raw = storageService.get(key, {});
  if (Array.isArray(raw)) return { guest: raw };
  return raw && typeof raw === 'object' ? raw : {};
}

export function WishlistProvider({ children }) {
  const { resetEpoch } = useSettings();
  const { currentUser } = useAuth();
  const { products, productsById } = useProducts();

  const bucketKey = currentUser?.role === 'customer' ? currentUser.id : 'guest';

  const [wishlistMap, setWishlistMap] = useState(() => readBucket(STORAGE_KEYS.WISHLIST));
  const [savedMap, setSavedMap] = useState(() => readBucket(STORAGE_KEYS.SAVED_FOR_LATER));
  const [compareIds, setCompareIds] = useState(() =>
    storageService.get(STORAGE_KEYS.COMPARE, [])
  );

  useEffect(() => {
    setWishlistMap(readBucket(STORAGE_KEYS.WISHLIST));
    setSavedMap(readBucket(STORAGE_KEYS.SAVED_FOR_LATER));
    setCompareIds(storageService.get(STORAGE_KEYS.COMPARE, []));
  }, [resetEpoch]);

  useEffect(() => {
    return storageService.subscribe((key) => {
      if (key === STORAGE_KEYS.WISHLIST) setWishlistMap(readBucket(STORAGE_KEYS.WISHLIST));
      if (key === STORAGE_KEYS.SAVED_FOR_LATER)
        setSavedMap(readBucket(STORAGE_KEYS.SAVED_FOR_LATER));
      if (key === STORAGE_KEYS.COMPARE) setCompareIds(storageService.get(STORAGE_KEYS.COMPARE, []));
    });
  }, []);

  const wishlistEntries = useMemo(() => wishlistMap[bucketKey] || [], [bucketKey, wishlistMap]);
  const wishlistProducts = useMemo(
    () =>
      wishlistEntries
        .map((entry) => {
          const prod = productsById[entry.productId];
          if (!prod) return null;
          return {
            ...prod,
            priceWhenAdded: entry.priceWhenAdded,
            priceDrop: Math.max(0, Number(entry.priceWhenAdded || prod.price) - Number(prod.price)),
          };
        })
        .filter(Boolean),
    [productsById, wishlistEntries]
  );

  const savedForLater = useMemo(() => savedMap[bucketKey] || [], [bucketKey, savedMap]);

  const isInWishlist = useCallback(
    (productId) => wishlistEntries.some((e) => e.productId === productId),
    [wishlistEntries]
  );

  const toggleWishlist = useCallback(
    (product) => {
      let added = false;
      setWishlistMap((prev) => {
        const cur = prev[bucketKey] || [];
        const res = wishlistService.toggleProduct(cur, product);
        added = res.added;
        const nextMap = { ...prev, [bucketKey]: res.items };
        storageService.set(STORAGE_KEYS.WISHLIST, nextMap);
        return nextMap;
      });
      return added;
    },
    [bucketKey]
  );

  const saveForLater = useCallback(
    (cartItem) => {
      setSavedMap((prev) => {
        const cur = prev[bucketKey] || [];
        const exists = cur.some(
          (i) => i.productId === cartItem.productId && i.variantId === cartItem.variantId
        );
        if (exists) return prev;
        const nextMap = {
          ...prev,
          [bucketKey]: [{ ...cartItem, savedAt: new Date().toISOString() }, ...cur],
        };
        storageService.set(STORAGE_KEYS.SAVED_FOR_LATER, nextMap);
        return nextMap;
      });
    },
    [bucketKey]
  );

  const removeSavedItem = useCallback(
    (productId, variantId = null) => {
      setSavedMap((prev) => {
        const cur = prev[bucketKey] || [];
        const next = cur.filter(
          (i) => !(i.productId === productId && (i.variantId || null) === (variantId || null))
        );
        const nextMap = { ...prev, [bucketKey]: next };
        storageService.set(STORAGE_KEYS.SAVED_FOR_LATER, nextMap);
        return nextMap;
      });
    },
    [bucketKey]
  );

  const toggleCompare = useCallback(
    (product) => {
      if (!product) return { ok: false, error: 'Product unavailable.' };
      if (compareIds.includes(product.id)) {
        const next = compareIds.filter((id) => id !== product.id);
        storageService.set(STORAGE_KEYS.COMPARE, next);
        setCompareIds(next);
        return { ok: true, added: false };
      }
      if (compareIds.length >= 4) {
        return { ok: false, error: 'You can compare up to 4 products at a time.' };
      }
      if (compareIds.length > 0) {
        const firstProd = productsById[compareIds[0]];
        if (firstProd && firstProd.categoryId !== product.categoryId) {
          return {
            ok: false,
            error: 'Please compare products within the same category for accurate specs.',
          };
        }
      }
      const next = [...compareIds, product.id];
      storageService.set(STORAGE_KEYS.COMPARE, next);
      setCompareIds(next);
      return { ok: true, added: true };
    },
    [compareIds, productsById]
  );

  const clearCompare = useCallback(() => {
    storageService.set(STORAGE_KEYS.COMPARE, []);
    setCompareIds([]);
  }, []);

  const compareProducts = useMemo(
    () => compareIds.map((id) => productsById[id]).filter(Boolean),
    [compareIds, productsById]
  );

  return (
    <WishlistContext.Provider
      value={{
        wishlistEntries,
        wishlistProducts,
        wishlistCount: wishlistProducts.length,
        isInWishlist,
        toggleWishlist,
        savedForLater,
        saveForLater,
        removeSavedItem,
        compareIds,
        compareProducts,
        toggleCompare,
        clearCompare,
        allProductsCount: products.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider');
  return ctx;
}
