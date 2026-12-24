import { useState } from 'react';
import { Link } from 'react-router-dom';
import { articlePath } from './ArticleCard';

const RECENT = 3 * 60 * 60 * 1000;

export default function Ticker({ articles }) {
  const [paused, setPaused] = useState(false);
  if (!articles.length) return null;
  // Only call it "Breaking" when something really is recent.
  const breaking = articles.some((a) => Date.now() - Date.parse(a.publishedAt) < RECENT);
  const items = (copy) => articles.map((a) => (
    <li key={`${copy}-${a.id}`}>
      <Link to={articlePath(a)} state={{ article: a }} tabIndex={copy ? -1 : undefined}>{a.title}</Link>
    </li>
  ));
  return (
    <section className={`ns-ticker ${paused ? 'is-paused' : ''}`} aria-label={breaking ? 'Breaking news' : 'Top stories'}>
      <strong>{breaking ? 'Breaking' : 'Top stories'}</strong>
      <div className="ns-ticker-window">
        <div className="ns-ticker-track" style={{ animationDuration: `${articles.length * 9}s` }}>
          <ul>{items(0)}</ul>
          <ul aria-hidden="true">{items(1)}</ul>
        </div>
      </div>
      <button type="button" onClick={() => setPaused(!paused)} aria-pressed={paused}>{paused ? 'Play' : 'Pause'}</button>
    </section>
  );
}
