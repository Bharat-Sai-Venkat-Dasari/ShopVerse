import { useEffect, useState } from 'react';
import { MapPin, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useUI } from '../../hooks';
import { deliveryService } from '../../services/deliveryService';

export function DeliveryLocationModal() {
  const { isLocationModalOpen, closeLocationModal, deliveryLocation, updateDeliveryPin } = useUI();
  const [pin, setPin] = useState(deliveryLocation.pinCode || '560034');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isLocationModalOpen) {
      setPin(deliveryLocation.pinCode || '560034');
      setError('');
    }
  }, [isLocationModalOpen, deliveryLocation.pinCode]);

  if (!isLocationModalOpen) return null;

  const presets = deliveryService.getPresetLocations();

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = updateDeliveryPin(pin);
    if (!res.serviceable) {
      setError(res.message);
      return;
    }
    toast.success(`Delivery location updated to ${res.city} (${res.pinCode})`);
    closeLocationModal();
  };

  return (
    <div
      className="nc-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nc-pin-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeLocationModal();
      }}
    >
      <div className="nc-modal-dialog is-sm p-4">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h5 id="nc-pin-modal-title" className="mb-0 fw-bold d-flex align-items-center gap-2">
            <MapPin size={18} className="text-primary" /> Choose Delivery Location
          </h5>
          <button
            type="button"
            className="nc-btn nc-btn-ghost p-1"
            onClick={closeLocationModal}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <p className="text-secondary small mb-3">
          Enter an Indian 6-digit PIN code to see simulated delivery dates and serviceability.
        </p>

        <form onSubmit={handleSubmit} className="d-flex gap-2 mb-3">
          <input
            type="text"
            maxLength={6}
            className={`nc-input ${error ? 'is-invalid' : ''}`}
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, ''));
              setError('');
            }}
            placeholder="e.g. 560034"
            aria-label="6-digit Indian PIN code"
          />
          <button type="submit" className="nc-btn nc-btn-primary">
            Apply
          </button>
        </form>
        {error && <div className="nc-error-text mb-3">{error}</div>}

        <div className="small fw-semibold text-secondary mb-2">Popular Metro PINs (Demo):</div>
        <div className="d-flex flex-wrap gap-2">
          {presets.map((loc) => (
            <button
              key={loc.pinCode}
              type="button"
              className="nc-btn nc-btn-outline nc-btn-sm"
              onClick={() => {
                const res = updateDeliveryPin(loc.pinCode);
                if (res.serviceable) {
                  toast.success(`Delivering to ${res.city} (${res.pinCode})`);
                  closeLocationModal();
                }
              }}
            >
              {loc.city} · {loc.pinCode}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
