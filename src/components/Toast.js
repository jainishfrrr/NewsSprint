import { useApp } from '../context/AppContext';

export default function Toast() {
  const { toast } = useApp();
  return <div className={`ns-toast ${toast ? 'is-visible' : ''}`} role="status">{toast}</div>;
}
