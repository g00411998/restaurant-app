const euroFormatter = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });
const DAY_IN_MS = 24 * 60 * 60 * 1000;

export function formatPrice(amount) {
  return euroFormatter.format(Number(amount) || 0);
}

export function formatOrderCode(orderId = '') {
  return `#${orderId.slice(-4).toUpperCase()}`;
}

export function formatClockTime(dateValue) {
  return new Date(dateValue).toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' });
}

export function describeDay(dateValue, now = Date.now()) {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const day = new Date(dateValue);
  day.setHours(0, 0, 0, 0);

  const daysAway = Math.round((day.getTime() - today.getTime()) / DAY_IN_MS);

  if (daysAway === 0) {
    return 'Today';
  }

  if (daysAway === 1) {
    return 'Tomorrow';
  }

  return day.toLocaleDateString('en-IE', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function formatCollectionTime(dateValue, now = Date.now()) {
  return `${describeDay(dateValue, now)} at ${formatClockTime(dateValue)}`;
}

export function minutesUntil(dateValue, now) {
  return Math.round((new Date(dateValue).getTime() - now) / 60000);
}

export function describeDueTime(minutesLeft) {
  if (minutesLeft >= 120) {
    return `due in ${Math.floor(minutesLeft / 60)} hrs`;
  }

  if (minutesLeft > 1) {
    return `due in ${minutesLeft} mins`;
  }

  if (minutesLeft >= -1) {
    return 'due now';
  }

  return `${-minutesLeft} mins late`;
}

export function pluralise(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}
