import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from './Icon';

export default function SearchForm({ onDone }) {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const submit = (event) => {
    event.preventDefault();
    const term = q.trim();
    navigate(term ? `/search?q=${encodeURIComponent(term)}` : '/search');
    setQ('');
    onDone?.();
  };
  return (
    <form role="search" className="ns-search" onSubmit={submit}>
      <Icon name="search" />
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search news" aria-label="Search news" maxLength={150} />
    </form>
  );
}
