import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { deliveryService } from '../services/deliveryService';
import { storageService } from '../services/storageService';
import { useSettings } from './SettingsContext';

const UIContext = createContext(null);

const DEFAULT_LOCATION = {
  pinCode: '560034',
  city: 'Bengaluru',
  state: 'Karnataka',
};

export function UIProvider({ children }) {
  const { resetEpoch } = useSettings();
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [deliveryLocation, setDeliveryLocation] = useState(() =>
    storageService.get(STORAGE_KEYS.DELIVERY_LOCATION, DEFAULT_LOCATION)
  );
  const [recentSearches, setRecentSearches] = useState(() =>
    storageService.get(STORAGE_KEYS.RECENT_SEARCHES, [])
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState(() =>
    storageService.get(STORAGE_KEYS.RECENTLY_VIEWED, [])
  );

  useEffect(() => {
    setDeliveryLocation(storageService.get(STORAGE_KEYS.DELIVERY_LOCATION, DEFAULT_LOCATION));
    setRecentSearches(storageService.get(STORAGE_KEYS.RECENT_SEARCHES, []));
    setRecentlyViewedIds(storageService.get(STORAGE_KEYS.RECENTLY_VIEWED, []));
  }, [resetEpoch]);

  const updateDeliveryPin = useCallback((pinCode) => {
    const check = deliveryService.checkPinCode(pinCode);
    if (!check.serviceable) return check;
    const loc = { pinCode: check.pinCode, city: check.city, state: check.state };
    storageService.set(STORAGE_KEYS.DELIVERY_LOCATION, loc);
    setDeliveryLocation(loc);
    return check;
  }, []);

  const addRecentSearch = useCallback((query) => {
    const clean = String(query || '').trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((q) => q.toLowerCase() !== clean.toLowerCase())].slice(
        0,
        8
      );
      storageService.set(STORAGE_KEYS.RECENT_SEARCHES, next);
      return next;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    storageService.set(STORAGE_KEYS.RECENT_SEARCHES, []);
    setRecentSearches([]);
  }, []);

  const recordProductView = useCallback((productId) => {
    if (!productId) return;
    setRecentlyViewedIds((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 14);
      storageService.set(STORAGE_KEYS.RECENTLY_VIEWED, next);
      return next;
    });
  }, []);

  const clearBrowsingHistory = useCallback(() => {
    storageService.set(STORAGE_KEYS.RECENTLY_VIEWED, []);
    storageService.set(STORAGE_KEYS.RECENT_SEARCHES, []);
    setRecentlyViewedIds([]);
    setRecentSearches([]);
  }, []);

  return (
    <UIContext.Provider
      value={{
        quickViewProduct,
        openQuickView: setQuickViewProduct,
        closeQuickView: () => setQuickViewProduct(null),
        isLocationModalOpen,
        openLocationModal: () => setIsLocationModalOpen(true),
        closeLocationModal: () => setIsLocationModalOpen(false),
        deliveryLocation,
        updateDeliveryPin,
        recentSearches,
        addRecentSearch,
        clearRecentSearches,
        recentlyViewedIds,
        recordProductView,
        clearBrowsingHistory,
      }}
    >
      {children}
    </UIContext.Provider>
  );
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used inside UIProvider');
  return ctx;
}
