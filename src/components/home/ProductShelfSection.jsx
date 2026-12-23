import { Link } from 'react-router-dom';
import { ProductCard } from '../products/ProductCard';

export function ProductShelfSection({
  title,
  subtitle = '',
  products = [],
  viewAllTo = '/products',
  viewAllLabel = 'View All',
  layout = 'shelf', // 'shelf' | 'grid'
  cardVariant = 'grid',
}) {
  if (!products || products.length === 0) return null;

  return (
    <section className="nc-card p-3 p-md-4 my-4">
      <div className="nc-section-header">
        <div>
          <h2 className="nc-section-title">{title}</h2>
          {subtitle && <p className="text-secondary small mb-0 mt-1">{subtitle}</p>}
        </div>
        {viewAllTo && (
          <Link to={viewAllTo} className="nc-btn nc-btn-outline nc-btn-sm flex-shrink-0">
            {viewAllLabel} →
          </Link>
        )}
      </div>

      {layout === 'grid' ? (
        <div className="row g-3">
          {products.slice(0, 8).map((prod) => (
            <div key={prod.id} className="col-6 col-md-4 col-lg-3">
              <ProductCard product={prod} variant={cardVariant} />
            </div>
          ))}
        </div>
      ) : (
        <div className="nc-shelf-track nc-scroll-x">
          {products.slice(0, 10).map((prod) => (
            <ProductCard key={prod.id} product={prod} variant={cardVariant} />
          ))}
        </div>
      )}
    </section>
  );
}
