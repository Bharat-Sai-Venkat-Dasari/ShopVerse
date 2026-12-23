import { useState } from 'react';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth, useDocumentTitle } from '../../hooks';

export function AccountAddressesPage() {
  useDocumentTitle('Saved Addresses — ShopVerse');
  const { currentUser, saveAddress, deleteAddress, setDefaultAddress } = useAuth();
  const addresses = currentUser?.addresses || [];

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    label: 'Home',
    name: currentUser?.name || '',
    phone: currentUser?.mobile || '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = saveAddress({
      type: form.label,
      fullName: form.name,
      mobile: form.phone,
      pinCode: form.pincode,
      city: form.city,
      state: form.state,
      houseNo: form.line1,
      street: '',
      area: '',
    });
    if (!result.ok) return toast.error(result.error);
    toast.success('Address saved.');
    setShowForm(false);
    setForm({
      label: 'Home',
      name: currentUser?.name || '',
      phone: currentUser?.mobile || '',
      line1: '',
      city: '',
      state: '',
      pincode: '',
    });
  };

  return (
    <div className="nc-card p-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h1 className="h4 fw-bold mb-1">Saved Addresses</h1>
          <p className="text-secondary small mb-0">
            Manage your delivery addresses for faster checkout.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
          onClick={() => setShowForm((v) => !v)}
        >
          <Plus size={16} /> Add Address
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="border rounded-3 p-3 mb-4 bg-light row g-3">
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Label</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={form.label}
              onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))}
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Full Name</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Phone</label>
            <input
              type="tel"
              pattern="[6-9][0-9]{9}"
              className="form-control form-control-sm"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              required
            />
          </div>
          <div className="col-12">
            <label className="form-label small fw-semibold">Address Line</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={form.line1}
              onChange={(e) => setForm((p) => ({ ...p, line1: e.target.value }))}
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">City</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={form.city}
              onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">State</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={form.state}
              onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">PIN Code</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={form.pincode}
              onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))}
              required
            />
          </div>
          <div className="col-12 d-flex gap-2">
            <button type="submit" className="btn btn-primary btn-sm">
              Save Address
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {addresses.length === 0 ? (
        <div className="text-center py-4 text-secondary small">
          <MapPin size={32} className="mb-2" />
          <div>No saved addresses yet.</div>
        </div>
      ) : (
        <div className="row g-3">
          {addresses.map((addr) => (
            <div key={addr.id} className="col-md-6">
              <div className="border rounded-3 p-3 h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex align-items-center justify-content-between mb-1">
                    <span className="badge bg-secondary-subtle text-dark">{addr.type}</span>
                    {addr.isDefault && (
                      <span className="badge bg-primary-subtle text-primary">Default</span>
                    )}
                  </div>
                  <div className="fw-semibold">{addr.fullName}</div>
                  <div className="small text-secondary">
                    {[addr.houseNo, addr.street, addr.area].filter(Boolean).join(', ')}, {addr.city},{' '}
                    {addr.state} - {addr.pinCode}
                  </div>
                  <div className="small text-secondary">Phone: {addr.mobile}</div>
                </div>
                <div className="d-flex gap-2 mt-3">
                  {!addr.isDefault && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => {
                        setDefaultAddress?.(addr.id);
                        toast.success('Default address updated.');
                      }}
                    >
                      Set Default
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger ms-auto"
                    onClick={() => {
                      deleteAddress?.(addr.id);
                      toast.success('Address removed.');
                    }}
                    aria-label="Delete address"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
