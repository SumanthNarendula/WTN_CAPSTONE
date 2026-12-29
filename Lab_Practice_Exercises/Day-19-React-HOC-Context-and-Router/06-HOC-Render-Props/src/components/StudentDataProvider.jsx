import { useState } from 'react';

const INITIAL_STUDENTS = [
  { id: 1, name: 'Aarav Sharma', department: 'CSE', email: 'aarav@college.edu', marks: 92 },
  { id: 2, name: 'Priya Reddy', department: 'ECE', email: 'priya@college.edu', marks: 85 },
  { id: 3, name: 'Rohan Nair', department: 'IT', email: 'rohan@college.edu', marks: 74 },
  { id: 4, name: 'Sneha Kulkarni', department: 'CSE', email: 'sneha@college.edu', marks: 89 },
  { id: 5, name: 'Vikram Deshmukh', department: 'IT', email: 'vikram@college.edu', marks: 48 },
];

/**
 * Render Props Component: manages student data & sorting state
 * and delegates UI rendering to the consumer's `render` function.
 */
function StudentDataProvider({ render }) {
  const [students] = useState(INITIAL_STUDENTS);
  const [sortBy, setSortBy] = useState('name');

  const sortedStudents = [...students].sort((a, b) => {
    if (sortBy === 'marks') return b.marks - a.marks;
    return a.name.localeCompare(b.name);
  });

  const averageMarks = (
    students.reduce((sum, s) => sum + s.marks, 0) / students.length
  ).toFixed(1);

  return render({
    students: sortedStudents,
    sortBy,
    setSortBy,
    totalCount: students.length,
    averageMarks,
  });
}

export default StudentDataProvider;
