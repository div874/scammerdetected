const STORAGE_KEYS = {
  USERS: 'trustcheck_users_v5',
  SESSION: 'trustcheck_session_persistent',
  SCAMMERS: 'trustcheck_scammers_v5',
  VOUCHES: 'trustcheck_vouches_v5',
  ANNOUNCEMENTS: 'trustcheck_announcements_v5',
  ADMIN_COMMENTS: 'trustcheck_admin_comments_v5',
};

export const ADMIN_PHONE = '+919800000000';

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

export function formatPersonLabel(phoneOrName) {
  const raw = String(phoneOrName || '').trim();
  if (!raw) return '';
  const parsed = parseIdentifier(raw);
  if (parsed.kind !== 'phone') return raw;

  const norm = parsed.value;
  const users = readJson(STORAGE_KEYS.USERS, DEFAULT_USERS);
  const u = users.find((x) => normalizePhone(x.phone) === norm);
  if (u?.name) return `${u.name} (${norm})`;

  const vouches = readJson(STORAGE_KEYS.VOUCHES, DEFAULT_VOUCHES);
  const v = vouches.find((x) => normalizePhone(x.targetPhone) === norm && x.targetName);
  if (v?.targetName) return `${v.targetName} (${norm})`;

  const scammers = readJson(STORAGE_KEYS.SCAMMERS, DEFAULT_SCAMMERS);
  const s = scammers.find((x) => normalizePhone(x.phone) === norm && x.name);
  if (s?.name) return `${s.name} (${norm})`;

  return norm;
}

export function parseIdentifier(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return { kind: 'empty', value: '', key: '' };
  const hasLetters = /[a-zA-Z]/.test(trimmed);
  if (!hasLetters) {
    const digits = trimmed.replace(/\D/g, '');
    if (digits.length >= 7) {
      const phone = normalizePhone(trimmed);
      return { kind: 'phone', value: phone, key: phone.toLowerCase() };
    }
  }
  return { kind: 'name', value: trimmed, key: trimmed.toLowerCase() };
}

const DEFAULT_USERS = [
  {
    phone: '+919800000000',
    password: 'admin1234',
    name: 'Aarav Sharma (Admin)',
    role: 'admin',
    createdAt: '2026-12-01T09:00:00Z',
  },
  {
    phone: '+919876543210',
    password: 'password123',
    name: 'Rohan Verma',
    role: 'user',
    createdAt: '2026-12-01T10:00:00Z',
  },
  {
    phone: '+919820112233',
    password: 'password123',
    name: 'Priya Nair',
    role: 'user',
    createdAt: '2026-12-02T14:30:00Z',
  },
  {
    phone: '+919911002233',
    password: 'password123',
    name: 'Kabir Malhotra',
    role: 'user',
    createdAt: '2026-12-03T11:15:00Z',
  },
  {
    phone: '+919855667788',
    password: 'password123',
    name: 'Devansh Patel',
    role: 'user',
    createdAt: '2026-12-04T08:45:00Z',
  },
  {
    phone: '+919833112244',
    password: 'password123',
    name: 'Dev Kapoor',
    role: 'user',
    createdAt: '2026-12-05T12:10:00Z',
  },
  {
    phone: '+919819223344',
    password: 'password123',
    name: 'Ananya Iyer',
    role: 'user',
    createdAt: '2026-12-06T09:20:00Z',
  },
  {
    phone: '+919845001122',
    password: 'password123',
    name: 'Siddharth Rao',
    role: 'user',
    createdAt: '2026-12-07T16:40:00Z',
  },
  {
    phone: '+919867334455',
    password: 'password123',
    name: 'Meera Deshmukh',
    role: 'user',
    createdAt: '2026-12-08T13:05:00Z',
  },
  {
    phone: '+919810998877',
    password: 'password123',
    name: 'Arjun Khanna',
    role: 'user',
    createdAt: '2026-12-09T15:50:00Z',
  },
  {
    phone: '+919871223399',
    password: 'password123',
    name: 'Neha Kulkarni',
    role: 'user',
    createdAt: '2026-12-10T10:30:00Z',
  },
  {
    phone: '+919890112255',
    password: 'password123',
    name: 'Rohan Joshi',
    role: 'user',
    createdAt: '2026-12-11T17:15:00Z',
  },
  {
    phone: '+919823445566',
    password: 'password123',
    name: 'Ishaan Chatterjee',
    role: 'user',
    createdAt: '2026-12-12T11:00:00Z',
  },
  {
    phone: '+919818776655',
    password: 'password123',
    name: 'Aarav Mehta',
    role: 'user',
    createdAt: '2026-12-13T14:10:00Z',
  },
  {
    phone: '+919826554433',
    password: 'password123',
    name: 'Tanvi Agarwal',
    role: 'user',
    createdAt: '2026-12-14T18:00:00Z',
  },
  {
    phone: '+919879887766',
    password: 'password123',
    name: 'Karan Bansal',
    role: 'user',
    createdAt: '2026-12-15T19:25:00Z',
  },
];

