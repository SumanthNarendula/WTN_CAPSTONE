/**
 * CommonJS helper module providing student analytics & formatting utilities.
 */

function calculateAverage(students) {
  if (!Array.isArray(students) || students.length === 0) {
    return 0;
  }
  const total = students.reduce((sum, student) => sum + Number(student.marks || 0), 0);
  return Number((total / students.length).toFixed(2));
}

function getGrade(marks) {
  if (marks >= 90) return 'O';
  if (marks >= 80) return 'A+';
  if (marks >= 70) return 'A';
  if (marks >= 60) return 'B+';
  if (marks >= 50) return 'B';
  return 'F';
}

function findTopScorer(students) {
  if (!Array.isArray(students) || students.length === 0) {
    return null;
  }
  return students.reduce((top, current) =>
    current.marks > top.marks ? current : top
  );
}

function groupByDepartment(students) {
  return students.reduce((acc, student) => {
    const dept = student.department || 'UNKNOWN';
    if (!acc[dept]) {
      acc[dept] = [];
    }
    acc[dept].push(student.studentName);
    return acc;
  }, {});
}

function formatStudentSummary(student) {
  return `#${student.id} ${student.studentName} (${student.department}) - ${student.marks} marks [Grade ${getGrade(student.marks)}]`;
}

module.exports = {
  calculateAverage,
  getGrade,
  findTopScorer,
  groupByDepartment,
  formatStudentSummary,
};
