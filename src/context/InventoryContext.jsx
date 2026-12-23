import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { inventoryService } from '../services/inventoryService';
import { storageService } from '../services/storageService';
import { useNotifications } from './NotificationContext';
import { useProducts } from './ProductContext';
import { useSettings } from './SettingsContext';

const InventoryContext = createContext(null);

export function InventoryProvider({ children }) {
  const { resetEpoch, settings } = useSettings();
  const { products, replaceProducts } = useProducts();
  const { pushNotification } = useNotifications();
  const [transactions, setTransactions] = useState(() =>
    storageService.get(STORAGE_KEYS.INVENTORY, [])
  );

  useEffect(() => {
    setTransactions(storageService.get(STORAGE_KEYS.INVENTORY, []));
  }, [resetEpoch]);

  useEffect(() => {
    return storageService.subscribe((key) => {
      if (key === STORAGE_KEYS.INVENTORY) {
        setTransactions(storageService.get(STORAGE_KEYS.INVENTORY, []));
      }
    });
  }, []);

  const persistTxns = useCallback((next) => {
    storageService.set(STORAGE_KEYS.INVENTORY, next);
    setTransactions(next);
  }, []);

  const emitStockAlerts = useCallback(
    (updatedProducts, touchedIds) => {
      const idSet = new Set(touchedIds);
      updatedProducts.forEach((p) => {
        if (!idSet.has(p.id)) return;
        const threshold = p.lowStockThreshold || settings.lowStockThreshold || 5;
        if (p.stock === 0) {
          pushNotification({
            audience: 'admin',
            type: 'danger',
            title: `Out of Stock: ${p.name}`,
            message: `SKU ${p.sku} has reached 0 units.`,
            link: '/admin/inventory',
          });
        } else if (p.stock <= threshold) {
          pushNotification({
            audience: 'admin',
            type: 'warning',
            title: `Low Stock Alert: ${p.name}`,
            message: `Only ${p.stock} unit(s) remaining for ${p.sku}.`,
            link: '/admin/inventory',
          });
        }
      });
    },
    [pushNotification, settings.lowStockThreshold]
  );

  const adjustStock = useCallback(
    ({ productId, variantId = null, delta, reason = 'Manual Admin Adjustment' }) => {
      const res = inventoryService.applyAdjustment({
        products,
        transactions,
        productId,
        variantId,
        delta: Number(delta),
        reason,
      });
      replaceProducts(res.products);
      persistTxns(res.transactions);
      emitStockAlerts(res.products, [productId]);
      return res;
    },
    [emitStockAlerts, persistTxns, products, replaceProducts, transactions]
  );

  const deductForOrder = useCallback(
    (order) => {
      const res = inventoryService.deductStockForOrder({ products, transactions, order });
      replaceProducts(res.products);
      persistTxns(res.transactions);
      emitStockAlerts(
        res.products,
        (order.items || []).map((i) => i.productId)
      );
      return res;
    },
    [emitStockAlerts, persistTxns, products, replaceProducts, transactions]
  );

  const restoreForOrder = useCallback(
    (order, reasonPrefix) => {
      const res = inventoryService.restoreStockForOrder({
        products,
        transactions,
        order,
        reasonPrefix,
      });
      if (res.restored) {
        replaceProducts(res.products);
        persistTxns(res.transactions);
      }
      return res;
    },
    [persistTxns, products, replaceProducts, transactions]
  );

  return (
    <InventoryContext.Provider
      value={{
        transactions,
        adjustStock,
        deductForOrder,
        restoreForOrder,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error('useInventory must be used inside InventoryProvider');
  return ctx;
}
