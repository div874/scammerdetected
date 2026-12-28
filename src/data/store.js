const STORAGE_KEYS = {
  USERS: 'trustcheck_users_v1',
  SESSION: 'trustcheck_session_v1',
  SCAMMERS: 'trustcheck_scammers_v1',
  VOUCHES: 'trustcheck_vouches_v1',
  ANNOUNCEMENTS: 'trustcheck_announcements_v1',
};

export function normalizePhone(raw) {
  if (!raw) return '';
  const trimmed = raw.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';
  return hasPlus ? `+${digits}` : digits;
}

export function formatPhoneDisplay(phone) {
  const norm = normalizePhone(phone);
  if (!norm) return phone;
  return norm;
}

const DEFAULT_USERS = [
  {
    phone: '+15550101234',
    password: 'password123',
    name: 'Demo User',
    createdAt: '2026-12-01T10:00:00Z',
  },
];

const DEFAULT_SCAMMERS = [
  {
    id: 'scam-1',
    phone: '+15559990001',
    reports: [
      {
        id: 'rep-1',
        reportedBy: '+15550109988',
        category: 'Payment Fraud',
        note: 'Took advance payment for electronics and blocked immediately after.',
        createdAt: '2026-12-18T14:22:00Z',
      },
      {
        id: 'rep-2',
        reportedBy: '+15550107744',
        category: 'Fake Listing',
        note: 'Used fake tracking number and refused refund.',
        createdAt: '2026-12-22T09:15:00Z',
      },
    ],
  },
  {
    id: 'scam-2',
    phone: '+15558887766',
    reports: [
      {
        id: 'rep-3',
        reportedBy: '+15550103322',
        category: 'Impersonation',
        note: 'Impersonated bank support asking for OTP verification code.',
        createdAt: '2026-12-24T17:40:00Z',
      },
    ],
  },
];

const DEFAULT_VOUCHES = [
  {
    id: 'vouch-1',
    targetPhone: '+15552223344',
    vouchedBy: '+15550105566',
    dealType: 'Marketplace Trade',
    note: 'Smooth local pickup, paid on time.',
    createdAt: '2026-12-15T11:30:00Z',
  },
  {
    id: 'vouch-2',
    targetPhone: '+15552223344',
    vouchedBy: '+15550107788',
    dealType: 'Freelance Service',
    note: 'Delivered design work as promised. Reliable contact.',
    createdAt: '2026-12-20T16:05:00Z',
  },
  {
    id: 'vouch-3',
    targetPhone: '+15554445566',
    vouchedBy: '+15550109900',
    dealType: 'P2P Exchange',
    note: 'Fast and transparent transaction.',
    createdAt: '2026-12-25T13:10:00Z',
  },
];

const DEFAULT_ANNOUNCEMENTS = [
  {
    id: 'promo-1',
    type: 'announcement',
    title: 'Stay Alert for Holiday Phishing',
    body: 'Never share OTP codes or send advance deposits to unverified numbers. Always check TrustCheck first.',
    ctaLabel: 'Safety Tips',
    ctaUrl: '#safety',
    createdAt: '2026-12-28T09:00:00Z',
  },
  {
    id: 'promo-2',
    type: 'ad',
    title: 'SafeEscrow P2P Protection',
    body: 'Hold funds securely until both sides confirm Deal Done. Zero fraud risk for marketplace trades.',
    ctaLabel: 'Learn More',
    ctaUrl: '#escrow',
    createdAt: '2026-12-27T12:00:00Z',
  },
  {
    id: 'promo-3',
    type: 'announcement',
    title: 'Community Vouches Live',
    body: 'Completed a smooth deal? Click "Deal Done - Vouch for this" after searching to help others trust good sellers.',
    ctaLabel: '',
    ctaUrl: '',
    createdAt: '2026-12-26T15:30:00Z',
  },
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function ensureSeedData() {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    writeJson(STORAGE_KEYS.USERS, DEFAULT_USERS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.SCAMMERS)) {
    writeJson(STORAGE_KEYS.SCAMMERS, DEFAULT_SCAMMERS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.VOUCHES)) {
    writeJson(STORAGE_KEYS.VOUCHES, DEFAULT_VOUCHES);
  }
  if (!localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENTS)) {
    writeJson(STORAGE_KEYS.ANNOUNCEMENTS, DEFAULT_ANNOUNCEMENTS);
  }
}

export function resetDemoData() {
  writeJson(STORAGE_KEYS.USERS, DEFAULT_USERS);
  writeJson(STORAGE_KEYS.SCAMMERS, DEFAULT_SCAMMERS);
  writeJson(STORAGE_KEYS.VOUCHES, DEFAULT_VOUCHES);
  writeJson(STORAGE_KEYS.ANNOUNCEMENTS, DEFAULT_ANNOUNCEMENTS);
}

export function getSession() {
  return readJson(STORAGE_KEYS.SESSION, null);
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
}

export function loginWithPhone(rawPhone, password) {
  ensureSeedData();
  const phone = normalizePhone(rawPhone);
  if (!phone || phone.replace(/\D/g, '').length < 7) {
    return { ok: false, error: 'Enter a valid phone number (at least 7 digits).' };
  }
  if (!password || password.length < 4) {
    return { ok: false, error: 'Password must be at least 4 characters.' };
  }

  const users = readJson(STORAGE_KEYS.USERS, DEFAULT_USERS);
  const existing = users.find((u) => normalizePhone(u.phone) === phone);

  if (existing) {
    if (existing.password !== password) {
      return { ok: false, error: 'Incorrect password for this phone number.' };
    }
    const session = { phone: existing.phone, name: existing.name || existing.phone };
    writeJson(STORAGE_KEYS.SESSION, session);
    return { ok: true, user: session, isNew: false };
  }

  return {
    ok: false,
    error: 'No account found with this phone number. Switch to "Create Account" to register.',
  };
}

