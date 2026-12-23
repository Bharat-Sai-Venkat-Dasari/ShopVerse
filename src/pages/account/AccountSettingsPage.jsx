import { RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { useDocumentTitle, useUI } from '../../hooks';

export function AccountSettingsPage() {
  useDocumentTitle('Account Settings — ShopVerse');
  const { clearBrowsingHistory } = useUI();

  const handleReset = () => {
    if (!window.confirm('Clear recent searches and viewed products in this browser?')) return;
    clearBrowsingHistory();
    toast.success('Browsing history cleared.');
  };

  return (
    <div className="nc-card p-4">
      <h1 className="h4 fw-bold mb-1">Account Settings</h1>
      <p className="text-secondary small mb-4">Manage preferences and local demo data.</p>

      <div className="border rounded-3 p-3 d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <div className="fw-semibold">Clear Browsing History</div>
          <div className="small text-secondary">
            Remove recent searches and viewed products from this browser.
          </div>
        </div>
        <button
          type="button"
          className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-1"
          onClick={handleReset}
        >
          <RotateCcw size={14} /> Clear History
        </button>
      </div>
    </div>
  );
}
