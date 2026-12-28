import { useMemo, useState } from 'react';
import { Users, PlusCircle, Search, CheckCircle2 } from 'lucide-react';

export default function VouchesView({ vouches, onOpenAddVouch, onQuickSearch }) {
  const [filter, setFilter] = useState('');

  const grouped = useMemo(() => {
    const map = new Map();
    for (const v of vouches) {
      if (!map.has(v.targetPhone)) {
        map.set(v.targetPhone, []);
      }
      map.get(v.targetPhone).push(v);
    }

    const list = Array.from(map.entries()).map(([phone, items]) => ({
      phone,
      items,
      count: items.length,
    }));

    list.sort((a, b) => b.count - a.count);

    const q = filter.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (g) =>
        g.phone.toLowerCase().includes(q) ||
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
  }, [vouches, filter]);

  return (
    <section className="card">
      <div className="section-head">
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Trusted Vouches Directory</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Numbers verified by community members who completed deals with them.
          </p>
        </div>

        <button type="button" className="btn btn-success btn-sm" onClick={() => onOpenAddVouch('')}>
          <PlusCircle size={16} />
          Add Vouch
        </button>
      </div>

      <div className="form-group">
        <div className="input-wrap">
          <Search size={16} className="input-icon" />
          <input
            type="text"
            className="input-field input-with-icon"
            placeholder="Filter vouches by phone number, voucher, or note..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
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
            <div key={group.phone} className="vouch-group-card">
              <div className="vouch-group-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span className="mono" style={{ fontSize: '1.08rem', fontWeight: 700 }}>
                    {group.phone}
                  </span>
                  <span className="tag success">
                    <CheckCircle2
                      size={12}
                      style={{ marginRight: 4, verticalAlign: 'text-bottom' }}
                    />
                    {group.count} {group.count === 1 ? 'vouch' : 'vouches'}
                  </span>
                </div>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onQuickSearch(group.phone)}
                >
                  Inspect Number
                </button>
              </div>

              <div className="vouch-list" style={{ marginTop: 8 }}>
                {group.items.map((v) => (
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
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
