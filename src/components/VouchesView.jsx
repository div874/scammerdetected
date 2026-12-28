import { useMemo, useState } from 'react';
import { Users, PlusCircle, Search, CheckCircle2, GitMerge } from 'lucide-react';
import { getMutualVouches, formatPersonLabel } from '../data/store';

export default function VouchesView({
  vouches,
  currentUser,
  users = [],
  onOpenAddVouch,
  onQuickSearch,
}) {
  const [filter, setFilter] = useState('');
  const [compareWith, setCompareWith] = useState(currentUser?.phone || '');

  const grouped = useMemo(() => {
    const map = new Map();
    for (const v of vouches) {
      const key = v.targetPhone || v.targetName;
      if (!key) continue;
      if (!map.has(key)) {
        map.set(key, { key, name: v.targetName || '', phone: v.targetPhone || '', items: [] });
      }
      const entry = map.get(key);
      if (!entry.name && v.targetName) entry.name = v.targetName;
      entry.items.push(v);
    }

    const list = Array.from(map.values()).map((g) => ({
      ...g,
      displayTitle: g.name && g.phone ? `${g.name} (${g.phone})` : g.name || g.phone,
      count: g.items.length,
      mutuals: compareWith ? getMutualVouches(compareWith, g.key) : [],
    }));

    list.sort((a, b) => b.mutuals.length - a.mutuals.length || b.count - a.count);

    const q = filter.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (g) =>
        g.displayTitle.toLowerCase().includes(q) ||
        g.mutuals.some(
          (m) => m.name.toLowerCase().includes(q) || m.phone.toLowerCase().includes(q)
        ) ||
        g.items.some(
          (i) =>
            i.note.toLowerCase().includes(q) ||
            i.dealType.toLowerCase().includes(q) ||
            (i.dealSource || '').toLowerCase().includes(q) ||
            (i.paymentMethod || '').toLowerCase().includes(q) ||
            (i.whatsappGroup || '').toLowerCase().includes(q) ||
            i.vouchedBy.toLowerCase().includes(q)
        )
    );
  }, [vouches, filter, compareWith]);

  const compareOptions = useMemo(() => {
    const seen = new Set();
    const opts = [];
    if (currentUser?.phone) {
      seen.add(currentUser.phone);
      opts.push({
        value: currentUser.phone,
        label: `You (${currentUser.name || currentUser.phone})`,
      });
    }
    for (const u of users) {
      if (!u.phone || seen.has(u.phone)) continue;
      seen.add(u.phone);
      opts.push({ value: u.phone, label: `${u.name} (${u.phone})` });
    }
    return opts;
  }, [currentUser, users]);

  return (
    <section className="card">
      <div className="section-head">
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Trusted Vouches Directory</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Numbers verified by community members, with mutual vouches highlighted.
          </p>
        </div>

        <button type="button" className="btn btn-success btn-sm" onClick={() => onOpenAddVouch('')}>
          <PlusCircle size={16} />
          Add Vouch
        </button>
      </div>

      <div className="vouches-toolbar">
        <div className="input-wrap" style={{ flex: 1, minWidth: 220 }}>
          <Search size={16} className="input-icon" />
          <input
            type="text"
            className="input-field input-with-icon"
            placeholder="Filter by name, phone, mutual vouch, or note..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>

        <div className="mutual-compare-box">
          <label className="form-label" htmlFor="mutual-compare" style={{ marginBottom: 0, whiteSpace: 'nowrap' }}>
            Mutual Vouches With:
          </label>
          <select
            id="mutual-compare"
            className="select-field"
            style={{ width: 'auto', minWidth: 210, padding: '9px 12px' }}
            value={compareWith}
            onChange={(e) => setCompareWith(e.target.value)}
          >
            {compareOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {grouped.length === 0 ? (
        <div className="empty-state">
          <Users size={30} style={{ marginBottom: 8, opacity: 0.6 }} />
          <p>No vouches match your filter.</p>
        </div>
      ) : (
        <div className="vouches-grid">
          {grouped.map((group) => (
            <div key={group.key} className="vouch-group-card">
              <div className="vouch-group-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '1.08rem', fontWeight: 700 }}>
                    {group.displayTitle}
                  </span>
                  <span className="tag success">
                    <CheckCircle2
                      size={12}
                      style={{ marginRight: 4, verticalAlign: 'text-bottom' }}
                    />
                    {group.count} {group.count === 1 ? 'vouch' : 'vouches'}
                  </span>
                  {group.mutuals.length > 0 && (
                    <span className="tag mutual-tag">
                      <GitMerge
                        size={12}
                        style={{ marginRight: 4, verticalAlign: 'text-bottom' }}
                      />
                      {group.mutuals.length} Mutual
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onQuickSearch(group.key)}
                >
                  Inspect
                </button>
              </div>

              <div className="vouch-card-columns">
                <div className="vouch-list" style={{ marginTop: 0 }}>
                  {group.items.map((v) => (
                    <div key={v.id} className="vouch-item">
                      <div className="item-top">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span className="tag success">{v.dealType}</span>
                          {v.dealSource && <span className="tag">{v.dealSource}</span>}
                          {v.paymentMethod && <span className="tag">{v.paymentMethod}</span>}
                          {v.whatsappGroup && (
                            <span
                              className="tag"
                              style={{ borderColor: 'rgba(48, 209, 88, 0.35)', color: '#7ee898' }}
                            >
                              WA: {v.whatsappGroup}
                            </span>
                          )}
                        </div>
                        <span className="item-meta">
                          Vouched by {formatPersonLabel(v.vouchedBy)} •{' '}
                          {new Date(v.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="item-note">{v.note}</p>
                    </div>
                  ))}
                </div>

                {/* Mutual Vouches Column */}
                <div className="mutual-column">
                  <div className="mutual-column-head">
                    <GitMerge size={14} style={{ color: 'var(--apple-link)' }} />
                    <span>Mutual Vouches ({group.mutuals.length})</span>
                  </div>
                  {group.mutuals.length === 0 ? (
                    <p className="item-meta">No mutual vouches found.</p>
                  ) : (
                    <div className="mutual-list">
                      {group.mutuals.map((m) => (
                        <button
                          key={m.key}
                          type="button"
                          className="mutual-person-pill"
                          onClick={() => onQuickSearch(m.phone || m.name)}
                        >
                          <span className="mutual-person-name">{m.name || m.phone}</span>
                          {m.phone && <span className="mutual-person-phone mono">{m.phone}</span>}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
