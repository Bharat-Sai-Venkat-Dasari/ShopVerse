import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCategories, useDocumentTitle, useProducts } from '../../hooks';
import { formatCurrency } from '../../utils/format';

export function AdminProductsPage() {
  useDocumentTitle('Products — Admin — ShopVerse');
  const { products, saveProduct, bulkUpdateStatus } = useProducts();
  const { categories, brands, sellers, brandsById, categoriesById } = useCategories();
  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const blank = { title: '', brand: '', category: '', seller: '', price: '', stock: '25' };
  const [form, setForm] = useState(blank);
  const filtered = products.filter((p) =>
    [p.name, p.sku, brandsById[p.brandId]?.name, categoriesById[p.categoryId]?.name]
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Enter a product name');
    const result = saveProduct({
      name: form.title.trim(),
      sku: 'SV-' + Date.now(),
      categoryId: form.category,
      brandId: form.brand,
      sellerId: form.seller,
      price: Number(form.price),
      mrp: Number(form.price),
      stock: Number(form.stock),
      description: form.title.trim(),
      highlights: [],
      specifications: {},
      tags: [],
    });
    if (!result.ok) return toast.error(result.error);
    toast.success('Product added to catalog.');
    setShowAdd(false);
    setForm(blank);
    setQuery('');
  };

  return (
    <div className="nc-card p-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h4 fw-bold mb-1">Products ({filtered.length})</h1>
          <p className="text-secondary small mb-0">Manage your storefront catalog.</p>
        </div>
        <div className="d-flex gap-2">
          <div className="input-group input-group-sm" style={{ width: 240 }}>
            <span className="input-group-text bg-light">
              <Search size={14} />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search products..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
            onClick={() => setShowAdd((v) => !v)}
          >
            <Plus size={15} /> Add Product
          </button>
        </div>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="border rounded-3 p-3 mb-4 bg-light row g-3">
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Product Title</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              required
            />
          </div>
          {Object.entries({ brand: brands, category: categories, seller: sellers }).map(
            ([key, rows]) => (
              <label className="col-md-3 text-capitalize" key={key}>
                {key}
                <select
                  required
                  className="form-select form-select-sm"
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                >
                  <option value="">Select {key}</option>
                  {rows
                    .filter((r) => r.isActive)
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                </select>
              </label>
            ),
          )}
          <div className="col-md-2">
            <label className="form-label small fw-semibold">Price (INR)</label>
            <input
              type="number"
              className="form-control form-control-sm"
              min="1"
              value={form.price}
              onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
              required
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold">Stock</label>
            <input
              type="number"
              className="form-control form-control-sm"
              min="0"
              value={form.stock}
              onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
              required
            />
          </div>
          <div className="col-12 d-flex gap-2">
            <button type="submit" className="btn btn-primary btn-sm">
              Save Product
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setShowAdd(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="table-responsive">
        <table className="table align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th>Product</th>
              <th>Brand</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th className="text-end">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id}>
                <td className="fw-semibold small">{p.name}</td>
                <td className="small text-secondary">{brandsById[p.brandId]?.name}</td>
                <td className="small">{categoriesById[p.categoryId]?.name}</td>
                <td className="fw-semibold small">{formatCurrency(p.price)}</td>
                <td>
                  <span
                    className={`badge ${(p.stock ?? 0) <= 10 ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'}`}
                  >
                    {p.stock ?? 0}
                  </span>
                </td>
                <td className="text-end">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => {
                      if (
                        !p.isActive &&
                        (!brandsById[p.brandId]?.isActive ||
                          !categoriesById[p.categoryId]?.isActive ||
                          !sellers.find((s) => s.id === p.sellerId)?.isActive)
                      )
                        return toast.error('Enable the associated brand, category and seller first.');
                      bulkUpdateStatus([p.id], !p.isActive);
                    }}
                  >
                    {p.isActive ? 'Archive' : 'Restore'}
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
