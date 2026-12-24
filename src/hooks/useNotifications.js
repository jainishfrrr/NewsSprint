import { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getLatestForNotifications } from '../services/newsApi';
import { read, write } from '../utils/storage';

export const POLL_MINUTES = 30;
export const notificationsSupported = () => typeof window !== 'undefined' && 'Notification' in window;

export async function showNotification(title, options) {
  // Android browsers only allow notifications through a service worker.
  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register(`${process.env.PUBLIC_URL}/sw.js`);
      const registration = await navigator.serviceWorker.ready;
      await registration.showNotification(title, options);
      return;
    } catch {
      // Fall through to the page-level API.
    }
  }
  const notification = new Notification(title, options);
  notification.onclick = () => {
    window.focus();
    if (options.data?.url) window.open(options.data.url, '_blank', 'noopener');
  };
}

// Picks headlines not announced before. The first check only records a baseline.
export function selectNew(articles, seen, baselineKey, limit = 3) {
  const known = new Set(seen.ids);
  const ready = seen.baseline === baselineKey;
  const fresh = ready ? articles.filter((a) => !known.has(a.id)).slice(0, limit) : [];
  const ids = [...new Set([...articles.map((a) => a.id), ...seen.ids])].slice(0, 600);
  return { fresh, seen: { ids, baseline: baselineKey } };
}

// Polls while a NewsSprint tab is open. This is not background push.
export default function useNotifications() {
  const { alerts, country } = useApp();
  const key = `${country}|${[...alerts.categories].sort().join(',')}`;

  useEffect(() => {
    if (!alerts.enabled || !notificationsSupported()) return undefined;
    const [code, list] = key.split('|');
    if (!list) return undefined;
    let active = true;

    const check = async () => {
      if (Notification.permission !== 'granted') return;
      try {
        const { articles } = await getLatestForNotifications(list.split(','), code);
        if (!active) return;
        const run = async () => {
          const result = selectNew(articles, read('notified', { ids: [], baseline: '' }), key);
          write('notified', result.seen);
          for (const article of result.fresh) {
            await showNotification(article.title, {
              body: `${article.source.name} · NewsSprint`,
              tag: article.id,
              icon: `${process.env.PUBLIC_URL}/logo192.png`,
              data: { url: article.url },
            });
          }
        };
        // A cross-tab lock stops two open tabs announcing the same story.
        await (navigator.locks ? navigator.locks.request('newssprint-alerts', run) : run());
      } catch {
        // Try again at the next interval.
      }
    };

    check();
    const timer = setInterval(check, POLL_MINUTES * 60 * 1000);
    return () => { active = false; clearInterval(timer); };
  }, [alerts.enabled, key]);
}
