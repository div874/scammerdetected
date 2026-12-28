import { useState } from 'react';
import { X, Handshake, ShieldAlert, AlertCircle } from 'lucide-react';
import {
  addScammerReport,
  addVouch,
  addSelfVouch,
  addBulkSelfVouches,
  parseVouchListText,
} from '../data/store';

export function AddVouchModal({ initialPhone = '', currentUser, onClose, onSuccess }) {
  const [vouchMode, setVouchMode] = useState(initialPhone ? 'other' : 'self'); // 'self' | 'list' | 'other'
  const [phone, setPhone] = useState(initialPhone);
  const [bulkList, setBulkList] = useState('');
  const [showOptionalListFields, setShowOptionalListFields] = useState(false);
  const [dealType, setDealType] = useState('Concert Tickets');
  const [dealSource, setDealSource] = useState('WhatsApp Group');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [whatsappGroup, setWhatsappGroup] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const parsedBulkCount = vouchMode === 'list' ? parseVouchListText(bulkList).length : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res =
      vouchMode === 'list'
        ? addBulkSelfVouches({
            currentUser,
            rawListText: bulkList,
            dealType,
            dealSource,
            paymentMethod,
            whatsappGroup,
            note,
          })
        : vouchMode === 'self'
          ? addSelfVouch({
              currentUser,
              rawPartner: phone,
              dealType,
              dealSource,
              paymentMethod,
              whatsappGroup,
              note,
            })
          : addVouch({
              rawTargetPhone: phone,
              vouchedBy: currentUser.phone,
              dealType,
              dealSource,
              paymentMethod,
              whatsappGroup,
              note,
            });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onSuccess(res.target || res.vouch?.targetPhone || res.vouch?.targetName);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Add Vouch">
      <div className="modal-card">
        <div className="modal-head">
          <div className="modal-title">
            <Handshake size={20} style={{ color: 'var(--success)' }} />
            <span>Add Vouch</span>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="auth-tabs" role="tablist" style={{ marginBottom: 16, gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <button
            type="button"
            className={`auth-tab ${vouchMode === 'self' ? 'active' : ''}`}
            onClick={() => {
              setVouchMode('self');
              setError('');
            }}
          >
            For Myself
          </button>
          <button
            type="button"
            className={`auth-tab ${vouchMode === 'list' ? 'active' : ''}`}
            onClick={() => {
              setVouchMode('list');
              setError('');
            }}
          >
            Add a List
          </button>
          <button
            type="button"
            className={`auth-tab ${vouchMode === 'other' ? 'active' : ''}`}
            onClick={() => {
              setVouchMode('other');
              setError('');
            }}
          >
            Someone Else
          </button>
        </div>

        {error && (
          <div className="alert alert-danger">
            <AlertCircle size={17} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {vouchMode === 'list' ? (
            <div className="form-group">
              <label className="form-label" htmlFor="vouch-bulk-list">
                Paste List of Names &amp; Phone Numbers (one per line)
              </label>
              <textarea
                id="vouch-bulk-list"
                className="textarea-field mono"
                style={{ minHeight: 150, fontSize: '0.84rem' }}
                placeholder={`Amit Patel +919810223344\nSneha Gupta, +919822334455\nRahul Verma - 9876501234`}
                value={bulkList}
                onChange={(e) => setBulkList(e.target.value)}
                required
              />
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  marginTop: 8,
                  flexWrap: 'wrap',
                }}
              >
                <span className="item-meta">
                  {parsedBulkCount} {parsedBulkCount === 1 ? 'entry' : 'entries'} detected — all will be added as your vouches.
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setShowOptionalListFields((prev) => !prev)}
                >
                  {showOptionalListFields ? 'Hide optional details' : '+ Add optional deal details'}
                </button>
              </div>
            </div>
          ) : (
            <div className="form-group">
              <label className="form-label" htmlFor="vouch-phone">
                {vouchMode === 'self'
                  ? 'Past Deal Partner (Phone Number or Name)'
                  : 'Phone Number or Name'}
              </label>
              <input
                id="vouch-phone"
                type="text"
                className="input-field"
                placeholder={
                  vouchMode === 'self'
                    ? '+919810223344 or Amit Patel (added as your vouch)'
                    : '+919820112233 or Priya Nair'
                }
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          )}

          {(vouchMode !== 'list' || showOptionalListFields) && (
            <>
              <div className="form-group">
                <label className="form-label" htmlFor="vouch-deal-type">
                  Deal Type
                </label>
                <select
                  id="vouch-deal-type"
                  className="select-field"
                  value={dealType}
                  onChange={(e) => setDealType(e.target.value)}
                >
                  <option value="Concert Tickets">Concert Tickets</option>
                  <option value="Movie Tickets">Movie Tickets</option>
                  <option value="Cricket Tickets">Cricket Tickets</option>
                  <option value="Other Offers and Deals">Other Offers and Deals</option>
                </select>
              </div>

              <div className="deal-done-grid" style={{ marginBottom: 16 }}>
                <div>
                  <label className="form-label" htmlFor="vouch-deal-source">
                    Source of Deal
                  </label>
                  <select
                    id="vouch-deal-source"
                    className="select-field"
                    value={dealSource}
                    onChange={(e) => setDealSource(e.target.value)}
                  >
                    <option value="WhatsApp Group">WhatsApp Group</option>
                    <option value="Telegram">Telegram</option>
                    <option value="Facebook Marketplace">Facebook Marketplace</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Direct / Referral">Direct / Referral</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="form-label" htmlFor="vouch-payment">
                    Method of Payment
                  </label>
                  <select
                    id="vouch-payment"
                    className="select-field"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="UPI">UPI</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cash">Cash</option>
                    <option value="PayPal">PayPal</option>
                    <option value="Crypto">Crypto</option>
                    <option value="Card">Card</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="vouch-wa-group">
                  WhatsApp Group Name
                </label>
                <input
                  id="vouch-wa-group"
                  type="text"
                  className="input-field"
                  placeholder="e.g. Verified Deals Group"
                  value={whatsappGroup}
                  onChange={(e) => setWhatsappGroup(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="vouch-note">
                  Vouch Note
                </label>
                <textarea
                  id="vouch-note"
                  className="textarea-field"
                  placeholder="Share why you vouch for this person (e.g. Paid promptly, delivered as described)..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-success">
              <Handshake size={16} />
              Submit Vouch
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ReportScammerModal({ initialPhone = '', currentUser, onClose, onSuccess }) {
  const [phone, setPhone] = useState(initialPhone);
  const [category, setCategory] = useState('Payment Fraud');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = addScammerReport({
      rawPhone: phone,
      reportedBy: currentUser.phone,
      category,
      note,
    });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onSuccess(res.phone);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Report Scammer">
      <div className="modal-card">
        <div className="modal-head">
          <div className="modal-title">
            <ShieldAlert size={20} style={{ color: 'var(--danger)' }} />
            <span>Report Scammer</span>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="auth-tabs" role="tablist" style={{ marginBottom: 16, gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <button
            type="button"
            className={`auth-tab ${vouchMode === 'self' ? 'active' : ''}`}
            onClick={() => {
              setVouchMode('self');
              setError('');
            }}
          >
            For Myself
          </button>
          <button
            type="button"
            className={`auth-tab ${vouchMode === 'list' ? 'active' : ''}`}
            onClick={() => {
              setVouchMode('list');
              setError('');
            }}
          >
            Add a List
          </button>
          <button
            type="button"
            className={`auth-tab ${vouchMode === 'other' ? 'active' : ''}`}
            onClick={() => {
              setVouchMode('other');
              setError('');
            }}
          >
            Someone Else
          </button>
        </div>

        {error && (
          <div className="alert alert-danger">
            <AlertCircle size={17} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="scam-phone">
              Scammer Phone Number or Name
            </label>
            <input
              id="scam-phone"
              type="text"
              className="input-field"
              placeholder="+919811223344 or Dev Singh"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="scam-category">
              Scam Category
            </label>
            <select
              id="scam-category"
              className="select-field"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Payment Fraud">Payment Fraud</option>
              <option value="Fake Listing">Fake Listing</option>
              <option value="Impersonation">Impersonation</option>
              <option value="Phishing / OTP">Phishing / OTP</option>
              <option value="Other Fraud">Other Fraud</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="scam-note">
              Incident Details
            </label>
            <textarea
              id="scam-note"
              className="textarea-field"
              placeholder="Describe what happened so others can stay safe..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-danger">
              <ShieldAlert size={16} />
              Add to Scammer List
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
