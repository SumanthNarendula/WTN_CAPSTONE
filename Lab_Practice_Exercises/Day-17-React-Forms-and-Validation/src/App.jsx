import { useState } from 'react';
import ControlledStudentForm from './components/ControlledStudentForm.jsx';
import UncontrolledStudentForm from './components/UncontrolledStudentForm.jsx';
import './App.css';

function App() {
  const [records, setRecords] = useState([]);

  function handleAddStudent(student) {
    setRecords((prev) => [student, ...prev]);
  }

  return (
    <div className="container">
      <header className="hero">
        <span className="hero-badge">Exercise 04 - React.js</span>
        <h1>Forms &amp; Validation: Controlled vs. Uncontrolled</h1>
        <p>
          Compare a React state-driven form with real-time validation side by
          side against a DOM ref-driven uncontrolled form using{' '}
          <code>useRef</code>.
        </p>
      </header>

      <main>
        <div className="forms-grid">
          <ControlledStudentForm onAddStudent={handleAddStudent} />
          <UncontrolledStudentForm onAddStudent={handleAddStudent} />
        </div>

        <section className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-header">
            <h2>Registered Students ({records.length})</h2>
          </div>
          {records.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>
              Submit either form above to see newly registered student records
              appear here.
            </p>
          ) : (
            <div className="table-wrapper">
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Roll No</th>
                    <th>Email</th>
                    <th>Dept</th>
                    <th>Gender</th>
                    <th>Marks</th>
                    <th>Form Type</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((student) => (
                    <tr key={student.id}>
                      <td><strong>{student.name}</strong></td>
                      <td>{student.rollNumber}</td>
                      <td>{student.email}</td>
                      <td>{student.department}</td>
                      <td>{student.gender}</td>
                      <td>{student.marks}</td>
                      <td>
                        <span
                          className={`tag ${
                            student.source === 'Controlled'
                              ? 'tag-controlled'
                              : 'tag-uncontrolled'
                          }`}
                        >
                          {student.source}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <h2>Side-by-Side Comparison Summary</h2>
          </div>
          <div className="table-wrapper">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>Aspect</th>
                  <th>Controlled Form (useState)</th>
                  <th>Uncontrolled Form (useRef)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Source of Truth</strong></td>
                  <td>React component state</td>
                  <td>The DOM input elements themselves</td>
                </tr>
                <tr>
                  <td><strong>Re-renders on Typing</strong></td>
                  <td>Yes — re-renders on every change</td>
                  <td>No — reads values only on submit</td>
                </tr>
                <tr>
                  <td><strong>Real-Time Validation</strong></td>
                  <td>Easy and instantaneous</td>
                  <td>Typically performed on submit</td>
                </tr>
                <tr>
                  <td><strong>Programmatic Reset / Value</strong></td>
                  <td><code>setFormData(INITIAL_FORM)</code></td>
                  <td><code>formRef.current.reset()</code></td>
                </tr>
                <tr>
                  <td><strong>Recommended Use Case</strong></td>
                  <td>Complex forms, live validation, dynamic fields</td>
                  <td>Simple quick forms, file inputs, legacy DOM integration</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer className="footer">
        WTN Full-Stack Practice &bull; Exercise 04: Forms &amp; Validation
      </footer>
    </div>
  );
}

export default App;
