import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { CATEGORIES } from '../constants';
import { useApp } from '../context/AppContext';
import CountrySelect from './CountrySelect';
import SearchForm from './SearchForm';
import Icon from './Icon';

const SECTIONS = [
  { to: '/', label: 'Home' },
  { to: '/trending', label: 'Trending' },
  { to: '/feed', label: 'For you' },
  { to: '/bookmarks', label: 'Bookmarks' },
  { to: '/stats', label: 'Stats' },
  { to: '/settings', label: 'Settings' },
];

export default function Header() {
  const { theme, toggleTheme, bookmarks } = useApp();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <header className="ns-header">
      <div className="container">
        <div className="ns-topbar">
          <Link to="/" className="ns-brand">News<span>Sprint</span></Link>
          <div className="ns-search-slot"><SearchForm onDone={() => setOpen(false)} /></div>
          <CountrySelect id="header-country" className="ns-country" />
          <button type="button" className="ns-icon-btn" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
          <button type="button" className="ns-icon-btn d-lg-none" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="sections" aria-label="Menu">
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
        <nav id="sections" className={`ns-sections ${open ? 'is-open' : ''}`} aria-label="Sections">
          {SECTIONS.map((s) => (
            <NavLink key={s.to} to={s.to} end>
              {s.label}
              {s.to === '/bookmarks' && bookmarks.length > 0 && <span className="ns-count">{bookmarks.length}</span>}
            </NavLink>
          ))}
        </nav>
      </div>
      <nav className="ns-categories" aria-label="News categories">
        <div className="container">
          {CATEGORIES.map((c) => <NavLink key={c.id} to={c.path}>{c.label}</NavLink>)}
        </div>
      </nav>
    </header>
  );
}
