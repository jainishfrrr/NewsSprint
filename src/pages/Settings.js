import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import CountrySelect from '../components/CountrySelect';
import CategoryPicker from '../components/CategoryPicker';
import SectionHeading from '../components/SectionHeading';
import { notificationsSupported, POLL_MINUTES, showNotification } from '../hooks/useNotifications';

function NotificationSettings() {
  const { alerts, setAlerts } = useApp();
  const supported = notificationsSupported();
  const [permission, setPermission] = useState(supported ? Notification.permission : 'unsupported');
  const [message, setMessage] = useState('');
  const on = alerts.enabled && permission === 'granted';

  const enable = async () => {
    setMessage('');
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === 'granted') setAlerts({ ...alerts, enabled: true });
    else setMessage('Permission was not granted, so notifications stay off.');
  };

  const test = () => showNotification('NewsSprint test', { body: 'Notifications are working.', tag: 'newssprint-test' })
    .then(() => setMessage('Test notification sent.'))
    .catch(() => setMessage('This browser could not show a notification.'));

  return (
    <section className="ns-panel">
      <h2 className="ns-section-title">Headline notifications</h2>
      <p className="ns-muted small">
        NewsSprint checks for new matching headlines every {POLL_MINUTES} minutes <strong>while a NewsSprint tab is open</strong>. Background push is not set up, so nothing arrives after you close the site. On the free GNews plan headlines are delayed by 12 hours.
      </p>
      {!supported && <p className="ns-notice">This browser does not support notifications.</p>}
      {permission === 'denied' && <p className="ns-notice">Notifications are blocked. Allow them in your browser’s site settings.</p>}
      {supported && (
        <>
          <div className="d-flex flex-wrap gap-2 mb-3">
            {on
              ? <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setAlerts({ ...alerts, enabled: false })}>Disable notifications</button>
              : <button type="button" className="btn btn-sm btn-ink" onClick={enable} disabled={permission === 'denied'}>Enable notifications</button>}
            {on && <button type="button" className="btn btn-sm btn-outline-secondary" onClick={test}>Send test</button>}
            <span className="ns-muted small align-self-center">{on ? 'On' : 'Off'}</span>
          </div>
          <h3 className="h6">Notify me about</h3>
          <CategoryPicker label="Notification categories" selected={alerts.categories} onChange={(categories) => setAlerts({ ...alerts, categories })} />
          {on && !alerts.categories.length && <p className="ns-notice mt-2">Choose at least one category.</p>}
        </>
      )}
      {message && <p className="small mt-2 mb-0" role="status">{message}</p>}
    </section>
  );
}

export default function Settings() {
  const { theme, toggleTheme, preferences, setPreferences } = useApp();
  const [status, setStatus] = useState(null);

  useEffect(() => {
    document.title = 'Settings · NewsSprint';
    let active = true;
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((d) => active && setStatus(d))
      .catch(() => active && setStatus({ offline: true }));
    return () => { active = false; };
  }, []);

  return (
    <>
      <SectionHeading level={1} title="Settings">Saved in this browser. No account needed.</SectionHeading>
      <div className="ns-stack ns-narrow">
        <section className="ns-panel">
          <h2 className="ns-section-title">Appearance and region</h2>
          <div className="d-flex flex-wrap align-items-center gap-3">
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={toggleTheme}>Use {theme === 'dark' ? 'light' : 'dark'} theme</button>
            <label htmlFor="settings-country" className="ns-muted small">Country</label>
            <CountrySelect id="settings-country" className="w-auto" />
          </div>
        </section>
        <section className="ns-panel">
          <h2 className="ns-section-title">Interests</h2>
          <p className="ns-muted small">Used for your personalised feed.</p>
          <CategoryPicker label="Interests" selected={preferences} onChange={setPreferences} />
        </section>
        <NotificationSettings />
        <section className="ns-panel">
          <h2 className="ns-section-title">Server setup</h2>
          {!status && <p className="ns-muted mb-0">Checking…</p>}
          {status?.offline && <p className="mb-0">The API server is not reachable. Start it with <code>npm run server</code>.</p>}
          {status && !status.offline && (
            <ul className="mb-0">
              <li>News (GNEWS_API_KEY): <strong>{status.news ? 'configured' : 'missing'}</strong></li>
              <li>AI summaries (AI_API_KEY, AI_BASE_URL, AI_MODEL): <strong>{status.ai ? 'configured' : 'not configured'}</strong></li>
              <li>Background push: <strong>not available</strong></li>
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
