// Single-series horizontal or vertical bars; values are printed, not colour-coded.
export default function BarChart({ data, horizontal, label }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className={horizontal ? 'ns-hbars' : 'ns-vbars'} aria-label={label}>
      {data.map((d) => (
        <li key={d.key} title={`${d.title || d.label}: ${d.value}`} aria-label={`${d.title || d.label}: ${d.value}`}>
          <span className="ns-bar-value" aria-hidden="true">{d.value || ''}</span>
          <span className="ns-bar-track" aria-hidden="true">
            <span className="ns-bar" style={{ [horizontal ? 'width' : 'height']: `${(d.value / max) * 100}%` }} />
          </span>
          <span className="ns-bar-label" aria-hidden="true">{d.label}</span>
        </li>
      ))}
    </ul>
  );
}
