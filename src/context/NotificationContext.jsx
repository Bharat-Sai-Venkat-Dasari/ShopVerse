import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { notificationService } from '../services/notificationService';
import { storageService } from '../services/storageService';
import { useSettings } from './SettingsContext';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { resetEpoch } = useSettings();
  const [notifications, setNotifications] = useState(() =>
    storageService.get(STORAGE_KEYS.NOTIFICATIONS, [])
  );

  useEffect(() => {
    setNotifications(storageService.get(STORAGE_KEYS.NOTIFICATIONS, []));
  }, [resetEpoch]);

  useEffect(() => {
    return storageService.subscribe((key) => {
      if (key === STORAGE_KEYS.NOTIFICATIONS) {
        setNotifications(storageService.get(STORAGE_KEYS.NOTIFICATIONS, []));
      }
    });
  }, []);

  const persist = useCallback((next) => {
    storageService.set(STORAGE_KEYS.NOTIFICATIONS, next);
    return next;
  }, []);

  const pushNotification = useCallback(
    (payload) => {
      const note = notificationService.createNotification(payload);
      setNotifications((prev) => persist([note, ...prev].slice(0, 100)));
      return note;
    },
    [persist]
  );

  const markAsRead = useCallback(
    (id) => {
      setNotifications((prev) =>
        persist(prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
      );
    },
    [persist]
  );

  const markAllRead = useCallback(
    (audience, userId = null) => {
      setNotifications((prev) =>
        persist(
          prev.map((n) => {
            if (n.audience !== audience) return n;
            if (audience === 'customer' && userId && n.userId !== userId) return n;
            return { ...n, read: true };
          })
        )
      );
    },
    [persist]
  );

  const deleteNotification = useCallback(
    (id) => {
      setNotifications((prev) => persist(prev.filter((n) => n.id !== id)));
    },
    [persist]
  );

  const getForAudience = useCallback(
    (audience, userId = null) =>
      notifications.filter((n) => {
        if (n.audience !== audience) return false;
        if (audience === 'customer') return !userId || n.userId === userId;
        return true;
      }),
    [notifications]
  );

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        pushNotification,
        markAsRead,
        markAllRead,
        deleteNotification,
        getForAudience,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used inside NotificationProvider');
  return ctx;
}
