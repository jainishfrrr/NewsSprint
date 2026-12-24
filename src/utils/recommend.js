// Simple, explainable ranking: chosen interests + reading habits + freshness - already opened.
export function recommend(articles, { selected, categoryCounts = {}, openedIds = new Set() }, now = Date.now()) {
  const totalOpens = Object.values(categoryCounts).reduce((a, b) => a + b, 0);
  const scored = articles
    .filter((a) => selected.includes(a.category))
    .map((article) => {
      const habit = totalOpens ? (categoryCounts[article.category] || 0) / totalOpens : 0;
      const hours = Math.max(0, (now - (Date.parse(article.publishedAt) || 0)) / 3600000);
      const score = 3 + 2 * habit + 2 * 0.5 ** (hours / 24) - (openedIds.has(article.id) ? 3 : 0);
      return { article, score };
    });

  // Each further story from the same category counts a little less, to keep a mix.
  const used = {};
  const result = [];
  scored.sort((a, b) => b.score - a.score);
  while (scored.length) {
    let best = 0;
    const value = (s) => s.score - 0.6 * (used[s.article.category] || 0);
    scored.forEach((s, i) => { if (value(s) > value(scored[best])) best = i; });
    const [{ article }] = scored.splice(best, 1);
    used[article.category] = (used[article.category] || 0) + 1;
    result.push(article);
  }
  return result;
}
