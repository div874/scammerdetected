import { useState, useEffect } from 'react';
import { Megaphone, Sparkles, ExternalLink, ChevronLeft, ChevronRight, X } from 'lucide-react';

function safeHref(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!url) return '#';
  if (url.startsWith('#') || /^https?:\/\//i.test(url)) return url;
  return '#';
}

export function BottomAnnouncementButton({ items }) {
  const [idx, setIdx] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % items.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [items.length]);

  if (dismissed || items.length === 0) return null;

  const current = items[idx % items.length];

  return (
    <div className="bottom-announcement-bar" role="region" aria-label="Announcements">
      <div className="bottom-announcement-inner">
        <div className="bottom-announcement-content">
          <span className={`promo-pill ${current.type === 'ad' ? 'ad' : ''}`}>
            {current.type === 'ad' ? <Sparkles size={11} /> : <Megaphone size={11} />}
            {current.type === 'ad' ? 'Ad' : 'Announcement'}
          </span>
          <span className="bottom-announcement-text">
            <strong>{current.title}:</strong> {current.body}
          </span>
        </div>

        <div className="bottom-announcement-actions">
          {current.ctaLabel && (
            <a
              href={safeHref(current.ctaUrl)}
              target={/^https?:\/\//i.test(current.ctaUrl || '') ? '_blank' : undefined}
              rel="noopener noreferrer"
              className="promo-cta-link"
            >
              {current.ctaLabel}
              <ExternalLink size={12} />
            </a>
          )}

          {items.length > 1 && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ padding: 3 }}
                onClick={() => setIdx((prev) => (prev - 1 + items.length) % items.length)}
                aria-label="Previous announcement"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="item-meta mono" style={{ fontSize: '0.72rem' }}>
                {(idx % items.length) + 1}/{items.length}
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ padding: 3 }}
                onClick={() => setIdx((prev) => (prev + 1) % items.length)}
                aria-label="Next announcement"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ padding: 3 }}
            onClick={() => setDismissed(true)}
            aria-label="Dismiss announcement"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
