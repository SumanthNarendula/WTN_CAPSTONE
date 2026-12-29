/**
 * WTN Full-Stack Practice - TypeScript Exercise 04: Full Demo Runner
 */

import type { CourseInfo, Gradable } from "./interfaces.ts";
import { Student } from "./Student.ts";
import { UndergraduateStudent } from "./UndergraduateStudent.ts";
import { PostgraduateStudent } from "./PostgraduateStudent.ts";
import { InMemoryRepository, StudentService } from "./StudentService.ts";

const studentService = new StudentService();

console.log("=== 1. Enrolling Polymorphic Student Subtypes ===");
studentService.enroll(
  new UndergraduateStudent(1, "Aarav Sharma", "Computer Science", "aarav.sharma@wtn.edu", 89, 6, "Distributed Systems", true)
);
studentService.enroll(
  new UndergraduateStudent(2, "Diya Patel", "Information Technology", "diya.patel@wtn.edu", 74, 4, "Cloud Computing", false)
);
studentService.enroll(
  new PostgraduateStudent(3, "Meera Nair", "Computer Science", "meera.nair@wtn.edu", 93, "Fault-Tolerant Microservices", "Dr. K. Rao", 12)
);
studentService.enroll(
  new PostgraduateStudent(4, "Kabir Reddy", "Electronics", "kabir.reddy@wtn.edu", 46, "Low-Power IoT Nodes", "Dr. S. Menon", 10)
);
studentService.enroll(
  new Student(5, "Rohan Verma", "Mechanical", "rohan.verma@wtn.edu", 82)
);

console.log("\n=== 2. Polymorphic Display (Student base reference) ===");
for (const student of studentService.getAll()) {
  console.log(student.getProfileSummary());
}

console.log("\n=== 3. Interface Polymorphism (Gradable[]) ===");
const gradables: Gradable[] = studentService.getAll();
gradables.forEach((item, index) => {
  const s = studentService.getAll()[index];
  console.log(`${s.studentName.padEnd(14)} -> Grade: ${item.calculateGrade().padEnd(16)} | Passed: ${item.isPassed()}`);
});

console.log("\n=== 4. Notice UG vs PG Pass Rules ===");
console.log("Kabir Reddy (PG, marks=46) fails because PG pass threshold is 50 (UG threshold is 40).");
console.log("Aarav Sharma (UG, marks=89, capstone=true) earns A+ via +2 capstone bonus.");

console.log("\n=== 5. Generic Repository Reused for Courses ===");
const courseRepo = new InMemoryRepository<CourseInfo>();
courseRepo.save({ id: 1, courseCode: "CS401", courseName: "Full-Stack Web Engineering", credits: 4, department: "Computer Science" });
courseRepo.save({ id: 2, courseCode: "CS402", courseName: "Microservices Architecture", credits: 4, department: "Computer Science" });
courseRepo.save({ id: 3, courseCode: "IT305", courseName: "Database Management Systems", credits: 3, department: "Information Technology" });
console.log(`Stored ${courseRepo.count()} courses in InMemoryRepository<CourseInfo>:`);
courseRepo.findAll().forEach((c) => console.log(`  - [${c.courseCode}] ${c.courseName} (${c.credits} cr)`));

console.log("\n=== 6. Pagination & Sorting (page=0, size=3, marks desc) ===");
const page0 = studentService.getPaged(0, 3, "marks", "desc");
console.log(`Page ${page0.page + 1}/${page0.totalPages} (Total: ${page0.totalElements}):`);
page0.content.forEach((s) => console.log(`  #${s.id} ${s.studentName} - ${s.marks} (${s.getRole()})`));

console.log("\n=== 7. Department Query & Deletion ===");
console.log("Computer Science:", studentService.getByDepartment("Computer Science").map((s) => s.studentName));
console.log("Removed #2:", studentService.remove(2));
console.log("Remaining count:", studentService.getAll().length);
