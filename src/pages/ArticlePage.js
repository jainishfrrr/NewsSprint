import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { categoryLabel } from '../constants';
import { useApp } from '../context/AppContext';
import useArticle from '../hooks/useArticle';
import { cleanContent } from '../utils/format';
import { ArticleMeta, articlePath } from '../components/ArticleCard';
import ArticleImage from '../components/ArticleImage';
import BookmarkButton from '../components/BookmarkButton';
import { ErrorState, Skeletons } from '../components/States';

// "Completed" = the end of the text was on screen after a plausible reading time.
function useCompletedRead(article, onComplete) {
  const end = useRef(null);
  const id = article?.id;
  const words = article ? `${article.description} ${article.content}`.split(/\s+/).length : 0;

  useEffect(() => {
    if (!id || !end.current || !window.IntersectionObserver) return undefined;
    const needed = Math.min(30, Math.max(5, Math.round(words / 4)));
    let seconds = 0;
    let visible = false;
    let done = false;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(end.current);
    const timer = setInterval(() => {
      if (document.hidden || done) return;
      seconds += 1;
      if (seconds >= needed && visible) {
        done = true;
        onComplete(id);
      }
    }, 1000);
    return () => { observer.disconnect(); clearInterval(timer); };
  }, [id, words, onComplete]);

  return end;
}

export default function ArticlePage() {
  const { article, error, loading } = useArticle();
  const { recordOpen, recordCompleted } = useApp();
  const end = useCompletedRead(article, recordCompleted);
  const recorded = useRef('');

  useEffect(() => {
    if (!article) return;
    document.title = `${article.title} · NewsSprint`;
    if (recorded.current !== article.id) {
      recorded.current = article.id;
      recordOpen(article);
    }
  }, [article, recordOpen]);

  if (loading) return <Skeletons count={1} />;
  if (error) return <ErrorState error={error} />;

  const excerpt = cleanContent(article.content);

  return (
    <article className="ns-article">
      {article.category && <Link to={`/${article.category}`} className="ns-kicker">{categoryLabel(article.category)}</Link>}
      <h1>{article.title}</h1>
      <ArticleMeta article={article} />
      <div className="d-flex flex-wrap gap-2 my-3">
        <Link to={`${articlePath(article)}/summary`} state={{ article }} className="btn btn-sm btn-ink">AI summary</Link>
        <BookmarkButton article={article} withLabel />
      </div>
      <ArticleImage article={article} eager />
      {article.description && <p className="ns-standfirst">{article.description}</p>}
      {excerpt && excerpt !== article.description && <p>{excerpt}</p>}
      <div ref={end} />
      <div className="ns-panel mt-4">
        <p className="ns-muted small mb-2">NewsSprint shows the excerpt supplied by the news provider. The full story is on the publisher’s site.</p>
        <a className="btn btn-sm btn-outline-secondary" href={article.url} target="_blank" rel="noopener noreferrer">Read full story at {article.source.name} ↗</a>
      </div>
    </article>
  );
}
