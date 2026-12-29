/**
 * WTN Full-Stack Practice - TypeScript Exercise 02: Data Types
 *
 * Demonstrates:
 * - Primitive types: string, number, boolean, null, undefined, bigint, symbol
 * - Typed arrays (T[] and Array<T>)
 * - Tuples (fixed-length, mixed-type arrays)
 * - Numeric and string enums
 * - Union types and literal types
 * - Type aliases and typed object literals
 * - Type narrowing with `unknown`
 */

// 1. Primitive types
const universityName: string = "WTN Institute of Technology";
const totalStudents: number = 1200;
const enrollmentOpen: boolean = true;
const scholarshipAmount: bigint = 50000n;
const unassignedRemark: undefined = undefined;
const emptyMiddleName: null = null;
const recordKey: symbol = Symbol("studentRecord");

console.log("=== 1. Primitive Types ===");
console.log({
  universityName,
  totalStudents,
  enrollmentOpen,
  scholarshipAmount: scholarshipAmount.toString(),
  unassignedRemark,
  emptyMiddleName,
  recordKey: recordKey.toString(),
});

// 2. Typed arrays
const departmentNames: string[] = ["Computer Science", "Information Technology", "Electronics", "Mechanical"];
const sampleMarks: Array<number> = [92, 78, 85, 64, 91];

console.log("\n=== 2. Typed Arrays ===");
console.log("Departments:", departmentNames.join(", "));
console.log("Sample Marks:", sampleMarks);

// 3. Tuples (id, studentName, marks, passed)
type StudentTuple = [id: number, studentName: string, marks: number, passed: boolean];
const topStudentTuple: StudentTuple = [1, "Aarav Sharma", 92, true];
const [tupleId, tupleName, tupleMarks, tuplePassed] = topStudentTuple;

console.log("\n=== 3. Tuples ===");
console.log(`Tuple -> ID: ${tupleId}, Name: ${tupleName}, Marks: ${tupleMarks}, Passed: ${tuplePassed}`);

// 4. Enums
enum Department {
  CSE = "Computer Science",
  IT = "Information Technology",
  ECE = "Electronics",
  MECH = "Mechanical",
  CIVIL = "Civil Engineering",
}

enum EnrollmentStatus {
  Pending = 1,
  Active = 2,
  Graduated = 3,
  Withdrawn = 4,
}

console.log("\n=== 4. Enums ===");
console.log(`Department.CSE = ${Department.CSE}`);
console.log(`EnrollmentStatus.Active = ${EnrollmentStatus.Active} (${EnrollmentStatus[EnrollmentStatus.Active]})`);

// 5. Union types & literal types
type StudentIdentifier = number | string;
type LetterGrade = "A+" | "A" | "B" | "C" | "D" | "F";

function formatIdentifier(id: StudentIdentifier): string {
  if (typeof id === "number") {
    return `NUM-${id.toString().padStart(4, "0")}`;
  }
  return `STR-${id.toUpperCase()}`;
}

console.log("\n=== 5. Union & Literal Types ===");
console.log(formatIdentifier(7));
console.log(formatIdentifier("stu-2026"));

// 6. Type alias & canonical Student object
type StudentProfile = {
  readonly id: number;
  studentName: string;
  department: Department;
  email: string;
  marks: number;
  grade: LetterGrade;
  status: EnrollmentStatus;
  skills?: string[];
};

const studentProfile: StudentProfile = {
  id: 1,
  studentName: "Aarav Sharma",
  department: Department.CSE,
  email: "aarav.sharma@wtn.edu",
  marks: 92,
  grade: "A+",
  status: EnrollmentStatus.Active,
  skills: ["TypeScript", "Spring Boot", "MySQL"],
};

console.log("\n=== 6. Type Alias & Object ===");
console.log(studentProfile);

// 7. Safe narrowing with `unknown`
function describeUnknown(value: unknown): string {
  if (typeof value === "string") return `String of length ${value.length}: "${value}"`;
  if (typeof value === "number") return `Number squared: ${value * value}`;
  if (typeof value === "boolean") return `Boolean flag: ${value}`;
  return "Other value type";
}

console.log("\n=== 7. Unknown Type Narrowing ===");
console.log(describeUnknown("TypeScript"));
console.log(describeUnknown(9));
console.log(describeUnknown(true));
