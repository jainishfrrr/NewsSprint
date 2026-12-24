import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import useStoredState from '../hooks/useStoredState';
import { DEFAULT_COUNTRY, COUNTRIES, CATEGORIES } from '../constants';
import { addCompleted, addOpen, emptyStats } from '../utils/stats';
import { reportOpen } from '../services/newsApi';
import { read, write } from '../utils/storage';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

const validCategories = (list) => list.filter((id) => CATEGORIES.some((c) => c.id === id));
const NO_PREFERENCES = [];
const NO_BOOKMARKS = [];
const DEFAULT_ALERTS = { enabled: false, categories: ['general'] };

export function AppProvider({ children }) {
  const [theme, setTheme] = useStoredState('theme', window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const [storedCountry, setCountry] = useStoredState('country', DEFAULT_COUNTRY);
  const [bookmarks, setBookmarks] = useStoredState('bookmarks', NO_BOOKMARKS);
  const [storedPreferences, setPreferences] = useStoredState('preferences', NO_PREFERENCES);
  const [stats, setStats] = useStoredState('stats', emptyStats);
  const [alerts, setAlerts] = useStoredState('alerts', DEFAULT_ALERTS);
  const [toast, setToast] = useState('');

  const country = COUNTRIES.some((c) => c.code === storedCountry) ? storedCountry : DEFAULT_COUNTRY;
  const preferences = useMemo(() => validCategories(storedPreferences), [storedPreferences]);

  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', theme === 'dark' ? 'dark' : 'light');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#111214' : '#faf9f6');
  }, [theme]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const isBookmarked = useCallback((id) => bookmarks.some((b) => b.id === id), [bookmarks]);

  const toggleBookmark = useCallback((article) => {
    const saved = bookmarks.some((b) => b.id === article.id);
    setBookmarks((list) => {
      const others = list.filter((b) => b.id !== article.id);
      return saved ? others : [{ ...article, savedAt: new Date().toISOString() }, ...others];
    });
    setToast(saved ? 'Removed from bookmarks' : 'Saved to read later');
  }, [bookmarks, setBookmarks]);

  const recordOpen = useCallback((article) => {
    // Recently opened articles are kept so their pages survive a refresh.
    const recent = read('recent', []).filter((a) => a.id !== article.id);
    write('recent', [article, ...recent].slice(0, 50));
    setStats((s) => addOpen(s, article));
    reportOpen(article.id);
  }, [setStats]);

  const recordCompleted = useCallback((id) => setStats((s) => addCompleted(s, id)), [setStats]);
  const resetStats = useCallback(() => setStats(emptyStats), [setStats]);

  const value = {
    theme, toggleTheme: () => setTheme(theme === 'dark' ? 'light' : 'dark'),
    country, setCountry,
    bookmarks, isBookmarked, toggleBookmark,
    preferences, setPreferences,
    stats, recordOpen, recordCompleted, resetStats,
    alerts, setAlerts,
    toast,
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
