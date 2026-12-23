import { generateId } from '../utils/format';

export const notificationService = {
  createNotification({
    audience = 'customer', // 'customer' | 'admin'
    userId = null,
    type = 'info',
    title,
    message,
    link = '',
  }) {
    return {
      id: generateId('NTF'),
      audience,
      userId,
      type,
      title,
      message,
      link,
      read: false,
      createdAt: new Date().toISOString(),
    };
  },
};
