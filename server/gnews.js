const crypto = require('crypto');
const { gnews } = require('./config');
const { HttpError, createLruMap } = require('./util');

const cache = createLruMap(200);
const articleIndex = createLruMap(2000);
const inFlight = new Map();

let queue = Promise.resolve();
let waiting = 0;
let lastCall = 0;

// Serialises upstream calls so parallel page sections do not trip the rate limit.
function throttle(task) {
  if (waiting >= 30) return Promise.reject(new HttpError(429, 'BUSY', 'The news service is busy. Try again in a moment.'));
  waiting += 1;
  const run = queue.then(async () => {
    const wait = lastCall + gnews.minIntervalMs - Date.now();
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    lastCall = Date.now();
    return task();
  });
  queue = run.catch(() => {});
  return run.finally(() => { waiting -= 1; });
}

const articleId = (url) => crypto.createHash('sha1').update(url).digest('hex').slice(0, 16);
const isHttp = (value) => typeof value === 'string' && /^https?:\/\//i.test(value);

function normalize(raw, category) {
  return {
    id: articleId(raw.url),
    title: raw.title,
    description: raw.description || '',
    content: raw.content || '',
    url: raw.url,
    image: isHttp(raw.image) ? raw.image : '',
    publishedAt: raw.publishedAt || '',
    source: { name: raw.source?.name || 'Unknown source', url: isHttp(raw.source?.url) ? raw.source.url : '' },
    category: category || '',
  };
}

function dedupe(articles) {
  const seen = new Set();
  return articles.filter((article) => {
    const title = article.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    const keys = [article.url, title].filter(Boolean);
    if (keys.some((key) => seen.has(key))) return false;
    keys.forEach((key) => seen.add(key));
    return true;
  });
}

function upstreamError(status, body) {
  const errors = body?.errors;
  const detail = Array.isArray(errors) ? errors.join(' ') : Object.values(errors || {}).join(' ');
  if (status === 401) return new HttpError(502, 'NEWS_KEY_INVALID', 'GNews rejected the API key. Check GNEWS_API_KEY on the server.');
  if (status === 403) return new HttpError(429, 'NEWS_QUOTA', 'The GNews daily quota is used up, or the account email is not verified.');
  if (status === 429) return new HttpError(429, 'BUSY', 'Too many requests to GNews. Try again in a few seconds.');
  return new HttpError(502, 'NEWS_UPSTREAM', detail || `GNews request failed (${status}).`);
}

async function request(endpoint, params) {
  const url = new URL(`${gnews.baseUrl}/${endpoint}`);
  Object.entries(params).forEach(([key, value]) => value && url.searchParams.set(key, value));
  url.searchParams.set('apikey', gnews.key);
  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  } catch {
    throw new HttpError(502, 'NEWS_UNREACHABLE', 'Could not reach GNews. Check the server internet connection.');
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) throw upstreamError(response.status, body);
  if (!Array.isArray(body?.articles)) throw new HttpError(502, 'NEWS_UPSTREAM', 'GNews returned an unexpected response.');
  return body;
}

async function fetchNews(endpoint, params, category) {
  if (!gnews.key) throw new HttpError(503, 'NEWS_NOT_CONFIGURED', 'News is not configured. Set GNEWS_API_KEY in .env and restart the server.');

  const key = JSON.stringify([endpoint, params]);
  const cached = cache.get(key);
  if (cached && Date.now() - cached.at < gnews.cacheMs) return cached.data;
  if (inFlight.has(key)) return inFlight.get(key);

  const promise = throttle(() => request(endpoint, params))
    .then((body) => {
      const articles = dedupe(body.articles.filter((a) => a?.title && isHttp(a.url)).map((a) => normalize(a, category)));
      articles.forEach((article) => {
        const known = articleIndex.get(article.id);
        articleIndex.set(article.id, article.category || !known ? article : { ...article, category: known.category });
      });
      const data = {
        articles,
        total: body.totalArticles || articles.length,
        // Based on the raw count, so removing duplicates does not end pagination early.
        hasMore: body.articles.length >= 10 && (body.totalArticles || 0) > Number(params.page || 1) * 10,
        fetchedAt: new Date().toISOString(),
        stale: false,
      };
      cache.set(key, { at: Date.now(), data });
      return data;
    })
    .catch((error) => {
      // Older real results beat an empty page when the quota runs out.
      if (cached) return { ...cached.data, stale: true };
      throw error;
    })
    .finally(() => inFlight.delete(key));

  inFlight.set(key, promise);
  return promise;
}

module.exports = { fetchNews, getArticle: (id) => articleIndex.get(id), dedupe };
