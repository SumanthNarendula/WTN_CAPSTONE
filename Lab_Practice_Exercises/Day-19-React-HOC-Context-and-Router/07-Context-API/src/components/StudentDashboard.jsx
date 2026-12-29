import { useStudents } from '../context/StudentContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import StudentCard from './StudentCard.jsx';

function StudentDashboard() {
  const { students } = useStudents();
  const { theme } = useTheme();
  const { isAuthenticated } = useAuth();

  const avgMarks =
    students.length > 0
      ? (
          students.reduce((sum, s) => sum + s.marks, 0) / students.length
        ).toFixed(1)
      : '0.0';

  const topScore =
    students.length > 0 ? Math.max(...students.map((s) => s.marks)) : 0;

  return (
    <section className="panel">
      <h2>Student Dashboard (Zero Props Passed!)</h2>

      <p className="tree-note">
        Notice that <code>App</code> passes <strong>no props</strong> to{' '}
        <code>Navbar</code>, <code>Sidebar</code>, <code>StudentDashboard</code>,
        or <code>StudentCard</code>. Every component reads and updates shared
        state directly from <code>ThemeContext</code>, <code>AuthContext</code>,
        and <code>StudentContext</code>.
      </p>

      <div className="stats-strip">
        <div className="stat-card">
          <div className="stat-val">{students.length}</div>
          <div className="stat-lbl">Total Students</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{avgMarks}%</div>
          <div className="stat-lbl">Average Marks</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{topScore}</div>
          <div className="stat-lbl">Top Score</div>
        </div>
        <div className="stat-card">
          <div className="stat-val" style={{ fontSize: '1.1rem', textTransform: 'uppercase' }}>
            {theme}
          </div>
          <div className="stat-lbl">Active Theme</div>
        </div>
      </div>

      {!isAuthenticated && (
        <p className="tree-note" style={{ borderLeftColor: 'var(--danger)' }}>
          Read-only guest mode: Log in via the top-right Navbar button to enable
          adding and deleting students.
        </p>
      )}

      {students.length === 0 ? (
        <p className="muted">No students in context. Add one from the Sidebar.</p>
      ) : (
        <div className="cards-grid">
          {students.map((student) => (
            <StudentCard key={student.id} student={student} />
          ))}
        </div>
      )}
    </section>
  );
}

export default StudentDashboard;
