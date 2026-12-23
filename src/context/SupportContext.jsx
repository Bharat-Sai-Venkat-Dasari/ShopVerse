import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { storageService } from '../services/storageService';
import { supportService } from '../services/supportService';
import { useNotifications } from './NotificationContext';
import { useSettings } from './SettingsContext';

const SupportContext = createContext(null);

export function SupportProvider({ children }) {
  const { resetEpoch } = useSettings();
  const { pushNotification } = useNotifications();
  const [tickets, setTickets] = useState(() => storageService.get(STORAGE_KEYS.SUPPORT, []));

  useEffect(() => {
    setTickets(storageService.get(STORAGE_KEYS.SUPPORT, []));
  }, [resetEpoch]);

  useEffect(() => {
    return storageService.subscribe((key) => {
      if (key === STORAGE_KEYS.SUPPORT) setTickets(storageService.get(STORAGE_KEYS.SUPPORT, []));
    });
  }, []);

  const persist = useCallback((next) => {
    storageService.set(STORAGE_KEYS.SUPPORT, next);
    setTickets(next);
  }, []);

  const createTicket = useCallback(
    ({ customer, category, subject, description, orderId = '', priority = 'Medium' }) => {
      if (!customer) return { ok: false, error: 'Sign in required to create a support ticket.' };
      const ticket = supportService.createTicket({
        customer,
        category,
        subject,
        description,
        orderId,
        priority,
      });
      persist([ticket, ...tickets]);
      pushNotification({
        audience: 'admin',
        type: 'info',
        title: `New Support Ticket ${ticket.id}`,
        message: `${customer.name}: ${ticket.subject}`,
        link: '/admin/support',
      });
      return { ok: true, ticket };
    },
    [persist, pushNotification, tickets]
  );

  const replyToTicket = useCallback(
    (ticketId, { sender, body, nextStatus = null }) => {
      const target = tickets.find((t) => t.id === ticketId);
      if (!target) return { ok: false, error: 'Ticket not found.' };
      const updated = supportService.appendMessage(target, { sender, body, nextStatus });
      persist(tickets.map((t) => (t.id === ticketId ? updated : t)));

      if (sender.role === 'admin') {
        pushNotification({
          audience: 'customer',
          userId: target.customerId,
          type: 'info',
          title: `Support Reply (${ticketId})`,
          message: `Support responded to "${target.subject}".`,
          link: '/account/support',
        });
      } else {
        pushNotification({
          audience: 'admin',
          type: 'info',
          title: `Customer Reply (${ticketId})`,
          message: `${sender.name} replied on ticket "${target.subject}".`,
          link: '/admin/support',
        });
      }
      return { ok: true, ticket: updated };
    },
    [persist, pushNotification, tickets]
  );

  const updateTicketStatus = useCallback(
    (ticketId, status) => {
      persist(
        tickets.map((t) =>
          t.id === ticketId ? { ...t, status, updatedAt: new Date().toISOString() } : t
        )
      );
    },
    [persist, tickets]
  );

  return (
    <SupportContext.Provider
      value={{
        tickets,
        createTicket,
        replyToTicket,
        updateTicketStatus,
      }}
    >
      {children}
    </SupportContext.Provider>
  );
}

export function useSupport() {
  const ctx = useContext(SupportContext);
  if (!ctx) throw new Error('useSupport must be used inside SupportProvider');
  return ctx;
}
