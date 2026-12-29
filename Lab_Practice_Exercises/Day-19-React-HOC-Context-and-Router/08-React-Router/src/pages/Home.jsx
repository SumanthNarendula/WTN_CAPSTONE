import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function Home() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div>
      <section className="hero-card">
        <h1>Academic Portal with React Router v6</h1>
        <p>
          Explore public pages, dynamic routes (<code>/students/:id</code>,{' '}
          <code>/courses/:courseId</code>), active <code>NavLink</code>{' '}
          styling, nested dashboard routes, and a <code>ProtectedRoute</code>{' '}
          guard backed by <code>AuthContext</code>.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          <Link to="/students" className="btn btn-white">
            Browse Students
          </Link>
          <Link to="/courses" className="btn btn-white">
            Browse Courses
          </Link>
          <Link
            to={isAuthenticated ? '/dashboard' : '/login'}
            className="btn btn-primary"
            style={{ border: '1px solid rgba(255,255,255,0.4)' }}
          >
            {isAuthenticated
              ? `Open ${user.name}'s Dashboard`
              : 'Login to Access Dashboard'}
          </Link>
        </div>
      </section>

      <div className="grid-cards">
        <div className="item-card">
          <h3>Dynamic Routing</h3>
          <p className="muted">
            Click any student or course to navigate to{' '}
            <code>/students/:id</code> or <code>/courses/:courseId</code> via{' '}
            <code>useParams()</code>.
          </p>
        </div>
        <div className="item-card">
          <h3>Protected Route Guard</h3>
          <p className="muted">
            Visiting <code>/dashboard</code> while logged out redirects you to{' '}
            <code>/login</code> and returns you back after signing in.
          </p>
        </div>
        <div className="item-card">
          <h3>Nested Routes</h3>
          <p className="muted">
            The dashboard renders child views inside <code>&lt;Outlet /&gt;</code>{' '}
            for Profile, Enrolled Courses, and Marks.
          </p>
        </div>
        <div className="item-card">
          <h3>404 NotFound Handling</h3>
          <p className="muted">
            Try visiting an invalid path like{' '}
            <Link to="/unknown-route">/unknown-route</Link> to see the wildcard{' '}
            <code>*</code> route.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Home;
