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
import { addVouch, searchSuggestions, formatPersonLabel } from '../data/store';

export default function SearchSection({
  currentUser,
  searchQuery,
  setSearchQuery,
  searchResult,
  onSearch,
  onRefreshSearch,
  onOpenReportModal,
  onRequireLogin,
}) {
  const [showVouches, setShowVouches] = useState(false);
  const [showDealDoneForm, setShowDealDoneForm] = useState(false);
  const [dealType, setDealType] = useState('Concert Tickets');
  const [dealSource, setDealSource] = useState('WhatsApp Group');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [whatsappGroup, setWhatsappGroup] = useState('');
  const [dealNote, setDealNote] = useState('');
  const [vouchFeedback, setVouchFeedback] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const suggestions = searchQuery.trim() ? searchSuggestions(searchQuery) : [];

  const handleSubmit = (e) => {
    e.preventDefault();
    setDropdownOpen(false);
    setShowVouches(false);
    setShowDealDoneForm(false);
    setVouchFeedback(null);
    onSearch(searchQuery);
  };

  const handleSelectSuggestion = (item) => {
    const queryVal = item.phone || item.name;
    setSearchQuery(item.name ? `${item.name}` : queryVal);
    setDropdownOpen(false);
    setShowVouches(false);
    setShowDealDoneForm(false);
    setVouchFeedback(null);
    onSearch(queryVal);
  };

  const userAlreadyVouched = currentUser
    ? (searchResult?.vouches?.some((v) => v.vouchedBy === currentUser.phone) ?? false)
    : false;

  const handleConfirmDealDone = (e) => {
    e.preventDefault();
    if (!searchResult) return;
    if (!currentUser) {
      onRequireLogin?.();
      return;
    }

    const res = addVouch({
      rawTargetPhone: searchResult.phone || searchResult.name,
      targetName: searchResult.name,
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
      text: `Vouch added! You are now counted among the people vouching for ${searchResult.displayTitle}.`,
    });
    setDealNote('');
    setWhatsappGroup('');
    setShowDealDoneForm(false);
    setShowVouches(true);
    onRefreshSearch(searchResult.phone || searchResult.name);
  };

  const isLanding = !searchResult;

  return (
    <div className={isLanding ? 'google-landing' : ''}>
      <section className={isLanding ? 'google-search-center' : 'card search-hero'}>
        {isLanding ? (
          <div className="google-hero-head">
            <h1 className="google-hero-title">TrustCheck</h1>
            <p className="google-hero-sub">
              Search any phone number for scam reports or community vouches
            </p>
          </div>
        ) : (
          <>
            <h1>Search for a number</h1>
            <p>
              Check if a phone number is in the scammers list, see how many people vouch for them, or
              vouch after completing a deal.
            </p>
          </>
        )}

        <div className="pill-search-container">
          <form className="pill-search-form" onSubmit={handleSubmit}>
            <Search size={20} className="pill-search-icon" />
            <input
              type="text"
              className="pill-search-input"
              placeholder="Search by phone number or name (e.g. Dev)..."
              value={searchQuery}
              onFocus={() => setDropdownOpen(true)}
              onBlur={() => setTimeout(() => setDropdownOpen(false), 160)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setDropdownOpen(true);
              }}
              aria-label="Search for a phone number or name"
              required
            />
            <button type="submit" className="pill-search-submit">
              Search
            </button>
          </form>

          {dropdownOpen && suggestions.length > 0 && (
            <div className="search-dropdown" role="listbox" aria-label="Search suggestions">
              <div className="search-dropdown-header">Matching people &amp; numbers</div>
              {suggestions.map((item) => {
                const initials = (item.name || item.phone || '?')
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <button
                    key={item.key}
                    type="button"
                    className="search-dropdown-item"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectSuggestion(item);
                    }}
                  >
                    <span className={`search-dropdown-avatar ${item.status}`}>
                      {initials}
                    </span>
                    <span className="search-dropdown-info">
                      <span className="search-dropdown-name">
                        {item.name || item.phone}
                      </span>
                      {item.phone && (
                        <span className="search-dropdown-phone mono">{item.phone}</span>
                      )}
                    </span>
                    <span className={`search-dropdown-status ${item.status}`}>
                      {item.status === 'scammer'
                        ? 'Scammer'
                        : item.status === 'vouched'
                          ? `${item.count} Vouch${item.count === 1 ? '' : 'es'}`
                          : 'Member'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {searchResult && (
        <section
          className={`result-card ${searchResult.isScammer ? 'scammer' : 'clean'}`}
          aria-live="polite"
        >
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

              <div className="result-phone">{searchResult.displayTitle}</div>
              <div className="result-sub">
                {searchResult.isScammer
                  ? (() => {
                      const reporterCount = new Set(
                        searchResult.scammerRecord.reports.map((r) => r.reportedBy)
                      ).size;
                      const reportCount = searchResult.scammerRecord.reports.length;
                      return `${reporterCount} ${reporterCount === 1 ? 'person has' : 'people have'} reported them (${reportCount} ${reportCount === 1 ? 'report' : 'reports'}). Exercise extreme caution.`;
                    })()
                  : 'No scam reports found in the scammers list.'}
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
                    if (!currentUser) {
                      onRequireLogin?.();
                      return;
                    }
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
                onClick={() => {
                  if (!currentUser) {
                    onRequireLogin?.();
                    return;
                  }
                  onOpenReportModal(searchResult.phone);
                }}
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

          {/* Vouch & Report summary bar */}
          <div className="vouch-summary-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              {searchResult.isScammer && (
                <div className="vouch-count-pill">
                  <AlertTriangle size={17} style={{ color: 'var(--danger)' }} />
                  <span>
                    {(() => {
                      const reporterCount = new Set(
                        searchResult.scammerRecord.reports.map((r) => r.reportedBy)
                      ).size;
                      return reporterCount === 1
                        ? '1 person reported them'
                        : `${reporterCount} people reported them`;
                    })()}
                  </span>
                </div>
              )}
              <div className="vouch-count-pill">
                <Users size={17} style={{ color: 'var(--success)' }} />
                <span>
                  {searchResult.vouchCount === 1
                    ? '1 person vouches for them'
                    : `${searchResult.vouchCount} people vouch for them`}
                </span>
              </div>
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
              <h4>Deal Done — Add your vouch for {searchResult.displayTitle}</h4>
              <div className="deal-done-grid">
                <div>
                  <label className="form-label" htmlFor="dd-type">Deal Type</label>
                  <select
                    id="dd-type"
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
                      Reported by {formatPersonLabel(rep.reportedBy)} •{' '}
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
                      <span className="item-meta">
                        Vouched by {formatPersonLabel(v.vouchedBy, v.vouchedByName)} •{' '}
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
