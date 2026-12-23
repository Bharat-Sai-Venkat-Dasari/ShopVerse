import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { authService, encodeDemoSecret } from '../services/authService';
import { storageService } from '../services/storageService';
import { generateId } from '../utils/format';
import { useSettings } from './SettingsContext';

const AuthContext = createContext(null);

function loadInitialSession(users) {
  const localSess = storageService.get(STORAGE_KEYS.SESSION, null, { storage: 'local' });
  const sess = localSess || storageService.get(STORAGE_KEYS.SESSION, null, { storage: 'session' });
  if (!sess?.userId) return null;
  const matched = users.find((u) => u.id === sess.userId && u.isActive !== false);
  return matched ? authService.sanitizeUser(matched) : null;
}

export function AuthProvider({ children }) {
  const { resetEpoch } = useSettings();
  const [users, setUsers] = useState(() => storageService.get(STORAGE_KEYS.USERS, []));
  const [currentUser, setCurrentUser] = useState(() =>
    loadInitialSession(storageService.get(STORAGE_KEYS.USERS, []))
  );

  useEffect(() => {
    const freshUsers = storageService.get(STORAGE_KEYS.USERS, []);
    setUsers(freshUsers);
    setCurrentUser(loadInitialSession(freshUsers));
  }, [resetEpoch]);

  useEffect(() => {
    return storageService.subscribe((key) => {
      if (key === STORAGE_KEYS.USERS) {
        const freshUsers = storageService.get(STORAGE_KEYS.USERS, []);
        setUsers(freshUsers);
        setCurrentUser((prev) => {
          if (!prev) return null;
          const match = freshUsers.find((u) => u.id === prev.id);
          return match && match.isActive !== false ? authService.sanitizeUser(match) : null;
        });
      }
    });
  }, []);

  const persistUsers = useCallback((nextUsers) => {
    storageService.set(STORAGE_KEYS.USERS, nextUsers);
    return nextUsers;
  }, []);

  const login = useCallback(
    ({ email, password, rememberMe = true, expectedRole = null }) => {
      const res = authService.authenticate(users, email, password);
      if (!res.ok) return res;
      if (expectedRole && res.user.role !== expectedRole) {
        return {
          ok: false,
          error:
            expectedRole === 'admin'
              ? 'This account does not have administrator privileges.'
              : 'Please sign in via the Admin portal for administrator accounts.',
        };
      }
      const sessionPayload = {
        userId: res.user.id,
        role: res.user.role,
        loggedInAt: new Date().toISOString(),
      };
      storageService.remove(STORAGE_KEYS.SESSION, { storage: 'local' });
      storageService.remove(STORAGE_KEYS.SESSION, { storage: 'session' });
      storageService.set(STORAGE_KEYS.SESSION, sessionPayload, {
        storage: rememberMe ? 'local' : 'session',
      });
      setCurrentUser(res.user);
      return { ok: true, user: res.user };
    },
    [users]
  );

  const register = useCallback(
    (payload) => {
      const res = authService.registerCustomer(users, payload);
      if (!res.ok) return res;
      const next = persistUsers([...users, res.record]);
      setUsers(next);
      storageService.set(
        STORAGE_KEYS.SESSION,
        { userId: res.user.id, role: 'customer', loggedInAt: new Date().toISOString() },
        { storage: 'local' }
      );
      setCurrentUser(res.user);
      return { ok: true, user: res.user };
    },
    [persistUsers, users]
  );

  const logout = useCallback(() => {
    storageService.remove(STORAGE_KEYS.SESSION, { storage: 'local' });
    storageService.remove(STORAGE_KEYS.SESSION, { storage: 'session' });
    setCurrentUser(null);
  }, []);

  const resetPasswordSimulated = useCallback(
    (email, newPassword) => {
      const cleanEmail = String(email || '').trim().toLowerCase();
      const idx = users.findIndex((u) => String(u.email || '').toLowerCase() === cleanEmail);
      if (idx === -1) return { ok: false, error: 'Account email not found.' };
      const next = users.map((u, i) =>
        i === idx
          ? {
              ...u,
              passwordHash: encodeDemoSecret(newPassword),
              updatedAt: new Date().toISOString(),
            }
          : u
      );
      persistUsers(next);
      setUsers(next);
      return { ok: true };
    },
    [persistUsers, users]
  );

  const updateProfile = useCallback(
    (updates) => {
      if (!currentUser) return { ok: false, error: 'Sign in required.' };
      const next = users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              name: updates.name ?? u.name,
              mobile: updates.mobile ?? u.mobile,
              updatedAt: new Date().toISOString(),
            }
          : u
      );
      persistUsers(next);
      setUsers(next);
      const updated = authService.sanitizeUser(next.find((u) => u.id === currentUser.id));
      setCurrentUser(updated);
      return { ok: true, user: updated };
    },
    [currentUser, persistUsers, users]
  );

  const saveAddress = useCallback(
    (addressPayload) => {
      if (!currentUser) return { ok: false, error: 'Sign in required.' };
      const addrId = addressPayload.id || generateId('ADDR');
      let savedAddr = null;
      const nextUsers = users.map((u) => {
        if (u.id !== currentUser.id) return u;
        const currentAddrs = u.addresses || [];
        const makeDefault = addressPayload.isDefault || currentAddrs.length === 0;
        const normalized = currentAddrs.map((a) => (makeDefault ? { ...a, isDefault: false } : a));
        const exists = normalized.some((a) => a.id === addrId);
        savedAddr = { ...addressPayload, id: addrId, isDefault: makeDefault };
        const nextAddrs = exists
          ? normalized.map((a) => (a.id === addrId ? savedAddr : a))
          : [...normalized, savedAddr];
        return { ...u, addresses: nextAddrs, updatedAt: new Date().toISOString() };
      });
      persistUsers(nextUsers);
      setUsers(nextUsers);
      setCurrentUser(authService.sanitizeUser(nextUsers.find((u) => u.id === currentUser.id)));
      return { ok: true, address: savedAddr };
    },
    [currentUser, persistUsers, users]
  );

  const deleteAddress = useCallback(
    (addressId) => {
      if (!currentUser) return;
      const nextUsers = users.map((u) => {
        if (u.id !== currentUser.id) return u;
        let remaining = (u.addresses || []).filter((a) => a.id !== addressId);
        if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
          remaining = remaining.map((a, idx) => (idx === 0 ? { ...a, isDefault: true } : a));
        }
        return { ...u, addresses: remaining, updatedAt: new Date().toISOString() };
      });
      persistUsers(nextUsers);
      setUsers(nextUsers);
      setCurrentUser(authService.sanitizeUser(nextUsers.find((u) => u.id === currentUser.id)));
    },
    [currentUser, persistUsers, users]
  );

  const setDefaultAddress = useCallback(
    (addressId) => {
      if (!currentUser) return;
      const nextUsers = users.map((u) => {
        if (u.id !== currentUser.id) return u;
        return {
          ...u,
          addresses: (u.addresses || []).map((a) => ({ ...a, isDefault: a.id === addressId })),
        };
      });
      persistUsers(nextUsers);
      setUsers(nextUsers);
      setCurrentUser(authService.sanitizeUser(nextUsers.find((u) => u.id === currentUser.id)));
    },
    [currentUser, persistUsers, users]
  );

  const toggleCustomerStatus = useCallback(
    (userId, isActive) => {
      const nextUsers = users.map((u) =>
        u.id === userId && u.role !== 'admin'
          ? { ...u, isActive: Boolean(isActive), updatedAt: new Date().toISOString() }
          : u
      );
      persistUsers(nextUsers);
      setUsers(nextUsers);
      if (currentUser?.id === userId && !isActive) {
        logout();
      }
    },
    [currentUser, logout, persistUsers, users]
  );

  const safeCustomers = useMemo(
    () => users.filter((u) => u.role === 'customer').map((u) => authService.sanitizeUser(u)),
    [users]
  );

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: Boolean(currentUser),
        isAdmin: currentUser?.role === 'admin',
        isCustomer: currentUser?.role === 'customer',
        customers: safeCustomers,
        allUsersSafe: users.map((u) => authService.sanitizeUser(u)),
        login,
        register,
        logout,
        resetPasswordSimulated,
        updateProfile,
        saveAddress,
        deleteAddress,
        setDefaultAddress,
        toggleCustomerStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
