import { RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { useDocumentTitle, useSettings } from '../../hooks';

export function AdminSettingsPage() {
  useDocumentTitle('Settings — Admin — ShopVerse');
  const { triggerResetDemoData } = useSettings();

  return (
    <div className="nc-card p-4">
      <h1 className="h4 fw-bold mb-1">Storefront Settings</h1>
      <p className="text-secondary small mb-4">Manage ShopVerse configuration and demo database.</p>

      <div className="border rounded-3 p-3 d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <div className="fw-semibold">Reset Demo Database</div>
          <div className="small text-secondary">
            Restore initial seed products, categories, orders, and user accounts.
          </div>
        </div>
        <button
          type="button"
          className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-1"
          onClick={() => {
            if (
              !window.confirm(
                'Erase all local ShopVerse accounts, orders and changes and restore demo data?',
              )
            )
              return;
            triggerResetDemoData();
            toast.success('Demo database reset successfully.');
          }}
        >
          <RotateCcw size={14} /> Reset Database
        </button>
      </div>
    </div>
  );
}
