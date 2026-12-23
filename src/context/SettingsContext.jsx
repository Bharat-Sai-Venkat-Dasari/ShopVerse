import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { initializeSeedIfNeeded, resetAllDemoData } from '../data/initSeed';
import { storageService } from '../services/storageService';

initializeSeedIfNeeded();

const DEFAULT_SETTINGS = {
  storeName: 'NovaCart',
  storeTagline: 'Discover More. Shop Smarter.',
  supportEmail: 'support@novacart.demo',
  supportPhone: '1800-000-8899 (Demo Toll-Free)',
  currencySymbol: '₹',
  standardDeliveryCharge: 49,
  expressDeliveryCharge: 99,
  freeDeliveryThreshold: 499,
  lowStockThreshold: 5,
  returnWindowDays: 7,
  announcementBar: 'Mega Shopping Festival Live · Free Delivery on Orders ₹499+ · Demo Storefront',
  storeActive: true,
};

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() =>
    storageService.get(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS)
  );
  const [resetEpoch, setResetEpoch] = useState(0);

  useEffect(() => {
    return storageService.subscribe((key) => {
      if (key === STORAGE_KEYS.SETTINGS) {
        setSettings(storageService.get(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS));
      }
    });
  }, []);

  const updateSettings = useCallback((partial) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      storageService.set(STORAGE_KEYS.SETTINGS, next);
      return next;
    });
  }, []);

  const resetSettings = useCallback(() => {
    storageService.set(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const triggerResetDemoData = useCallback(() => {
    const seed = resetAllDemoData();
    setSettings(seed.settings);
    setResetEpoch((e) => e + 1);
    return seed;
  }, []);

  const exportDemoData = useCallback(() => {
    const snapshot = {};
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      snapshot[name] = storageService.get(key, null);
    });
    return snapshot;
  }, []);

  const importDemoData = useCallback((snapshot) => {
    if (!snapshot || typeof snapshot !== 'object' || !Array.isArray(snapshot.PRODUCTS)) {
      return { ok: false, error: 'Invalid NovaCart export file.' };
    }
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      if (snapshot[name] !== undefined && snapshot[name] !== null) {
        storageService.set(key, snapshot[name]);
      }
    });
    setResetEpoch((e) => e + 1);
    setSettings(storageService.get(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS));
    return { ok: true };
  }, []);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        resetEpoch,
        updateSettings,
        resetSettings,
        triggerResetDemoData,
        exportDemoData,
        importDemoData,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
