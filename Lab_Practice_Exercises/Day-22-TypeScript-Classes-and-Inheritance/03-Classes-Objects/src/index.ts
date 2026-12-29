/**
 * WTN Full-Stack Practice - TypeScript Exercise 03: Runner
 */

import { Student } from "./Student.ts";
import { StudentManager } from "./StudentManager.ts";

const manager = new StudentManager();

console.log("=== 1. Creating Students ===");
manager.addStudent({ studentName: "Aarav Sharma", department: "Computer Science", email: "aarav.sharma@wtn.edu", marks: 92 });
manager.addStudent({ studentName: "Diya Patel", department: "Information Technology", email: "diya.patel@wtn.edu", marks: 85 });
manager.addStudent({ studentName: "Rohan Verma", department: "Computer Science", email: "rohan.verma@wtn.edu", marks: 74 });
manager.addStudent({ studentName: "Ananya Iyer", department: "Electronics", email: "ananya.iyer@wtn.edu", marks: 88 });
manager.addStudent({ studentName: "Kabir Reddy", department: "Mechanical", email: "kabir.reddy@wtn.edu", marks: 35 });

console.log(`Total Student instances created: ${Student.getTotalCreated()}`);
for (const student of manager.getAllStudents()) {
  console.log(student.getSummary());
}

console.log("\n=== 2. Validation via Setters & Duplicate Email Guard ===");
try {
  manager.updateStudent(5, { marks: 115 });
} catch (err) {
  console.log("Caught invalid marks error:", (err as Error).message);
}

try {
  manager.addStudent({ studentName: "Duplicate User", department: "CSE", email: "aarav.sharma@wtn.edu", marks: 70 });
} catch (err) {
  console.log("Caught duplicate email error:", (err as Error).message);
}

console.log("\n=== 3. Update Student (#5 Kabir Reddy re-exam) ===");
const updated = manager.updateStudent(5, { marks: 62 });
console.log("Updated:", updated.getSummary());

console.log("\n=== 4. Read by ID & Custom Queries ===");
const fetched = manager.getStudentById(1);
console.log("By ID #1:", fetched?.toJSON());

console.log("Department = Computer Science:", manager.getByDepartment("Computer Science").map((s) => s.studentName));
console.log("Search 'ya':", manager.searchByName("ya").map((s) => s.studentName));
console.log("Marks > 80:", manager.getMarksGreaterThan(80).map((s) => `${s.studentName} (${s.marks})`));

console.log("\n=== 5. Delete Student (#3 Rohan Verma) ===");
const removed = manager.deleteStudent(3);
console.log("Deleted:", removed.getSummary());

console.log("\n=== 6. Final Roster & Statistics ===");
for (const student of manager.getAllStudents()) {
  console.log(student.getSummary());
}

const stats = manager.getStatistics();
console.log({
  total: stats.total,
  passed: stats.passed,
  failed: stats.failed,
  averageMarks: stats.averageMarks,
  topper: stats.topper?.studentName ?? "N/A",
});
