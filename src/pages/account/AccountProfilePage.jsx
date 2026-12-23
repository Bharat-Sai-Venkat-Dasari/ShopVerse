import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth, useDocumentTitle } from '../../hooks';

export function AccountProfilePage() {
  useDocumentTitle('My Profile — ShopVerse');
  const { currentUser, updateProfile } = useAuth();
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.mobile || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Name cannot be empty.');
      return;
    }
    updateProfile?.({ name: name.trim(), mobile: phone.trim() });
    toast.success('Profile updated successfully.');
  };

  return (
    <div className="nc-card p-4">
      <h1 className="h4 fw-bold mb-1">My Profile</h1>
      <p className="text-secondary small mb-4">Update your personal information.</p>

      <form onSubmit={handleSubmit} className="row g-3" style={{ maxWidth: 560 }}>
        <div className="col-12">
          <label className="form-label small fw-semibold" htmlFor="profile-name">
            Full Name
          </label>
          <input
            id="profile-name"
            type="text"
            className="form-control"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="col-12">
          <label className="form-label small fw-semibold" htmlFor="profile-email">
            Email Address
          </label>
          <input
            id="profile-email"
            type="email"
            className="form-control"
            value={currentUser?.email || ''}
            disabled
          />
        </div>
        <div className="col-12">
          <label className="form-label small fw-semibold" htmlFor="profile-phone">
            Mobile Number
          </label>
          <input
            id="profile-phone"
            type="tel"
            className="form-control"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <div className="col-12">
          <button type="submit" className="btn btn-primary fw-semibold">
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
