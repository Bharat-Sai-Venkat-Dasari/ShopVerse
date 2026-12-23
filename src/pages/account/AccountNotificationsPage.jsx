import { Bell, CheckCheck } from 'lucide-react';
import { useAuth, useDocumentTitle, useNotifications } from '../../hooks';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDate } from '../../utils/format';

export function AccountNotificationsPage() {
  useDocumentTitle('Notifications — ShopVerse');
  const { currentUser } = useAuth();
  const { getForAudience, markAsRead, markAllRead } = useNotifications();

  const items = currentUser ? getForAudience('customer', currentUser.id) : [];

  return (
    <div className="nc-card p-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h1 className="h4 fw-bold mb-1">Notifications</h1>
          <p className="text-secondary small mb-0">Order updates, offers, and account alerts.</p>
        </div>
        {items.some((n) => !n.read) && (
          <button
            type="button"
            className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
            onClick={() => markAllRead?.('customer', currentUser?.id)}
          >
            <CheckCheck size={15} /> Mark All Read
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="All caught up"
          description="You have no notifications right now."
        />
      ) : (
        <div className="d-flex flex-column gap-2">
          {items.map((n) => (
            <div
              key={n.id}
              className={`border rounded-3 p-3 d-flex justify-content-between align-items-start gap-3 ${
                n.read ? 'bg-white' : 'bg-primary-subtle bg-opacity-25 border-primary-subtle'
              }`}
            >
              <div>
                <div className="fw-semibold small">{n.title}</div>
                <div className="small text-secondary">{n.message}</div>
                <div className="text-secondary" style={{ fontSize: '11px' }}>
                  {formatDate(n.createdAt)}
                </div>
              </div>
              {!n.read && (
                <button
                  type="button"
                  className="btn btn-sm btn-link text-decoration-none"
                  onClick={() => markAsRead?.(n.id)}
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
