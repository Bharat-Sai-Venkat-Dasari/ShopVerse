import { useState } from 'react';
import { LifeBuoy, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth, useDocumentTitle, useSupport } from '../../hooks';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/format';

export function AccountSupportPage() {
  useDocumentTitle('Help & Support — ShopVerse');
  const { currentUser } = useAuth();
  const { tickets, createTicket } = useSupport();

  const myTickets = (tickets || []).filter((t) => t.customerId === currentUser?.id);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    const result = createTicket({
      customer: currentUser, category: 'Other',
      subject: subject.trim(),
      description: message.trim(),
    });
    if (!result.ok) return toast.error(result.error);
    toast.success('Support ticket submitted.');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="nc-card p-4">
        <h1 className="h4 fw-bold mb-1">Help & Support</h1>
        <p className="text-secondary small mb-4">Need help with an order or product? Raise a ticket below.</p>

        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3" style={{ maxWidth: 600 }}>
          <div>
            <label className="form-label small fw-semibold" htmlFor="ticket-subject">
              Subject
            </label>
            <input
              id="ticket-subject"
              type="text"
              className="form-control"
              placeholder="e.g. Delivery delay for order..."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="form-label small fw-semibold" htmlFor="ticket-message">
              Message
            </label>
            <textarea
              id="ticket-message"
              className="form-control"
              rows={3}
              placeholder="Describe your issue..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>
          <div>
            <button type="submit" className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1">
              <Send size={14} /> Submit Ticket
            </button>
          </div>
        </form>
      </div>

      <div className="nc-card p-4">
        <h2 className="h5 fw-bold mb-3">My Tickets</h2>
        {myTickets.length === 0 ? (
          <div className="text-center py-3 text-secondary small">
            <LifeBuoy size={28} className="mb-2" />
            <div>No support tickets raised yet.</div>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {myTickets.map((t) => (
              <div key={t.id} className="border rounded-3 p-3">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="fw-semibold">{t.subject}</span>
                  <StatusBadge status={t.status || 'Open'} />
                </div>
                <p className="small text-secondary mb-1">{t.messages?.[0]?.body}</p>
                <div className="text-secondary" style={{ fontSize: '11px' }}>
                  Created {formatDate(t.createdAt)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
