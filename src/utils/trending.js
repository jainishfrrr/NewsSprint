// NewsSprint's own ranking. GNews supplies no engagement or popularity numbers.
const STOP = new Set(`a about after again against all also amid an and any are as at be been before being between but by can could day days did do does down during first for from get gets had has have he her here his how if in into is it its just last latest like live may more most new news no not now of off on one only or our out over says said see set she should so some than that the their them then there these they this those three through to today top two under up us very was watch we week were what when where which while who why will with would year years you your report reports update updates check know full vs`.split(' '));

export function keywords(title) {
  const words = title.replace(/\s[-|–]\s[^-|–]+$/, '').match(/[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N}'’]*/gu) || [];
  const result = new Map();
  words.forEach((word) => {
    const bare = word.replace(/['’]s$/i, '');
    const key = bare.toLowerCase();
    if (key.length > 2 && !STOP.has(key) && !/^\d+$/.test(key)) result.set(key, bare);
  });
  return result;
}

// Topics that appear in headlines from at least two different publishers.
export function trendingTopics(articles, limit = 10) {
  const topics = new Map();
  articles.forEach((article) => {
    keywords(article.title).forEach((label, key) => {
      const topic = topics.get(key) || { key, label, sources: new Set(), count: 0 };
      // Prefer the capitalised spelling for display.
      if (/^\p{Lu}/u.test(label)) topic.label = label;
      topic.sources.add(article.source.name);
      topic.count += 1;
      topics.set(key, topic);
    });
  });
  return [...topics.values()]
    .filter((t) => t.sources.size > 1)
    .sort((a, b) => b.sources.size - a.sources.size || b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, limit)
    .map(({ label, count, sources }) => ({ label: label.charAt(0).toUpperCase() + label.slice(1), count, sources: sources.size }));
}

// Score (0-100) = 60% shared coverage + 40% freshness (halves every 12 hours).
export function rankTrending(articles, now = Date.now()) {
  const sets = articles.map((a) => keywords(a.title));
  const related = articles.map((article, i) => {
    const sources = new Set();
    articles.forEach((other, j) => {
      if (i === j || other.source.name === article.source.name) return;
      const shared = [...sets[i].keys()].filter((k) => sets[j].has(k)).length;
      if (shared >= 2) sources.add(other.source.name);
    });
    return sources.size;
  });
  const most = Math.max(1, ...related);
  return articles
    .map((article, i) => {
      const hours = Math.max(0, (now - (Date.parse(article.publishedAt) || 0)) / 3600000);
      const score = Math.round(60 * (related[i] / most) + 40 * 0.5 ** (hours / 12));
      return { ...article, trendScore: score, relatedSources: related[i] };
    })
    .sort((a, b) => b.trendScore - a.trendScore);
}
