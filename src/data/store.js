import { DEFAULT_SCAMMERS } from './scammersSeed';

const STORAGE_KEYS = {
  USERS: 'trustcheck_users_v8',
  SESSION: 'trustcheck_session_persistent',
  SCAMMERS: 'trustcheck_scammers_v6',
  VOUCHES: 'trustcheck_vouches_v6',
  ANNOUNCEMENTS: 'trustcheck_announcements_v6',
  ADMIN_COMMENTS: 'trustcheck_admin_comments_v6',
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

export function formatPersonLabel(phoneOrName, explicitName = '') {
  const raw = String(phoneOrName || '').trim();
  if (!raw) return explicitName || '';
  const parsed = parseIdentifier(raw);
  if (parsed.kind !== 'phone') return raw;

  const norm = parsed.value;
  if (explicitName && explicitName.trim()) {
    return `${explicitName.trim()} (${norm})`;
  }

  const users = readJson(STORAGE_KEYS.USERS, DEFAULT_USERS);
  const u = users.find((x) => normalizePhone(x.phone) === norm);
  if (u?.name) return `${u.name} (${norm})`;

  const vouches = readJson(STORAGE_KEYS.VOUCHES, DEFAULT_VOUCHES);
  const v = vouches.find((x) => normalizePhone(x.targetPhone) === norm && x.targetName);
  if (v?.targetName) return `${v.targetName} (${norm})`;

  const vBy = vouches.find((x) => normalizePhone(x.vouchedBy) === norm && x.vouchedByName);
  if (vBy?.vouchedByName) return `${vBy.vouchedByName} (${norm})`;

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

function hashPassword(password, salt) {
  const input = `${salt}:${password}:trustcheck_kdf_v1`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193);
    h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

function computeAdminToken(phone) {
  return hashPassword(normalizePhone(phone), 'admin_session_seal');
}

const DEFAULT_USERS = [
  {
    phone: '+919800000000',
    passwordHash: hashPassword('admin1234', '+919800000000'),
    name: 'Admin',
    role: 'admin',
    createdAt: '2026-12-01T09:00:00Z',
  },
  {
    phone: '+919876543210',
    passwordHash: hashPassword('password123', '+919876543210'),
    name: 'Rohan Verma',
    role: 'user',
    createdAt: '2026-12-01T10:00:00Z',
  },
];

const DEFAULT_VOUCHES = [];

const DEFAULT_ANNOUNCEMENTS = [];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback) && !Array.isArray(parsed)) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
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
  if (!user) return false;
  const norm = normalizePhone(user.phone);
  return (
    user.role === 'admin' &&
    norm === ADMIN_PHONE &&
    user.adminToken === computeAdminToken(norm)
  );
}

export function getSession() {
  const session = readJson(STORAGE_KEYS.SESSION, null);
  if (!session || typeof session !== 'object' || !session.phone) return null;
  return session;
}

export function clearSession() {
  try {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  } catch {
    // ignore storage errors
  }
}

