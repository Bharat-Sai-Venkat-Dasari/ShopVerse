import { generateId } from '../utils/format';

export const TICKET_STATUSES = [
  'Open',
  'In Progress',
  'Waiting for Customer',
  'Resolved',
  'Closed',
];

export const TICKET_CATEGORIES = [
  'Order Delivery',
  'Payment & Refund',
  'Return & Exchange',
  'Product Quality',
  'Account & Login',
  'Coupons & Offers',
  'Other',
];

export const supportService = {
  createTicket({ customer, category, subject, description, orderId = '', priority = 'Medium' }) {
    const now = new Date().toISOString();
    const ticketId = generateId('TKT');
    return {
      id: ticketId,
      customerId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email,
      orderId: orderId || null,
      category,
      priority,
      subject: String(subject || '').trim(),
      status: 'Open',
      messages: [
        {
          id: generateId('MSG'),
          senderId: customer.id,
          senderName: customer.name,
          senderRole: 'customer',
          body: String(description || '').trim(),
          timestamp: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
  },

  appendMessage(ticket, { sender, body, nextStatus = null }) {
    const now = new Date().toISOString();
    return {
      ...ticket,
      status: nextStatus || ticket.status,
      updatedAt: now,
      messages: [
        ...(ticket.messages || []),
        {
          id: generateId('MSG'),
          senderId: sender.id,
          senderName: sender.name,
          senderRole: sender.role,
          body: String(body || '').trim(),
          timestamp: now,
        },
      ],
    };
  },
};
