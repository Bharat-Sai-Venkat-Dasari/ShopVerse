import toast from 'react-hot-toast';
import { useDocumentTitle, useSupport } from '../../hooks';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/format';

export function AdminSupportPage() {
  useDocumentTitle('Support Tickets — Admin — ShopVerse');
  const { tickets, updateTicketStatus } = useSupport();

  return (
    <div className="nc-card p-4">
      <h1 className="h4 fw-bold mb-1">Support Tickets ({tickets?.length || 0})</h1>
      <p className="text-secondary small mb-4">Respond to and resolve customer inquiries.</p>

      <div className="table-responsive">
        <table className="table align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th>Subject</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Status</th>
              <th className="text-end">Action</th>
            </tr>
          </thead>
          <tbody>
            {(tickets || []).map((t) => (
              <tr key={t.id}>
                <td className="fw-semibold small">{t.subject}</td>
                <td className="small">{t.customerName || t.customerEmail}</td>
                <td className="small text-secondary">{formatDate(t.createdAt)}</td>
                <td>
                  <StatusBadge status={t.status || 'Open'} />
                </td>
                <td className="text-end">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => {
                      const next = t.status === 'Resolved' ? 'Open' : 'Resolved';
                      updateTicketStatus?.(t.id, next);
                      toast.success(`Ticket marked as ${next}`);
                    }}
                  >
                    {t.status === 'Resolved' ? 'Reopen' : 'Mark Resolved'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