export function loginWithPhone(rawPhone, password) {
  ensureSeedData();
  const phone = normalizePhone(rawPhone);
  if (!phone || phone.replace(/\D/g, '').length < 7 || phone.length > 20) {
    return { ok: false, error: 'Enter a valid phone number (at least 7 digits).' };
  }
  if (!password || password.length < 4 || password.length > 128) {
    return { ok: false, error: 'Password must be between 4 and 128 characters.' };
  }

  const users = readJson(STORAGE_KEYS.USERS, DEFAULT_USERS);
  const existing = users.find((u) => normalizePhone(u.phone) === phone);

  if (existing) {
    const expectedHash = existing.passwordHash || hashPassword(existing.password || '', phone);
    if (hashPassword(password, phone) !== expectedHash) {
      return { ok: false, error: 'Incorrect password for this phone number.' };
    }
    const isAdmin = existing.role === 'admin' && normalizePhone(existing.phone) === ADMIN_PHONE;
    const session = {
      phone: existing.phone,
      name: existing.name || existing.phone,
      role: isAdmin ? 'admin' : 'user',
      ...(isAdmin ? { adminToken: computeAdminToken(existing.phone) } : {}),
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
  const cleanName = name.trim().slice(0, 80);
  if (!cleanName || cleanName.length < 2) {
    return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
  }
  if (!phone || phone.replace(/\D/g, '').length < 7 || phone.length > 20) {
    return { ok: false, error: 'Enter a valid phone number (at least 7 digits).' };
  }
  if (!password || password.length < 4 || password.length > 128) {
    return { ok: false, error: 'Password must be between 4 and 128 characters.' };
  }

  const users = readJson(STORAGE_KEYS.USERS, DEFAULT_USERS);
  if (users.some((u) => normalizePhone(u.phone) === phone)) {
    return { ok: false, error: 'This phone number is already registered. Please sign in.' };
  }

  const newUser = {
    phone,
    passwordHash: hashPassword(password, phone),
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
  let nextHash = user.passwordHash || hashPassword(user.password || '', norm);
  if (newPassword) {
    if (hashPassword(currentPassword || '', norm) !== nextHash) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    if (newPassword.length < 4 || newPassword.length > 128) {
      return { ok: false, error: 'New password must be between 4 and 128 characters.' };
    }
    nextHash = hashPassword(newPassword, norm);
  }

  const cleanName = name?.trim().slice(0, 80);
  if (!cleanName || cleanName.length < 2) {
    return { ok: false, error: 'Full name is required (at least 2 characters).' };
  }
  const nextName = cleanName;
  const updatedUsers = users.map((u, i) =>
    i === idx ? { ...u, name: nextName, passwordHash: nextHash } : u
  );
  writeJson(STORAGE_KEYS.USERS, updatedUsers);

  const isAdmin = user.role === 'admin' && norm === ADMIN_PHONE;
  const session = {
    phone: user.phone,
    name: nextName,
    role: isAdmin ? 'admin' : 'user',
    ...(isAdmin ? { adminToken: computeAdminToken(user.phone) } : {}),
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

export function parseVouchListText(rawText) {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const entries = [];
  for (const line of lines) {
    const phoneMatch = line.match(/(\+?\d[\d\s-]{6,}\d)/);
    let phone = '';
    let name = line;

    if (phoneMatch) {
      const candidate = normalizePhone(phoneMatch[1]);
      if (candidate.replace(/\D/g, '').length >= 7) {
        phone = candidate;
        name = line
          .replace(phoneMatch[0], ' ')
          .replace(/^[\s,|:\-–—]+|[\s,|:\-–—]+$/g, '')
          .replace(/\s{2,}/g, ' ')
          .trim();
      }
    }

    if (phone || name.length >= 2) {
      entries.push({ phone, name });
    }
  }
  return entries;
}

export function addBulkSelfVouches({
  currentUser,
  rawListText,
  dealType,
  dealSource,
  paymentMethod,
  whatsappGroup,
  note,
}) {
  ensureSeedData();
  const entries = parseVouchListText(rawListText);
  if (entries.length === 0) {
    return {
      ok: false,
      error: 'Enter at least one line with a name and/or phone number (e.g. Amit Patel +919810223344).',
    };
  }

  const myPhone = normalizePhone(currentUser?.phone);
  const vouches = getVouches();
  const created = [];
  let skipped = 0;

  for (let i = 0; i < entries.length; i++) {
    const { phone, name } = entries[i];
    if (phone && phone === myPhone) {
      skipped++;
      continue;
    }

    const voucherKey = phone || name;
    const duplicate = [...created, ...vouches].some((v) => {
      if (normalizePhone(v.targetPhone) !== myPhone) return false;
      if (phone) return normalizePhone(v.vouchedBy) === phone;
      return (v.vouchedBy || '').toLowerCase() === name.toLowerCase();
    });

    if (duplicate) {
      skipped++;
      continue;
    }

    created.push({
      id: `vouch-${Date.now()}-${i}`,
      targetPhone: myPhone,
      targetName: currentUser?.name && currentUser.name !== myPhone ? currentUser.name : '',
      vouchedBy: voucherKey,
      vouchedByName: name || '',
      dealType: dealType || 'Concert Tickets',
      dealSource: dealSource || 'WhatsApp Group',
      paymentMethod: paymentMethod || 'UPI',
      whatsappGroup: whatsappGroup?.trim() || '',
      note: note?.trim() || 'Past deal completed smoothly.',
      createdAt: new Date().toISOString(),
    });
  }

  if (created.length === 0) {
    return {
      ok: false,
      error: 'All entries in the list were duplicates or your own number.',
    };
  }

  writeJson(STORAGE_KEYS.VOUCHES, [...created, ...vouches]);
  return { ok: true, addedCount: created.length, skippedCount: skipped, target: myPhone };
}

export function getAnnouncements() {
  ensureSeedData();
  return readJson(STORAGE_KEYS.ANNOUNCEMENTS, DEFAULT_ANNOUNCEMENTS);
}

export function addAnnouncement({ type, title, body, ctaLabel, ctaUrl }) {
  if (!isAdminUser(getSession())) {
    return { ok: false, error: 'Unauthorized: admin access required.' };
  }
  ensureSeedData();
  if (!title?.trim() || !body?.trim()) {
    return { ok: false, error: 'Headline and message are required.' };
  }
  const items = getAnnouncements();
  const entry = {
    id: `promo-${Date.now()}`,
    type: type === 'ad' ? 'ad' : 'announcement',
    title: title.trim().slice(0, 120),
    body: body.trim().slice(0, 500),
    ctaLabel: ctaLabel?.trim().slice(0, 40) || '',
    ctaUrl: ctaUrl?.trim().slice(0, 300) || '',
    createdAt: new Date().toISOString(),
  };
  writeJson(STORAGE_KEYS.ANNOUNCEMENTS, [entry, ...items]);
  return { ok: true, item: entry };
}

export function deleteAnnouncement(id) {
  if (!isAdminUser(getSession())) return;
  const items = getAnnouncements().filter((i) => i.id !== id);
  writeJson(STORAGE_KEYS.ANNOUNCEMENTS, items);
}

export function removeScammerNumber(target) {
  if (!isAdminUser(getSession())) return;
  const parsed = parseIdentifier(target);
  const updated = getScammers().filter((s) =>
    parsed.kind === 'phone'
      ? normalizePhone(s.phone) !== parsed.value
      : (s.name || '').toLowerCase() !== parsed.key
  );
  writeJson(STORAGE_KEYS.SCAMMERS, updated);
}

export function removeScamReport(target, reportId) {
  if (!isAdminUser(getSession())) return;
  const parsed = parseIdentifier(target);
  const updated = getScammers()
    .map((s) => {
      const matches =
        parsed.kind === 'phone'
          ? normalizePhone(s.phone) === parsed.value
          : (s.name || '').toLowerCase() === parsed.key;
      if (!matches) return s;
      const reports = Array.isArray(s.reports) ? s.reports : [];
      return { ...s, reports: reports.filter((r) => r.id !== reportId) };
    })
    .filter((s) => Array.isArray(s.reports) && s.reports.length > 0);
  writeJson(STORAGE_KEYS.SCAMMERS, updated);
}

export function removeVouch(vouchId) {
  if (!isAdminUser(getSession())) return;
  const updated = getVouches().filter((v) => v.id !== vouchId);
  writeJson(STORAGE_KEYS.VOUCHES, updated);
}

export function addAdminComment({ rawPhone, comment, author }) {
  if (!isAdminUser(getSession())) {
    return { ok: false, error: 'Unauthorized: admin access required.' };
  }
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
    comment: comment.trim().slice(0, 500),
    author: author || 'Admin',
    createdAt: new Date().toISOString(),
  };
  writeJson(STORAGE_KEYS.ADMIN_COMMENTS, [entry, ...comments]);
  return { ok: true, entry };
}

export function deleteAdminComment(commentId) {
  if (!isAdminUser(getSession())) return;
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
  if (!isAdminUser(getSession())) return;
  const norm = normalizePhone(phone);
  if (norm === ADMIN_PHONE) return;
  const updated = getAllUsers().filter((u) => normalizePhone(u.phone) !== norm);
  writeJson(STORAGE_KEYS.USERS, updated);
}
