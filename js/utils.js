const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch]);
}

export function formatCurrency(amount) {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `$${safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatWholeCurrency(amount) {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `$${safe.toLocaleString('en-US')}`;
}

export function formatOrderItemsInline(items, includeSingleQty = false) {
  return items
    .map((item) => {
      if (includeSingleQty || item.quantity > 1) {
        return `${item.quantity} × ${item.name}`;
      }
      return item.name;
    })
    .join(', ');
}

export function formatCurrentTimeLabel(date = new Date()) {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatShortDateLabel(date = new Date()) {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatEtaLabel(date = new Date(), minutesAhead = 30) {
  const eta = new Date(date.getTime() + minutesAhead * 60000);
  return formatCurrentTimeLabel(eta);
}

export function formatFullDateTimeLabel(date = new Date()) {
  const monthDay = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  return `${monthDay}, ${formatCurrentTimeLabel(date)}`;
}

export function isSafeImageUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  if (trimmed.startsWith('./') || trimmed.startsWith('../')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function roundMoney(val) {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

export function calculateTotals(items, settings, promoApplied) {
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = roundMoney(items.reduce((sum, i) => sum + i.price * i.quantity, 0));
  const discount = promoApplied
    ? roundMoney(subtotal * (settings.promoDiscountPercent / 100))
    : 0;
  const deliveryFee = itemCount > 0 ? roundMoney(settings.deliveryFee) : 0;
  const tax = itemCount > 0 ? roundMoney(subtotal * (settings.taxRatePercent / 100)) : 0;
  const total = roundMoney(Math.max(0, subtotal - discount + deliveryFee + tax));
  return { itemCount, subtotal, discount, deliveryFee, tax, total };
}

export function shortenAddress(street) {
  const trimmed = String(street || '').trim();
  if (trimmed.length <= 30) return trimmed;
  return `${trimmed.slice(0, 29).trimEnd()}…`;
}

export function getInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function roundedTopRectPath(y, height, width = 44, radius = 10) {
  const safeH = Math.max(radius, height);
  const safeY = Math.min(180 - safeH, y);
  const r = Math.min(radius, safeH / 2, width / 2);
  return `M 0 ${safeY + r} Q 0 ${safeY} ${r} ${safeY} L ${width - r} ${safeY} Q ${width} ${safeY} ${width} ${safeY + r} L ${width} 180 L 0 180 Z`;
}
