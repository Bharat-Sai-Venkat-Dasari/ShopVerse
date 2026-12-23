import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export function ConfirmDialog({
  open,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="nc-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nc-confirm-title"
    >
      <div className="nc-modal-dialog is-sm p-4">
        <div className="d-flex align-items-start justify-content-between mb-3">
          <div className="d-flex align-items-center gap-2">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-circle"
              style={{
                width: 36,
                height: 36,
                backgroundColor: tone === 'danger' ? '#FEE2E2' : '#DBEAFE',
                color: tone === 'danger' ? '#DC2626' : '#2563EB',
              }}
            >
              <AlertTriangle size={18} />
            </span>
            <h5 id="nc-confirm-title" className="mb-0 fw-bold">
              {title}
            </h5>
          </div>
          <button
            type="button"
            className="nc-btn nc-btn-ghost p-1"
            onClick={onCancel}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>
        <p className="text-secondary mb-4" style={{ fontSize: '14px' }}>
          {message}
        </p>
        <div className="d-flex justify-content-end gap-2">
          <button type="button" className="nc-btn nc-btn-outline" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`nc-btn ${tone === 'danger' ? 'nc-btn-danger' : 'nc-btn-primary'}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
