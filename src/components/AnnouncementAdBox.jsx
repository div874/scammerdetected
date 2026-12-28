import { useState, useEffect } from 'react';
import {
  Megaphone,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Plus,
  ExternalLink,
  X,
  AlertCircle,
} from 'lucide-react';
import { addAnnouncement } from '../data/store';

export function TopAnnouncementBanner({ items }) {
  const [dismissed, setDismissed] = useState(false);
  const [idx, setIdx] = useState(0);

  const announcements = items.filter((i) => i.type === 'announcement');
  const activeList = announcements.length > 0 ? announcements : items;

  useEffect(() => {
    if (activeList.length <= 1) return;
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % activeList.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [activeList.length]);

  if (dismissed || activeList.length === 0) return null;

  const current = activeList[idx % activeList.length];

  return (
    <div className="promo-banner" role="region" aria-label="Announcements">
      <div className="promo-banner-left">
        <span className="promo-pill">
          <Megaphone size={13} />
          {current.type === 'ad' ? 'Sponsored' : 'Announcement'}
        </span>
        <span className="promo-banner-text">
          <strong>{current.title}:</strong> {current.body}
        </span>
      </div>

      <div className="promo-banner-right">
        {current.ctaLabel && (
          <a
            href={current.ctaUrl || '#'}
            target={current.ctaUrl?.startsWith('http') ? '_blank' : undefined}
            rel="noreferrer"
            className="promo-cta-link"
          >
            {current.ctaLabel}
            <ExternalLink size={12} />
          </a>
        )}
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcement banner"
          style={{ padding: 4 }}
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}

export function SquareAdBox({ items, onAdded, canPost = false }) {
  const [idx, setIdx] = useState(0);
  const [showAdd, setShowAdd] = useState(false);
  const [type, setType] = useState('ad');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [ctaLabel, setCtaLabel] = useState('');
  const [ctaUrl, setCtaUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (items.length <= 1 || showAdd) return;
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % items.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [items.length, showAdd]);

  const current = items.length > 0 ? items[idx % items.length] : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = addAnnouncement({ type, title, body, ctaLabel, ctaUrl });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setTitle('');
    setBody('');
    setCtaLabel('');
    setCtaUrl('');
    setShowAdd(false);
    setIdx(0);
    onAdded();
  };

  return (
    <aside className="square-box-wrapper" aria-label="Announcements and Advertisements">
      <div className="square-box">
        <div className="square-box-top">
          <span className={`promo-pill ${current?.type === 'ad' ? 'ad' : ''}`}>
            {current?.type === 'ad' ? <Sparkles size={12} /> : <Megaphone size={12} />}
            {current?.type === 'ad' ? 'Advertisement' : 'Announcement'}
          </span>

          {canPost && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setError('');
                setShowAdd((prev) => !prev);
              }}
              title="Post an announcement or advertisement"
              style={{ padding: '4px 8px', fontSize: '0.76rem' }}
            >
              <Plus size={13} />
              {showAdd ? 'Close' : 'Post'}
            </button>
          )}
        </div>

        {showAdd ? (
          <form className="square-add-form" onSubmit={handleSubmit}>
            {error && (
              <div className="alert alert-danger" style={{ padding: '8px 10px', marginBottom: 8, fontSize: '0.78rem' }}>
                <AlertCircle size={14} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}
            <select
              className="select-field"
              value={type}
              onChange={(e) => setType(e.target.value)}
              style={{ padding: '7px 10px', fontSize: '0.82rem' }}
            >
              <option value="ad">Advertisement</option>
              <option value="announcement">Announcement</option>
            </select>
            <input
              type="text"
              className="input-field"
              placeholder="Headline..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{ padding: '7px 10px', fontSize: '0.82rem' }}
              required
            />
            <textarea
              className="textarea-field"
              placeholder="Short message or promo copy..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              style={{ minHeight: 64, padding: '7px 10px', fontSize: '0.82rem' }}
              required
            />
            <input
              type="text"
              className="input-field"
              placeholder="Button label (optional)"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              style={{ padding: '7px 10px', fontSize: '0.82rem' }}
            />
            <button type="submit" className="btn btn-primary btn-sm btn-full">
              Publish to Box
            </button>
          </form>
        ) : current ? (
          <>
            <div className="square-box-content">
              <div className="square-box-title">{current.title}</div>
              <p className="square-box-body">{current.body}</p>
            </div>

            <div className="square-box-footer">
              {current.ctaLabel ? (
                <a
                  href={current.ctaUrl || '#'}
                  target={current.ctaUrl?.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                  style={{ textDecoration: 'none' }}
                >
                  {current.ctaLabel}
                  <ExternalLink size={13} />
                </a>
              ) : (
                <span className="item-meta">Community Notice</span>
              )}

              {items.length > 1 && (
                <div className="square-box-controls">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ padding: 4 }}
                    onClick={() => setIdx((prev) => (prev - 1 + items.length) % items.length)}
                    aria-label="Previous slide"
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <span className="item-meta mono">
                    {(idx % items.length) + 1}/{items.length}
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ padding: 4 }}
                    onClick={() => setIdx((prev) => (prev + 1) % items.length)}
                    aria-label="Next slide"
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="square-box-content">
            <p className="item-meta">No announcements or ads yet. Click Post to add one.</p>
          </div>
        )}
      </div>
    </aside>
  );
}
