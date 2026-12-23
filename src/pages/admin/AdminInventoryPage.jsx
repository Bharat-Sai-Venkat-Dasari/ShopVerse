import { useState } from 'react';
import toast from 'react-hot-toast';
import { useDocumentTitle, useProducts, useInventory } from '../../hooks';

export function AdminInventoryPage() {
  useDocumentTitle('Inventory — Admin — ShopVerse');
  const { products } = useProducts(),
    { adjustStock } = useInventory();
  const [query, setQuery] = useState('');
  const rows = products
    .flatMap((p) => (p.variants?.length ? p.variants : [null]).map((v) => ({ p, v })))
    .filter(({ p, v }) =>
      [p.id, p.name, p.sku, v?.sku, v?.label]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    );
  return (
    <section className="nc-card p-4">
      <h1 className="h4 fw-bold">Inventory Management</h1>
      <p>Enter a positive or negative adjustment. Each change updates the product total.</p>
      <input
        aria-label="Search inventory"
        className="form-control mb-3"
        placeholder="Search product, ID or SKU"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Stock</th>
              <th>Adjustment</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, v }) => {
              const stock = v?.stock ?? p.stock;
              return (
                <tr key={v?.id || p.id}>
                  <td>
                    {p.name}
                    <div className="small text-secondary">{v?.label}</div>
                  </td>
                  <td>{v?.sku || p.sku}</td>
                  <td>{stock}</td>
                  <td>
                    <form
                      className="d-flex gap-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const delta = Number(e.currentTarget.elements.delta.value);
                        if (!Number.isSafeInteger(delta) || !delta || stock + delta < 0)
                          return toast.error('Enter a valid nonzero adjustment');
                        const res = adjustStock({ productId: p.id, variantId: v?.id, delta });
                        if (res.transaction) toast.success('Stock updated');
                        else toast.error('Unable to update stock');
                      }}
                    >
                      <input
                        className="form-control form-control-sm"
                        aria-label="Units"
                        style={{ width: 90 }}
                        name="delta"
                        type="number"
                        min={-stock}
                        required
                        defaultValue={10}
                      />
                      <button className="btn btn-sm btn-outline-primary">Apply</button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!rows.length && 'No matching stock.'}
    </section>
  );
}
