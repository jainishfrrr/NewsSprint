import { Link } from 'react-router-dom';
import { CATEGORIES } from '../constants';

export default function Footer() {
  return (
    <footer className="ns-footer">
      <div className="container">
        <div className="row g-4">
          <div className="col-12 col-md-5">
            <Link to="/" className="ns-brand">News<span>Sprint</span></Link>
            <p className="ns-muted mt-2 mb-0">Headlines from publishers around the world, via GNews. Stories belong to their publishers.</p>
          </div>
          <div className="col-7 col-md-4">
            <h2 className="ns-kicker">Sections</h2>
            <ul className="ns-footer-grid">
              {CATEGORIES.map((c) => <li key={c.id}><Link to={c.path}>{c.label}</Link></li>)}
            </ul>
          </div>
          <div className="col-5 col-md-3">
            <h2 className="ns-kicker">You</h2>
            <ul className="list-unstyled mb-0">
              <li><Link to="/bookmarks">Bookmarks</Link></li>
              <li><Link to="/stats">Reading stats</Link></li>
              <li><Link to="/settings">Settings</Link></li>
            </ul>
          </div>
        </div>
        <p className="ns-muted small mt-4 mb-0">© {new Date().getFullYear()} NewsSprint. Your bookmarks, interests and statistics stay in this browser.</p>
      </div>
    </footer>
  );
}
