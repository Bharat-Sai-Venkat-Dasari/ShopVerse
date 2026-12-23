import { PackageSearch } from 'lucide-react';
import { Link } from 'react-router-dom';

export function EmptyState({
  icon: Icon = PackageSearch,
  title = 'Nothing found here',
  description = '',
  actionLabel = '',
  actionTo = '',
  onAction = null,
}) {
  return (
    <div className="nc-empty-state">
      <div className="nc-empty-icon">
        <Icon size={28} />
      </div>
      <div>
        <h4 className="h5 mb-1">{title}</h4>
        {description && (
          <p className="text-secondary mb-0" style={{ maxWidth: '46ch', fontSize: '14px' }}>
            {description}
          </p>
        )}
      </div>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="nc-btn nc-btn-primary mt-1">
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button type="button" onClick={onAction} className="nc-btn nc-btn-primary mt-1">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
