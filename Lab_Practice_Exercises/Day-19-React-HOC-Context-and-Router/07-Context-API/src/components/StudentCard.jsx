import { useStudents } from '../context/StudentContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function StudentCard({ student }) {
  const { selectedId, selectStudent, deleteStudent } = useStudents();
  const { isAuthenticated } = useAuth();
  const isSelected = student.id === selectedId;

  return (
    <article className={`student-card ${isSelected ? 'selected' : ''}`}>
      <h3>{student.name}</h3>
      <p className="muted">
        #{student.id} &bull; {student.department}
      </p>
      <p className="muted">{student.email}</p>
      <span className="marks-badge">{student.marks} / 100</span>

      <div className="card-actions">
        <button
          type="button"
          className={`btn ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => selectStudent(student.id)}
        >
          {isSelected ? 'Selected' : 'Select'}
        </button>
        {isAuthenticated && (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => deleteStudent(student.id)}
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
}

export default StudentCard;
