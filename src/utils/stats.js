import { dayKey } from './format';

export const emptyStats = { totalOpens: 0, totalCompleted: 0, categories: {}, days: {}, opened: {} };

const previousDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);

// Consecutive days with at least one open; today may still be empty.
export function streak(days, today = new Date()) {
  let cursor = days[dayKey(today)]?.opens ? today : previousDay(today);
  let count = 0;
  while (days[dayKey(cursor)]?.opens) {
    count += 1;
    cursor = previousDay(cursor);
  }
  return count;
}

export function lastDays(days, length = 14, today = new Date()) {
  const result = [];
  let cursor = today;
  for (let i = 0; i < length; i += 1) {
    const key = dayKey(cursor);
    result.unshift({ key, date: cursor, opens: days[key]?.opens || 0, completed: days[key]?.completed || 0 });
    cursor = previousDay(cursor);
  }
  return result;
}

export function addOpen(stats, article, now = new Date()) {
  const previous = stats.opened[article.id];
  // Ignore repeat fires for the same article (double mount, quick back and forth).
  if (previous && now - previous.at < 30000) return stats;
  const key = dayKey(now);
  const day = stats.days[key] || { opens: 0, completed: 0 };
  const opened = { ...stats.opened, [article.id]: { at: now.getTime(), completed: previous?.completed || false } };
  const ids = Object.keys(opened);
  if (ids.length > 500) delete opened[ids[0]];
  const categories = article.category
    ? { ...stats.categories, [article.category]: (stats.categories[article.category] || 0) + 1 }
    : stats.categories;
  return {
    ...stats,
    totalOpens: stats.totalOpens + 1,
    categories,
    opened,
    days: { ...stats.days, [key]: { ...day, opens: day.opens + 1 } },
  };
}

export function addCompleted(stats, id, now = new Date()) {
  const entry = stats.opened[id];
  if (!entry || entry.completed) return stats;
  const key = dayKey(now);
  const day = stats.days[key] || { opens: 0, completed: 0 };
  return {
    ...stats,
    totalCompleted: stats.totalCompleted + 1,
    opened: { ...stats.opened, [id]: { ...entry, completed: true } },
    days: { ...stats.days, [key]: { ...day, completed: day.completed + 1 } },
  };
}
