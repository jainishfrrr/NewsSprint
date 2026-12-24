export function timeAgo(iso) {
  const time = Date.parse(iso);
  if (!time) return '';
  const minutes = Math.max(0, Math.round((Date.now() - time) / 60000));
  if (minutes < 60) return `${Math.max(minutes, 1)}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  if (minutes < 10080) return `${Math.floor(minutes / 1440)}d ago`;
  return new Date(time).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export const cleanContent = (text) => (text || '').replace(/\s*\[\+?\d+ chars\]\s*$/, '').trim();

export function dayKey(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function uniqueArticles(articles) {
  const seen = new Set();
  return articles.filter((article) => {
    const title = article.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() || article.id;
    if (seen.has(article.id) || seen.has(title)) return false;
    seen.add(article.id);
    seen.add(title);
    return true;
  });
}
