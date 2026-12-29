import { getGradeLabel, getInitials } from '../data/students.js';

function StudentDetails({
  student = null,
  endorsements = 0,
  onEndorse = () => {},
}) {
  if (!student) {
    return (
      <aside className="details-panel empty-details">
        <h2>No Student Selected</h2>
        <p>Click any student card on the left to inspect their full profile.</p>
      </aside>
    );
  }

  const {
    id,
    rollNumber,
    name,
    department,
    semester,
    email,
    marks,
    attendance,
    skills = [],
    mentor = 'Unassigned',
  } = student;

  const isPassing = marks >= 50;

  return (
    <aside className="details-panel" aria-label="Selected student details">
      <div className="details-header">
        <div className="avatar avatar-lg">{getInitials(name)}</div>
        <div>
          <h2>{name}</h2>
          <p className="student-meta">
            {rollNumber} &bull; Dept: {department}
          </p>
        </div>
      </div>

      <div className="detail-rows">
        <div className="detail-row">
          <span className="detail-label">Student ID</span>
          <span className="detail-value">#{id}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Semester</span>
          <span className="detail-value">Semester {semester}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Email</span>
          <span className="detail-value">{email}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Marks</span>
          <span className="detail-value">{marks} / 100</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Grade</span>
          <span className="detail-value">{getGradeLabel(marks)}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Result</span>
          <span
            className={`marks-pill ${isPassing ? 'marks-high' : 'marks-low'}`}
          >
            {isPassing ? 'PASS' : 'NEEDS IMPROVEMENT'}
          </span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Attendance</span>
          <span className="detail-value">{attendance}%</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Faculty Mentor</span>
          <span className="detail-value">{mentor}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Endorsements</span>
          <span className="detail-value">{endorsements}</span>
        </div>
      </div>

      <div>
        <span className="detail-label">Technical Skills</span>
        <div className="skills-wrap">
          {skills.map((skill) => (
            <span key={skill} className="skill-chip">
              {skill}
            </span>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="btn-endorse"
        onClick={() => onEndorse(id)}
      >
        + Endorse {name.split(' ')[0]} ({endorsements})
      </button>
    </aside>
  );
}

export default StudentDetails;
