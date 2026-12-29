import { useState } from 'react';
import { useStudents } from '../context/StudentContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function Sidebar() {
  const { selectedStudent, addStudent } = useStudents();
  const { isAuthenticated } = useAuth();

  const [name, setName] = useState('');
  const [department, setDepartment] = useState('CSE');
  const [email, setEmail] = useState('');
  const [marks, setMarks] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim() || !email.trim() || marks === '') {
      setError('Please complete all fields.');
      return;
    }
    const numericMarks = Number(marks);
    if (Number.isNaN(numericMarks) || numericMarks < 0 || numericMarks > 100) {
      setError('Marks must be between 0 and 100.');
      return;
    }

    addStudent({ name, department, email, marks: numericMarks });
    setName('');
    setEmail('');
    setMarks('');
    setError('');
  }

  return (
    <aside className="sidebar-stack">
      <div className="panel">
        <h2>Selected Student (Context)</h2>
        {selectedStudent ? (
          <div className="selected-box">
            <p><strong>{selectedStudent.name}</strong></p>
            <p className="muted">ID: #{selectedStudent.id}</p>
            <p className="muted">Dept: {selectedStudent.department}</p>
            <p className="muted">Email: {selectedStudent.email}</p>
            <p style={{ marginTop: '0.4rem' }}>
              Marks: <strong>{selectedStudent.marks} / 100</strong>
            </p>
          </div>
        ) : (
          <p className="muted">Select a student card to view details here.</p>
        )}
      </div>

      <div className="panel">
        <h2>Add Student</h2>
        {!isAuthenticated ? (
          <p className="muted">
            Please log in from the Navbar to add or delete students.
          </p>
        ) : (
          <form className="form-stack" onSubmit={handleSubmit}>
            <input
              type="text"
              className="input"
              placeholder="Student Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <select
              className="select"
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
            >
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="IT">IT</option>
              <option value="MECH">MECH</option>
            </select>
            <input
              type="email"
              className="input"
              placeholder="Email Address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <input
              type="number"
              className="input"
              placeholder="Marks (0–100)"
              min="0"
              max="100"
              value={marks}
              onChange={(event) => setMarks(event.target.value)}
            />
            {error && <p style={{ color: 'var(--danger)', fontSize: '0.82rem' }}>{error}</p>}
            <button type="submit" className="btn btn-primary">
              + Add to Context
            </button>
          </form>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
