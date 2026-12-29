import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useStudents } from '../context/StudentContext.jsx';

function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, login, logout } = useAuth();
  const { students } = useStudents();

  return (
    <header className="navbar">
      <div className="brand">
        <span className="brand-dot" />
        <h1>Context API Student Portal ({students.length})</h1>
      </div>

      <div className="nav-actions">
        <button type="button" className="btn btn-secondary" onClick={toggleTheme}>
          Theme: {theme === 'light' ? 'Light' : 'Dark'}
        </button>

        {isAuthenticated ? (
          <>
            <span className="user-pill">
              <strong>{user.name}</strong> ({user.role})
            </span>
            <button type="button" className="btn btn-danger" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => login('Dr. Anjali Rao', 'Faculty Admin')}
          >
            Login as Faculty
          </button>
        )}
      </div>
    </header>
  );
}

export default Navbar;
