import { useApp } from '../context/AppContext';
import Icon from './Icon';

export default function BookmarkButton({ article, withLabel }) {
  const { isBookmarked, toggleBookmark } = useApp();
  const saved = isBookmarked(article.id);
  const label = saved ? 'Remove bookmark' : 'Save to read later';
  return (
    <button type="button" className={`${withLabel ? 'btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-2' : 'ns-icon-btn'} ${saved ? 'is-saved' : ''}`} onClick={() => toggleBookmark(article)} aria-pressed={saved} aria-label={withLabel ? undefined : label} title={label}>
      <Icon name="bookmark" filled={saved} />
      {withLabel && (saved ? 'Saved' : 'Save')}
    </button>
  );
}
