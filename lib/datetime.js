// Formatting helpers for booking date/time in notifications.

// Shown (in bold) under the fare in WhatsApp, email and the confirmation card.
export const FARE_EXCLUSIONS_NOTE = 'Toll tax, permit & parking are NOT included in this price';

// "21:30" -> "09:30 PM", "9:05" -> "09:05 AM". Anything else (already
// formatted, empty) is returned trimmed and upper-cased as-is.
export function formatTime12(time) {
  const t = String(time || '').trim();
  const m = t.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!m) return t.toUpperCase();
  const h = Number(m[1]);
  if (h > 23) return t;
  const ampm = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 || 12;
  return `${String(h12).padStart(2, '0')}:${m[2]} ${ampm}`;
}

// "2026-12-18" -> "Fri, 18 Dec 2026". Other values are returned as-is.
export function formatDateNice(date) {
  const d = String(date || '').trim();
  const m = d.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return d;
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return dt.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
