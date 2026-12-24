import { useCallback, useEffect, useRef, useState } from 'react';
import { getNews } from '../services/newsApi';
import { uniqueArticles } from '../utils/format';

const initial = { articles: [], loading: true, error: null, hasMore: false, stale: false, page: 1, loadingMore: false, moreError: null };

// Loads one feed. `params` changing starts over and late replies are discarded.
export default function useNews(kind, params, { enabled = true, refreshMs = 0 } = {}) {
  const key = JSON.stringify([kind, params]);
  const [state, setState] = useState({ ...initial, key });
  const version = useRef(0);

  const load = useCallback(async (force) => {
    const current = ++version.current;
    const [k, p] = JSON.parse(key);
    setState((s) => (s.key === key ? { ...s, loading: true, error: null } : { ...initial, key }));
    try {
      const data = await getNews({ kind: k, params: p, force });
      if (current === version.current) setState({ ...initial, ...data, loading: false, key });
    } catch (error) {
      if (current === version.current) setState((s) => ({ ...s, loading: false, error }));
    }
  }, [key]);

  useEffect(() => {
    if (!enabled) return undefined;
    load(false);
    return () => { version.current += 1; };
  }, [load, enabled]);

  useEffect(() => {
    if (!enabled || !refreshMs) return undefined;
    const timer = setInterval(() => {
      // Skip hidden tabs and do not collapse pages the reader loaded.
      if (!document.hidden && state.page === 1) load(true);
    }, refreshMs);
    return () => clearInterval(timer);
  }, [load, enabled, refreshMs, state.page]);

  const loadMore = async () => {
    const current = version.current;
    const page = state.page + 1;
    setState((s) => ({ ...s, loadingMore: true, moreError: null }));
    try {
      const [k, p] = JSON.parse(key);
      const data = await getNews({ kind: k, params: p, page });
      if (current !== version.current) return;
      setState((s) => {
        const articles = uniqueArticles([...s.articles, ...data.articles]);
        return { ...s, articles, page, hasMore: data.hasMore && articles.length > s.articles.length, loadingMore: false };
      });
    } catch (error) {
      if (current === version.current) setState((s) => ({ ...s, loadingMore: false, moreError: error }));
    }
  };

  const view = state.key === key ? state : { ...initial, key };
  return { ...view, loadMore, retry: () => load(true) };
}
