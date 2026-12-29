export const studentsData = [
  {
    id: 1,
    rollNumber: '22CSE101',
    name: 'Aarav Sharma',
    department: 'CSE',
    semester: 6,
    email: 'aarav.sharma@college.edu',
    marks: 92,
    attendance: 95,
    skills: ['React', 'Java', 'Spring Boot', 'MySQL'],
    mentor: 'Dr. K. Ramanathan',
  },
  {
    id: 2,
    rollNumber: '22ECE114',
    name: 'Priya Reddy',
    department: 'ECE',
    semester: 6,
    email: 'priya.reddy@college.edu',
    marks: 86,
    attendance: 91,
    skills: ['Embedded C', 'JavaScript', 'React', 'IoT'],
    mentor: 'Prof. S. Meenakshi',
  },
  {
    id: 3,
    rollNumber: '22IT108',
    name: 'Rohan Nair',
    department: 'IT',
    semester: 4,
    email: 'rohan.nair@college.edu',
    marks: 74,
    attendance: 84,
    skills: ['Node.js', 'Express', 'MongoDB', 'CSS'],
    mentor: 'Prof. V. Arvind',
  },
  {
    id: 4,
    rollNumber: '22CSE129',
    name: 'Sneha Kulkarni',
    department: 'CSE',
    semester: 6,
    email: 'sneha.kulkarni@college.edu',
    marks: 89,
    attendance: 93,
    skills: ['TypeScript', 'React', 'Python', 'Docker'],
    mentor: 'Dr. K. Ramanathan',
  },
  {
    id: 5,
    rollNumber: '22IT121',
    name: 'Vikram Deshmukh',
    department: 'IT',
    semester: 4,
    email: 'vikram.d@college.edu',
    marks: 48,
    attendance: 68,
    skills: ['HTML', 'CSS', 'JavaScript'],
    mentor: 'Prof. V. Arvind',
  },
  {
    id: 6,
    rollNumber: '22ECE132',
    name: 'Ananya Verma',
    department: 'ECE',
    semester: 6,
    email: 'ananya.verma@college.edu',
    marks: 79,
    attendance: 88,
    skills: ['Verilog', 'React', 'REST APIs'],
    mentor: 'Prof. S. Meenakshi',
  },
];

export function getInitials(name = 'Student') {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() || '')
    .slice(0, 2)
    .join('');
}

export function getGradeLabel(marks) {
  if (marks >= 90) return 'O (Outstanding)';
  if (marks >= 80) return 'A+ (Excellent)';
  if (marks >= 70) return 'A (Very Good)';
  if (marks >= 60) return 'B (Good)';
  if (marks >= 50) return 'C (Pass)';
  return 'F (Needs Attention)';
}
