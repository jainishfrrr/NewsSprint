import { Link } from 'react-router-dom';

export function Skeletons({ count = 6 }) {
  return (
    <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4" role="status" aria-label="Loading news">
      {Array.from({ length: count }, (_, i) => (
        <div className="col" key={i}>
          <div className="ns-card">
            <div className="ns-image ns-shimmer" />
            <div className="ns-card-body">
              <div className="ns-line ns-shimmer w-25" />
              <div className="ns-line ns-shimmer w-100" />
              <div className="ns-line ns-shimmer w-75" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="ns-state">
      <h2 className="h5">{title}</h2>
      <div className="ns-muted">{children}</div>
    </div>
  );
}

const TITLES = {
  NEWS_NOT_CONFIGURED: 'News is not set up yet',
  NEWS_KEY_INVALID: 'The news API key was rejected',
  NEWS_QUOTA: 'News limit reached',
  AI_NOT_CONFIGURED: 'AI summaries are not set up',
  NOT_ENOUGH_CONTENT: 'Not enough text to summarise',
};

export function ErrorState({ error, onRetry }) {
  return (
    <div className="ns-state ns-state-error" role="alert">
      <h2 className="h5">{TITLES[error.code] || 'Something went wrong'}</h2>
      <p className="ns-muted">{error.message}</p>
      <div className="d-flex gap-2 justify-content-center">
        {onRetry && <button type="button" className="btn btn-sm btn-ink" onClick={onRetry}>Try again</button>}
        {/NOT_CONFIGURED/.test(error.code) && <Link className="btn btn-sm btn-outline-secondary" to="/settings">Check setup</Link>}
      </div>
    </div>
  );
}
