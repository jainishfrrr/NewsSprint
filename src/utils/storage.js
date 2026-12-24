const PREFIX = 'newssprint:';

export function read(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    const value = raw === null ? fallback : JSON.parse(raw);
    // Ignore stored values whose shape no longer matches.
    if (Array.isArray(fallback) !== Array.isArray(value) || typeof value !== typeof fallback) return fallback;
    return value;
  } catch {
    return fallback;
  }
}

export function write(key, value) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: the app still works for this visit.
  }
}

export const storageKey = (key) => PREFIX + key;
