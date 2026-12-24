import { addCompleted, addOpen, emptyStats, streak } from './stats';
import { recommend } from './recommend';
import { rankTrending, trendingTopics } from './trending';
import { selectNew } from '../hooks/useNotifications';

const at = (day) => new Date(2026, 11, day, 12);
const story = (id, category, title, source, hours = 1) => ({ id, category, title, source: { name: source }, publishedAt: new Date(Date.now() - hours * 3600000).toISOString() });

test('opens, completions and streak', () => {
  let stats = addOpen(emptyStats, { id: 'a', category: 'sports' }, at(1));
  stats = addOpen(stats, { id: 'b', category: 'sports' }, at(2));
  stats = addCompleted(addCompleted(stats, 'b', at(2)), 'b', at(2));
  expect([stats.totalOpens, stats.totalCompleted, stats.categories.sports]).toEqual([2, 1, 2]);
  expect(streak(stats.days, at(2))).toBe(2);
  expect(streak(stats.days, at(3))).toBe(2);
  expect(streak(stats.days, at(4))).toBe(0);
});

test('recommendations follow interests and demote opened stories', () => {
  const list = [story('1', 'sports', 'x', 'A'), story('2', 'health', 'y', 'B'), story('3', 'sports', 'z', 'C', 2)];
  const result = recommend(list, { selected: ['sports'], openedIds: new Set(['1']) });
  expect(result.map((a) => a.id)).toEqual(['3', '1']);
});

test('trending favours stories covered by several publishers', () => {
  const list = [
    story('1', 'general', 'Unrelated gardening feature', 'A'),
    story('2', 'general', 'Parliament passes budget bill', 'B', 5),
    story('3', 'general', 'Budget bill clears Parliament', 'C', 5),
  ];
  expect(rankTrending(list)[0].id).not.toBe('1');
  expect(trendingTopics(list).map((t) => t.label)).toContain('Budget');
});

test('notifications start with a baseline and never repeat', () => {
  const first = selectNew([{ id: '1' }], { ids: [], baseline: '' }, 'k');
  expect(first.fresh).toEqual([]);
  const second = selectNew([{ id: '1' }, { id: '2' }], first.seen, 'k');
  expect(second.fresh).toEqual([{ id: '2' }]);
  expect(selectNew([{ id: '2' }], second.seen, 'k').fresh).toEqual([]);
});
