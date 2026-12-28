import { useState } from 'react';
import { X, User, Lock, CheckCircle2, AlertCircle, LogOut, RotateCcw } from 'lucide-react';
import { updateUserProfile } from '../data/store';

export default function ProfileModal({
  currentUser,
  vouchesCount,
  reportsCount,
  onClose,
  onUpdateUser,
  onResetDemo,
  onLogout,
}) {
  const [name, setName] = useState(currentUser.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setFeedback(null);
    const res = updateUserProfile({
      phone: currentUser.phone,
      name,
      currentPassword,
      newPassword,
    });
    if (!res.ok) {
      setFeedback({ type: 'danger', text: res.error });
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    onUpdateUser(res.user);
    setFeedback({ type: 'success', text: 'Profile updated.' });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Manage Profile">
      <div className="modal-card">
        <div className="modal-head">
          <div className="modal-title">
            <User size={20} />
            <span>Manage Profile</span>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="vouch-summary-bar" style={{ marginBottom: 16 }}>
          <div>
            <div className="mono" style={{ fontWeight: 700, fontSize: '0.95rem' }}>
              {currentUser.phone}
            </div>
            <div className="item-meta">
              {currentUser.role === 'admin' ? 'Admin Account' : 'Member Account'} • {vouchesCount} vouches • {reportsCount} reports
            </div>
          </div>
        </div>

        {feedback && (
          <div className={`alert alert-${feedback.type}`}>
            {feedback.type === 'danger' ? (
              <AlertCircle size={17} style={{ flexShrink: 0 }} />
            ) : (
              <CheckCircle2 size={17} style={{ flexShrink: 0 }} />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="prof-name">
              Full Name *
            </label>
            <input
              id="prof-name"
              type="text"
              className="input-field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prof-cur-pw">
              Current Password (only to change password)
            </label>
            <div className="input-wrap">
              <Lock size={15} className="input-icon" />
              <input
                id="prof-cur-pw"
                type="password"
                className="input-field input-with-icon"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Current password"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prof-new-pw">
              New Password (optional)
            </label>
            <div className="input-wrap">
              <Lock size={15} className="input-icon" />
              <input
                id="prof-new-pw"
                type="password"
                className="input-field input-with-icon"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 4 characters"
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            Save Profile
          </button>
        </form>

        <div className="demo-box" style={{ marginTop: 16 }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              onResetDemo();
              onClose();
            }}
          >
            <RotateCcw size={14} />
            Reset Demo Data
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => {
              onClose();
              onLogout();
            }}
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
