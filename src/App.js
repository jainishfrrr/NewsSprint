import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import useNotifications from './hooks/useNotifications';
import Header from './components/Header';
import Footer from './components/Footer';
import Toast from './components/Toast';
import { CATEGORIES } from './constants';
import Home from './pages/Home';
import CategoryPage from './pages/CategoryPage';
import Trending from './pages/Trending';
import Search from './pages/Search';
import Bookmarks from './pages/Bookmarks';
import Feed from './pages/Feed';
import ArticlePage from './pages/ArticlePage';
import SummaryPage from './pages/SummaryPage';
import Stats from './pages/Stats';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';

function Shell() {
  const { pathname } = useLocation();
  useNotifications();

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main" className="container ns-main">
        <Routes>
          <Route path="/" element={<Home />} />
          {CATEGORIES.map((c) => (
            <Route key={c.id} path={c.path} element={<CategoryPage key={c.id} category={c.id} />} />
          ))}
          <Route path="/trending" element={<Trending />} />
          <Route path="/search" element={<Search />} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="/feed" element={<Feed />} />
          <Route path="/article/:id" element={<ArticlePage />} />
          <Route path="/article/:id/summary" element={<SummaryPage />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </AppProvider>
  );
}
