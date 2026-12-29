import { Link, useParams } from 'react-router-dom';
import { students } from '../data/portalData.js';

function StudentDetail() {
  const { id } = useParams();
  const student = students.find((s) => String(s.id) === String(id));

  if (!student) {
    return (
      <div className="card">
        <h2>Student Not Found</h2>
        <p className="muted" style={{ margin: '0.75rem 0 1rem' }}>
          No student record exists for ID <code>{id}</code>.
        </p>
        <Link to="/students" className="btn btn-secondary">
          ← Back to Students
        </Link>
      </div>
    );
  }

  return (
    <div className="card">
      <p className="muted" style={{ marginBottom: '0.5rem' }}>
        Dynamic Route: <code>/students/{id}</code>
      </p>
      <h1>{student.name}</h1>
      <p className="muted" style={{ marginBottom: '1rem' }}>
        {student.rollNumber} &bull; Department: {student.department} &bull;
        Semester {student.semester}
      </p>

      <table className="data-table" style={{ marginBottom: '1.25rem' }}>
        <tbody>
          <tr>
            <th>Student ID</th>
            <td>#{student.id}</td>
          </tr>
          <tr>
            <th>Email</th>
            <td>{student.email}</td>
          </tr>
          <tr>
            <th>Marks</th>
            <td><strong>{student.marks} / 100</strong></td>
          </tr>
          <tr>
            <th>About</th>
            <td>{student.bio}</td>
          </tr>
        </tbody>
      </table>

      <Link to="/students" className="btn btn-secondary">
        ← Back to Students List
      </Link>
    </div>
  );
}

export default StudentDetail;
