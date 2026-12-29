import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <NavLink to="/" className="nav-brand">
        CampusRouter Portal
      </NavLink>

      <nav className="nav-links" aria-label="Primary navigation">
        <NavLink to="/" end className="nav-link">
          Home
        </NavLink>
        <NavLink to="/students" className="nav-link">
          Students
        </NavLink>
        <NavLink to="/courses" className="nav-link">
          Courses
        </NavLink>
        <NavLink to="/dashboard" className="nav-link">
          Dashboard
        </NavLink>
        <NavLink to="/about" className="nav-link">
          About
        </NavLink>

        {isAuthenticated ? (
          <button type="button" className="btn btn-danger" onClick={handleLogout}>
            Logout ({user.name.split(' ')[0]})
          </button>
        ) : (
          <NavLink to="/login" className="nav-link">
            Login
          </NavLink>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
