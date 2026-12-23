import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { promotionService } from '../services/promotionService';
import { storageService } from '../services/storageService';
import { generateId } from '../utils/format';
import { useSettings } from './SettingsContext';

const CouponContext = createContext(null);

export function CouponProvider({ children }) {
  const { resetEpoch } = useSettings();
  const [coupons, setCoupons] = useState(() => storageService.get(STORAGE_KEYS.COUPONS, []));
  const [promotions, setPromotions] = useState(() =>
    storageService.get(STORAGE_KEYS.PROMOTIONS, [])
  );
  const [banners, setBanners] = useState(() => storageService.get(STORAGE_KEYS.BANNERS, []));

  useEffect(() => {
    setCoupons(storageService.get(STORAGE_KEYS.COUPONS, []));
    setPromotions(storageService.get(STORAGE_KEYS.PROMOTIONS, []));
    setBanners(storageService.get(STORAGE_KEYS.BANNERS, []));
  }, [resetEpoch]);

  useEffect(() => {
    return storageService.subscribe((key) => {
      if (key === STORAGE_KEYS.COUPONS) setCoupons(storageService.get(STORAGE_KEYS.COUPONS, []));
      if (key === STORAGE_KEYS.PROMOTIONS)
        setPromotions(storageService.get(STORAGE_KEYS.PROMOTIONS, []));
      if (key === STORAGE_KEYS.BANNERS) setBanners(storageService.get(STORAGE_KEYS.BANNERS, []));
    });
  }, []);

  const saveCoupon = useCallback(
    (payload) => {
      const code = String(payload.code || '').trim().toUpperCase();
      const id = payload.id || generateId('CPN');
      const dup = coupons.some((c) => c.id !== id && String(c.code || '').toUpperCase() === code);
      if (dup) {
        return { ok: false, error: `Coupon code "${code}" already exists.` };
      }
      if (payload.startDate && payload.expiryDate && new Date(payload.startDate) > new Date(payload.expiryDate)) {
        return { ok: false, error: 'Expiry date must be after start date.' };
      }
      const existing = coupons.find((c) => c.id === id);
      const record = {
        ...(existing || {}),
        ...payload,
        id,
        code,
        discountValue: Number(payload.discountValue || 0),
        maxDiscount: Number(payload.maxDiscount || 0),
        minPurchaseAmount: Number(payload.minPurchaseAmount || 0),
        usageLimit: Number(payload.usageLimit || 100),
        usedCount: Number(existing?.usedCount ?? payload.usedCount ?? 0),
        perUserLimit: Number(payload.perUserLimit || 1),
        isActive: payload.isActive !== false,
      };
      const next = existing ? coupons.map((c) => (c.id === id ? record : c)) : [record, ...coupons];
      storageService.set(STORAGE_KEYS.COUPONS, next);
      setCoupons(next);
      return { ok: true, coupon: record };
    },
    [coupons]
  );

  const deleteCoupon = useCallback((id) => {
    setCoupons((prev) => {
      const next = prev.filter((c) => c.id !== id);
      storageService.set(STORAGE_KEYS.COUPONS, next);
      return next;
    });
  }, []);

  const incrementCouponUsage = useCallback((code) => {
    const clean = String(code || '').trim().toUpperCase();
    if (!clean) return;
    setCoupons((prev) => {
      const next = prev.map((c) =>
        String(c.code || '').toUpperCase() === clean
          ? { ...c, usedCount: Number(c.usedCount || 0) + 1 }
          : c
      );
      storageService.set(STORAGE_KEYS.COUPONS, next);
      return next;
    });
  }, []);

  const saveBanner = useCallback((payload) => {
    setBanners((prev) => {
      const id = payload.id || generateId('BNR');
      const existing = prev.find((b) => b.id === id);
      const record = {
        ...(existing || {}),
        ...payload,
        id,
        displayOrder: Number(payload.displayOrder || prev.length + 1),
        isActive: payload.isActive !== false,
      };
      const next = existing ? prev.map((b) => (b.id === id ? record : b)) : [...prev, record];
      storageService.set(STORAGE_KEYS.BANNERS, next);
      return next;
    });
  }, []);

  const deleteBanner = useCallback((id) => {
    setBanners((prev) => {
      const next = prev.filter((b) => b.id !== id);
      storageService.set(STORAGE_KEYS.BANNERS, next);
      return next;
    });
  }, []);

  const savePromotion = useCallback((payload) => {
    setPromotions((prev) => {
      const id = payload.id || generateId('PRM');
      const existing = prev.find((p) => p.id === id);
      const record = {
        ...(existing || {}),
        ...payload,
        id,
        isActive: payload.isActive !== false,
      };
      const next = existing ? prev.map((p) => (p.id === id ? record : p)) : [record, ...prev];
      storageService.set(STORAGE_KEYS.PROMOTIONS, next);
      return next;
    });
  }, []);

  const activeBanners = useMemo(() => promotionService.getActiveBanners(banners), [banners]);
  const activeFlashSale = useMemo(
    () => promotionService.getActiveFlashSale(promotions),
    [promotions]
  );
  const activeCampaigns = useMemo(
    () => promotionService.getActiveCampaigns(promotions),
    [promotions]
  );

  return (
    <CouponContext.Provider
      value={{
        coupons,
        promotions,
        banners,
        activeBanners,
        activeFlashSale,
        activeCampaigns,
        saveCoupon,
        deleteCoupon,
        incrementCouponUsage,
        saveBanner,
        deleteBanner,
        savePromotion,
      }}
    >
      {children}
    </CouponContext.Provider>
  );
}

export function useCoupons() {
  const ctx = useContext(CouponContext);
  if (!ctx) throw new Error('useCoupons must be used inside CouponProvider');
  return ctx;
}
