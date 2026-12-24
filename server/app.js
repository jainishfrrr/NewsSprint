const express = require('express');
const path = require('path');
const fs = require('fs');
const config = require('./config');
const { fetchNews, getArticle, dedupe } = require('./gnews');
const { summarize } = require('./ai');
const { HttpError, createLruMap, rateLimit } = require('./util');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));

const one = (value) => (typeof value === 'string' ? value.trim() : '');

function category(value, fallback) {
  const result = one(value).toLowerCase() || fallback;
  if (result && !config.CATEGORIES.includes(result)) throw new HttpError(400, 'BAD_REQUEST', 'Unknown category.');
  return result;
}

function country(value) {
  const result = one(value).toLowerCase();
  if (result && !/^[a-z]{2}$/.test(result)) throw new HttpError(400, 'BAD_REQUEST', 'Unknown country.');
  return result;
}

const page = (value) => String(Math.min(Math.max(parseInt(value, 10) || 1, 1), 100));

function date(value, endOfDay) {
  const day = one(value);
  if (!day) return '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(day))) throw new HttpError(400, 'BAD_REQUEST', 'Dates must be YYYY-MM-DD.');
  return `${day}T${endOfDay ? '23:59:59' : '00:00:00'}Z`;
}

// GNews rejects unquoted words that contain punctuation.
function query(value) {
  const q = one(value);
  if (!q || q.includes('"')) return q.slice(0, 200);
  return q.split(/\s+/).map((word) => (/[^\p{L}\p{M}\p{N}]/u.test(word) ? `"${word}"` : word)).join(' ').slice(0, 200);
}

app.get('/api/health', (req, res) => {
  res.json({ news: Boolean(config.gnews.key), ai: Boolean(config.ai.key && config.ai.baseUrl && config.ai.model), backgroundPush: false });
});

app.use('/api/news', rateLimit(120));

app.get('/api/news/headlines', async (req, res) => {
  const cat = category(req.query.category, 'general');
  res.json(await fetchNews('top-headlines', {
    category: cat, lang: 'en', country: country(req.query.country), max: '10', page: page(req.query.page),
  }, cat));
});

app.get('/api/news/search', async (req, res) => {
  const q = query(req.query.q);
  const cat = category(req.query.category, '');
  if (!q && !cat) throw new HttpError(400, 'BAD_REQUEST', 'Enter a keyword or choose a category.');
  const from = date(req.query.from);
  let to = date(req.query.to, true);
  if (from && to && from > to) throw new HttpError(400, 'BAD_REQUEST', 'The start date must be before the end date.');
  // An end date of today adds no limit, and the free plan rejects very recent `to` values.
  if (to && Date.parse(to) > Date.now()) to = '';
  const common = { q, lang: 'en', country: country(req.query.country), from, to, max: '10', page: page(req.query.page) };
  // GNews /search has no category filter; /top-headlines accepts both category and q.
  res.json(cat
    ? await fetchNews('top-headlines', { ...common, category: cat }, cat)
    : await fetchNews('search', { ...common, sortby: req.query.sort === 'relevance' ? 'relevance' : 'publishedAt' }));
});

// NewsSprint's own open counts: in memory, so they reset when the server restarts.
const opens = createLruMap(1000);
const counted = createLruMap(5000);

app.post('/api/news/opened', (req, res) => {
  const id = one(req.body?.id);
  const key = `${req.ip}|${id}`;
  if (getArticle(id) && !counted.get(key)) {
    counted.set(key, true);
    opens.set(id, (opens.get(id) || 0) + 1);
  }
  res.status(204).end();
});

app.get('/api/news/popular', (req, res) => {
  const articles = opens.entries()
    .sort((a, b) => b[1] - a[1])
    .map(([id, count]) => ({ article: getArticle(id), count }))
    .filter((item) => item.article)
    .slice(0, 6)
    .map(({ article, count }) => ({ ...article, opens: count }));
  res.json({ articles });
});

app.get('/api/news/article/:id', (req, res) => {
  const article = getArticle(req.params.id);
  if (!article) throw new HttpError(404, 'NOT_FOUND', 'This article is no longer available on the server.');
  res.json({ article });
});

app.post('/api/ai/summary', rateLimit(10), async (req, res) => {
  const supplied = req.body?.article;
  const article = getArticle(one(supplied?.id)) || supplied;
  res.json(await summarize(article, one(req.body?.format)));
});

// Latest headlines for the categories a reader follows. Polled by open tabs only.
app.get('/api/notifications/latest', rateLimit(20), async (req, res) => {
  const categories = [...new Set(one(req.query.categories).split(',').filter((c) => config.CATEGORIES.includes(c)))];
  if (!categories.length) throw new HttpError(400, 'BAD_REQUEST', 'Choose at least one category.');
  const code = country(req.query.country);
  const results = await Promise.allSettled(categories.map((cat) => fetchNews('top-headlines', {
    category: cat, lang: 'en', country: code, max: '10', page: '1',
  }, cat)));
  const ok = results.filter((r) => r.status === 'fulfilled');
  if (!ok.length) throw results[0].reason;
  res.json({ articles: dedupe(ok.flatMap((r) => r.value.articles)) });
});

app.use('/api', (req, res, next) => next(new HttpError(404, 'NOT_FOUND', 'Unknown API route.')));

const build = path.join(__dirname, '..', 'build');
if (fs.existsSync(build)) {
  app.use(express.static(build));
  app.use((req, res, next) => (req.method === 'GET' ? res.sendFile(path.join(build, 'index.html')) : next()));
}

// Express recognises error handlers by their four arguments.
app.use((error, req, res, next) => {
  const status = error.status || 500;
  if (status >= 500 && !error.code) console.error(error);
  res.status(status).json({ error: { code: error.code || 'SERVER_ERROR', message: error.code ? error.message : 'Something went wrong on the server.' } });
});

module.exports = app;
