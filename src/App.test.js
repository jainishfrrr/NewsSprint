import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CATEGORIES } from './constants';
import { clearCache } from './services/newsApi';

const article = { id: 'abc123', title: 'Test headline', description: 'Test description', content: 'Test content', url: 'https://example.com/a', image: '', publishedAt: new Date().toISOString(), source: { name: 'Test Source', url: '' }, category: 'general' };

let requests;
beforeEach(() => {
  requests = [];
  clearCache();
  localStorage.clear();
  global.fetch = jest.fn(async (url) => {
    requests.push(url);
    return { ok: true, status: 200, json: async () => ({ articles: [article], total: 1, hasMore: false }) };
  });
});

async function open(path) {
  window.history.pushState({}, '', path);
  const App = require('./App').default;
  const view = render(<App />);
  await act(async () => {});
  return view;
}

test.each([
  ['/', 'For you'], ['/trending', 'Trending'], ['/search', 'Search'], ['/bookmarks', 'Bookmarks'],
  ['/feed', 'For you'], ['/stats', 'Reading statistics'], ['/settings', 'Settings'], ['/nope', 'Page not found'],
  ...CATEGORIES.map((c) => [c.path, `${c.label} News`]),
])('route %s renders', async (path, heading) => {
  await open(path);
  expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
});

test('category pages request the chosen country', async () => {
  await open('/sports');
  expect(requests[0]).toBe('/api/news/headlines?category=sports&country=in');
  fireEvent.change(screen.getByLabelText('News country'), { target: { value: 'us' } });
  await waitFor(() => expect(requests).toContain('/api/news/headlines?category=sports&country=us'));
  expect(localStorage.getItem('newssprint:country')).toBe('"us"');
});

test('bookmarks persist and are not duplicated', async () => {
  const view = await open('/general');
  fireEvent.click(screen.getByRole('button', { name: 'Save to read later' }));
  view.unmount();
  await open('/bookmarks');
  expect(screen.getByRole('link', { name: 'Test headline' })).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('newssprint:bookmarks'))).toHaveLength(1);
  fireEvent.click(screen.getByRole('button', { name: 'Remove bookmark' }));
  expect(screen.getByText('Nothing saved yet')).toBeInTheDocument();
});

test('opening an article counts once and shows in statistics', async () => {
  const view = await open('/general');
  await act(async () => { fireEvent.click(screen.getByRole('link', { name: 'Test headline' })); });
  expect(screen.getByRole('heading', { level: 1, name: 'Test headline' })).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('newssprint:stats')).totalOpens).toBe(1);
  view.unmount();
  await open('/stats');
  expect(screen.getByText('Favourite categories')).toBeInTheDocument();
});

test('theme toggle persists', async () => {
  await open('/bookmarks');
  fireEvent.click(screen.getByRole('button', { name: 'Switch to dark theme' }));
  expect(document.documentElement).toHaveAttribute('data-bs-theme', 'dark');
  expect(localStorage.getItem('newssprint:theme')).toBe('"dark"');
});
