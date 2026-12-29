/**
 * WTN Full-Stack Practice - TypeScript Exercise 01: Setup & Basics
 *
 * Demonstrates:
 * - TypeScript type annotations and type inference
 * - Variable declarations: const, let, and var (with scoping behavior)
 * - Basic console output and formatting
 * - Template literals and multi-line strings
 * - Canonical Student fields used across the WTN curriculum
 */

// 1. Constants (immutable bindings - preferred by default)
const courseTitle: string = "WTN Full-Stack Practice";
const moduleNumber: number = 1;
const strictModeEnabled: boolean = true;

// 2. Mutable variables with `let` (block-scoped)
let studentId: number = 101;
let studentName: string = "Aarav Sharma";
let department: string = "Computer Science";
let email: string = "aarav.sharma@wtn.edu";
let marks: number = 88.5;

// Type inference: TypeScript infers `string` and `number` automatically
const academicYear = "2026-2027";
let bonusMarks = 2.5;
marks = marks + bonusMarks;

// 3. `var` demonstration (function-scoped - avoid in modern TS/JS)
var legacyGreeting: string = "Hello from var (function-scoped)";

function demonstrateScoping(): void {
  if (true) {
    var functionScoped: string = "Accessible outside the if-block (var)";
    let blockScoped: string = "Only accessible inside the if-block (let)";
    const constBlockScoped: string = "Immutable and block-scoped (const)";
    console.log("Inside block:", { blockScoped, constBlockScoped });
  }
  console.log("Outside block (var leaks):", functionScoped);
}

// 4. Template literals (expression interpolation & multi-line strings)
const statusLabel: string = marks >= 40 ? "PASS" : "FAIL";
const summaryCard: string = `
==================================================
  ${courseTitle} - Exercise 0${moduleNumber}
==================================================
  Academic Year : ${academicYear}
  Strict Mode   : ${strictModeEnabled ? "Enabled" : "Disabled"}
  Student ID    : ${studentId}
  Student Name  : ${studentName}
  Department    : ${department}
  Email         : ${email}
  Total Marks   : ${marks.toFixed(1)} / 100
  Status        : ${statusLabel}
==================================================`;

// 5. Output
console.log("=== TypeScript Setup Verification ===");
console.log(`Node Runtime : ${process.version}`);
console.log(`Platform     : ${process.platform}`);
console.log(legacyGreeting);
console.log(summaryCard);

console.log("\n=== Variable Scoping Comparison ===");
demonstrateScoping();

// Updating a `let` variable (allowed); reassigning a `const` would be a TS2588 error
department = "CSE - AI & ML";
console.log(`\nUpdated department via let: ${department}`);
console.log("Exercise 01 completed successfully.");
