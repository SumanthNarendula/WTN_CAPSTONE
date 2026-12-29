import { useCallback, useState } from 'react';
import withLogger from './hoc/withLogger.jsx';
import withLoading from './hoc/withLoading.jsx';
import StudentCard from './components/StudentCard.jsx';
import StudentDetails from './components/StudentDetails.jsx';
import StudentDataProvider from './components/StudentDataProvider.jsx';
import FilterableList from './components/FilterableList.jsx';
import './App.css';

// Wrap components with HOCs
const LoggedStudentCard = withLogger(StudentCard, 'StudentCard');
const LoggedStudentDetails = withLogger(StudentDetails, 'StudentDetails');
const LoadableStudentDetails = withLoading(
  LoggedStudentDetails,
  'Fetching student profile...'
);

const DEMO_STUDENTS = [
  { id: 1, name: 'Aarav Sharma', department: 'CSE', email: 'aarav@college.edu', marks: 92 },
  { id: 2, name: 'Priya Reddy', department: 'ECE', email: 'priya@college.edu', marks: 85 },
  { id: 3, name: 'Rohan Nair', department: 'IT', email: 'rohan@college.edu', marks: 74 },
];

function App() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [highlight, setHighlight] = useState(false);
  const [showCard, setShowCard] = useState(true);
  const [logs, setLogs] = useState([]);
  const [viewMode, setViewMode] = useState('cards');

  const addLog = useCallback((message) => {
    const time = new Date().toLocaleTimeString('en-US', { hour12: false });
    setLogs((prev) => [{ id: `${Date.now()}-${Math.random()}`, time, message }, ...prev.slice(0, 29)]);
  }, []);

  const currentStudent = DEMO_STUDENTS[selectedIndex];

  function handleCycleStudent() {
    setSelectedIndex((prev) => (prev + 1) % DEMO_STUDENTS.length);
  }

  function handleSimulateLoad() {
    setIsLoading(true);
    addLog('[withLoading] Started simulated async fetch (1.2s)');
    setTimeout(() => {
      setIsLoading(false);
      addLog('[withLoading] Finished loading — rendering StudentDetails');
    }, 1200);
  }

  return (
    <div className="container">
      <header className="hero">
        <span className="hero-badge">Exercise 06 - React.js</span>
        <h1>Higher-Order Components (HOC) &amp; Render Props</h1>
        <p>
          Two classic React composition patterns for reusing cross-cutting logic:
          logging, loading states, data providing, and list filtering.
        </p>
      </header>

      {/* Part 1: HOC Pattern */}
      <section className="section-card">
        <div className="section-header">
          <h2>1. Higher-Order Components: withLogger &amp; withLoading</h2>
          <span className="pill pill-hoc">HOC Pattern</span>
        </div>

        <div className="controls">
          <button type="button" className="btn btn-primary" onClick={handleCycleStudent}>
            Switch Student Prop ({currentStudent.name})
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setHighlight((prev) => !prev)}
          >
            Toggle Highlight ({highlight ? 'ON' : 'OFF'})
          </button>
          <button type="button" className="btn btn-teal" onClick={handleSimulateLoad}>
            Simulate Loading (withLoading)
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowCard((prev) => !prev)}
          >
            {showCard ? 'Unmount StudentCard' : 'Mount StudentCard'}
          </button>
        </div>

        <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
          {showCard ? (
            <LoggedStudentCard
              student={currentStudent}
              highlight={highlight}
              onLog={addLog}
            />
          ) : (
            <div className="spinner-box">StudentCard unmounted — check log below.</div>
          )}

          <LoadableStudentDetails
            isLoading={isLoading}
            student={currentStudent}
            showEmail
            onLog={addLog}
          />
        </div>

        <h3 style={{ fontSize: '0.95rem', marginBottom: '0.5rem' }}>
          HOC Logger Output ({logs.length} entries)
        </h3>
        <div className="log-box">
          {logs.length === 0 ? (
            <div className="log-line">Interact with the controls above to view HOC logs.</div>
          ) : (
            logs.map((entry) => (
              <div key={entry.id} className="log-line">
                <span style={{ color: '#94a3b8' }}>[{entry.time}]</span>{' '}
                <span>{entry.message}</span>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Part 2: Render Props Pattern */}
      <section className="section-card">
        <div className="section-header">
          <h2>2. Render Props: StudentDataProvider &amp; FilterableList</h2>
          <span className="pill pill-render">Render Props Pattern</span>
        </div>

        <StudentDataProvider
          render={({ students, sortBy, setSortBy, totalCount, averageMarks }) => (
            <div>
              <div className="controls">
                <span className="meta">
                  Total: <strong>{totalCount}</strong> &bull; Avg Marks:{' '}
                  <strong>{averageMarks}%</strong>
                </span>
                <button
                  type="button"
                  className={`btn ${sortBy === 'name' ? 'btn-teal' : 'btn-secondary'}`}
                  onClick={() => setSortBy('name')}
                >
                  Sort by Name
                </button>
                <button
                  type="button"
                  className={`btn ${sortBy === 'marks' ? 'btn-teal' : 'btn-secondary'}`}
                  onClick={() => setSortBy('marks')}
                >
                  Sort by Marks
                </button>
                <button
                  type="button"
                  className={`btn ${viewMode === 'cards' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setViewMode('cards')}
                >
                  Card View
                </button>
                <button
                  type="button"
                  className={`btn ${viewMode === 'table' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setViewMode('table')}
                >
                  Table View
                </button>
              </div>

              <FilterableList
                items={students}
                placeholder="Filter by name or department..."
                filterFn={(student, q) => {
                  const term = q.trim().toLowerCase();
                  return (
                    !term ||
                    student.name.toLowerCase().includes(term) ||
                    student.department.toLowerCase().includes(term)
                  );
                }}
              >
                {(filtered) =>
                  viewMode === 'cards' ? (
                    <div className="filter-list-grid">
                      {filtered.map((student) => (
                        <StudentCard key={student.id} student={student} />
                      ))}
                    </div>
                  ) : (
                    <table className="compact-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Name</th>
                          <th>Department</th>
                          <th>Email</th>
                          <th>Marks</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((student) => (
                          <tr key={student.id}>
                            <td>#{student.id}</td>
                            <td><strong>{student.name}</strong></td>
                            <td>{student.department}</td>
                            <td>{student.email}</td>
                            <td>{student.marks}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )
                }
              </FilterableList>
            </div>
          )}
        />
      </section>

      <footer className="footer">
        WTN Full-Stack Practice &bull; Exercise 06: HOC &amp; Render Props
      </footer>
    </div>
  );
}

export default App;
