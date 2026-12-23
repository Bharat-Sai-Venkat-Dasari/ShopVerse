import { storageService } from '../services/storageService';

/**
 * Generic Repository pattern over browser storage.
 * Future REST backend integration can replace getAll/saveAll with HTTP calls
 * without altering presentation components or context interfaces.
 */
export function createRepository(storageKey, defaultValue = []) {
  return {
    getAll() {
      return storageService.get(storageKey, defaultValue);
    },
    saveAll(data) {
      return storageService.set(storageKey, data);
    },
    clear() {
      storageService.remove(storageKey);
    },
  };
}
