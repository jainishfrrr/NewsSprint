import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/States';

export default function NotFound() {
  useEffect(() => { document.title = 'Page not found · NewsSprint'; }, []);
  return <EmptyState title="Page not found"><Link to="/">Back to the homepage</Link></EmptyState>;
}
