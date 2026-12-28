import { useState } from 'react';
import {
  Search,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Users,
  Handshake,
  Eye,
  EyeOff,
  Flag,
} from 'lucide-react';
import { addVouch, formatPhoneDisplay } from '../data/store';
import SplitFlapText from './SplitFlapText';

export default function SearchSection({
  currentUser,
  searchQuery,
  setSearchQuery,
  searchResult,
  onSearch,
  onRefreshSearch,
  onOpenReportModal,
}) {
  const [showVouches, setShowVouches] = useState(false);
  const [showDealDoneForm, setShowDealDoneForm] = useState(false);
  const [dealType, setDealType] = useState('Marketplace Trade');
  const [dealSource, setDealSource] = useState('WhatsApp Group');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [whatsappGroup, setWhatsappGroup] = useState('');
  const [dealNote, setDealNote] = useState('');
  const [vouchFeedback, setVouchFeedback] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowVouches(false);
    setShowDealDoneForm(false);
    setVouchFeedback(null);
    onSearch(searchQuery);
  };

  const handleQuickSample = (samplePhone) => {
    setSearchQuery(samplePhone);
    setShowVouches(false);
    setShowDealDoneForm(false);
    setVouchFeedback(null);
    onSearch(samplePhone);
  };

  const userAlreadyVouched =
    searchResult?.vouches?.some((v) => v.vouchedBy === currentUser.phone) ?? false;

  const handleConfirmDealDone = (e) => {
    e.preventDefault();
    if (!searchResult) return;

    const res = addVouch({
      rawTargetPhone: searchResult.phone,
      vouchedBy: currentUser.phone,
      dealType,
      dealSource,
      paymentMethod,
      whatsappGroup,
      note: dealNote,
    });

    if (!res.ok) {
      setVouchFeedback({ type: 'danger', text: res.error });
      return;
    }

    setVouchFeedback({
      type: 'success',
      text: `Vouch added! You are now counted among the people vouching for ${searchResult.phone}.`,
    });
    setDealNote('');
    setWhatsappGroup('');
    setShowDealDoneForm(false);
    setShowVouches(true);
    onRefreshSearch(searchResult.phone);
  };

  return (
    <div>
      <section className="card search-hero">
        <h1>Search for a number</h1>
        <p>
          Check if a phone number is in the scammers list, see how many people vouch for them, or
          vouch after completing a deal.
        </p>

        <form className="search-form" onSubmit={handleSubmit}>
          <div className="input-wrap search-input-wrap">
            <Search size={18} className="input-icon" />
            <input
              type="tel"
              className="input-field search-input mono"
              placeholder="Search for a number (e.g. +15559990001)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search for a number"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary">
            <Search size={17} />
            Search
          </button>
        </form>

        <div className="search-chips">
          <span className="chip-label">Try sample:</span>
          <button
            type="button"
            className="chip mono"
            onClick={() => handleQuickSample('+15559990001')}
          >
            +15559990001 (Scammer)
          </button>
          <button
            type="button"
            className="chip mono"
            onClick={() => handleQuickSample('+15552223344')}
          >
            +15552223344 (Vouched)
          </button>
          <button
            type="button"
            className="chip mono"
            onClick={() => handleQuickSample('+15557778899')}
          >
            +15557778899 (Clean)
          </button>
        </div>
      </section>

      {searchResult && (
        <section
          className={`result-card ${searchResult.isScammer ? 'scammer' : 'clean'}`}
          aria-live="polite"
        >
          <div className="split-flap-wrap">
            <SplitFlapText
              key={`${searchResult.phone}-${searchResult.isScammer}-${searchResult.vouchCount}`}
              text={
                searchResult.isScammer
                  ? 'POTENTIAL SCAMMER'
                  : searchResult.vouchCount > 0
                    ? 'LEGIT / VOUCHED'
                    : 'NO REPORTS FOUND'
              }
              flipDuration={0.09}
              stagger={0.04}
              flipsPerChar={6}
              charset="alphanumeric"
              tileColor={
                searchResult.isScammer
                  ? '#450a0a'
                  : searchResult.vouchCount > 0
                    ? '#064e3b'
                    : '#111827'
              }
              textColor={
                searchResult.isScammer
                  ? '#fca5a5'
                  : searchResult.vouchCount > 0
                    ? '#6ee7b7'
                    : '#93c5fd'
              }
              fontSize={22}
              tileRadius={6}
              gap={4}
              padTo={17}
              align="left"
              glare={0.35}
              depth={0.6}
              intro={true}
              loop={false}
            />
          </div>

          <div className="result-header">
            <div>
              {searchResult.isScammer ? (
                <div className="status-badge danger">
                  <AlertTriangle size={15} />
                  Potential Scammer
                </div>
              ) : (
                <div className="status-badge safe">
                  <CheckCircle2 size={15} />
                  No reports found
                </div>
              )}

              <div className="result-phone mono">{formatPhoneDisplay(searchResult.phone)}</div>
              <div className="result-sub">
                {searchResult.isScammer
                  ? `Found ${searchResult.scammerRecord.reports.length} scam report(s) on record. Exercise extreme caution.`
                  : 'No scam reports found in the scammers list for this number.'}
              </div>
            </div>

            <div className="result-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowVouches((prev) => !prev)}
              >
                {showVouches ? <EyeOff size={15} /> : <Eye size={15} />}
                View Vouches ({searchResult.vouchCount})
              </button>

              {!searchResult.isScammer && (
                <button
                  type="button"
                  className="btn btn-success btn-sm"
                  disabled={userAlreadyVouched}
                  onClick={() => {
                    setVouchFeedback(null);
                    setShowDealDoneForm((prev) => !prev);
                  }}
                >
                  <Handshake size={15} />
                  {userAlreadyVouched ? 'Already Vouched' : 'Deal Done - Vouch for this'}
                </button>
              )}

              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onOpenReportModal(searchResult.phone)}
              >
                <Flag size={15} />
                Report Scammer
              </button>
            </div>
          </div>

          {vouchFeedback && (
            <div className={`alert alert-${vouchFeedback.type}`}>
              <span>{vouchFeedback.text}</span>
            </div>
          )}

          {/* Vouch summary bar */}
          <div className="vouch-summary-bar">
            <div className="vouch-count-pill">
              <Users size={17} style={{ color: 'var(--success)' }} />
              <span>
                {searchResult.vouchCount === 1
                  ? '1 person vouches for this number'
                  : `${searchResult.vouchCount} people vouch for this number`}
              </span>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setShowVouches((prev) => !prev)}
            >
              {showVouches ? 'Hide Vouches' : 'View Vouches'}
            </button>
          </div>

          {/* Deal Done - Vouch for this inline form */}
          {showDealDoneForm && !userAlreadyVouched && (
            <form className="deal-done-box" onSubmit={handleConfirmDealDone}>
              <h4>Deal Done — Add your vouch for {searchResult.phone}</h4>
              <div className="deal-done-grid">
                <div>
                  <label className="form-label" htmlFor="dd-type">Deal Type</label>
                  <select
                    id="dd-type"
                    className="select-field"
                    value={dealType}
                    onChange={(e) => setDealType(e.target.value)}
                  >
                    <option value="Marketplace Trade">Marketplace Trade</option>
                    <option value="Freelance Service">Freelance Service</option>
                    <option value="P2P Exchange">P2P Exchange</option>
                    <option value="Rental / Booking">Rental / Booking</option>
                    <option value="Other Deal">Other Deal</option>
                  </select>
                </div>

                <div>
                  <label className="form-label" htmlFor="dd-source">Source of Deal</label>
                  <select
                    id="dd-source"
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
                  <label className="form-label" htmlFor="dd-payment">Method of Payment</label>
                  <select
                    id="dd-payment"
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

                <div>
                  <label className="form-label" htmlFor="dd-wa-group">WhatsApp Group Name</label>
                  <input
                    id="dd-wa-group"
                    type="text"
                    className="input-field"
                    placeholder="e.g. Verified Deals Group"
                    value={whatsappGroup}
                    onChange={(e) => setWhatsappGroup(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 12 }}>
                <label className="form-label" htmlFor="dd-note">Additional Note</label>
                <input
                  id="dd-note"
                  type="text"
                  className="input-field"
                  placeholder="Optional note (e.g. Fast payment, smooth deal)"
                  value={dealNote}
                  onChange={(e) => setDealNote(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowDealDoneForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-success btn-sm">
                  <Handshake size={15} />
                  Confirm Vouch
                </button>
              </div>
            </form>
          )}

          {/* Scammer reports list */}
          {searchResult.isScammer && (
            <div className="vouch-list" style={{ marginTop: 16 }}>
              {searchResult.scammerRecord.reports.map((rep) => (
                <div key={rep.id} className="report-item">
                  <div className="item-top">
                    <span className="tag danger">
                      <ShieldAlert size={12} style={{ marginRight: 4, verticalAlign: 'text-bottom' }} />
                      {rep.category}
                    </span>
                    <span className="item-meta">
                      Reported by <span className="mono">{rep.reportedBy}</span> •{' '}
                      {new Date(rep.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="item-note">{rep.note}</p>
                </div>
              ))}
            </div>
          )}

          {/* Official Admin Comments on this number */}
          {searchResult.adminComments?.length > 0 && (
            <div className="vouch-list" style={{ marginTop: 16 }}>
              {searchResult.adminComments.map((c) => (
                <div key={c.id} className="vouch-item" style={{ borderLeftColor: '#a78bfa' }}>
                  <div className="item-top">
                    <span className="tag" style={{ background: 'rgba(139, 92, 246, 0.16)', color: '#c4b5fd', borderColor: 'rgba(139, 92, 246, 0.35)' }}>
                      Admin Note
                    </span>
                    <span className="item-meta">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="item-note">{c.comment}</p>
                </div>
              ))}
            </div>
          )}

          {/* Expanded Vouches list */}
          {showVouches && (
            <div className="vouch-list">
              {searchResult.vouches.length === 0 ? (
                <div className="vouch-item" style={{ borderLeftColor: 'var(--border)' }}>
                  <p className="item-meta">
                    No vouches recorded for this number yet. Complete a deal and click{' '}
                    <strong>Deal Done - Vouch for this</strong> to add the first vouch.
                  </p>
                </div>
              ) : (
                searchResult.vouches.map((v) => (
                  <div key={v.id} className="vouch-item">
                    <div className="item-top">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span className="tag success">{v.dealType}</span>
                        {v.dealSource && <span className="tag">{v.dealSource}</span>}
                        {v.paymentMethod && <span className="tag">{v.paymentMethod}</span>}
                        {v.whatsappGroup && (
                          <span className="tag" style={{ borderColor: 'rgba(16, 185, 129, 0.35)', color: '#a7f3d0' }}>
                            WA: {v.whatsappGroup}
                          </span>
                        )}
                      </div>
                      <span className="item-meta">
                        Vouched by <span className="mono">{v.vouchedBy}</span> •{' '}
                        {new Date(v.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="item-note">{v.note}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
