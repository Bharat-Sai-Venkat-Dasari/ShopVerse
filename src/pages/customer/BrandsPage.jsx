import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { useCategories, useDocumentTitle, useProducts } from '../../hooks';

export function BrandsPage() {
  useDocumentTitle('All Marketplace Brands');
  const { brands } = useCategories();
  const { activeProducts } = useProducts();

  return (
    <div className="nc-container py-4">
      <Breadcrumbs items={[{ label: 'Brands' }]} />
      <div className="nc-card p-4 mb-4">
        <h1 className="h3 fw-bold mb-1">Explore Brands on NovaCart</h1>
        <p className="text-secondary small mb-0">
          Illustrative demonstration brand showcase across 20 marketplace categories.
        </p>
      </div>

      <div className="row g-3">
        {brands
          .filter((b) => b.isActive !== false)
          .map((brand) => {
            const count = activeProducts.filter((p) => p.brandId === brand.id).length;
            return (
              <div key={brand.id} className="col-6 col-md-4 col-lg-3">
                <Link
                  to={`/brand/${brand.slug}`}
                  className="nc-card p-3 d-flex flex-column justify-content-between h-100 text-decoration-none text-dark"
                >
                  <div>
                    <div className="fw-bold fs-5 mb-1">{brand.name}</div>
                    <p className="text-secondary small mb-3">{brand.description}</p>
                  </div>
                  <div className="d-flex align-items-center justify-content-between small fw-semibold text-primary">
                    <span>{count} Products</span>
                    <span>Shop →</span>
                  </div>
                </Link>
              </div>
            );
          })}
      </div>
    </div>
  );
}
