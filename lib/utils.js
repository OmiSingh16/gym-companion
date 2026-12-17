// ---------- Date helpers ----------

export function formatLongDate(date = new Date()) {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function formatShortDate(date = new Date()) {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function toISODate(date = new Date()) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function relativeTime(isoDate) {
  const then = new Date(isoDate).getTime();
  const now = Date.now();
  const diff = Math.round((now - then) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return formatShortDate(isoDate);
}

export function greetingForNow() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

// ---------- Numbers ----------

export function formatNumber(n, { decimals = 0 } = {}) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return '—';
  return Number(n).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function kcalFromMacros({ protein = 0, carbs = 0, fat = 0 }) {
  return Math.round(protein * 4 + carbs * 4 + fat * 9);
}

// ---------- Units ----------

export function kgToLb(kg) {
  return Math.round(kg * 2.20462 * 10) / 10;
}
export function lbToKg(lb) {
  return Math.round((lb / 2.20462) * 10) / 10;
}
export function displayWeight(kg, units = 'metric') {
  if (kg === null || kg === undefined) return '—';
  if (units === 'imperial') return { value: kgToLb(kg), unit: 'lb' };
  return { value: Number(kg), unit: 'kg' };
}

// ---------- URL helpers ----------

export function detectPlatform(url = '') {
  const u = String(url).toLowerCase();
  if (u.includes('instagram.com')) return 'instagram';
  if (u.includes('youtube.com') || u.includes('youtu.be')) return 'youtube';
  return 'other';
}

export function isValidUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function hostFromUrl(url) {
  try {
    return new URL(url).host.replace(/^www\./, '');
  } catch {
    return '';
  }
}

// ---------- Misc ----------

export function cn(...parts) {
  return parts.filter(Boolean).join(' ');
}

export function clamp(n, min, max) {
  return Math.min(Math.max(n, min), max);
}