import { Link } from 'react-router-dom';
import { students } from '../data/portalData.js';

function Students() {
  return (
    <div>
      <h1>Students Directory</h1>
      <p className="muted">
        Select a student to view their dynamic route at{' '}
        <code>/students/:id</code>.
      </p>

      <div className="grid-cards">
        {students.map((student) => (
          <article key={student.id} className="item-card">
            <h3>{student.name}</h3>
            <p className="muted">
              {student.rollNumber} &bull; {student.department}
            </p>
            <span className="badge">{student.marks} / 100</span>
            <div style={{ marginTop: '0.6rem' }}>
              <Link to={`/students/${student.id}`} className="btn btn-primary">
                View Profile →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default Students;
