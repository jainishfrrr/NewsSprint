import { useEffect } from 'react';
import { categoryLabel } from '../constants';
import { useApp } from '../context/AppContext';
import { lastDays, streak } from '../utils/stats';
import BarChart from '../components/BarChart';
import SectionHeading from '../components/SectionHeading';
import { EmptyState } from '../components/States';

export default function Stats() {
  const { stats, resetStats } = useApp();
  useEffect(() => { document.title = 'Reading statistics · NewsSprint'; }, []);

  const days = lastDays(stats.days, 14);
  const favourites = Object.entries(stats.categories).sort((a, b) => b[1] - a[1]);
  const today = days[days.length - 1];
  const tiles = [
    ['Articles opened', stats.totalOpens],
    ['Completed reads', stats.totalCompleted],
    ['Opened today', today.opens],
    ['Day streak', streak(stats.days)],
  ];

  return (
    <>
      <SectionHeading level={1} title="Reading statistics">Stored only in this browser.</SectionHeading>
      <div className="row row-cols-2 row-cols-lg-4 g-3 mb-4">
        {tiles.map(([label, value]) => (
          <div className="col" key={label}><div className="ns-panel ns-tile"><strong>{value}</strong><span>{label}</span></div></div>
        ))}
      </div>
      {!stats.totalOpens && <EmptyState title="No reading activity yet">Open a story and your activity appears here.</EmptyState>}
      {stats.totalOpens > 0 && (
        <div className="row g-4">
          <div className="col-lg-7">
            <div className="ns-panel h-100">
              <h2 className="ns-section-title">Articles opened, last 14 days</h2>
              <BarChart label="Articles opened per day" data={days.map((d) => ({
                key: d.key, value: d.opens, label: d.date.getDate(),
                title: d.date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
              }))} />
            </div>
          </div>
          <div className="col-lg-5">
            <div className="ns-panel h-100">
              <h2 className="ns-section-title">Favourite categories</h2>
              {favourites.length
                ? <BarChart horizontal label="Opens by category" data={favourites.map(([id, value]) => ({ key: id, value, label: categoryLabel(id) }))} />
                : <p className="ns-muted">Articles found through search have no category.</p>}
            </div>
          </div>
        </div>
      )}
      <p className="ns-muted small mt-4">
        A completed read means you stayed on an article page long enough and reached the end of its excerpt. Reading on the publisher’s site cannot be measured.
      </p>
      {stats.totalOpens > 0 && (
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => window.confirm('Delete your reading statistics?') && resetStats()}>Reset statistics</button>
      )}
    </>
  );
}
