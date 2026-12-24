import { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ArticleGrid } from '../components/ArticleCard';
import SectionHeading from '../components/SectionHeading';
import { EmptyState } from '../components/States';

export default function Bookmarks() {
  const { bookmarks } = useApp();
  useEffect(() => { document.title = 'Bookmarks · NewsSprint'; }, []);
  return (
    <>
      <SectionHeading level={1} title="Bookmarks">{bookmarks.length} saved to read later, stored in this browser.</SectionHeading>
      {bookmarks.length
        ? <ArticleGrid articles={bookmarks} />
        : <EmptyState title="Nothing saved yet">Use the bookmark button on any story to keep it here.</EmptyState>}
    </>
  );
}