const DEFAULT_SCAMMERS = [
  {
    id: 'scam-1',
    phone: '+919811223344',
    name: 'Dev Singh',
    reports: [
      {
        id: 'rep-1',
        reportedBy: '+919822334455',
        category: 'Payment Fraud',
        note: 'Took UPI advance for concert tickets and blocked immediately after payment.',
        createdAt: '2026-12-18T14:22:00Z',
      },
      {
        id: 'rep-2',
        reportedBy: '+919833445566',
        category: 'Fake Listing',
        note: 'Sent edited BookMyShow PDF screenshot for IPL cricket tickets.',
        createdAt: '2026-12-22T09:15:00Z',
      },
    ],
  },
  {
    id: 'scam-2',
    phone: '+919765432109',
    name: 'Vikram Mehta',
    reports: [
      {
        id: 'rep-3',
        reportedBy: '+919844556677',
        category: 'Impersonation',
        note: 'Impersonated event organizer and asked for OTP verification.',
        createdAt: '2026-12-24T17:40:00Z',
      },
    ],
  },
];

const DEFAULT_VOUCHES = [
  {
    id: 'vouch-1',
    targetPhone: '+919820112233',
    targetName: 'Priya Nair',
    vouchedBy: '+919810223344',
    dealType: 'Concert Tickets',
    dealSource: 'WhatsApp Group',
    paymentMethod: 'UPI',
    whatsappGroup: 'Mumbai Concert Passes',
    note: 'Genuine passes transferred on time, smooth UPI deal with Priya.',
    createdAt: '2026-12-15T11:30:00Z',
  },
  {
    id: 'vouch-2',
    targetPhone: '+919820112233',
    targetName: 'Priya Nair',
    vouchedBy: '+919899887766',
    dealType: 'Cricket Tickets',
    dealSource: 'WhatsApp Group',
    paymentMethod: 'UPI',
    whatsappGroup: 'Wankhede Ticket Exchange',
    note: 'Hand-to-hand physical tickets delivered before match.',
    createdAt: '2026-12-20T16:05:00Z',
  },
  {
    id: 'vouch-3',
    targetPhone: '+919911002233',
    targetName: 'Kabir Malhotra',
    vouchedBy: '+919877665544',
    dealType: 'Movie Tickets',
    dealSource: 'WhatsApp Group',
    paymentMethod: 'UPI',
    whatsappGroup: 'Delhi NCR IMAX Deals',
    note: 'Fast QR transfer for IMAX seats. Trusted seller.',
    createdAt: '2026-12-25T13:10:00Z',
  },
  {
    id: 'vouch-4',
    targetPhone: '+919833112244',
    targetName: 'Dev Kapoor',
    vouchedBy: '+919876543210',
    dealType: 'Concert Tickets',
    dealSource: 'WhatsApp Group',
    paymentMethod: 'UPI',
    whatsappGroup: 'Bangalore Live Events',
    note: 'Instant QR pass transfer, super smooth.',
    createdAt: '2026-12-26T10:20:00Z',
  },
  {
    id: 'vouch-5',
    targetPhone: '+919819223344',
    targetName: 'Ananya Iyer',
    vouchedBy: '+919820112233',
    dealType: 'Concert Tickets',
    dealSource: 'WhatsApp Group',
    paymentMethod: 'UPI',
    whatsappGroup: 'Mumbai Concert Passes',
    note: 'Transferred 2 VIP passes immediately after UPI.',
    createdAt: '2026-12-21T15:10:00Z',
  },
  {
    id: 'vouch-6',
    targetPhone: '+919845001122',
    targetName: 'Siddharth Rao',
    vouchedBy: '+919833112244',
    dealType: 'Cricket Tickets',
    dealSource: 'WhatsApp Group',
    paymentMethod: 'Cash',
    whatsappGroup: 'Chinnaswamy Match Deals',
    note: 'Met at stadium gate for physical tickets. Genuine.',
    createdAt: '2026-12-22T18:45:00Z',
  },
  {
    id: 'vouch-7',
    targetPhone: '+919867334455',
    targetName: 'Meera Deshmukh',
    vouchedBy: '+919819223344',
    dealType: 'Movie Tickets',
    dealSource: 'WhatsApp Group',
    paymentMethod: 'UPI',
    whatsappGroup: 'Pune Movie Buffs',
    note: 'Booked 4 IMAX tickets with card discount, fast QR.',
    createdAt: '2026-12-23T12:30:00Z',
  },
  {
    id: 'vouch-8',
    targetPhone: '+919810998877',
    targetName: 'Arjun Khanna',
    vouchedBy: '+919911002233',
    dealType: 'Cricket Tickets',
    dealSource: 'Telegram',
    paymentMethod: 'UPI',
    whatsappGroup: 'Delhi Cricket Exchange',
    note: 'Legit Kotla match passes, smooth handover.',
    createdAt: '2026-12-24T11:00:00Z',
  },
  {
    id: 'vouch-9',
    targetPhone: '+919871223399',
    targetName: 'Neha Kulkarni',
    vouchedBy: '+919867334455',
    dealType: 'Other Offers and Deals',
    dealSource: 'WhatsApp Group',
    paymentMethod: 'UPI',
    whatsappGroup: 'Verified Deals India',
    note: 'Great deal on festival vouchers, instant code.',
    createdAt: '2026-12-25T16:20:00Z',
  },
  {
    id: 'vouch-10',
    targetPhone: '+919890112255',
    targetName: 'Rohan Joshi',
    vouchedBy: '+919845001122',
    dealType: 'Concert Tickets',
    dealSource: 'WhatsApp Group',
    paymentMethod: 'Bank Transfer',
    whatsappGroup: 'Sunburn & Live Passes',
    note: 'Verified wrist bands handed over in person.',
    createdAt: '2026-12-26T14:00:00Z',
  },
  {
    id: 'vouch-11',
    targetPhone: '+919823445566',
    targetName: 'Ishaan Chatterjee',
    vouchedBy: '+919810998877',
    dealType: 'Cricket Tickets',
    dealSource: 'WhatsApp Group',
    paymentMethod: 'UPI',
    whatsappGroup: 'Eden Gardens Tickets',
    note: 'Smooth deal for ODI tickets.',
    createdAt: '2026-12-27T09:30:00Z',
  },
  {
    id: 'vouch-12',
    targetPhone: '+919818776655',
    targetName: 'Aarav Mehta',
    vouchedBy: '+919871223399',
    dealType: 'Movie Tickets',
    dealSource: 'Instagram',
    paymentMethod: 'UPI',
    whatsappGroup: 'Mumbai IMAX Deals',
    note: 'Quick ticket booking, zero hassle.',
    createdAt: '2026-12-27T19:15:00Z',
  },
  {
    id: 'vouch-13',
    targetPhone: '+919826554433',
    targetName: 'Tanvi Agarwal',
    vouchedBy: '+919890112255',
    dealType: 'Other Offers and Deals',
    dealSource: 'WhatsApp Group',
    paymentMethod: 'UPI',
    whatsappGroup: 'Verified Deals India',
    note: 'Reliable and polite, completed deal in 5 mins.',
    createdAt: '2026-12-28T11:40:00Z',
  },
  {
    id: 'vouch-14',
    targetPhone: '+919879887766',
    targetName: 'Karan Bansal',
    vouchedBy: '+919823445566',
    dealType: 'Concert Tickets',
    dealSource: 'Direct / Referral',
    paymentMethod: 'UPI',
    whatsappGroup: 'NCR Events & Passes',
    note: 'Trusted seller, delivered passes before showtime.',
    createdAt: '2026-12-28T15:05:00Z',
  },
  {
    id: 'vouch-15',
    targetPhone: '+919876543210',
    targetName: 'Rohan Verma',
    vouchedBy: '+919820112233',
    dealType: 'Concert Tickets',
    dealSource: 'WhatsApp Group',
    paymentMethod: 'UPI',
    whatsappGroup: 'Mumbai Concert Passes',
    note: 'Smooth past deal with Rohan, fast payment.',
    createdAt: '2026-12-27T10:00:00Z',
  },
  {
    id: 'vouch-16',
    targetPhone: '+919876543210',
    targetName: 'Rohan Verma',
    vouchedBy: '+919833112244',
    dealType: 'Cricket Tickets',
    dealSource: 'WhatsApp Group',
    paymentMethod: 'UPI',
    whatsappGroup: 'Chinnaswamy Match Deals',
    note: 'Trusted buyer/seller, dealt before.',
    createdAt: '2026-12-27T14:20:00Z',
  },
  {
    id: 'vouch-17',
    targetPhone: '+919876543210',
    targetName: 'Rohan Verma',
    vouchedBy: '+919911002233',
    dealType: 'Movie Tickets',
    dealSource: 'WhatsApp Group',
    paymentMethod: 'UPI',
    whatsappGroup: 'Delhi NCR IMAX Deals',
    note: 'Reliable deal partner.',
    createdAt: '2026-12-28T09:10:00Z',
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
  } else {
    const users = readJson(STORAGE_KEYS.USERS, DEFAULT_USERS);
    if (!users.some((u) => normalizePhone(u.phone) === ADMIN_PHONE)) {
      writeJson(STORAGE_KEYS.USERS, [DEFAULT_USERS[0], ...users]);
    }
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
  if (!localStorage.getItem(STORAGE_KEYS.ADMIN_COMMENTS)) {
    writeJson(STORAGE_KEYS.ADMIN_COMMENTS, []);
  }
}

export function resetDemoData() {
  writeJson(STORAGE_KEYS.USERS, DEFAULT_USERS);
  writeJson(STORAGE_KEYS.SCAMMERS, DEFAULT_SCAMMERS);
  writeJson(STORAGE_KEYS.VOUCHES, DEFAULT_VOUCHES);
  writeJson(STORAGE_KEYS.ANNOUNCEMENTS, DEFAULT_ANNOUNCEMENTS);
  writeJson(STORAGE_KEYS.ADMIN_COMMENTS, []);
}

export function isAdminUser(user) {
  return Boolean(user && (user.role === 'admin' || normalizePhone(user.phone) === ADMIN_PHONE));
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
    const session = {
      phone: existing.phone,
      name: existing.name || existing.phone,
      role: existing.role || (normalizePhone(existing.phone) === ADMIN_PHONE ? 'admin' : 'user'),
    };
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
  const cleanName = name.trim();
  if (!cleanName || cleanName.length < 2) {
    return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
  }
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
    name: cleanName,
    role: 'user',
    createdAt: new Date().toISOString(),
  };
  writeJson(STORAGE_KEYS.USERS, [...users, newUser]);

  const session = { phone: newUser.phone, name: newUser.name, role: 'user' };
  writeJson(STORAGE_KEYS.SESSION, session);
  return { ok: true, user: session, isNew: true };
}

