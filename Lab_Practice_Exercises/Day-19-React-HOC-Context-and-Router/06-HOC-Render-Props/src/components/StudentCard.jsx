function StudentCard({ student, highlight = false }) {
  return (
    <article
      className="student-card"
      style={highlight ? { borderColor: '#7c3aed', backgroundColor: '#faf5ff' } : undefined}
    >
      <h3>{student.name}</h3>
      <p className="meta">
        Dept: <strong>{student.department}</strong> &bull; ID: #{student.id}
      </p>
      <p style={{ marginTop: '0.5rem', fontSize: '0.92rem' }}>
        Marks: <strong>{student.marks} / 100</strong>
      </p>
    </article>
  );
}

export default StudentCard;
