import { useCallback, useEffect, useMemo, useState } from 'react';
import { studentApi } from './api/studentApi.js';

const emptyForm = { studentName: '', department: 'CSE', email: '', marks: 0 };

function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setStudents(await studentApi.getAll());
    } catch (err) {
      setError(err.message || 'Unable to load students. Start the Spring Boot Student Service on port 8081.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return students;
    return students.filter((student) =>
      [student.studentName, student.department, student.email]
        .join(' ')
        .toLowerCase()
        .includes(term),
    );
  }, [students, search]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: name === 'marks' ? Number(value) : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSuccess('');

    if (!form.studentName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) || form.marks < 0 || form.marks > 100) {
      setError('Name is required, email must be valid, and marks must be between 0 and 100.');
      return;
    }

    try {
      if (editingId) {
        await studentApi.update(editingId, form);
        setSuccess('Student updated successfully.');
      } else {
        await studentApi.create(form);
        setSuccess('Student created successfully.');
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadStudents();
    } catch (err) {
      setError(err.message || 'Request failed.');
    }
  }

  function startEdit(student) {
    setEditingId(student.id);
    setForm({
      studentName: student.studentName,
      department: student.department,
      email: student.email,
      marks: student.marks,
    });
    setError('');
    setSuccess('');
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this student?')) return;
    try {
      await studentApi.remove(id);
      setSuccess('Student deleted successfully.');
      if (editingId === id) {
        setEditingId(null);
        setForm(emptyForm);
      }
      await loadStudents();
    } catch (err) {
      setError(err.message || 'Delete failed.');
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>Student Management Mini-Project</h1>
          <p>React 18 + Spring Boot REST API (HTTP CRUD, search, loading and error states)</p>
        </div>
      </header>

      <main>
        {error && <div className="banner error">{error}</div>}
        {success && <div className="banner success">{success}</div>}

        <section className="card">
          <h2>{editingId ? `Edit Student #${editingId}` : 'Add Student'}</h2>
          <form onSubmit={handleSubmit} className="form-grid">
            <label>
              Name
              <input name="studentName" value={form.studentName} onChange={handleChange} placeholder="Aarav Sharma" />
            </label>
            <label>
              Department
              <select name="department" value={form.department} onChange={handleChange}>
                <option>CSE</option>
                <option>ECE</option>
                <option>IT</option>
              </select>
            </label>
            <label>
              Email
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="aarav@wtn.edu" />
            </label>
            <label>
              Marks (0-100)
              <input name="marks" type="number" min="0" max="100" value={form.marks} onChange={handleChange} />
            </label>
            <div className="form-actions">
              <button type="submit">{editingId ? 'Update Student' : 'Add Student'}</button>
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                  setError('');
                }}
              >
                Reset
              </button>
            </div>
          </form>
        </section>

        <section className="card">
          <div className="list-header">
            <h2>Students</h2>
            <input
              className="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, department, or email"
            />
            <button type="button" className="secondary" onClick={loadStudents} disabled={loading}>
              {loading ? 'Loading...' : 'Refresh'}
            </button>
          </div>

          {loading ? (
            <p className="muted">Loading students...</p>
          ) : filtered.length === 0 ? (
            <p className="muted">No students found. Add one or adjust the search.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Email</th>
                  <th>Marks</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((student) => (
                  <tr key={student.id}>
                    <td>{student.id}</td>
                    <td>{student.studentName}</td>
                    <td>{student.department}</td>
                    <td>{student.email}</td>
                    <td>{student.marks}</td>
                    <td className="actions">
                      <button type="button" onClick={() => startEdit(student)}>Edit</button>
                      <button type="button" className="danger" onClick={() => handleDelete(student.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
