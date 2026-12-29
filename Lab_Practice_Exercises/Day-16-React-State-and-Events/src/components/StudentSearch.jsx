import { useState } from 'react';

const STUDENTS = [
  { id: 1, name: 'Aarav Sharma', department: 'CSE', email: 'aarav@college.edu', marks: 91 },
  { id: 2, name: 'Priya Reddy', department: 'ECE', email: 'priya@college.edu', marks: 85 },
  { id: 3, name: 'Rohan Nair', department: 'IT', email: 'rohan@college.edu', marks: 73 },
  { id: 4, name: 'Sneha Kulkarni', department: 'CSE', email: 'sneha@college.edu', marks: 88 },
  { id: 5, name: 'Karthik Rao', department: 'MECH', email: 'karthik@college.edu', marks: 64 },
  { id: 6, name: 'Ananya Verma', department: 'ECE', email: 'ananya@college.edu', marks: 79 },
  { id: 7, name: 'Vikram Deshmukh', department: 'IT', email: 'vikram@college.edu', marks: 45 },
  { id: 8, name: 'Meera Iyer', department: 'CSE', email: 'meera@college.edu', marks: 94 },
];

const DEPARTMENTS = ['ALL', 'CSE', 'ECE', 'IT', 'MECH'];

function StudentSearch() {
  const [searchTerm, setSearchTerm] = useState('');
  const [department, setDepartment] = useState('ALL');

  const filteredStudents = STUDENTS.filter((student) => {
    const matchesDept =
      department === 'ALL' || student.department === department;
    const query = searchTerm.trim().toLowerCase();
    const matchesQuery =
      query === '' ||
      student.name.toLowerCase().includes(query) ||
      student.email.toLowerCase().includes(query) ||
      student.department.toLowerCase().includes(query);
    return matchesDept && matchesQuery;
  });

  function handleResetFilters() {
    setSearchTerm('');
    setDepartment('ALL');
  }

  return (
    <section className="panel">
      <h2>Live Student Search &amp; Department Filter</h2>
      <p className="panel-subtitle">
        Filters the student table in real time as you type or switch
        departments via <code>onChange</code> handlers.
      </p>

      <div className="search-bar-row">
        <input
          type="text"
          className="input"
          placeholder="Search by name, email, or department..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
        <select
          className="select"
          value={department}
          onChange={(event) => setDepartment(event.target.value)}
        >
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept === 'ALL' ? 'All Departments' : dept}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleResetFilters}
        >
          Reset
        </button>
      </div>

      <p style={{ fontSize: '0.88rem', color: 'var(--muted)', marginBottom: '0.75rem' }}>
        Showing <strong>{filteredStudents.length}</strong> of{' '}
        <strong>{STUDENTS.length}</strong> students
      </p>

      <div className="table-wrapper">
        {filteredStudents.length === 0 ? (
          <div className="empty-state">
            No students matched your search criteria. Try clearing filters.
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Student Name</th>
                <th>Department</th>
                <th>Email</th>
                <th>Marks</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => {
                const passed = student.marks >= 50;
                return (
                  <tr key={student.id}>
                    <td>#{student.id}</td>
                    <td><strong>{student.name}</strong></td>
                    <td>{student.department}</td>
                    <td>{student.email}</td>
                    <td>{student.marks} / 100</td>
                    <td>
                      <span
                        className={`status-pill ${passed ? 'pill-pass' : 'pill-fail'}`}
                        style={{ padding: '0.2rem 0.65rem', fontSize: '0.76rem' }}
                      >
                        {passed ? 'PASS' : 'FAIL'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

export default StudentSearch;
