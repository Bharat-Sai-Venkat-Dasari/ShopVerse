import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useCategories, useDocumentTitle, useProducts } from '../../hooks';

export function AdminAnalyticsPage() {
  useDocumentTitle('Analytics — Admin — ShopVerse');
  const { categories } = useCategories();
  const { products } = useProducts();

  const categoryData = (categories || []).slice(0, 8).map((c) => ({
    name: c.name,
    products: (products || []).filter((p) => p.categoryId === c.id).length,
  }));

  return (
    <div className="nc-card p-4">
      <h1 className="h4 fw-bold mb-1">Store Analytics</h1>
      <p className="text-secondary small mb-4">Catalog distribution across top categories.</p>

      <div style={{ width: '100%', height: 340 }}>
        <ResponsiveContainer>
          <BarChart data={categoryData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="products" fill="#2563EB" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
