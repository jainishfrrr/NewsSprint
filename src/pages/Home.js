import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES, categoryLabel, countryName } from '../constants';
import { useApp } from '../context/AppContext';
import useNews from '../hooks/useNews';
import useFeeds from '../hooks/useFeeds';
import { rankTrending } from '../utils/trending';
import { recommend } from '../utils/recommend';
import { uniqueArticles } from '../utils/format';
import ArticleCard, { ArticleGrid } from '../components/ArticleCard';
import NewsFeed from '../components/NewsFeed';
import Ticker from '../components/Ticker';
import SectionHeading from '../components/SectionHeading';
import { ErrorState, Skeletons } from '../components/States';

const DEFAULT_MIX = ['world', 'technology', 'sports'];

export default function Home() {
  const { country, preferences, stats } = useApp();
  const general = useNews('headlines', { category: 'general', country });
  // At most three extra feeds, to stay within the news quota.
  const mixIds = (preferences.length ? preferences : DEFAULT_MIX).filter((c) => c !== 'general').slice(0, 3);
  const mix = useFeeds(mixIds, country);

  useEffect(() => { document.title = 'NewsSprint · Today’s headlines'; }, []);

  const [lead, ...rest] = general.articles;
  const side = rest.slice(0, 3);
  const latest = rest.slice(3);

  const pool = useMemo(() => uniqueArticles([...general.articles, ...mix.articles]), [general.articles, mix.articles]);
  const featuredIds = new Set([lead, ...side].filter(Boolean).map((a) => a.id));
  const personal = preferences.length
    ? recommend(pool, { selected: preferences, categoryCounts: stats.categories, openedIds: new Set(Object.keys(stats.opened)) })
      .filter((a) => !featuredIds.has(a.id)).slice(0, 3)
    : [];
  const trending = rankTrending(pool).filter((a) => !featuredIds.has(a.id)).slice(0, 5);

  return (
    <>
      <p className="ns-dateline">
        {new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · {countryName(country)}
      </p>
      <Ticker articles={general.articles.slice(0, 6)} />

      <section aria-label="Featured headlines" className="ns-section">
        {general.loading && !lead && <Skeletons count={3} />}
        {general.error && !lead && <ErrorState error={general.error} onRetry={general.retry} />}
        {lead && (
          <div className="row g-4">
            <div className="col-lg-8"><ArticleCard article={lead} variant="lead" note="Featured" /></div>
            <div className="col-lg-4 ns-stack">
              {side.map((a) => <ArticleCard key={a.id} article={a} variant="row" />)}
            </div>
          </div>
        )}
      </section>

      {!general.error && (
        <>
          <section className="ns-section">
            <SectionHeading title="For you" to="/feed" linkText="Your feed">
              {preferences.length ? `Based on ${preferences.map(categoryLabel).join(', ')}` : 'Choose interests to personalise this section.'}
            </SectionHeading>
            {!preferences.length && <Link className="btn btn-ink btn-sm" to="/feed">Choose interests</Link>}
            {preferences.length > 0 && (personal.length ? <ArticleGrid articles={personal} /> : (mix.loading || general.loading) ? <Skeletons count={3} /> : <p className="ns-muted">Nothing new for your interests yet.</p>)}
          </section>

          <section className="ns-section">
            <SectionHeading title="Trending" to="/trending" linkText="All trends">Ranked by NewsSprint from shared coverage and freshness.</SectionHeading>
            <div className="row row-cols-1 row-cols-md-2 g-3">
              {trending.map((a, i) => <div className="col" key={a.id}><ArticleCard article={a} variant="row" rank={i + 1} /></div>)}
            </div>
            {!trending.length && (mix.loading || general.loading) && <Skeletons count={3} />}
          </section>
        </>
      )}

      <section className="ns-section" aria-label="Browse categories">
        <SectionHeading title="Browse by category" />
        <div className="ns-tiles">
          {CATEGORIES.map((c) => <Link key={c.id} to={c.path}>{c.label}<span aria-hidden="true">→</span></Link>)}
        </div>
      </section>

      {!general.error && (
        <section className="ns-section">
          <SectionHeading title="Latest" to="/general" linkText="More general news" />
          <NewsFeed feed={{ ...general, articles: latest }} emptyText="No further headlines right now." />
        </section>
      )}
    </>
  );
}
