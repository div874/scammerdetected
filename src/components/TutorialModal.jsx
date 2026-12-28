import { useState } from 'react';
import {
  Search,
  ShieldAlert,
  Handshake,
  Users,
  X,
  ChevronRight,
  ChevronLeft,
  HelpCircle,
} from 'lucide-react';

const STEPS = [
  {
    icon: Search,
    iconColor: '#2997ff',
    title: '1. Search a Name or Number',
    body: 'Before sending money or buying tickets, type the person’s phone number or name in the search bar on the Home screen.',
    tip: 'Tip: As you type a name, matching people and numbers appear right below the search bar.',
  },
  {
    icon: ShieldAlert,
    iconColor: '#ff453a',
    title: '2. Check Scammer Reports',
    body: 'If the person is in the scammer list, you’ll see a Potential Scammer warning, how many people reported them, and what happened.',
    tip: 'Tip: Anyone can flag a fraud number or name anytime using the Report Scammer tab at the top.',
  },
  {
    icon: Handshake,
    iconColor: '#30d158',
    title: '3. Vouch After a Safe Deal',
    body: 'If no reports are found and your deal goes smoothly, click "Deal Done - Vouch for this" so others know they are genuine.',
    tip: 'Tip: You can also use Add Vouches → Add a List to paste your past deal partners all at once.',
  },
  {
    icon: Users,
    iconColor: '#f5f5f7',
    title: '4. View Your Vouches & Profile',
    body: 'Open View Vouches to see everyone who has vouched for you. Click your name in the top-right to update your profile or log out.',
    tip: 'Tip: You can reopen this guide anytime by clicking the Guide (?) button at the top.',
  },
];

export default function TutorialModal({ onClose }) {
  const [step, setStep] = useState(0);
  const current = STEPS[step];
  const Icon = current.icon;
  const isLast = step === STEPS.length - 1;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="How to use ScammerCheck">
      <div className="modal-card" style={{ maxWidth: 480 }}>
        <div className="modal-head">
          <div className="modal-title">
            <HelpCircle size={20} style={{ color: 'var(--apple-link)' }} />
            <span>Quick Start Guide</span>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            padding: '18px',
            borderRadius: 16,
            background: 'rgba(0, 0, 0, 0.45)',
            border: '1px solid var(--border)',
            marginBottom: 16,
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'rgba(255, 255, 255, 0.08)',
              display: 'grid',
              placeItems: 'center',
              color: current.iconColor,
              marginBottom: 14,
            }}
          >
            <Icon size={22} />
          </div>

          <h3 style={{ fontSize: '1.12rem', fontWeight: 600, marginBottom: 8 }}>
            {current.title}
          </h3>
          <p style={{ fontSize: '0.94rem', color: 'var(--text)', lineHeight: 1.55, marginBottom: 12 }}>
            {current.body}
          </p>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
            {current.tip}
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', gap: 6 }}>
            {STEPS.map((s, idx) => (
              <button
                key={s.title}
                type="button"
                aria-label={`Step ${idx + 1}`}
                onClick={() => setStep(idx)}
                style={{
                  width: idx === step ? 20 : 8,
                  height: 8,
                  borderRadius: 999,
                  background: idx === step ? 'var(--primary)' : 'rgba(255, 255, 255, 0.22)',
                  transition: 'all 0.18s ease',
                }}
              />
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            {step > 0 ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setStep((s) => s - 1)}
              >
                <ChevronLeft size={15} />
                Back
              </button>
            ) : (
              <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
                Skip
              </button>
            )}

            {isLast ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
                Got It
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setStep((s) => s + 1)}
              >
                Next
                <ChevronRight size={15} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