export function registerWithPhone(rawPhone, password, name = '') {
  ensureSeedData();
  const phone = normalizePhone(rawPhone);
  if (!phone || phone.replace(/\D/g, '').length < 7) {
    return { ok: false, error: 'Enter a valid phone number (at least 7 digits).' };
  }
  if (!password || password.length < 4) {
    return { ok: false, error: 'Password must be at least 4 characters.' };
  }

  const users = readJson(STORAGE_KEYS.USERS, DEFAULT_USERS);
  if (users.some((u) => normalizePhone(u.phone) === phone)) {
    return { ok: false, error: 'This phone number is already registered. Please sign in.' };
  }

  const newUser = {
    phone,
    password,
    name: name.trim() || phone,
    createdAt: new Date().toISOString(),
  };
  writeJson(STORAGE_KEYS.USERS, [...users, newUser]);

  const session = { phone: newUser.phone, name: newUser.name };
  writeJson(STORAGE_KEYS.SESSION, session);
  return { ok: true, user: session, isNew: true };
}

export function getScammers() {
  ensureSeedData();
  return readJson(STORAGE_KEYS.SCAMMERS, DEFAULT_SCAMMERS);
}

export function getVouches() {
  ensureSeedData();
  return readJson(STORAGE_KEYS.VOUCHES, DEFAULT_VOUCHES);
}

export function lookupNumber(rawPhone) {
  const phone = normalizePhone(rawPhone);
  if (!phone) return null;

  const scammers = getScammers();
  const vouches = getVouches();

  const scammerRecord = scammers.find((s) => normalizePhone(s.phone) === phone) || null;
  const numberVouches = vouches.filter((v) => normalizePhone(v.targetPhone) === phone);

  return {
    phone,
    isScammer: Boolean(scammerRecord),
    scammerRecord,
    vouches: numberVouches,
    vouchCount: numberVouches.length,
  };
}

export function addScammerReport({ rawPhone, reportedBy, category, note }) {
  ensureSeedData();
  const phone = normalizePhone(rawPhone);
  if (!phone || phone.replace(/\D/g, '').length < 7) {
    return { ok: false, error: 'Please enter a valid phone number.' };
  }
  if (!note || !note.trim()) {
    return { ok: false, error: 'Please describe what happened.' };
  }

  const scammers = getScammers();
  const report = {
    id: `rep-${Date.now()}`,
    reportedBy: normalizePhone(reportedBy),
    category: category || 'Other Fraud',
    note: note.trim(),
    createdAt: new Date().toISOString(),
  };

  const existingIdx = scammers.findIndex((s) => normalizePhone(s.phone) === phone);
  let updated;
  if (existingIdx >= 0) {
    updated = scammers.map((item, idx) =>
      idx === existingIdx ? { ...item, reports: [report, ...item.reports] } : item
    );
  } else {
    updated = [
      {
        id: `scam-${Date.now()}`,
        phone,
        reports: [report],
      },
      ...scammers,
    ];
  }

  writeJson(STORAGE_KEYS.SCAMMERS, updated);
  return { ok: true, phone };
}

export function addVouch({ rawTargetPhone, vouchedBy, dealType, note }) {
  ensureSeedData();
  const targetPhone = normalizePhone(rawTargetPhone);
  const voucherPhone = normalizePhone(vouchedBy);

  if (!targetPhone || targetPhone.replace(/\D/g, '').length < 7) {
    return { ok: false, error: 'Please enter a valid phone number to vouch for.' };
  }
  if (targetPhone === voucherPhone) {
    return { ok: false, error: 'You cannot vouch for your own phone number.' };
  }

  const vouches = getVouches();
  const alreadyVouched = vouches.some(
    (v) => normalizePhone(v.targetPhone) === targetPhone && normalizePhone(v.vouchedBy) === voucherPhone
  );

  if (alreadyVouched) {
    return { ok: false, error: 'You have already vouched for this number.' };
  }

  const newVouch = {
    id: `vouch-${Date.now()}`,
    targetPhone,
    vouchedBy: voucherPhone,
    dealType: dealType || 'Deal Done',
    note: note?.trim() || 'Deal completed smoothly. Vouched!',
    createdAt: new Date().toISOString(),
  };

  writeJson(STORAGE_KEYS.VOUCHES, [newVouch, ...vouches]);
  return { ok: true, vouch: newVouch };
}

export function getAnnouncements() {
  ensureSeedData();
  return readJson(STORAGE_KEYS.ANNOUNCEMENTS, DEFAULT_ANNOUNCEMENTS);
}

export function addAnnouncement({ type, title, body, ctaLabel, ctaUrl }) {
  ensureSeedData();
  if (!title?.trim() || !body?.trim()) {
    return { ok: false, error: 'Headline and message are required.' };
  }
  const items = getAnnouncements();
  const entry = {
    id: `promo-${Date.now()}`,
    type: type === 'ad' ? 'ad' : 'announcement',
    title: title.trim(),
    body: body.trim(),
    ctaLabel: ctaLabel?.trim() || '',
    ctaUrl: ctaUrl?.trim() || '',
    createdAt: new Date().toISOString(),
  };
  writeJson(STORAGE_KEYS.ANNOUNCEMENTS, [entry, ...items]);
  return { ok: true, item: entry };
}
