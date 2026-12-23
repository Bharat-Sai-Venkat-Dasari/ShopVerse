import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Breadcrumbs({ items = [] }) {
  return (
    <nav className="nc-breadcrumb" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      {items.map((item, idx) => (
        <span key={item.label} className="d-inline-flex align-items-center gap-1">
          <ChevronRight size={13} aria-hidden="true" />
          {item.to && idx < items.length - 1 ? (
            <Link to={item.to}>{item.label}</Link>
          ) : (
            <span className="text-dark fw-semibold">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
