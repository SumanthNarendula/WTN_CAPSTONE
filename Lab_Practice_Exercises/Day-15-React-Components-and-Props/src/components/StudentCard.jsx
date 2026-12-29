import { getInitials } from '../data/students.js';

function StudentCard({
  student,
  isSelected = false,
  endorsements = 0,
  onSelect = () => {},
}) {
  const { id, name, rollNumber, department, marks } = student;

  let marksClass = 'marks-low';
  if (marks >= 80) {
    marksClass = 'marks-high';
  } else if (marks >= 50) {
    marksClass = 'marks-mid';
  }

  return (
    <article
      className={`student-card ${isSelected ? 'selected' : ''}`}
      onClick={() => onSelect(student)}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect(student);
        }
      }}
      aria-pressed={isSelected}
    >
      <div className="card-top">
        <div className="avatar">{getInitials(name)}</div>
        <div>
          <h3 className="student-name">{name}</h3>
          <p className="student-meta">
            {rollNumber} &bull; {department}
          </p>
        </div>
      </div>

      <p className="student-meta">
        Student ID: #{id} &bull; Endorsements: <strong>{endorsements}</strong>
      </p>

      <div className="card-footer">
        <span className={`marks-pill ${marksClass}`}>{marks} / 100</span>
        <span className="view-link">
          {isSelected ? 'Selected' : 'View details →'}
        </span>
      </div>
    </article>
  );
}

export default StudentCard;
