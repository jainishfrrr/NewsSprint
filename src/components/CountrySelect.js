import { COUNTRIES } from '../constants';
import { useApp } from '../context/AppContext';

export default function CountrySelect({ id = 'country', className = '' }) {
  const { country, setCountry } = useApp();
  return (
    <select id={id} className={`form-select form-select-sm ${className}`} aria-label="News country" value={country} onChange={(e) => setCountry(e.target.value)}>
      {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
    </select>
  );
}
