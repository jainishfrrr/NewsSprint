import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES, categoryLabel, countryName } from '../constants';
import { useApp } from '../context/AppContext';
import useFeeds from '../hooks/useFeeds';
import { getPopular } from '../services/newsApi';
import { rankTrending, trendingTopics } from '../utils/trending';
import ArticleCard from '../components/ArticleCard';
import SectionHeading from '../components/SectionHeading';
import { EmptyState, ErrorState, Skeletons } from '../components/States';

const OVERVIEW = ['general', 'world', 'nation', 'business', 'technology', 'sports'];

export default function Trending() {
  const { country } = useApp();
  const [tab, setTab] = useState('all');
  const [popular, setPopular] = useState([]);
  const feeds = useFeeds(tab === 'all' ? OVERVIEW : [tab], country);
  const ranked = useMemo(() => rankTrending(feeds.articles).slice(0, 12), [feeds.articles]);
  const topics = useMemo(() => trendingTopics(feeds.articles), [feeds.articles]);

  useEffect(() => {
    document.title = 'Trending · NewsSprint';
    let active = true;
    getPopular().then((d) => active && setPopular(d.articles)).catch(() => {});
    return () => { active = false; };
  }, []);

  return (
    <>
      <SectionHeading level={1} title="Trending">
        {countryName(country)}. This is NewsSprint’s own calculation, not a global popularity ranking: 60% coverage shared across publishers in these feeds, 40% freshness.
      </SectionHeading>
      <div className="ns-chips mb-4" role="group" aria-label="Trending by category">
        {[{ id: 'all', label: 'All' }, ...CATEGORIES].map((c) => (
          <button key={c.id} type="button" className="ns-chip" aria-pressed={tab === c.id} onClick={() => setTab(c.id)}>{c.label}</button>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          {ranked.length > 0 && (
            <div className="ns-stack">
              {ranked.map((a, i) => (
                <ArticleCard key={a.id} article={a} variant="row" rank={i + 1}
                  note={`Score ${a.trendScore}${a.relatedSources ? ` · also covered by ${a.relatedSources} other ${a.relatedSources === 1 ? 'source' : 'sources'}` : ''} · ${categoryLabel(a.category)}`} />
              ))}
            </div>
          )}
          {!ranked.length && feeds.loading && <Skeletons count={3} />}
          {!ranked.length && !feeds.loading && (feeds.error
            ? <ErrorState error={feeds.error} onRetry={feeds.retry} />
            : <EmptyState title="Nothing trending">No headlines for this selection.</EmptyState>)}
        </div>
        <aside className="col-lg-4">
          <div className="ns-panel">
            <h2 className="ns-section-title">Trending topics</h2>
            <p className="ns-muted small">Words shared by headlines from two or more publishers.</p>
            {topics.length ? (
              <ol className="ns-topics">
                {topics.map((t) => (
                  <li key={t.label}><Link to={`/search?q=${encodeURIComponent(t.label)}`}>{t.label}</Link><span>{t.sources} sources</span></li>
                ))}
              </ol>
            ) : <p className="ns-muted small mb-0">{feeds.loading ? 'Calculating…' : 'No repeated topics yet.'}</p>}
          </div>
          <div className="ns-panel mt-4">
            <h2 className="ns-section-title">Popular on NewsSprint</h2>
            <p className="ns-muted small">Most opened on this server since it last started.</p>
            {popular.length ? (
              <div className="ns-stack">
                {popular.map((a) => <ArticleCard key={a.id} article={a} variant="row" note={`${a.opens} ${a.opens === 1 ? 'open' : 'opens'}`} />)}
              </div>
            ) : <p className="ns-muted small mb-0">No articles opened yet.</p>}
          </div>
        </aside>
      </div>
    </>
  );
}
