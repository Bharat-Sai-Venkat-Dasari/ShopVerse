import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { storageService } from '../services/storageService';
import { generateId, slugify } from '../utils/format';
import { useSettings } from './SettingsContext';

const CategoryContext = createContext(null);

export function CategoryProvider({ children }) {
  const { resetEpoch } = useSettings();
  const [categories, setCategories] = useState(() =>
    storageService.get(STORAGE_KEYS.CATEGORIES, [])
  );
  const [subcategories, setSubcategories] = useState(() =>
    storageService.get(STORAGE_KEYS.SUBCATEGORIES, [])
  );
  const [brands, setBrands] = useState(() => storageService.get(STORAGE_KEYS.BRANDS, []));
  const [sellers, setSellers] = useState(() => storageService.get(STORAGE_KEYS.SELLERS, []));

  useEffect(() => {
    setCategories(storageService.get(STORAGE_KEYS.CATEGORIES, []));
    setSubcategories(storageService.get(STORAGE_KEYS.SUBCATEGORIES, []));
    setBrands(storageService.get(STORAGE_KEYS.BRANDS, []));
    setSellers(storageService.get(STORAGE_KEYS.SELLERS, []));
  }, [resetEpoch]);

  useEffect(() => {
    return storageService.subscribe((key) => {
      if (key === STORAGE_KEYS.CATEGORIES) setCategories(storageService.get(STORAGE_KEYS.CATEGORIES, []));
      if (key === STORAGE_KEYS.SUBCATEGORIES)
        setSubcategories(storageService.get(STORAGE_KEYS.SUBCATEGORIES, []));
      if (key === STORAGE_KEYS.BRANDS) setBrands(storageService.get(STORAGE_KEYS.BRANDS, []));
      if (key === STORAGE_KEYS.SELLERS) setSellers(storageService.get(STORAGE_KEYS.SELLERS, []));
    });
  }, []);

  const saveCategory = useCallback((payload) => {
    setCategories((prev) => {
      const id = payload.id || generateId('CAT');
      const record = {
        id,
        name: payload.name.trim(),
        slug: payload.slug ? slugify(payload.slug) : slugify(payload.name),
        description: payload.description || '',
        image: payload.image || '/images/categories/cat-01.webp',
        displayOrder: Number(payload.displayOrder || prev.length + 1),
        isActive: payload.isActive !== false,
        isFeatured: Boolean(payload.isFeatured),
      };
      const exists = prev.some((c) => c.id === id);
      const next = exists ? prev.map((c) => (c.id === id ? record : c)) : [...prev, record];
      storageService.set(STORAGE_KEYS.CATEGORIES, next);
      return next;
    });
  }, []);

  const saveSubcategory = useCallback((payload) => {
    setSubcategories((prev) => {
      const id = payload.id || generateId('SUB');
      const record = {
        id,
        categoryId: payload.categoryId,
        name: payload.name.trim(),
        slug: payload.slug ? slugify(payload.slug) : slugify(payload.name),
        isActive: payload.isActive !== false,
      };
      const exists = prev.some((s) => s.id === id);
      const next = exists ? prev.map((s) => (s.id === id ? record : s)) : [...prev, record];
      storageService.set(STORAGE_KEYS.SUBCATEGORIES, next);
      return next;
    });
  }, []);

  const saveBrand = useCallback((payload) => {
    setBrands((prev) => {
      const id = payload.id || generateId('BR');
      const record = {
        id,
        name: payload.name.trim(),
        slug: payload.slug ? slugify(payload.slug) : slugify(payload.name),
        description: payload.description || '',
        isActive: payload.isActive !== false,
      };
      const exists = prev.some((b) => b.id === id);
      const next = exists ? prev.map((b) => (b.id === id ? record : b)) : [...prev, record];
      storageService.set(STORAGE_KEYS.BRANDS, next);
      return next;
    });
  }, []);

  const saveSeller = useCallback((payload) => {
    setSellers((prev) => {
      const id = payload.id || generateId('SEL');
      const record = {
        id,
        name: payload.name.trim(),
        rating: Number(payload.rating ?? 4.5),
        description: payload.description || '',
        isActive: payload.isActive !== false,
      };
      const exists = prev.some((s) => s.id === id);
      const next = exists ? prev.map((s) => (s.id === id ? record : s)) : [...prev, record];
      storageService.set(STORAGE_KEYS.SELLERS, next);
      return next;
    });
  }, []);

  const activeCategories = useMemo(
    () =>
      [...categories]
        .filter((c) => c.isActive !== false)
        .sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0)),
    [categories]
  );

  const categoriesById = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c])),
    [categories]
  );
  const subcategoriesById = useMemo(
    () => Object.fromEntries(subcategories.map((s) => [s.id, s])),
    [subcategories]
  );
  const brandsById = useMemo(() => Object.fromEntries(brands.map((b) => [b.id, b])), [brands]);
  const sellersById = useMemo(() => Object.fromEntries(sellers.map((s) => [s.id, s])), [sellers]);

  return (
    <CategoryContext.Provider
      value={{
        categories,
        activeCategories,
        subcategories,
        brands,
        sellers,
        categoriesById,
        subcategoriesById,
        brandsById,
        sellersById,
        saveCategory,
        saveSubcategory,
        saveBrand,
        saveSeller,
      }}
    >
      {children}
    </CategoryContext.Provider>
  );
}

export function useCategories() {
  const ctx = useContext(CategoryContext);
  if (!ctx) throw new Error('useCategories must be used inside CategoryProvider');
  return ctx;
}
