import { Link } from 'react-router-dom';

const BUDGET_BUCKETS = [
  { label: 'Under ₹299', sub: 'Everyday Steals', to: '/products?maxPrice=299', bg: '#EFF6FF', accent: '#1D4ED8' },
  { label: 'Under ₹499', sub: 'Value Essentials', to: '/products?maxPrice=499', bg: '#ECFDF5', accent: '#047857' },
  { label: 'Under ₹999', sub: 'Top Rated Picks', to: '/products?maxPrice=999', bg: '#FFFBEB', accent: '#B45309' },
  { label: '₹1,000 – ₹9,999', sub: 'Smart Upgrades', to: '/products?minPrice=1000&maxPrice=9999', bg: '#FFF7ED', accent: '#C2410C' },
  { label: 'Premium Store', sub: '₹25,000+ Flagships', to: '/products?minPrice=25000', bg: '#F8FAFC', accent: '#0F172A' },
];

export function BudgetAndBrandsSection({ brands = [] }) {
  return (
    <div className="row g-4 my-2">
      <div className="col-lg-5">
        <div className="nc-card p-3 p-md-4 h-100">
          <div className="nc-section-header">
            <h2 className="nc-section-title">Shop by Budget</h2>
            <Link to="/products" className="small fw-semibold">
              All Deals →
            </Link>
          </div>
          <div className="row g-2">
            {BUDGET_BUCKETS.map((b) => (
              <div key={b.label} className="col-6">
                <Link
                  to={b.to}
                  className="d-block p-3 rounded border text-decoration-none h-100"
                  style={{ backgroundColor: b.bg }}
                >
                  <div className="fw-bold" style={{ color: b.accent }}>
                    {b.label}
                  </div>
                  <div className="small text-secondary">{b.sub}</div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="col-lg-7">
        <div className="nc-card p-3 p-md-4 h-100">
          <div className="nc-section-header">
            <h2 className="nc-section-title">Shop by Top Brands</h2>
            <Link to="/brands" className="small fw-semibold">
              View All {brands.length} Brands →
            </Link>
          </div>
          <div className="row g-2">
            {brands.slice(0, 12).map((brand) => (
              <div key={brand.id} className="col-6 col-sm-4 col-md-3">
                <Link
                  to={`/brand/${brand.slug}`}
                  className="d-flex flex-column align-items-center justify-content-center p-3 rounded border bg-light text-decoration-none text-dark text-center h-100"
                >
                  <span className="fw-bold small">{brand.name}</span>
                  <span className="text-primary mt-1" style={{ fontSize: '11px' }}>
                    Explore →
                  </span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
