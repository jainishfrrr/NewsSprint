import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CATEGORIES, COUNTRIES } from '../constants';
import { useApp } from '../context/AppContext';
import useNews from '../hooks/useNews';
import { dayKey } from '../utils/format';
import NewsFeed from '../components/NewsFeed';
import SectionHeading from '../components/SectionHeading';
import { EmptyState } from '../components/States';

export default function Search() {
  const { country } = useApp();
  const [query, setQuery] = useSearchParams();
  const filters = {
    q: query.get('q') || '',
    category: query.get('category') || '',
    // Absent: follow the header country. "all": no country filter.
    country: query.get('country') || country,
    from: query.get('from') || '',
    to: query.get('to') || '',
    sort: query.get('sort') || '',
  };
  const active = Boolean(filters.q || filters.category);
  const feed = useNews('search', { ...filters, country: filters.country === 'all' ? '' : filters.country }, { enabled: active });
  const [form, setForm] = useState(filters);
  const [message, setMessage] = useState('');

  useEffect(() => { document.title = 'Search · NewsSprint'; }, []);
  // Keep the form in step with the URL (header search, back button, country change).
  const signature = JSON.stringify(filters);
  useEffect(() => { setForm(JSON.parse(signature)); setMessage(''); }, [signature]);

  const field = (name) => ({ id: name, value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  const submit = (event) => {
    event.preventDefault();
    if (!form.q.trim() && !form.category) return setMessage('Enter a keyword or choose a category.');
    if (form.from && form.to && form.from > form.to) return setMessage('The start date must be before the end date.');
    setMessage('');
    const next = {};
    Object.entries({ ...form, q: form.q.trim() }).forEach(([key, value]) => {
      if (value && !(key === 'country' && value === country && !query.get('country'))) next[key] = value;
    });
    setQuery(next);
  };

  const today = dayKey();

  return (
    <>
      <SectionHeading level={1} title="Search" />
      <form className="ns-panel row g-3 mb-4" onSubmit={submit}>
        <div className="col-12">
          <label htmlFor="q" className="form-label">Keyword</label>
          <input type="search" className="form-control" maxLength={150} placeholder="e.g. ISRO, budget, cricket" {...field('q')} />
        </div>
        <div className="col-sm-6 col-lg-3">
          <label htmlFor="category" className="form-label">Category</label>
          <select className="form-select" {...field('category')}>
            <option value="">All news</option>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
        <div className="col-sm-6 col-lg-3">
          <label htmlFor="country" className="form-label">Country</label>
          <select className="form-select" {...field('country')}>
            <option value="all">All countries</option>
            {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
        </div>
        <div className="col-sm-6 col-lg-2">
          <label htmlFor="from" className="form-label">From</label>
          <input type="date" className="form-control" max={today} {...field('from')} />
        </div>
        <div className="col-sm-6 col-lg-2">
          <label htmlFor="to" className="form-label">To</label>
          <input type="date" className="form-control" max={today} {...field('to')} />
        </div>
        <div className="col-sm-6 col-lg-2">
          <label htmlFor="sort" className="form-label">Sort</label>
          <select className="form-select" {...field('sort')} disabled={Boolean(form.category)}>
            <option value="">Newest</option>
            <option value="relevance">Relevance</option>
          </select>
        </div>
        <div className="col-12 d-flex flex-wrap align-items-center gap-3">
          <button type="submit" className="btn btn-ink">Search</button>
          <button type="button" className="btn btn-link ns-muted p-0" onClick={() => setQuery({})}>Clear</button>
          <span className="ns-muted small">With a category, GNews searches its top headlines only. Date range and history depend on your GNews plan.</span>
        </div>
        {message && <div className="col-12 text-danger small" role="alert">{message}</div>}
      </form>
      {active
        ? <NewsFeed feed={feed} emptyText="Try a broader keyword, another country or a wider date range." />
        : <EmptyState title="Search the news">Enter a keyword or choose a category to begin.</EmptyState>}
    </>
  );
}
