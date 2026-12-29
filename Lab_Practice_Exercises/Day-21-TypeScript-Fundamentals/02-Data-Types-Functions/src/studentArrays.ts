/**
 * WTN Full-Stack Practice - TypeScript Exercise 02: Student Arrays & Loops
 *
 * Demonstrates:
 * - Canonical Student type (`id`, `studentName`, `department`, `email`, `marks`)
 * - Loops: `for`, `for..of`, `forEach`
 * - Array transformations: `map`, `filter`, `reduce`
 * - Sorting, grade distribution, and department averages
 */

export type Student = {
  id: number;
  studentName: string;
  department: string;
  email: string;
  marks: number;
};

function getGrade(marks: number): string {
  if (marks >= 90) return "A+";
  if (marks >= 80) return "A";
  if (marks >= 70) return "B";
  if (marks >= 60) return "C";
  if (marks >= 40) return "D";
  return "F";
}

const students: Student[] = [
  { id: 1, studentName: "Aarav Sharma", department: "Computer Science", email: "aarav.sharma@wtn.edu", marks: 92 },
  { id: 2, studentName: "Diya Patel", department: "Information Technology", email: "diya.patel@wtn.edu", marks: 85 },
  { id: 3, studentName: "Rohan Verma", department: "Computer Science", email: "rohan.verma@wtn.edu", marks: 74 },
  { id: 4, studentName: "Ananya Iyer", department: "Electronics", email: "ananya.iyer@wtn.edu", marks: 89 },
  { id: 5, studentName: "Kabir Reddy", department: "Mechanical", email: "kabir.reddy@wtn.edu", marks: 36 },
  { id: 6, studentName: "Meera Nair", department: "Computer Science", email: "meera.nair@wtn.edu", marks: 96 },
  { id: 7, studentName: "Vikram Singh", department: "Information Technology", email: "vikram.singh@wtn.edu", marks: 68 },
  { id: 8, studentName: "Sneha Rao", department: "Electronics", email: "sneha.rao@wtn.edu", marks: 54 },
];

// 1. Classic `for` loop (index-based access)
console.log("=== 1. Classic for Loop (Top 3 Entries) ===");
for (let i = 0; i < 3; i++) {
  const s = students[i];
  console.log(`${i + 1}. ${s.studentName} - ${s.marks}`);
}

// 2. `for..of` loop
console.log("\n=== 2. for..of Loop (All Students) ===");
for (const student of students) {
  console.log(`#${student.id} | ${student.studentName.padEnd(14)} | ${student.department.padEnd(22)} | ${student.marks} (${getGrade(student.marks)})`);
}

// 3. `forEach`
console.log("\n=== 3. forEach (Pass / Fail Status) ===");
students.forEach((s) => {
  const status = s.marks >= 40 ? "PASS" : "FAIL";
  console.log(`- ${s.studentName}: ${status}`);
});

// 4. `map` (transform to summary strings)
const emailDirectory: string[] = students.map((s) => `${s.studentName} <${s.email}>`);
console.log("\n=== 4. map (Email Directory) ===");
console.log(emailDirectory);

// 5. `filter` (CSE high scorers >= 80)
const cseToppers = students.filter(
  (s) => s.department === "Computer Science" && s.marks >= 80
);
console.log("\n=== 5. filter (Computer Science with marks >= 80) ===");
console.log(cseToppers.map((s) => `${s.studentName} (${s.marks})`));

// 6. `reduce` (average, highest, and department totals)
const totalMarks = students.reduce((acc, s) => acc + s.marks, 0);
const averageMarks = Number((totalMarks / students.length).toFixed(2));
const topper = students.reduce((best, current) =>
  current.marks > best.marks ? current : best
);

const deptStats = students.reduce<Record<string, { count: number; total: number }>>((acc, s) => {
  const entry = acc[s.department] ?? { count: 0, total: 0 };
  entry.count += 1;
  entry.total += s.marks;
  acc[s.department] = entry;
  return acc;
}, {});

console.log("\n=== 6. reduce (Aggregations) ===");
console.log(`Total Students : ${students.length}`);
console.log(`Class Average  : ${averageMarks}`);
console.log(`Class Topper   : ${topper.studentName} (${topper.marks})`);
console.log("Department Averages:");
for (const [dept, stat] of Object.entries(deptStats)) {
  console.log(`  - ${dept}: ${(stat.total / stat.count).toFixed(2)} (${stat.count} students)`);
}

// 7. Non-mutating sort by marks descending
const ranked = [...students].sort((a, b) => b.marks - a.marks);
console.log("\n=== 7. Ranked Leaderboard ===");
ranked.forEach((s, index) => {
  console.log(`Rank ${index + 1}: ${s.studentName} (${s.department}) - ${s.marks}`);
});