export function updateUserProfile({ phone, name, currentPassword, newPassword }) {
  ensureSeedData();
  const norm = normalizePhone(phone);
  const users = readJson(STORAGE_KEYS.USERS, DEFAULT_USERS);
  const idx = users.findIndex((u) => normalizePhone(u.phone) === norm);
  if (idx < 0) return { ok: false, error: 'Account not found.' };

  const user = users[idx];
  let nextPassword = user.password;
  if (newPassword) {
    if (currentPassword !== user.password) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    if (newPassword.length < 4) {
      return { ok: false, error: 'New password must be at least 4 characters.' };
    }
    nextPassword = newPassword;
  }

  const cleanName = name?.trim();
  if (!cleanName || cleanName.length < 2) {
    return { ok: false, error: 'Full name is required (at least 2 characters).' };
  }
  const nextName = cleanName;
  const updatedUsers = users.map((u, i) =>
    i === idx ? { ...u, name: nextName, password: nextPassword } : u
  );
  writeJson(STORAGE_KEYS.USERS, updatedUsers);

  const session = {
    phone: user.phone,
    name: nextName,
    role: user.role || (norm === ADMIN_PHONE ? 'admin' : 'user'),
  };
  writeJson(STORAGE_KEYS.SESSION, session);
  return { ok: true, user: session };
}

