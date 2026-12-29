function StudentDetails({ student, showEmail = true }) {
  const status = student.marks >= 50 ? 'PASS' : 'NEEDS IMPROVEMENT';
  return (
    <div className="student-card">
      <h3>Detailed Profile: {student.name}</h3>
      <p className="meta">Department: {student.department}</p>
      {showEmail && <p className="meta">Email: {student.email}</p>}
      <p style={{ marginTop: '0.55rem', fontSize: '0.92rem' }}>
        Score: <strong>{student.marks}%</strong> &bull; Standing:{' '}
        <strong style={{ color: student.marks >= 50 ? '#15803d' : '#b91c1c' }}>
          {status}
        </strong>
      </p>
    </div>
  );
}

export default StudentDetails;
