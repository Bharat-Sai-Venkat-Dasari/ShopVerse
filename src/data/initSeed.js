import { SCHEMA_VERSION, STORAGE_KEYS } from '../constants/storageKeys';
import { storageService } from '../services/storageService';
import { buildInitialSeedData } from './seedDatabase';

const SEED_MAP = [
  ['products', STORAGE_KEYS.PRODUCTS],
  ['categories', STORAGE_KEYS.CATEGORIES],
  ['subcategories', STORAGE_KEYS.SUBCATEGORIES],
  ['brands', STORAGE_KEYS.BRANDS],
  ['sellers', STORAGE_KEYS.SELLERS],
  ['users', STORAGE_KEYS.USERS],
  ['orders', STORAGE_KEYS.ORDERS],
  ['returns', STORAGE_KEYS.RETURNS],
  ['refunds', STORAGE_KEYS.REFUNDS],
  ['coupons', STORAGE_KEYS.COUPONS],
  ['banners', STORAGE_KEYS.BANNERS],
  ['promotions', STORAGE_KEYS.PROMOTIONS],
  ['reviews', STORAGE_KEYS.REVIEWS],
  ['inventory', STORAGE_KEYS.INVENTORY],
  ['support', STORAGE_KEYS.SUPPORT],
  ['notifications', STORAGE_KEYS.NOTIFICATIONS],
  ['settings', STORAGE_KEYS.SETTINGS],
];

export function initializeSeedIfNeeded() {
  const currentVersion = storageService.get(STORAGE_KEYS.SCHEMA_VERSION, null);
  const existingProducts = storageService.get(STORAGE_KEYS.PRODUCTS, null);

  if (currentVersion === SCHEMA_VERSION && Array.isArray(existingProducts) && existingProducts.length > 0) {
    return false;
  }

  const seed = buildInitialSeedData();
  SEED_MAP.forEach(([prop, key]) => {
    storageService.set(key, seed[prop]);
  });
  storageService.set(STORAGE_KEYS.SCHEMA_VERSION, SCHEMA_VERSION);
  return true;
}

export function resetAllDemoData() {
  storageService.clearNamespace('novacart_');
  const seed = buildInitialSeedData();
  SEED_MAP.forEach(([prop, key]) => {
    storageService.set(key, seed[prop]);
  });
  storageService.set(STORAGE_KEYS.SCHEMA_VERSION, SCHEMA_VERSION);
  return seed;
}