export function getScammers() {
  ensureSeedData();
  return readJson(STORAGE_KEYS.SCAMMERS, DEFAULT_SCAMMERS);
}

export function getVouches() {
  ensureSeedData();
  return readJson(STORAGE_KEYS.VOUCHES, DEFAULT_VOUCHES);
}

export function getAdminComments() {
  ensureSeedData();
  return readJson(STORAGE_KEYS.ADMIN_COMMENTS, []);
}

export function lookupNumber(rawQuery) {
  const parsed = parseIdentifier(rawQuery);
  if (parsed.kind === 'empty') return null;

  const scammers = getScammers();
  const vouches = getVouches();
  const comments = getAdminComments();

  let scammerRecord = null;
  let matchedVouches = [];
  let matchedComments = [];

  if (parsed.kind === 'phone') {
    const phone = parsed.value;
    scammerRecord = scammers.find((s) => normalizePhone(s.phone) === phone) || null;
    matchedVouches = vouches.filter((v) => normalizePhone(v.targetPhone) === phone);
    matchedComments = comments.filter((c) => normalizePhone(c.phone) === phone);

    const knownName =
      scammerRecord?.name || matchedVouches.find((v) => v.targetName)?.targetName || '';

    return {
      phone,
      name: knownName,
      isPhone: true,
      displayTitle: knownName ? `${knownName} (${phone})` : phone,
      isScammer: Boolean(scammerRecord),
      scammerRecord,
      vouches: matchedVouches,
      vouchCount: matchedVouches.length,
      adminComments: matchedComments,
    };
  }

  // Name search (case-insensitive exact or partial match)
  const q = parsed.key;
  scammerRecord =
    scammers.find((s) => (s.name || '').toLowerCase() === q) ||
    scammers.find((s) => (s.name || '').toLowerCase().includes(q)) ||
    null;

  matchedVouches = vouches.filter(
    (v) =>
      (v.targetName || '').toLowerCase() === q ||
      (v.targetName || '').toLowerCase().includes(q) ||
      (scammerRecord?.phone && normalizePhone(v.targetPhone) === normalizePhone(scammerRecord.phone))
  );

  const resolvedPhone =
    scammerRecord?.phone || matchedVouches.find((v) => v.targetPhone)?.targetPhone || '';
  const resolvedName =
    scammerRecord?.name || matchedVouches.find((v) => v.targetName)?.targetName || parsed.value;

  matchedComments = comments.filter((c) => {
    const cLower = (c.phone || '').toLowerCase();
    return (
      cLower === q ||
      cLower.includes(q) ||
      (resolvedPhone && normalizePhone(c.phone) === normalizePhone(resolvedPhone))
    );
  });

  return {
    phone: resolvedPhone || resolvedName,
    name: resolvedName,
    isPhone: Boolean(resolvedPhone),
    displayTitle: resolvedPhone ? `${resolvedName} (${resolvedPhone})` : resolvedName,
    isScammer: Boolean(scammerRecord),
    scammerRecord,
    vouches: matchedVouches,
    vouchCount: matchedVouches.length,
    adminComments: matchedComments,
  };
}

