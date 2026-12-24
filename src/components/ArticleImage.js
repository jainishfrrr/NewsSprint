import { useState } from 'react';

export default function ArticleImage({ article, eager }) {
  const [failed, setFailed] = useState('');
  const show = article.image && failed !== article.image;
  return (
    <div className="ns-image">
      {show ? (
        <img src={article.image} alt="" loading={eager ? 'eager' : 'lazy'} referrerPolicy="no-referrer" onError={() => setFailed(article.image)} />
      ) : (
        <span className="ns-image-fallback">{article.source.name}</span>
      )}
    </div>
  );
}
