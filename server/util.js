class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function createLruMap(limit) {
  const map = new Map();
  return {
    get: (key) => map.get(key),
    set(key, value) {
      map.delete(key);
      map.set(key, value);
      if (map.size > limit) map.delete(map.keys().next().value);
    },
    entries: () => [...map.entries()],
  };
}

// Small fixed-window limiter, enough to protect paid/quota-bound upstream APIs.
function rateLimit(max, windowMs = 60000) {
  const hits = createLruMap(5000);
  return (req, res, next) => {
    const now = Date.now();
    let entry = hits.get(req.ip);
    if (!entry || now - entry.start > windowMs) entry = { start: now, count: 0 };
    entry.count += 1;
    hits.set(req.ip, entry);
    if (entry.count > max) return next(new HttpError(429, 'RATE_LIMITED', 'Too many requests. Please wait a minute.'));
    next();
  };
}

module.exports = { HttpError, createLruMap, rateLimit };