export function searchSuggestions(rawQuery) {
  const q = String(rawQuery || '').trim().toLowerCase();
  if (!q) return [];

  ensureSeedData();
  const scammers = getScammers();
  const vouches = getVouches();
  const users = getAllUsers();

  const map = new Map();

  const upsert = ({ phone, name, status, count }) => {
    const normPhone = normalizePhone(phone);
    const key = normPhone || (name || '').toLowerCase();
    if (!key) return;
    if (!map.has(key)) {
      map.set(key, {
        key,
        name: name || '',
        phone: normPhone || '',
        status: status || 'member',
        count: count || 0,
      });
    } else {
      const existing = map.get(key);
      if (!existing.name && name) existing.name = name;
      if (!existing.phone && normPhone) existing.phone = normPhone;
      if (status === 'scammer') {
        existing.status = 'scammer';
        existing.count = count || existing.count;
      } else if (status === 'vouched' && existing.status !== 'scammer') {
        existing.status = 'vouched';
        existing.count = (existing.count || 0) + (count || 0);
      }
    }
  };

  for (const s of scammers) {
    upsert({ phone: s.phone, name: s.name, status: 'scammer', count: s.reports.length });
  }
  for (const v of vouches) {
    upsert({ phone: v.targetPhone, name: v.targetName, status: 'vouched', count: 1 });
  }
  for (const u of users) {
    upsert({ phone: u.phone, name: u.name, status: 'member', count: 0 });
  }

  return Array.from(map.values())
    .filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q)
    )
    .slice(0, 6);
}

