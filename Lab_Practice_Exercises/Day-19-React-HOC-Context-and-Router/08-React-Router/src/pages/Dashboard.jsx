import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function Dashboard() {
  const { user } = useAuth();

  return (
    <div>
      <div className="card">
        <span className="badge" style={{ marginBottom: '0.5rem' }}>
          Protected Route Active
        </span>
        <h1>Welcome, {user.name}</h1>
        <p className="muted">
          Use the nested navigation below to switch child routes rendered via{' '}
          <code>&lt;Outlet /&gt;</code>.
        </p>
      </div>

      <div className="dashboard-layout">
        <nav className="subnav" aria-label="Dashboard sections">
          <NavLink to="/dashboard/profile" className="subnav-link">
            Profile
          </NavLink>
          <NavLink to="/dashboard/enrolled-courses" className="subnav-link">
            Enrolled Courses
          </NavLink>
          <NavLink to="/dashboard/marks" className="subnav-link">
            Marks &amp; Grades
          </NavLink>
        </nav>

        <section className="card">
          <Outlet />
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
