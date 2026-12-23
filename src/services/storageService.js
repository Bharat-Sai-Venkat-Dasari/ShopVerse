const memoryFallback = new Map();

function getBrowserStorage(type = 'local') {
  try {
    if (typeof window === 'undefined') return null;
    return type === 'session' ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

export const storageService = {
  get(key, defaultValue = null, { storage = 'local' } = {}) {
    const store = getBrowserStorage(storage);
    let raw = null;
    try {
      raw = store ? store.getItem(key) : memoryFallback.get(`${storage}:${key}`) ?? null;
      if (raw === null || raw === undefined) return defaultValue;
      return JSON.parse(raw);
    } catch {
      // Recover gracefully from malformed JSON by resetting the corrupted key
      this.remove(key, { storage });
      return defaultValue;
    }
  },

  set(key, value, { storage = 'local' } = {}) {
    const serialized = JSON.stringify(value);
    const store = getBrowserStorage(storage);
    try {
      if (store) {
        store.setItem(key, serialized);
      } else {
        memoryFallback.set(`${storage}:${key}`, serialized);
      }
      return { ok: true };
    } catch (err) {
      memoryFallback.set(`${storage}:${key}`, serialized);
      return { ok: false, error: err?.message || 'Storage write failed' };
    }
  },

  remove(key, { storage = 'local' } = {}) {
    const store = getBrowserStorage(storage);
    try {
      if (store) store.removeItem(key);
      memoryFallback.delete(`${storage}:${key}`);
    } catch {
      memoryFallback.delete(`${storage}:${key}`);
    }
  },

  clearNamespace(prefix = 'novacart_') {
    ['local', 'session'].forEach((type) => {
      const store = getBrowserStorage(type);
      if (store) {
        const keysToRemove = [];
        for (let i = 0; i < store.length; i += 1) {
          const k = store.key(i);
          if (k && k.startsWith(prefix)) keysToRemove.push(k);
        }
        keysToRemove.forEach((k) => store.removeItem(k));
      }
      Array.from(memoryFallback.keys()).forEach((k) => {
        if (k.startsWith(`${type}:${prefix}`)) memoryFallback.delete(k);
      });
    });
  },

  subscribe(callback) {
    if (typeof window === 'undefined') return () => {};
    const handler = (event) => {
      if (event.key && event.key.startsWith('novacart_')) {
        callback(event.key, event.newValue);
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  },
};

export function simulateDelay(ms = 25) {
  if (typeof process !== 'undefined' && process.env?.VITEST) {
    return Promise.resolve();
  }
  return new Promise((resolve) => setTimeout(resolve, ms));
}
