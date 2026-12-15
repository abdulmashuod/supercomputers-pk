import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/Auth.jsx';
import { Spinner } from './ui.jsx';

export default function RequireAuth({ children }) {
  const { user, ready } = useAuth(); const loc = useLocation();
  if (!ready) return <div className="container" style={{ padding: 64 }}><Spinner /> Checking your session…</div>;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
  return children;
}
