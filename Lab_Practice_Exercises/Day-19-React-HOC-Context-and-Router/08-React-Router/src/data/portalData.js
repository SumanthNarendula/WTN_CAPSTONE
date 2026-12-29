export const students = [
  {
    id: 1,
    name: 'Aarav Sharma',
    rollNumber: '22CSE101',
    department: 'CSE',
    email: 'aarav.sharma@college.edu',
    marks: 92,
    semester: 6,
    bio: 'Full-stack enthusiast focusing on React, Spring Boot, and cloud deployment.',
  },
  {
    id: 2,
    name: 'Priya Reddy',
    rollNumber: '22ECE114',
    department: 'ECE',
    email: 'priya.reddy@college.edu',
    marks: 86,
    semester: 6,
    bio: 'Interested in IoT web dashboards, embedded systems, and modern JavaScript.',
  },
  {
    id: 3,
    name: 'Rohan Nair',
    rollNumber: '22IT108',
    department: 'IT',
    email: 'rohan.nair@college.edu',
    marks: 78,
    semester: 4,
    bio: 'Enjoys building REST APIs with Node.js and responsive user interfaces.',
  },
  {
    id: 4,
    name: 'Sneha Kulkarni',
    rollNumber: '22CSE129',
    department: 'CSE',
    email: 'sneha.kulkarni@college.edu',
    marks: 90,
    semester: 6,
    bio: 'Focused on data structures, React architecture, and automated testing.',
  },
];

export const courses = [
  {
    courseId: 'CS301',
    title: 'React.js & Modern Frontend',
    credits: 4,
    instructor: 'Dr. Anjali Rao',
    duration: '14 Weeks',
    description: 'Components, hooks, context, routing, state patterns, and API integration.',
  },
  {
    courseId: 'CS302',
    title: 'Node.js & RESTful APIs',
    credits: 4,
    instructor: 'Prof. Arvind Kumar',
    duration: '12 Weeks',
    description: 'Core modules, buffers, streams, async filesystem, HTTP servers, and Express.',
  },
  {
    courseId: 'CS303',
    title: 'Spring Boot Full-Stack Backend',
    credits: 4,
    instructor: 'Dr. K. Ramanathan',
    duration: '14 Weeks',
    description: 'Spring Data JPA, validation, exception handling, CORS, and MySQL integration.',
  },
  {
    courseId: 'CS304',
    title: 'Database Management Systems',
    credits: 3,
    instructor: 'Prof. Meenakshi S.',
    duration: '12 Weeks',
    description: 'Relational modeling, normalization, SQL querying, transactions, and indexing.',
  },
];

export const enrolledMarks = [
  { courseId: 'CS301', course: 'React.js & Modern Frontend', internal: 28, external: 64, total: 92, grade: 'O' },
  { courseId: 'CS302', course: 'Node.js & RESTful APIs', internal: 26, external: 58, total: 84, grade: 'A+' },
  { courseId: 'CS303', course: 'Spring Boot Full-Stack Backend', internal: 27, external: 60, total: 87, grade: 'A+' },
  { courseId: 'CS304', course: 'Database Management Systems', internal: 24, external: 55, total: 79, grade: 'A' },
];
