import { CATEGORIES } from '../constants';

export default function CategoryPicker({ selected, onChange, label }) {
  const toggle = (id) => onChange(selected.includes(id) ? selected.filter((c) => c !== id) : [...selected, id]);
  return (
    <div className="ns-chips" role="group" aria-label={label}>
      {CATEGORIES.map((c) => (
        <button key={c.id} type="button" className="ns-chip" aria-pressed={selected.includes(c.id)} onClick={() => toggle(c.id)}>{c.label}</button>
      ))}
    </div>
  );
}