export function addScammerReport({ rawPhone, targetName, reportedBy, category, note }) {
  ensureSeedData();
  const parsed = parseIdentifier(rawPhone);
  if (parsed.kind === 'empty') {
    return { ok: false, error: 'Please enter a valid phone number or name.' };
  }
  if (parsed.kind === 'name' && parsed.value.length < 2) {
    return { ok: false, error: 'Please enter a valid name (at least 2 characters).' };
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

  const existingIdx = scammers.findIndex((s) =>
    parsed.kind === 'phone'
      ? normalizePhone(s.phone) === parsed.value
      : (s.name || '').toLowerCase() === parsed.key || (s.phone || '').toLowerCase() === parsed.key
  );

  let updated;
  if (existingIdx >= 0) {
    updated = scammers.map((item, idx) =>
      idx === existingIdx
        ? {
            ...item,
            name: item.name || targetName?.trim() || (parsed.kind === 'name' ? parsed.value : ''),
            reports: [report, ...item.reports],
          }
        : item
    );
  } else {
    updated = [
      {
        id: `scam-${Date.now()}`,
        phone: parsed.kind === 'phone' ? parsed.value : '',
        name: targetName?.trim() || (parsed.kind === 'name' ? parsed.value : ''),
        reports: [report],
      },
      ...scammers,
    ];
  }

  writeJson(STORAGE_KEYS.SCAMMERS, updated);
  return { ok: true, phone: parsed.value };
}

export function addVouch({
  rawTargetPhone,
  targetName,
  vouchedBy,
  dealType,
  dealSource,
  paymentMethod,
  whatsappGroup,
  note,
}) {
  ensureSeedData();
  const parsed = parseIdentifier(rawTargetPhone);
  const voucherPhone = normalizePhone(vouchedBy);

  if (parsed.kind === 'empty') {
    return { ok: false, error: 'Please enter a valid phone number or name to vouch for.' };
  }
  if (parsed.kind === 'name' && parsed.value.length < 2) {
    return { ok: false, error: 'Please enter a valid name (at least 2 characters).' };
  }
  if (parsed.kind === 'phone' && parsed.value === voucherPhone) {
    return { ok: false, error: 'You cannot vouch for your own phone number.' };
  }

  const vouches = getVouches();
  const alreadyVouched = vouches.some((v) => {
    const sameVoucher = normalizePhone(v.vouchedBy) === voucherPhone;
    if (!sameVoucher) return false;
    return parsed.kind === 'phone'
      ? normalizePhone(v.targetPhone) === parsed.value
      : (v.targetName || '').toLowerCase() === parsed.key ||
          (v.targetPhone || '').toLowerCase() === parsed.key;
  });

  if (alreadyVouched) {
    return { ok: false, error: 'You have already vouched for this person.' };
  }

  const newVouch = {
    id: `vouch-${Date.now()}`,
    targetPhone: parsed.kind === 'phone' ? parsed.value : '',
    targetName: targetName?.trim() || (parsed.kind === 'name' ? parsed.value : ''),
    vouchedBy: voucherPhone,
    dealType: dealType || 'Concert Tickets',
    dealSource: dealSource || 'WhatsApp Group',
    paymentMethod: paymentMethod || 'UPI',
    whatsappGroup: whatsappGroup?.trim() || '',
    note: note?.trim() || 'Deal completed smoothly. Vouched!',
    createdAt: new Date().toISOString(),
  };

  writeJson(STORAGE_KEYS.VOUCHES, [newVouch, ...vouches]);
  return { ok: true, vouch: newVouch, target: parsed.value };
}

export function addSelfVouch({
  currentUser,
  rawPartner,
  dealType,
  dealSource,
  paymentMethod,
  whatsappGroup,
  note,
}) {
  ensureSeedData();
  const parsed = parseIdentifier(rawPartner);
  const myPhone = normalizePhone(currentUser?.phone);

  if (parsed.kind === 'empty') {
    return { ok: false, error: 'Enter the phone number or name of the person you dealt with.' };
  }
  if (parsed.kind === 'name' && parsed.value.length < 2) {
    return { ok: false, error: 'Please enter a valid name (at least 2 characters).' };
  }
  if (parsed.kind === 'phone' && parsed.value === myPhone) {
    return { ok: false, error: 'Enter the other person’s phone number from your past deal.' };
  }

  const vouches = getVouches();
  const duplicate = vouches.some(
    (v) =>
      normalizePhone(v.targetPhone) === myPhone &&
      (parsed.kind === 'phone'
        ? normalizePhone(v.vouchedBy) === parsed.value
        : (v.vouchedBy || '').toLowerCase() === parsed.key)
  );
  if (duplicate) {
    return { ok: false, error: 'This past deal partner is already listed in your vouches.' };
  }

  const newVouch = {
    id: `vouch-${Date.now()}`,
    targetPhone: myPhone,
    targetName: currentUser?.name && currentUser.name !== myPhone ? currentUser.name : '',
    vouchedBy: parsed.value,
    dealType: dealType || 'Concert Tickets',
    dealSource: dealSource || 'WhatsApp Group',
    paymentMethod: paymentMethod || 'UPI',
    whatsappGroup: whatsappGroup?.trim() || '',
    note: note?.trim() || 'Past deal completed smoothly.',
    createdAt: new Date().toISOString(),
  };

  writeJson(STORAGE_KEYS.VOUCHES, [newVouch, ...vouches]);
  return { ok: true, vouch: newVouch, target: myPhone };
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

export function deleteAnnouncement(id) {
  const items = getAnnouncements().filter((i) => i.id !== id);
  writeJson(STORAGE_KEYS.ANNOUNCEMENTS, items);
}

export function removeScammerNumber(target) {
  const parsed = parseIdentifier(target);
  const updated = getScammers().filter((s) =>
    parsed.kind === 'phone'
      ? normalizePhone(s.phone) !== parsed.value
      : (s.name || '').toLowerCase() !== parsed.key
  );
  writeJson(STORAGE_KEYS.SCAMMERS, updated);
}

export function removeScamReport(target, reportId) {
  const parsed = parseIdentifier(target);
  const updated = getScammers()
    .map((s) => {
      const matches =
        parsed.kind === 'phone'
          ? normalizePhone(s.phone) === parsed.value
          : (s.name || '').toLowerCase() === parsed.key;
      if (!matches) return s;
      return { ...s, reports: s.reports.filter((r) => r.id !== reportId) };
    })
    .filter((s) => s.reports.length > 0);
  writeJson(STORAGE_KEYS.SCAMMERS, updated);
}

export function removeVouch(vouchId) {
  const updated = getVouches().filter((v) => v.id !== vouchId);
  writeJson(STORAGE_KEYS.VOUCHES, updated);
}

export function addAdminComment({ rawPhone, comment, author }) {
  ensureSeedData();
  const parsed = parseIdentifier(rawPhone);
  if (parsed.kind === 'empty') {
    return { ok: false, error: 'Please enter a valid phone number or name.' };
  }
  if (!comment || !comment.trim()) {
    return { ok: false, error: 'Please enter a comment.' };
  }
  const comments = getAdminComments();
  const entry = {
    id: `acom-${Date.now()}`,
    phone: parsed.value,
    comment: comment.trim(),
    author: author || 'Admin',
    createdAt: new Date().toISOString(),
  };
  writeJson(STORAGE_KEYS.ADMIN_COMMENTS, [entry, ...comments]);
  return { ok: true, entry };
}

export function deleteAdminComment(commentId) {
  const updated = getAdminComments().filter((c) => c.id !== commentId);
  writeJson(STORAGE_KEYS.ADMIN_COMMENTS, updated);
}

export function getAllUsers() {
  ensureSeedData();
  return readJson(STORAGE_KEYS.USERS, DEFAULT_USERS);
}

export function getMutualVouches(personA, personB) {
  const keyA = parseIdentifier(personA).key;
  const keyB = parseIdentifier(personB).key;
  if (!keyA || !keyB || keyA === keyB) return [];

  const vouches = getVouches();
  const users = getAllUsers();
  const scammers = getScammers();

  const nameByKey = new Map();
  for (const u of users) {
    if (u.phone && u.name) nameByKey.set(normalizePhone(u.phone).toLowerCase(), u.name);
  }
  for (const s of scammers) {
    if (s.phone && s.name) nameByKey.set(normalizePhone(s.phone).toLowerCase(), s.name);
  }
  for (const v of vouches) {
    if (v.targetPhone && v.targetName) {
      nameByKey.set(normalizePhone(v.targetPhone).toLowerCase(), v.targetName);
    }
  }

  // Build set of people who have a vouch/deal connection with a given person
  const connectionsFor = (targetKey) => {
    const set = new Set();
    for (const v of vouches) {
      const tPhone = normalizePhone(v.targetPhone).toLowerCase();
      const tName = (v.targetName || '').toLowerCase();
      const by = parseIdentifier(v.vouchedBy).key;
      if (!by) continue;
      if (tPhone === targetKey || tName === targetKey) {
        set.add(by);
      } else if (by === targetKey) {
        if (tPhone) set.add(tPhone);
        else if (tName) set.add(tName);
      }
    }
    return set;
  };

  const connA = connectionsFor(keyA);
  const connB = connectionsFor(keyB);

  const mutual = [];
  for (const m of connA) {
    if (connB.has(m) && m !== keyA && m !== keyB) {
      mutual.push({
        key: m,
        phone: m.startsWith('+') || /^\d+$/.test(m) ? m : '',
        name: nameByKey.get(m) || '',
      });
    }
  }
  return mutual;
}

export function removeUser(phone) {
  const norm = normalizePhone(phone);
  if (norm === ADMIN_PHONE) return;
  const updated = getAllUsers().filter((u) => normalizePhone(u.phone) !== norm);
  writeJson(STORAGE_KEYS.USERS, updated);
}
