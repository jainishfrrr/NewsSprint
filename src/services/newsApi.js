// The only place the frontend talks to the backend.
const cache = new Map();
const TTL = 5 * 60 * 1000;

export class ApiError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

async function request(path, options) {
  let response;
  try {
    response = await fetch(path, options);
  } catch {
    throw new ApiError('OFFLINE', 'Cannot reach NewsSprint. Check your connection and that the API server is running.');
  }
  if (response.status === 204) return null;
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) {
    throw new ApiError(body?.error?.code || 'SERVER_UNAVAILABLE', body?.error?.message || 'The API server is not responding. Start it with "npm run server".');
  }
  return body;
}

const post = (path, data) => request(path, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
});

function toQuery(params) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => value && query.set(key, value));
  return query.toString();
}

function cached(path, force) {
  const hit = cache.get(path);
  if (!force && hit && Date.now() - hit.at < TTL) return hit.promise;
  const promise = request(path);
  cache.set(path, { at: Date.now(), promise });
  promise.catch(() => cache.delete(path));
  return promise;
}

export const clearCache = () => cache.clear();

export const getNews = ({ kind = 'headlines', params, page = 1, force }) =>
  cached(`/api/news/${kind}?${toQuery({ ...params, page: page > 1 ? page : '' })}`, force);

export const getArticle = (id) => request(`/api/news/article/${encodeURIComponent(id)}`);
export const getPopular = () => request('/api/news/popular');
export const reportOpen = (id) => post('/api/news/opened', { id }).catch(() => {});
export const getSummary = (article, format) => post('/api/ai/summary', { article, format });
export const getLatestForNotifications = (categories, country) =>
  request(`/api/notifications/latest?${toQuery({ categories: categories.join(','), country })}`);
