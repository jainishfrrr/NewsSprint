import { Link } from 'react-router-dom';
import { categoryLabel } from '../constants';
import { timeAgo } from '../utils/format';
import ArticleImage from './ArticleImage';
import BookmarkButton from './BookmarkButton';
import Icon from './Icon';

export const articlePath = (article) => `/article/${article.id}`;

export function ArticleMeta({ article }) {
  return (
    <div className="ns-meta">
      <span className="ns-source">{article.source.name}</span>
      {article.publishedAt && <time dateTime={article.publishedAt}>{timeAgo(article.publishedAt)}</time>}
    </div>
  );
}

// variant: "card" (grid), "lead" (hero) or "row" (compact list).
export default function ArticleCard({ article, variant = 'card', note, rank }) {
  const state = { article };
  const Heading = variant === 'lead' ? 'h2' : 'h3';
  return (
    <article className={`ns-card ns-card-${variant}`}>
      {rank && <span className="ns-rank" aria-hidden="true">{rank}</span>}
      <Link to={articlePath(article)} state={state} className="ns-card-media" tabIndex={-1} aria-hidden="true">
        <ArticleImage article={article} eager={variant === 'lead'} />
      </Link>
      <div className="ns-card-body">
        {(note || article.category) && <span className="ns-kicker">{note || categoryLabel(article.category)}</span>}
        <Heading className="ns-title"><Link to={articlePath(article)} state={state}>{article.title}</Link></Heading>
        {variant !== 'row' && article.description && <p className="ns-desc">{article.description}</p>}
        <div className="ns-card-foot">
          <ArticleMeta article={article} />
          <div className="ns-actions">
            <Link to={`${articlePath(article)}/summary`} state={state} className="ns-icon-btn" aria-label={`AI summary: ${article.title}`} title="AI summary"><Icon name="spark" /></Link>
            <BookmarkButton article={article} />
          </div>
        </div>
      </div>
    </article>
  );
}

export function ArticleGrid({ articles, note }) {
  return (
    <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
      {articles.map((article) => (
        <div className="col" key={article.id}><ArticleCard article={article} note={note?.(article)} /></div>
      ))}
    </div>
  );
}
