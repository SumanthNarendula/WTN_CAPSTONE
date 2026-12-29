import { useState } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import StudentList from './components/StudentList.jsx';
import StudentDetails from './components/StudentDetails.jsx';
import { studentsData } from './data/students.js';
import './App.css';

const DEPARTMENTS = ['ALL', 'CSE', 'ECE', 'IT'];

function App() {
  const [selectedDepartment, setSelectedDepartment] = useState('ALL');
  const [selectedStudentId, setSelectedStudentId] = useState(studentsData[0].id);
  const [endorsementMap, setEndorsementMap] = useState({
    1: 3,
    2: 2,
    4: 1,
  });

  const filteredStudents =
    selectedDepartment === 'ALL'
      ? studentsData
      : studentsData.filter(
          (student) => student.department === selectedDepartment
        );

  const selectedStudent =
    studentsData.find((student) => student.id === selectedStudentId) || null;

  const averageMarks =
    filteredStudents.length > 0
      ? Math.round(
          filteredStudents.reduce((sum, student) => sum + student.marks, 0) /
            filteredStudents.length
        )
      : 0;

  function handleSelectStudent(student) {
    setSelectedStudentId(student.id);
  }

  function handleEndorseStudent(studentId) {
    setEndorsementMap((prev) => ({
      ...prev,
      [studentId]: (prev[studentId] || 0) + 1,
    }));
  }

  return (
    <div className="page-shell">
      <Header
        badge="Exercise 02 - React.js"
        title="Student Directory Portal"
        subtitle="Functional components, props destructuring, default values, and callback props."
        totalStudents={filteredStudents.length}
        averageMarks={averageMarks}
      />

      <main className="main-content">
        <div className="toolbar">
          <div>
            <strong>Filter by Department:</strong>
          </div>
          <div className="filter-buttons" role="group" aria-label="Department filter">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept}
                type="button"
                className={`filter-btn ${selectedDepartment === dept ? 'active' : ''}`}
                onClick={() => setSelectedDepartment(dept)}
              >
                {dept}
              </button>
            ))}
          </div>
        </div>

        <div className="workspace-grid">
          <StudentList
            students={filteredStudents}
            selectedId={selectedStudentId}
            endorsementMap={endorsementMap}
            onSelectStudent={handleSelectStudent}
          />
          <StudentDetails
            student={selectedStudent}
            endorsements={
              selectedStudent ? endorsementMap[selectedStudent.id] || 0 : 0
            }
            onEndorse={handleEndorseStudent}
          />
        </div>
      </main>

      <Footer
        course="WTN Full-Stack Practice"
        exercise="Exercise 02: Components & Props"
      />
    </div>
  );
}

export default App;
