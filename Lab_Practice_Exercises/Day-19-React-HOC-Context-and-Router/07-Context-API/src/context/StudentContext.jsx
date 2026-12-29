import { createContext, useContext, useState } from 'react';

const INITIAL_STUDENTS = [
  { id: 1, name: 'Aarav Sharma', department: 'CSE', email: 'aarav@college.edu', marks: 91 },
  { id: 2, name: 'Priya Reddy', department: 'ECE', email: 'priya@college.edu', marks: 85 },
  { id: 3, name: 'Rohan Nair', department: 'IT', email: 'rohan@college.edu', marks: 76 },
  { id: 4, name: 'Sneha Kulkarni', department: 'CSE', email: 'sneha@college.edu', marks: 89 },
];

const StudentContext = createContext(null);

export function StudentProvider({ children }) {
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [selectedId, setSelectedId] = useState(INITIAL_STUDENTS[0].id);

  function addStudent(studentData) {
    const nextId =
      students.length > 0 ? Math.max(...students.map((s) => s.id)) + 1 : 1;
    const newStudent = {
      id: nextId,
      name: studentData.name.trim(),
      department: studentData.department,
      email: studentData.email.trim(),
      marks: Number(studentData.marks),
    };
    setStudents((prev) => [newStudent, ...prev]);
    setSelectedId(nextId);
  }

  function deleteStudent(id) {
    setStudents((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      if (selectedId === id) {
        setSelectedId(updated[0]?.id ?? null);
      }
      return updated;
    });
  }

  function selectStudent(id) {
    setSelectedId(id);
  }

  const selectedStudent = students.find((s) => s.id === selectedId) || null;

  return (
    <StudentContext.Provider
      value={{
        students,
        selectedId,
        selectedStudent,
        addStudent,
        deleteStudent,
        selectStudent,
      }}
    >
      {children}
    </StudentContext.Provider>
  );
}

export function useStudents() {
  const context = useContext(StudentContext);
  if (!context) {
    throw new Error('useStudents must be used inside a StudentProvider');
  }
  return context;
}
