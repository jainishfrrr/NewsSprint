const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');

// Stand-in upstream for tests only; the app itself never serves fixture data.
const calls = [];
let fail = false;
const upstream = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  calls.push(url);
  res.setHeader('Content-Type', 'application/json');
  if (url.pathname === '/chat/completions') return res.end(JSON.stringify({ choices: [{ message: { content: 'A test summary.' } }] }));
  if (fail) { res.statusCode = 403; return res.end(JSON.stringify({ errors: ['quota'] })); }
  const item = (n) => ({ title: `Story ${n} about testing`, description: 'A description long enough to summarise.', content: 'Body text for the story... [900 chars]', url: `https://example.com/${n}`, image: null, publishedAt: new Date().toISOString(), source: { name: 'Example' } });
  res.end(JSON.stringify({ totalArticles: 2, articles: [item(1), item(1), item(2)] }));
});

let base;
let server;

test.before(async () => {
  await new Promise((r) => upstream.listen(0, r));
  const url = `http://localhost:${upstream.address().port}`;
  Object.assign(process.env, { GNEWS_API_KEY: 'test-key', GNEWS_BASE_URL: url, GNEWS_MIN_INTERVAL_MS: '0', NEWS_CACHE_MINUTES: '0', AI_API_KEY: 'test', AI_BASE_URL: url, AI_MODEL: 'test' });
  const app = require('./app');
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://localhost:${server.address().port}`;
});

test.after(() => { server.close(); upstream.close(); });

const get = async (path) => {
  const res = await fetch(base + path);
  return { status: res.status, body: await res.json() };
};

test('headlines are normalised, deduplicated and combine country with category', async () => {
  const { status, body } = await get('/api/news/headlines?category=sports&country=in');
  assert.equal(status, 200);
  assert.equal(body.articles.length, 2);
  assert.equal(body.articles[0].category, 'sports');
  assert.match(body.articles[0].id, /^[a-f0-9]{16}$/);
  const sent = calls.at(-1).searchParams;
  assert.deepEqual([sent.get('category'), sent.get('country')], ['sports', 'in']);
  assert.ok(!JSON.stringify(body).includes('test-key'));
});

test('search chooses the right endpoint and builds a valid query', async () => {
  await get('/api/news/search?q=covid-19 news&from=2026-01-01&to=2026-02-01');
  let url = calls.at(-1);
  assert.equal(url.pathname, '/search');
  assert.equal(url.searchParams.get('q'), '"covid-19" news');
  assert.equal(url.searchParams.get('from'), '2026-01-01T00:00:00Z');
  await get('/api/news/search?q=isro&category=science');
  url = calls.at(-1);
  assert.equal(url.pathname, '/top-headlines');
  assert.equal(url.searchParams.get('category'), 'science');
});

test('bad input is rejected', async () => {
  assert.equal((await get('/api/news/headlines?category=nope')).status, 400);
  assert.equal((await get('/api/news/search')).status, 400);
  assert.equal((await get('/api/news/search?q=a&from=2026-02-01&to=2026-01-01')).status, 400);
  assert.equal((await get('/api/unknown')).status, 404);
});

test('article lookup, opens and popular', async () => {
  const { body } = await get('/api/news/headlines?category=general');
  const { id } = body.articles[0];
  assert.equal((await get(`/api/news/article/${id}`)).status, 200);
  for (let i = 0; i < 2; i += 1) {
    await fetch(`${base}/api/news/opened`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
  }
  assert.equal((await get('/api/news/popular')).body.articles[0].opens, 1);
});

test('summaries are cached and refuse thin content', async () => {
  const post = async (article, format = 'quick') => {
    const res = await fetch(`${base}/api/ai/summary`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ article, format }) });
    return { status: res.status, body: await res.json() };
  };
  const article = { id: 'x', title: 'Title', description: 'A description that is long enough to be summarised by the service.', content: 'Text... [500 chars]' };
  const first = await post(article);
  assert.deepEqual([first.status, first.body.cached, first.body.partialSource], [200, false, true]);
  assert.equal((await post(article)).body.cached, true);
  assert.equal((await post({ title: 'Only a title' })).status, 422);
  assert.equal((await post(article, 'bogus')).status, 400);
});

test('notifications endpoint and quota errors', async () => {
  assert.equal((await get('/api/notifications/latest?categories=sports,health&country=in')).status, 200);
  fail = true;
  const { status, body } = await get('/api/news/headlines?category=health&country=us');
  assert.deepEqual([status, body.error.code], [429, 'NEWS_QUOTA']);
  // Previously fetched data is still served, marked stale.
  assert.equal((await get('/api/news/headlines?category=health&country=in')).body.stale, true);
});
