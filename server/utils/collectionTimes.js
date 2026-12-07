const OPENS_AT_MINUTES = 16 * 60 + 30;
const LAST_COLLECTION_MINUTES = 21 * 60 + 45;
const SLOT_LENGTH_MINUTES = 15;
const COOKING_TIME_MINUTES = 20;
const LATE_ORDER_GRACE_MINUTES = 10;
const MINUTE_IN_MS = 60 * 1000;

function startOfDay(date, daysToAdd = 0) {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  day.setDate(day.getDate() + daysToAdd);
  return day;
}

function minuteOfDay(date) {
  return date.getHours() * 60 + date.getMinutes();
}

function listCollectionSlots(now = new Date()) {
  const earliestCollection = now.getTime() + COOKING_TIME_MINUTES * MINUTE_IN_MS;
  const slots = [];

  for (const daysAhead of [0, 1]) {
    for (let minute = OPENS_AT_MINUTES; minute <= LAST_COLLECTION_MINUTES; minute += SLOT_LENGTH_MINUTES) {
      const slot = startOfDay(now, daysAhead);
      slot.setMinutes(minute);

      if (slot.getTime() >= earliestCollection) {
        slots.push(slot);
      }
    }
  }

  return slots;
}

function describeCollectionTimeProblem(requestedTime, now = new Date()) {
  const collectAt = new Date(requestedTime ?? '');

  if (!requestedTime || Number.isNaN(collectAt.getTime())) {
    return 'Pick a collection time';
  }

  const collectionMinute = minuteOfDay(collectAt);
  if (collectionMinute < OPENS_AT_MINUTES || collectionMinute > LAST_COLLECTION_MINUTES) {
    return 'Collection times run from 4:30pm to 9:45pm';
  }

  if (collectAt.getTime() < now.getTime() + LATE_ORDER_GRACE_MINUTES * MINUTE_IN_MS) {
    return 'That collection time is too soon. Please pick a later one';
  }

  if (collectAt >= startOfDay(now, 2)) {
    return 'You can order for today or tomorrow';
  }

  return null;
}

module.exports = { listCollectionSlots, describeCollectionTimeProblem };
