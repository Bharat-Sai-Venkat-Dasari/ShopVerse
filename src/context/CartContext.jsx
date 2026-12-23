import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { cartService } from '../services/cartService';
import { inventoryService } from '../services/inventoryService';
import { storageService } from '../services/storageService';
import { useAuth } from './AuthContext';
import { useCategories } from './CategoryContext';
import { useProducts } from './ProductContext';
import { useSettings } from './SettingsContext';

const CartContext = createContext(null);

function readCartBucketMap() {
  const raw = storageService.get(STORAGE_KEYS.CART, {});
  if (Array.isArray(raw)) return { guest: raw };
  return raw && typeof raw === 'object' ? raw : {};
}

export function CartProvider({ children }) {
  const { resetEpoch } = useSettings();
  const { currentUser } = useAuth();
  const { products } = useProducts();
  const { sellersById, brandsById } = useCategories();

  const bucketKey = currentUser?.role === 'customer' ? currentUser.id : 'guest';
  const prevUserRef = useRef(currentUser?.id || null);

  const [cartMap, setCartMap] = useState(readCartBucketMap);
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [buyNowItem, setBuyNowItem] = useState(null);

  useEffect(() => {
    setCartMap(readCartBucketMap());
    setAppliedCoupon('');
    setBuyNowItem(null);
  }, [resetEpoch]);

  // Merge guest cart into customer cart on login without creating invalid duplicate quantities
  useEffect(() => {
    const prevId = prevUserRef.current;
    const nextId = currentUser?.role === 'customer' ? currentUser.id : null;
    if (!prevId && nextId) {
      setCartMap((prev) => {
        const guestItems = prev.guest || [];
        if (guestItems.length === 0) return prev;
        const customerItems = prev[nextId] || [];
        const merged = cartService.mergeGuestAndCustomerCart(guestItems, customerItems, products);
        const nextMap = { ...prev, [nextId]: merged, guest: [] };
        storageService.set(STORAGE_KEYS.CART, nextMap);
        return nextMap;
      });
    }
    prevUserRef.current = nextId;
  }, [currentUser, products]);

  useEffect(() => {
    return storageService.subscribe((key) => {
      if (key === STORAGE_KEYS.CART) setCartMap(readCartBucketMap());
    });
  }, []);

  const updateBucket = useCallback(
    (updater) => {
      setCartMap((prev) => {
        const currentItems = prev[bucketKey] || [];
        const nextItems = typeof updater === 'function' ? updater(currentItems) : updater;
        const nextMap = { ...prev, [bucketKey]: nextItems };
        storageService.set(STORAGE_KEYS.CART, nextMap);
        return nextMap;
      });
    },
    [bucketKey]
  );

  const items = useMemo(
    () =>
      cartService.reconcileCartWithProducts(
        cartMap[bucketKey] || [],
        products,
        sellersById,
        brandsById
      ),
    [brandsById, bucketKey, cartMap, products, sellersById]
  );

  const addToCart = useCallback(
    (product, { variant = null, quantity = 1 } = {}) => {
      if (!product || product.isActive === false) {
        return { ok: false, error: 'Product is currently unavailable.' };
      }
      const chosenVariant = variant || product.variants?.[0] || null;
      const available = inventoryService.getAvailableStock(product, chosenVariant?.id);
      if (available <= 0) {
        return { ok: false, error: 'This product variant is currently out of stock.' };
      }
      const qtyToAdd = Math.max(1, Number(quantity || 1));
      let result = { ok: true, addedQty: qtyToAdd };

      updateBucket((prev) => {
        const key = cartService.makeItemKey(product.id, chosenVariant?.id);
        const existing = prev.find((i) => cartService.makeItemKey(i.productId, i.variantId) === key);
        if (existing) {
          const nextQty = existing.quantity + qtyToAdd;
          if (nextQty > available) {
            result = {
              ok: false,
              error: `Only ${available} unit(s) available in stock for this item.`,
            };
            return prev;
          }
          return prev.map((i) =>
            cartService.makeItemKey(i.productId, i.variantId) === key
              ? { ...i, quantity: nextQty, selected: true }
              : i
          );
        }

        if (qtyToAdd > available) {
          result = { ok: false, error: `Only ${available} unit(s) available in stock.` };
          return prev;
        }

        const newItem = {
          productId: product.id,
          variantId: chosenVariant?.id || null,
          variantLabel: chosenVariant?.label || '',
          sku: chosenVariant?.sku || product.sku,
          name: product.name,
          slug: product.slug,
          categoryId: product.categoryId,
          sellerId: product.sellerId,
          thumbnail: chosenVariant?.images?.[0] || product.thumbnail,
          mrp: chosenVariant?.mrp || product.mrp,
          unitPrice: chosenVariant?.price || product.price,
          quantity: qtyToAdd,
          selected: true,
          addedAt: new Date().toISOString(),
        };
        return [newItem, ...prev];
      });

      return result;
    },
    [updateBucket]
  );

  const updateQuantity = useCallback(
    (productId, variantId, nextQty) => {
      const product = products.find((p) => p.id === productId);
      const maxStock = product ? inventoryService.getAvailableStock(product, variantId) : 99;
      if (nextQty < 1) return { ok: false, error: 'Minimum quantity is 1.' };
      if (nextQty > maxStock) {
        return { ok: false, error: `Maximum ${maxStock} unit(s) available.` };
      }
      const key = cartService.makeItemKey(productId, variantId);
      updateBucket((prev) =>
        prev.map((i) =>
          cartService.makeItemKey(i.productId, i.variantId) === key
            ? { ...i, quantity: Number(nextQty) }
            : i
        )
      );
      return { ok: true };
    },
    [products, updateBucket]
  );

  const removeFromCart = useCallback(
    (productId, variantId = null) => {
      const key = cartService.makeItemKey(productId, variantId);
      updateBucket((prev) =>
        prev.filter((i) => cartService.makeItemKey(i.productId, i.variantId) !== key)
      );
    },
    [updateBucket]
  );

  const toggleItemSelected = useCallback(
    (productId, variantId = null) => {
      const key = cartService.makeItemKey(productId, variantId);
      updateBucket((prev) =>
        prev.map((i) =>
          cartService.makeItemKey(i.productId, i.variantId) === key
            ? { ...i, selected: !(i.selected !== false) }
            : i
        )
      );
    },
    [updateBucket]
  );

  const toggleSelectAll = useCallback(
    (selected) => {
      updateBucket((prev) => prev.map((i) => ({ ...i, selected: Boolean(selected) })));
    },
    [updateBucket]
  );

  const changeItemVariant = useCallback(
    (productId, oldVariantId, newVariant) => {
      if (!newVariant) return;
      const oldKey = cartService.makeItemKey(productId, oldVariantId);
      const newKey = cartService.makeItemKey(productId, newVariant.id);
      if (oldKey === newKey) return;

      updateBucket((prev) => {
        const existingTarget = prev.find(
          (i) => cartService.makeItemKey(i.productId, i.variantId) === newKey
        );
        const source = prev.find(
          (i) => cartService.makeItemKey(i.productId, i.variantId) === oldKey
        );
        if (!source) return prev;
        if (existingTarget) {
          const combined = Math.min(existingTarget.quantity + source.quantity, newVariant.stock || 10);
          return prev
            .filter((i) => cartService.makeItemKey(i.productId, i.variantId) !== oldKey)
            .map((i) =>
              cartService.makeItemKey(i.productId, i.variantId) === newKey
                ? { ...i, quantity: combined }
                : i
            );
        }
        return prev.map((i) =>
          cartService.makeItemKey(i.productId, i.variantId) === oldKey
            ? {
                ...i,
                variantId: newVariant.id,
                variantLabel: newVariant.label,
                sku: newVariant.sku,
                unitPrice: newVariant.price,
                mrp: newVariant.mrp,
                thumbnail: newVariant.images?.[0] || i.thumbnail,
                quantity: Math.min(i.quantity, newVariant.stock || 1),
              }
            : i
        );
      });
    },
    [updateBucket]
  );

  const removePurchasedItems = useCallback(
    (purchasedItems) => {
      const purchasedKeys = new Set(
        purchasedItems.map((i) => cartService.makeItemKey(i.productId, i.variantId))
      );
      updateBucket((prev) =>
        prev.filter((i) => !purchasedKeys.has(cartService.makeItemKey(i.productId, i.variantId)))
      );
    },
    [updateBucket]
  );

  const startBuyNow = useCallback(
    (product, { variant = null, quantity = 1 } = {}) => {
      const chosenVariant = variant || product.variants?.[0] || null;
      const reconciled = cartService.reconcileCartWithProducts(
        [
          {
            productId: product.id,
            variantId: chosenVariant?.id || null,
            variantLabel: chosenVariant?.label || '',
            quantity: Math.max(1, Number(quantity || 1)),
            selected: true,
          },
        ],
        products,
        sellersById,
        brandsById
      );
      setBuyNowItem(reconciled[0]);
    },
    [brandsById, products, sellersById]
  );

  const clearBuyNow = useCallback(() => setBuyNowItem(null), []);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
    [items]
  );

  const selectedItems = useMemo(
    () => items.filter((item) => item.selected !== false && item.isAvailable),
    [items]
  );

  const reconciledBuyNow = useMemo(() => {
    if (!buyNowItem) return null;
    return cartService.reconcileCartWithProducts([buyNowItem], products, sellersById, brandsById)[0];
  }, [brandsById, buyNowItem, products, sellersById]);

  return (
    <CartContext.Provider
      value={{
        items,
        selectedItems,
        totalCount,
        appliedCoupon,
        setAppliedCoupon,
        addToCart,
        updateQuantity,
        removeFromCart,
        toggleItemSelected,
        toggleSelectAll,
        changeItemVariant,
        removePurchasedItems,
        buyNowItem: reconciledBuyNow,
        startBuyNow,
        clearBuyNow,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
