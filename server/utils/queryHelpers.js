function toList(value) {
  if (Array.isArray(value)) {
    return value.flatMap(toList);
  }

  if (typeof value !== 'string') {
    return [];
  }

  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function escapeForRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function roundToCents(amount) {
  return Math.round(amount * 100) / 100;
}

function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

module.exports = { toList, escapeForRegex, roundToCents, startOfToday };
