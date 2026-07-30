export function cn(...args) {
  return args.filter(Boolean).flat(Infinity).join(' ');
}

export function deviceFingerprint() {
  const n = navigator;
  const raw = [n.userAgent, n.language, n.platform, screen.width + 'x' + screen.height, new Date().getTimezoneOffset(), n.hardwareConcurrency || 0, (n.deviceMemory || 0)].join('|');
  let h = 0;
  for (let i = 0; i < raw.length; i++) h = (h * 31 + raw.charCodeAt(i)) >>> 0;
  return 'DF-' + h.toString(16).toUpperCase().padStart(8, '0');
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('en', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
export function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' });
}
export function timeAgo(iso) {
  if (!iso) return '';
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return s + 's ago';
  if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  return Math.floor(s / 86400) + 'd ago';
}

const AVATAR_COLORS = ['indigo', 'violet', 'cyan', 'emerald', 'amber', 'rose', 'sky', 'fuchsia'];
export function avatarColor(name) {
  if (!name) return 'indigo';
  let h = 0; for (let i = 0; i < name.length; i++) h = (h + name.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

export function initials(name) {
  if (!name) return '?';
  return name.split(/\s+/).slice(0, 2).map(s => s[0]).join('').toUpperCase();
}

export const STATUS_STYLES = {
  present: 'emerald', late: 'amber', absent: 'rose', flagged: 'rose', pending: 'amber',
  approved: 'emerald', rejected: 'rose', active: 'emerald', scheduled: 'sky',
  completed: 'slate', suspended: 'rose', trial: 'violet', lost: 'rose', locked: 'rose',
  expired: 'slate', rotated: 'amber', read: 'slate', unread: 'indigo',
};
export function statusColor(s) { return STATUS_STYLES[s] || 'slate'; }

export const ROLE_LABELS = {
  admin: 'Administrator', faculty: 'Faculty / Manager', student: 'Student / Employee', superadmin: 'Super Admin',
};
export const ROLE_ICONS = { admin: 'ShieldCheck', faculty: 'GraduationCap', student: 'User', superadmin: 'Crown' };

export const METHOD_LABELS = { qr: 'Dynamic QR', face: 'AI Face', nfc: 'NFC Card', proximity: 'WiFi/BLE + GPS', manual: 'Manual' };
export const METHOD_COLORS = { qr: 'indigo', face: 'violet', nfc: 'cyan', proximity: 'emerald', manual: 'slate' };

export function pct(value, total) { return total ? Math.round((value / total) * 100) : 0; }
