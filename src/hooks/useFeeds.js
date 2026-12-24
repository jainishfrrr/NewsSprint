import { useCallback, useEffect, useState } from 'react';
import { getNews } from '../services/newsApi';
import { uniqueArticles } from '../utils/format';

// Several category headline feeds merged, filling in as each one arrives.
export default function useFeeds(categories, country) {
  const key = `${country}|${categories.join(',')}`;
  const [state, setState] = useState({ key: '', byCategory: {}, pending: 0, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const [code, list] = key.split('|');
    const names = list ? list.split(',') : [];
    setState({ key, byCategory: {}, pending: names.length, error: null });
    names.forEach((category) => {
      getNews({ params: { category, country: code } })
        .then((data) => active && setState((s) => ({ ...s, pending: s.pending - 1, byCategory: { ...s.byCategory, [category]: data.articles } })))
        .catch((error) => active && setState((s) => ({ ...s, pending: s.pending - 1, error })));
    });
    return () => { active = false; };
  }, [key, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const current = state.key === key ? state : { byCategory: {}, pending: categories.length, error: null };
  const articles = uniqueArticles(categories.flatMap((c) => current.byCategory[c] || []));
  return { articles, byCategory: current.byCategory, loading: current.pending > 0, error: current.error, retry };
}
