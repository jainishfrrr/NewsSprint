import { ArticleGrid } from './ArticleCard';
import { EmptyState, ErrorState, Skeletons } from './States';

// Renders a useNews() result: skeletons, errors, grid and Load more.
export default function NewsFeed({ feed, emptyText = 'Try another country or category.' }) {
  const { articles, loading, error, stale, hasMore, loadMore, loadingMore, moreError, retry } = feed;
  if (loading && !articles.length) return <Skeletons />;
  if (error && !articles.length) return <ErrorState error={error} onRetry={retry} />;
  if (!articles.length) return <EmptyState title="No articles found">{emptyText}</EmptyState>;
  return (
    <>
      {(stale || error) && <p className="ns-notice">Showing earlier results because the latest request failed.</p>}
      <ArticleGrid articles={articles} />
      <div className="text-center mt-4">
        {moreError && <p className="ns-notice" role="alert">{moreError.message}</p>}
        {hasMore && (
          <button type="button" className="btn btn-outline-secondary" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? 'Loading…' : 'Load more'}
          </button>
        )}
      </div>
    </>
  );
}
