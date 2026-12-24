import { useEffect, useState } from 'react';
import { categoryLabel, countryName } from '../constants';
import { useApp } from '../context/AppContext';
import useFeeds from '../hooks/useFeeds';
import { recommend } from '../utils/recommend';
import { ArticleGrid } from '../components/ArticleCard';
import CategoryPicker from '../components/CategoryPicker';
import SectionHeading from '../components/SectionHeading';
import { EmptyState, ErrorState, Skeletons } from '../components/States';

export default function Feed() {
  const { country, preferences, setPreferences, stats } = useApp();
  const feeds = useFeeds(preferences, country);
  const [shown, setShown] = useState(12);
  // Freeze the reading history for this visit so cards do not jump around.
  const [history] = useState(() => ({ categoryCounts: stats.categories, openedIds: new Set(Object.keys(stats.opened)) }));
  const ranked = recommend(feeds.articles, { selected: preferences, ...history });

  useEffect(() => { document.title = 'For you · NewsSprint'; }, []);

  return (
    <>
      <SectionHeading level={1} title="For you">
        {countryName(country)}. Ordered by your interests, what you open most and freshness; opened stories move down.
      </SectionHeading>
      <div className="ns-panel mb-4">
        <h2 className="h6">Your interests</h2>
        <CategoryPicker label="Your interests" selected={preferences} onChange={setPreferences} />
      </div>
      {!preferences.length && <EmptyState title="Pick at least one interest">Your feed is built from the categories you choose.</EmptyState>}
      {preferences.length > 0 && (
        <>
          {!ranked.length && feeds.loading && <Skeletons />}
          {!ranked.length && !feeds.loading && (feeds.error
            ? <ErrorState error={feeds.error} onRetry={feeds.retry} />
            : <EmptyState title="No stories found">Try adding more interests.</EmptyState>)}
          {feeds.error && ranked.length > 0 && <p className="ns-notice">Some categories could not be loaded.</p>}
          <ArticleGrid articles={ranked.slice(0, shown)} note={(a) => `Because you follow ${categoryLabel(a.category)}`} />
          {ranked.length > shown && (
            <div className="text-center mt-4"><button type="button" className="btn btn-outline-secondary" onClick={() => setShown(shown + 12)}>Load more</button></div>
          )}
        </>
      )}
    </>
  );
}
