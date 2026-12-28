import { useMemo, useState } from 'react';
import { Users, PlusCircle, Search } from 'lucide-react';
import { formatPersonLabel, normalizePhone } from '../data/store';

export default function VouchesView({
  vouches,
  currentUser,
  onOpenAddVouch,
  onQuickSearch,
}) {
  const [filter, setFilter] = useState('');

  const myVouches = useMemo(() => {
    const myPhone = normalizePhone(currentUser?.phone);
    const myName = (currentUser?.name || '').trim().toLowerCase();

    const matching = vouches.filter((v) => {
      const tPhone = normalizePhone(v.targetPhone);
      const tName = (v.targetName || '').trim().toLowerCase();
      return (myPhone && tPhone === myPhone) || (myName && tName === myName);
    });

    const q = filter.trim().toLowerCase();
    if (!q) return matching;
    return matching.filter((v) => {
      const label = formatPersonLabel(v.vouchedBy).toLowerCase();
      return label.includes(q) || (v.vouchedBy || '').toLowerCase().includes(q);
    });
  }, [vouches, currentUser, filter]);

  return (
    <section className="card">
      <div className="section-head">
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
            My Vouches ({myVouches.length})
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            People who have vouched for {currentUser?.name || currentUser?.phone}.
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
            placeholder="Filter by name or phone number..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
      </div>

      {myVouches.length === 0 ? (
        <div className="empty-state">
          <Users size={30} style={{ marginBottom: 8, opacity: 0.6 }} />
          <p>No vouches found yet. Click Add Vouch to add past deal partners.</p>
        </div>
      ) : (
        <div className="vouch-list" style={{ marginTop: 0 }}>
          {myVouches.map((v) => {
            const label = formatPersonLabel(v.vouchedBy, v.vouchedByName);
            const match = /^(.*)\s+\(([^)]+)\)$/.exec(label);
            const personName = match ? match[1] : label;
            const personNumber = match ? match[2] : '';

            return (
              <button
                key={v.id}
                type="button"
                className="vouch-item"
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
                onClick={() => onQuickSearch(personNumber || personName)}
              >
                <span style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text)' }}>
                  {personName}
                </span>
                {personNumber && (
                  <span className="mono" style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                    {personNumber}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
