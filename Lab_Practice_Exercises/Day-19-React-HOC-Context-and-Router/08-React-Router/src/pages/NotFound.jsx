import { Link, useLocation } from 'react-router-dom';

function NotFound() {
  const location = useLocation();

  return (
    <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
      <p style={{ fontSize: '3.5rem', fontWeight: 800, color: 'var(--danger)' }}>
        404
      </p>
      <h1>Page Not Found</h1>
      <p className="muted" style={{ margin: '0.65rem 0 1.25rem' }}>
        No route matched <code>{location.pathname}</code>.
      </p>
      <Link to="/" className="btn btn-primary">
        Return Home
      </Link>
    </div>
  );
}

export default NotFound;
