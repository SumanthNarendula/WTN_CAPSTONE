import StudentCard from './StudentCard.jsx';

function StudentList({
  students = [],
  selectedId = null,
  endorsementMap = {},
  onSelectStudent = () => {},
}) {
  return (
    <section aria-label="Student list">
      <h2 className="section-heading">
        <span>Student Cards ({students.length})</span>
      </h2>

      {students.length === 0 ? (
        <div className="details-panel empty-details">
          <p>No students match the selected department filter.</p>
        </div>
      ) : (
        <div className="student-grid">
          {students.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              isSelected={student.id === selectedId}
              endorsements={endorsementMap[student.id] || 0}
              onSelect={onSelectStudent}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default StudentList;
