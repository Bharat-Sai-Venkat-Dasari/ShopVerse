import { Link } from 'react-router-dom';
import { DollarSign, Package, ShoppingCart, Users } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAuth, useDocumentTitle, useOrders, useProducts } from '../../hooks';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/format';

export function AdminDashboardPage() {
  useDocumentTitle('Admin Dashboard — ShopVerse');
  const { orders } = useOrders();
  const { products } = useProducts();
  const { allUsersSafe: users } = useAuth();

  const totalRevenue = (orders || []).reduce(
    (sum, o) => sum + (o.payment.status === 'Paid' ? o.pricing.finalPayable : 0),
    0,
  );
  const customersCount = (users || []).filter((u) => u.role === 'customer').length;
  const lowStockProducts = (products || []).filter((p) => (p.stock ?? 0) <= 10).slice(0, 5);

  const chartData = Array.from({ length: 7 }, (_, i) => {
    const day = new Date();
    day.setDate(day.getDate() - 6 + i);
    const revenue = orders
      .filter(o => o.payment.status === 'Paid' && new Date(o.createdAt).toDateString() === day.toDateString())
      .reduce((sum, o) => sum + o.pricing.finalPayable, 0);
    return { name: day.toLocaleDateString('en-IN', { weekday: 'short' }), revenue };
  });

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div>
          <h1 className="h4 fw-bold mb-1">Dashboard Overview</h1>
          <p className="text-secondary small mb-0">Real-time snapshot of ShopVerse store performance.</p>
        </div>
        <Link to="/admin/products" className="btn btn-primary btn-sm">
          Manage Products
        </Link>
      </div>

      <div className="row g-3">
        <div className="col-sm-6 col-xl-3">
          <div className="nc-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-secondary small fw-semibold">Total Revenue</span>
              <DollarSign size={18} className="text-success" />
            </div>
            <div className="h4 fw-bold mb-0">{formatCurrency(totalRevenue)}</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="nc-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-secondary small fw-semibold">Total Orders</span>
              <ShoppingCart size={18} className="text-primary" />
            </div>
            <div className="h4 fw-bold mb-0">{orders?.length || 0}</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="nc-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-secondary small fw-semibold">Catalog Products</span>
              <Package size={18} className="text-warning" />
            </div>
            <div className="h4 fw-bold mb-0">{products?.length || 0}</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="nc-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-secondary small fw-semibold">Customers</span>
              <Users size={18} className="text-info" />
            </div>
            <div className="h4 fw-bold mb-0">{customersCount}</div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="nc-card p-4 h-100">
            <h2 className="h6 fw-bold mb-3">Weekly Revenue Trend</h2>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(val) => formatCurrency(val)} />
                  <Area type="monotone" dataKey="revenue" stroke="#2563EB" fill="#DBEAFE" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="nc-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h6 fw-bold mb-0">Low Stock Alerts</h2>
              <Link to="/admin/inventory" className="small text-decoration-none">
                View all
              </Link>
            </div>
            {lowStockProducts.length === 0 ? (
              <p className="text-secondary small mb-0">All products are well stocked.</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {lowStockProducts.map((p) => (
                  <div
                    key={p.id}
                    className="d-flex justify-content-between align-items-center border-bottom pb-2"
                  >
                    <span className="small fw-medium text-truncate me-2">{p.name}</span>
                    <span className="badge bg-danger-subtle text-danger">{p.stock ?? 0} left</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="nc-card p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h6 fw-bold mb-0">Recent Orders</h2>
          <Link to="/admin/orders" className="btn btn-sm btn-outline-primary">
            All Orders
          </Link>
        </div>
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {(orders || []).slice(0, 6).map((o) => (
                <tr key={o.id}>
                  <td className="fw-semibold">{o.id}</td>
                  <td className="small">{o.customerName || 'Customer'}</td>
                  <td className="small text-secondary">{formatDate(o.createdAt)}</td>
                  <td className="fw-semibold">{formatCurrency(o.pricing.finalPayable)}</td>
                  <td>
                    <StatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
