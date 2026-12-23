import { useMemo, useState } from 'react';
import { ArrowLeftRight, ShoppingCart, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { EmptyState } from '../../components/common/EmptyState';
import { RatingPill } from '../../components/common/RatingStars';
import { SafeImage } from '../../components/common/SafeImage';
import { useCart, useCategories, useDocumentTitle, useProducts, useWishlist } from '../../hooks';
import { calculateDiscountPercentage, formatINR } from '../../utils/format';

export function ComparePage() {
  useDocumentTitle('Compare Products');
  const { compareProducts, toggleCompare, clearCompare } = useWishlist();
  const { activeProducts } = useProducts();
  const { brandsById, categoriesById } = useCategories();
  const { addToCart } = useCart();

  const [onlyDifferences, setOnlyDifferences] = useState(false);

  const specKeys = useMemo(() => {
    const keys = new Set();
    compareProducts.forEach((p) => {
      Object.keys(p.specifications || {}).forEach((k) => keys.add(k));
    });
    return Array.from(keys);
  }, [compareProducts]);

  const replacementCandidates = useMemo(() => {
    if (compareProducts.length === 0 || compareProducts.length >= 4) return [];
    const targetCat = compareProducts[0].categoryId;
    const comparedSet = new Set(compareProducts.map((p) => p.id));
    return activeProducts.filter((p) => p.categoryId === targetCat && !comparedSet.has(p.id)).slice(0, 12);
  }, [activeProducts, compareProducts]);

  const isRowDifferent = (values) => new Set(values.map((v) => String(v ?? '—'))).size > 1;

  return (
    <div className="nc-container py-4">
      <Breadcrumbs items={[{ label: 'Compare Products' }]} />

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <h1 className="h3 fw-bold mb-1">Side-by-Side Product Comparison</h1>
          <p className="text-secondary small mb-0">
            Compare up to 4 products from the same category ({compareProducts.length}/4 selected).
          </p>
        </div>

        {compareProducts.length > 0 && (
          <div className="d-flex align-items-center gap-3">
            <label className="d-flex align-items-center gap-2 small fw-semibold">
              <input
                type="checkbox"
                checked={onlyDifferences}
                onChange={(e) => setOnlyDifferences(e.target.checked)}
              />
              <span>Show only differences</span>
            </label>
            <button type="button" onClick={clearCompare} className="nc-btn nc-btn-outline nc-btn-sm text-danger">
              <Trash2 size={14} /> Clear All
            </button>
          </div>
        )}
      </div>

      {compareProducts.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="No products selected for comparison"
          description="Click the compare icon on any product card to compare specifications side by side."
          actionLabel="Browse Smartphones"
          actionTo="/category/smartphones"
        />
      ) : (
        <div className="nc-table-wrap">
          <table className="nc-table">
            <thead>
              <tr>
                <th style={{ minWidth: 180 }}>Feature</th>
                {compareProducts.map((prod) => (
                  <th key={prod.id} style={{ minWidth: 220, textTransform: 'none' }}>
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <Link to={`/product/${prod.slug}`} className="text-dark fw-bold text-decoration-none">
                        {prod.name}
                      </Link>
                      <button
                        type="button"
                        className="btn btn-sm btn-link text-danger p-0"
                        onClick={() => toggleCompare(prod)}
                        aria-label={`Remove ${prod.name}`}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </th>
                ))}
                {compareProducts.length < 4 && replacementCandidates.length > 0 && (
                  <th style={{ minWidth: 210, textTransform: 'none' }}>
                    <select
                      className="nc-select form-select-sm"
                      defaultValue=""
                      onChange={(e) => {
                        const chosen = replacementCandidates.find((c) => c.id === e.target.value);
                        if (chosen) toggleCompare(chosen);
                      }}
                    >
                      <option value="">+ Add similar product</option>
                      {replacementCandidates.map((cand) => (
                        <option key={cand.id} value={cand.id}>
                          {cand.name}
                        </option>
                      ))}
                    </select>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="fw-semibold">Preview</td>
                {compareProducts.map((prod) => (
                  <td key={prod.id}>
                    <Link to={`/product/${prod.slug}`}>
                      <SafeImage
                        src={prod.thumbnail}
                        alt={prod.name}
                        style={{ width: 110, height: 110, objectFit: 'contain' }}
                      />
                    </Link>
                  </td>
                ))}
                {compareProducts.length < 4 && replacementCandidates.length > 0 && <td />}
              </tr>

              {[
                {
                  label: 'Brand',
                  vals: compareProducts.map((p) => brandsById[p.brandId]?.name || '—'),
                },
                {
                  label: 'Category',
                  vals: compareProducts.map((p) => categoriesById[p.categoryId]?.name || '—'),
                },
                {
                  label: 'Selling Price',
                  vals: compareProducts.map((p) => formatINR(p.price)),
                },
                {
                  label: 'Discount',
                  vals: compareProducts.map(
                    (p) => `${calculateDiscountPercentage(p.mrp, p.price)}% off`
                  ),
                },
                {
                  label: 'Customer Rating',
                  vals: compareProducts.map((p) => p.rating),
                  render: (p) => <RatingPill rating={p.rating} count={p.ratingCount} />,
                },
                {
                  label: 'Availability',
                  vals: compareProducts.map((p) =>
                    p.stock > 0 ? `In Stock (${p.stock})` : 'Out of Stock'
                  ),
                },
                {
                  label: 'Warranty',
                  vals: compareProducts.map((p) => p.warranty || '—'),
                },
                ...specKeys.map((k) => ({
                  label: k,
                  vals: compareProducts.map((p) => p.specifications?.[k] || '—'),
                })),
              ].map((row) => {
                const diff = isRowDifferent(row.vals);
                if (onlyDifferences && !diff) return null;
                return (
                  <tr key={row.label} className={diff ? 'table-warning bg-opacity-10' : ''}>
                    <td className="fw-semibold">{row.label}</td>
                    {compareProducts.map((p, idx) => (
                      <td key={p.id}>{row.render ? row.render(p) : row.vals[idx]}</td>
                    ))}
                    {compareProducts.length < 4 && replacementCandidates.length > 0 && <td />}
                  </tr>
                );
              })}

              <tr>
                <td className="fw-semibold">Action</td>
                {compareProducts.map((prod) => (
                  <td key={prod.id}>
                    <button
                      type="button"
                      disabled={prod.stock <= 0}
                      onClick={() => {
                        const res = addToCart(prod, { quantity: 1 });
                        if (!res.ok) toast.error(res.error);
                        else toast.success('Added to cart');
                      }}
                      className="nc-btn nc-btn-amber nc-btn-sm"
                    >
                      <ShoppingCart size={14} /> {prod.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                    </button>
                  </td>
                ))}
                {compareProducts.length < 4 && replacementCandidates.length > 0 && <td />}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
