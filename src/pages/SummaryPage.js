import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useArticle from '../hooks/useArticle';
import { getSummary } from '../services/newsApi';
import { articlePath } from '../components/ArticleCard';
import { ErrorState, Skeletons } from '../components/States';
import { read, write } from '../utils/storage';

const FORMATS = [
  { id: 'quick', label: 'Quick summary' },
  { id: 'points', label: 'Five key points' },
  { id: 'detailed', label: 'Detailed summary' },
];

function Summary({ article }) {
  const [format, setFormat] = useState('');
  const [result, setResult] = useState({});

  const run = async (next) => {
    setFormat(next);
    const key = `${article.id}:${next}`;
    const saved = read('summaries', {})[key];
    if (saved) return setResult({ format: next, data: saved });
    setResult({ format: next, loading: true });
    try {
      const data = await getSummary(article, next);
      const entries = Object.entries({ ...read('summaries', {}), [key]: data }).slice(-60);
      write('summaries', Object.fromEntries(entries));
      // Ignore a reply for a format the reader has since left.
      setResult((r) => (r.format === next ? { format: next, data } : r));
    } catch (error) {
      setResult((r) => (r.format === next ? { format: next, error } : r));
    }
  };

  const lines = result.data?.summary.split('\n').map((l) => l.trim()).filter(Boolean) || [];

  return (
    <>
      <div className="ns-chips my-3" role="group" aria-label="Summary format">
        {FORMATS.map((f) => (
          <button key={f.id} type="button" className="ns-chip" aria-pressed={format === f.id} onClick={() => run(f.id)}>{f.label}</button>
        ))}
      </div>
      {!format && <p className="ns-muted">Choose a format to generate a summary.</p>}
      {result.loading && <Skeletons count={1} />}
      {result.error && <ErrorState error={result.error} onRetry={result.error.code === 'NOT_ENOUGH_CONTENT' ? undefined : () => run(format)} />}
      {result.data && (
        <div className="ns-panel" aria-live="polite">
          {result.data.format === 'points'
            ? <ul>{lines.map((line, i) => <li key={i}>{line.replace(/^([-*•]|\d+[.)])\s*/, '')}</li>)}</ul>
            : lines.map((line, i) => <p key={i}>{line}</p>)}
          <p className="ns-muted small mb-0">
            AI-generated{result.data.partialSource ? ' from the headline, description and a short excerpt, not the full article' : ''}. It can contain mistakes; check the original story.
          </p>
        </div>
      )}
    </>
  );
}

export default function SummaryPage() {
  const { article, error, loading } = useArticle();

  useEffect(() => { document.title = 'AI summary · NewsSprint'; }, []);

  if (loading) return <Skeletons count={1} />;
  if (error) return <ErrorState error={error} />;

  return (
    <div className="ns-article">
      <span className="ns-kicker">AI summary</span>
      <h1>{article.title}</h1>
      <p className="ns-muted">
        <Link to={articlePath(article)} state={{ article }}>Back to article</Link>
        {' · '}
        <a href={article.url} target="_blank" rel="noopener noreferrer">Original at {article.source.name} ↗</a>
      </p>
      <Summary key={article.id} article={article} />
    </div>
  );
}
