import { useAuth, useDocumentTitle, useOrders } from '../../hooks';
import { formatDate } from '../../utils/format';

export function AdminCustomersPage() {
  useDocumentTitle('Customers — Admin — ShopVerse');
  const { allUsersSafe: users } = useAuth();
  const { orders } = useOrders();

  const customers = (users || []).filter((u) => u.role === 'customer');

  return (
    <div className="nc-card p-4">
      <h1 className="h4 fw-bold mb-1">Customers ({customers.length})</h1>
      <p className="text-secondary small mb-4">Registered storefront customers.</p>

      <div className="table-responsive">
        <table className="table align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Orders</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => {
              const count = (orders || []).filter((o) => o.customerId === c.id).length;
              return (
                <tr key={c.id}>
                  <td className="fw-semibold">{c.name}</td>
                  <td className="small">{c.email}</td>
                  <td className="small text-secondary">{c.mobile || '—'}</td>
                  <td>{count}</td>
                  <td className="small text-secondary">{formatDate(c.createdAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
