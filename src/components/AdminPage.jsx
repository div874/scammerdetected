import { useState } from 'react';
import {
  ShieldAlert,
  Megaphone,
  MessageSquarePlus,
  Trash2,
  Users,
  CheckCircle2,
  PlusCircle,
  Lock,
  Handshake,
  AlertCircle,
  Search,
} from 'lucide-react';
import {
  addScammerReport,
  removeScammerNumber,
  removeScamReport,
  addVouch,
  removeVouch,
  addAnnouncement,
  deleteAnnouncement,
  addAdminComment,
  deleteAdminComment,
  removeUser,
  formatPersonLabel,
} from '../data/store';

export default function AdminPage({
  currentUser,
  scammers,
  vouches,
  announcements,
  adminComments,
  users,
  onSync,
}) {
  const [section, setSection] = useState('numbers'); // 'numbers' | 'announcements' | 'users'
  const [feedback, setFeedback] = useState(null);
  const [recordFilter, setRecordFilter] = useState('');

  // Add Scammer form
  const [scamPhone, setScamPhone] = useState('');
  const [scamName, setScamName] = useState('');
  const [scamCategory, setScamCategory] = useState('Payment Fraud');
  const [scamNote, setScamNote] = useState('');

  // Add Comment form
  const [commentPhone, setCommentPhone] = useState('');
  const [commentText, setCommentText] = useState('');

  // Add Vouch form
  const [vouchPhone, setVouchPhone] = useState('');
  const [vouchNote, setVouchNote] = useState('');

  // Add Announcement form
  const [promoType, setPromoType] = useState('announcement');
  const [promoTitle, setPromoTitle] = useState('');
  const [promoBody, setPromoBody] = useState('');
  const [promoCta, setPromoCta] = useState('');
  const [promoUrl, setPromoUrl] = useState('');

  const notify = (type, text) => {
    setFeedback({ type, text });
    onSync();
  };

  const handleAddScammer = (e) => {
    e.preventDefault();
    const res = addScammerReport({
      rawPhone: scamPhone,
      targetName: scamName,
      reportedBy: currentUser.phone,
      category: scamCategory,
      note: scamNote,
    });
    if (!res.ok) return notify('danger', res.error);
    setScamPhone('');
    setScamName('');
    setScamNote('');
    notify('success', `Added ${res.phone} to scammers list.`);
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    const res = addAdminComment({
      rawPhone: commentPhone,
      comment: commentText,
      author: currentUser.name || 'Admin',
    });
    if (!res.ok) return notify('danger', res.error);
    setCommentPhone('');
    setCommentText('');
    notify('success', `Added admin comment to ${res.entry.phone}.`);
  };

  const handleAddVouch = (e) => {
    e.preventDefault();
    const res = addVouch({
      rawTargetPhone: vouchPhone,
      vouchedBy: currentUser.phone,
      dealType: 'Admin Verified',
      note: vouchNote || 'Verified by Admin.',
    });
    if (!res.ok) return notify('danger', res.error);
    setVouchPhone('');
    setVouchNote('');
    notify('success', `Added vouch for ${res.vouch.targetPhone}.`);
  };

  const handleAddAnnouncement = (e) => {
    e.preventDefault();
    const res = addAnnouncement({
      type: promoType,
      title: promoTitle,
      body: promoBody,
      ctaLabel: promoCta,
      ctaUrl: promoUrl,
    });
    if (!res.ok) return notify('danger', res.error);
    setPromoTitle('');
    setPromoBody('');
    setPromoCta('');
    setPromoUrl('');
    notify('success', `Published "${res.item.title}" to announcements & ads.`);
  };

  const totalReports = scammers.reduce((s, item) => s + item.reports.length, 0);

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      {/* Admin Header */}
      <section className="card" style={{ borderColor: 'rgba(139, 92, 246, 0.4)' }}>
        <div className="section-head" style={{ marginBottom: 14 }}>
          <div>
            <div className="status-badge" style={{ background: 'rgba(139, 92, 246, 0.16)', color: '#c4b5fd', border: '1px solid rgba(139, 92, 246, 0.4)' }}>
              <Lock size={13} />
              Admin Control Center
            </div>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 700 }}>Manage Everything</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Private admin workspace for <span className="mono">{currentUser.phone}</span>. Add or remove numbers, comment on numbers, and manage announcements &amp; ads.
            </p>
          </div>
        </div>

        <div className="admin-stats-grid">
          <div className="admin-mini-stat">
            <span className="stat-label">Scammer Numbers</span>
            <strong className="stat-value">{scammers.length}</strong>
            <span className="item-meta">{totalReports} total reports</span>
          </div>
          <div className="admin-mini-stat">
            <span className="stat-label">Vouches</span>
            <strong className="stat-value">{vouches.length}</strong>
            <span className="item-meta">Community vouches</span>
          </div>
          <div className="admin-mini-stat">
            <span className="stat-label">Admin Comments</span>
            <strong className="stat-value">{adminComments.length}</strong>
            <span className="item-meta">Notes on numbers</span>
          </div>
          <div className="admin-mini-stat">
            <span className="stat-label">Announcements &amp; Ads</span>
            <strong className="stat-value">{announcements.length}</strong>
            <span className="item-meta">Active in banner &amp; box</span>
          </div>
          <div className="admin-mini-stat">
            <span className="stat-label">Users</span>
            <strong className="stat-value">{users.length}</strong>
            <span className="item-meta">Registered accounts</span>
          </div>
        </div>

        <div className="nav-tabs" style={{ marginTop: 18 }}>
          <button
            type="button"
            className={`nav-tab ${section === 'numbers' ? 'active' : ''}`}
            onClick={() => setSection('numbers')}
          >
            <ShieldAlert size={15} />
            Numbers &amp; Comments
          </button>
          <button
            type="button"
            className={`nav-tab ${section === 'announcements' ? 'active' : ''}`}
            onClick={() => setSection('announcements')}
          >
            <Megaphone size={15} />
            Announcements &amp; Ads ({announcements.length})
          </button>
          <button
            type="button"
            className={`nav-tab ${section === 'users' ? 'active' : ''}`}
            onClick={() => setSection('users')}
          >
            <Users size={15} />
            Users ({users.length})
          </button>
        </div>
      </section>

      {feedback && (
        <div className={`alert alert-${feedback.type}`} role="status">
          {feedback.type === 'danger' ? (
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
          ) : (
            <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {section === 'numbers' && (
        <>
          {/* Quick Admin Forms */}
          <div className="admin-forms-grid">
            <form className="card" onSubmit={handleAddScammer}>
              <h3 className="admin-card-title">
                <ShieldAlert size={17} style={{ color: 'var(--danger)' }} />
                Add Scammer
              </h3>
              <div className="form-group">
                <label className="form-label">Phone Number or Name</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="+919811223344 or Dev Singh"
                  value={scamPhone}
                  onChange={(e) => setScamPhone(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Full Name (optional if entered above)</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Dev Singh"
                  value={scamName}
                  onChange={(e) => setScamName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="select-field"
                  value={scamCategory}
                  onChange={(e) => setScamCategory(e.target.value)}
                >
                  <option value="Payment Fraud">Payment Fraud</option>
                  <option value="Fake Listing">Fake Listing</option>
                  <option value="Impersonation">Impersonation</option>
                  <option value="Phishing / OTP">Phishing / OTP</option>
                  <option value="Other Fraud">Other Fraud</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Reason / Details</label>
                <textarea
                  className="textarea-field"
                  placeholder="Why is this number flagged?"
                  value={scamNote}
                  onChange={(e) => setScamNote(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-danger btn-full btn-sm">
                <PlusCircle size={15} />
                Add to Scammer List
              </button>
            </form>

            <form className="card" onSubmit={handleAddComment}>
              <h3 className="admin-card-title">
                <MessageSquarePlus size={17} style={{ color: '#c4b5fd' }} />
                Add Comment to Person
              </h3>
              <div className="form-group">
                <label className="form-label">Phone Number or Name</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="+919820112233 or Priya Nair"
                  value={commentPhone}
                  onChange={(e) => setCommentPhone(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Admin Comment</label>
                <textarea
                  className="textarea-field"
                  style={{ minHeight: 150 }}
                  placeholder="Official admin note visible when this number is searched..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary btn-full btn-sm">
                <MessageSquarePlus size={15} />
                Save Admin Comment
              </button>
            </form>

            <form className="card" onSubmit={handleAddVouch}>
              <h3 className="admin-card-title">
                <Handshake size={17} style={{ color: 'var(--success)' }} />
                Add Vouch
              </h3>
              <div className="form-group">
                <label className="form-label">Phone Number or Name</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="+919820112233 or Priya Nair"
                  value={vouchPhone}
                  onChange={(e) => setVouchPhone(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Vouch Note</label>
                <textarea
                  className="textarea-field"
                  style={{ minHeight: 150 }}
                  placeholder="Verified seller / smooth transaction..."
                  value={vouchNote}
                  onChange={(e) => setVouchNote(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-success btn-full btn-sm">
                <Handshake size={15} />
                Add Admin Vouch
              </button>
            </form>
          </div>

          {/* Filter bar */}
          <div className="card" style={{ padding: '14px 18px' }}>
            <div className="input-wrap">
              <Search size={16} className="input-icon" />
              <input
                type="text"
                className="input-field input-with-icon"
                placeholder="Filter scammers, comments, and vouches by name or phone number..."
                value={recordFilter}
                onChange={(e) => setRecordFilter(e.target.value)}
              />
            </div>
          </div>

          {/* All Scammer Numbers */}
          <section className="card">
            <h3 className="admin-card-title">All Scammers ({scammers.length})</h3>
            {scammers.length === 0 ? (
              <p className="item-meta">No scammer records found.</p>
            ) : (
              <div className="vouches-grid">
                {scammers
                  .filter((s) => {
                    const q = recordFilter.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      (s.phone || '').toLowerCase().includes(q) ||
                      (s.name || '').toLowerCase().includes(q) ||
                      s.reports.some((r) => r.note.toLowerCase().includes(q))
                    );
                  })
                  .map((s) => {
                    const targetKey = s.phone || s.name;
                    const display = s.name && s.phone ? `${s.name} (${s.phone})` : s.name || s.phone;
                    return (
                      <div key={s.id} className="vouch-group-card">
                        <div className="vouch-group-head">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                              {display}
                            </span>
                            <span className="tag danger">{s.reports.length} report(s)</span>
                          </div>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setCommentPhone(targetKey)}
                            >
                              <MessageSquarePlus size={14} />
                              Comment
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => {
                                removeScammerNumber(targetKey);
                                notify('success', `Removed ${display} from scammers list.`);
                              }}
                            >
                              <Trash2 size={14} />
                              Remove
                            </button>
                          </div>
                        </div>
                        <div className="vouch-list" style={{ marginTop: 8 }}>
                          {s.reports.map((r) => (
                            <div key={r.id} className="report-item">
                              <div className="item-top">
                                <span className="tag danger">{r.category}</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <span className="item-meta">
                                    By {formatPersonLabel(r.reportedBy)}
                                  </span>
                                  <button
                                    type="button"
                                    className="btn btn-ghost btn-sm"
                                    style={{ padding: '2px 6px', color: '#fca5a5' }}
                                    onClick={() => {
                                      removeScamReport(targetKey, r.id);
                                      notify('success', 'Removed scam report.');
                                    }}
                                    title="Delete this report"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              </div>
                              <p className="item-note">{r.note}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </section>

          {/* All Admin Comments */}
          <section className="card">
            <h3 className="admin-card-title">All Admin Comments ({adminComments.length})</h3>
            {adminComments.length === 0 ? (
              <p className="item-meta">No admin comments added yet.</p>
            ) : (
              <div className="vouch-list" style={{ marginTop: 0 }}>
                {adminComments.map((c) => (
                  <div key={c.id} className="vouch-item" style={{ borderLeftColor: '#a78bfa' }}>
                    <div className="item-top">
                      <span className="mono" style={{ fontWeight: 700 }}>{c.phone}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="item-meta">{new Date(c.createdAt).toLocaleString()}</span>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ padding: '2px 6px', color: '#fca5a5' }}
                          onClick={() => {
                            deleteAdminComment(c.id);
                            notify('success', 'Deleted admin comment.');
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <p className="item-note">{c.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* All Vouches */}
          <section className="card">
            <h3 className="admin-card-title">All Community Vouches ({vouches.length})</h3>
            {vouches.length === 0 ? (
              <p className="item-meta">No vouches recorded.</p>
            ) : (
              <div className="vouch-list" style={{ marginTop: 0 }}>
                {vouches
                  .filter((v) => {
                    const q = recordFilter.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      formatPersonLabel(v.targetPhone, v.targetName).toLowerCase().includes(q) ||
                      formatPersonLabel(v.vouchedBy, v.vouchedByName).toLowerCase().includes(q) ||
                      v.note.toLowerCase().includes(q)
                    );
                  })
                  .map((v) => (
                    <div key={v.id} className="vouch-item">
                      <div className="item-top">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: 700 }}>
                            {formatPersonLabel(v.targetPhone || v.targetName, v.targetName)}
                          </span>
                          <span className="tag success">{v.dealType}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className="item-meta">
                            Vouched by {formatPersonLabel(v.vouchedBy, v.vouchedByName)}
                          </span>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ padding: '2px 6px', color: '#fca5a5' }}
                            onClick={() => {
                              removeVouch(v.id);
                              notify('success', `Removed vouch for ${v.targetName || v.targetPhone}.`);
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <p className="item-note">{v.note}</p>
                    </div>
                  ))}
              </div>
            )}
          </section>
        </>
      )}

      {section === 'announcements' && (
        <div className="dashboard-grid" style={{ gridTemplateColumns: '360px minmax(0, 1fr)' }}>
          <form className="card" onSubmit={handleAddAnnouncement}>
            <h3 className="admin-card-title">
              <Megaphone size={17} style={{ color: 'var(--primary)' }} />
              Make New Announcement / Ad
            </h3>
            <div className="form-group">
              <label className="form-label">Type</label>
              <select
                className="select-field"
                value={promoType}
                onChange={(e) => setPromoType(e.target.value)}
              >
                <option value="announcement">Announcement</option>
                <option value="ad">Advertisement</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Headline</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. New Verification Update"
                value={promoTitle}
                onChange={(e) => setPromoTitle(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Message</label>
              <textarea
                className="textarea-field"
                placeholder="Announcement or advertisement text..."
                value={promoBody}
                onChange={(e) => setPromoBody(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">CTA Button Label (optional)</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. Learn More"
                value={promoCta}
                onChange={(e) => setPromoCta(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">CTA Link URL (optional)</label>
              <input
                type="text"
                className="input-field"
                placeholder="https://..."
                value={promoUrl}
                onChange={(e) => setPromoUrl(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-full">
              <Megaphone size={16} />
              Publish Now
            </button>
          </form>

          <section className="card">
            <h3 className="admin-card-title">All Announcements &amp; Ads ({announcements.length})</h3>
            {announcements.length === 0 ? (
              <p className="item-meta">No announcements or ads published.</p>
            ) : (
              <div className="vouch-list" style={{ marginTop: 0 }}>
                {announcements.map((a) => (
                  <div
                    key={a.id}
                    className="vouch-item"
                    style={{ borderLeftColor: a.type === 'ad' ? 'var(--warning)' : 'var(--primary)' }}
                  >
                    <div className="item-top">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className={`promo-pill ${a.type === 'ad' ? 'ad' : ''}`}>
                          {a.type === 'ad' ? 'Advertisement' : 'Announcement'}
                        </span>
                        <strong>{a.title}</strong>
                      </div>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: '#fca5a5' }}
                        onClick={() => {
                          deleteAnnouncement(a.id);
                          notify('success', `Deleted "${a.title}".`);
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <p className="item-note">{a.body}</p>
                    {a.ctaLabel && (
                      <p className="item-meta" style={{ marginTop: 6 }}>
                        CTA: {a.ctaLabel} {a.ctaUrl ? `(${a.ctaUrl})` : ''}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {section === 'users' && (
        <section className="card">
          <h3 className="admin-card-title">Registered Accounts ({users.length})</h3>
          <div className="vouch-list" style={{ marginTop: 0 }}>
            {users.map((u) => (
              <div key={u.phone} className="vouch-item" style={{ borderLeftColor: u.role === 'admin' ? '#a78bfa' : 'var(--primary)' }}>
                <div className="item-top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="mono" style={{ fontWeight: 700 }}>{u.phone}</span>
                    <span>{u.name}</span>
                    <span className="tag">{u.role === 'admin' ? 'Admin' : 'User'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="item-meta">
                      Joined {new Date(u.createdAt).toLocaleDateString()}
                    </span>
                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: '#fca5a5' }}
                        onClick={() => {
                          removeUser(u.phone);
                          notify('success', `Removed user ${u.phone}.`);
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
