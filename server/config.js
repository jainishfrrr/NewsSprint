const CATEGORIES = ['general', 'world', 'nation', 'business', 'technology', 'entertainment', 'sports', 'science', 'health'];

const num = (value, fallback) => (Number.isFinite(Number(value)) && value !== '' && value != null ? Number(value) : fallback);

module.exports = {
  CATEGORIES,
  port: num(process.env.PORT || process.env.API_PORT, 5050),
  gnews: {
    key: process.env.GNEWS_API_KEY || '',
    baseUrl: process.env.GNEWS_BASE_URL || 'https://gnews.io/api/v4',
    // Free plan allows 1 request/second.
    minIntervalMs: num(process.env.GNEWS_MIN_INTERVAL_MS, 1100),
    cacheMs: num(process.env.NEWS_CACHE_MINUTES, 30) * 60 * 1000,
  },
  ai: {
    key: process.env.AI_API_KEY || '',
    baseUrl: (process.env.AI_BASE_URL || '').replace(/\/$/, ''),
    model: process.env.AI_MODEL || '',
  },
};
