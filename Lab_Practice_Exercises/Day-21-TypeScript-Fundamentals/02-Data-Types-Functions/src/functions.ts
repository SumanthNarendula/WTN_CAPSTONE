/**
 * WTN Full-Stack Practice - TypeScript Exercise 02: Functions & Conditionals
 *
 * Demonstrates:
 * - Typed parameters and return types
 * - Default and optional parameters
 * - Arrow functions and callback function types
 * - Rest parameters
 * - Conditional statements (if / else if / else, switch, ternary)
 * - Grade calculator using canonical 0-100 marks scale
 */

export type LetterGrade = "A+" | "A" | "B" | "C" | "D" | "F";

// 1. Standard function with explicit parameter & return types
export function calculateGrade(marks: number): LetterGrade {
  if (marks < 0 || marks > 100) {
    throw new RangeError(`Marks must be between 0 and 100. Received: ${marks}`);
  }
  if (marks >= 90) return "A+";
  if (marks >= 80) return "A";
  if (marks >= 70) return "B";
  if (marks >= 60) return "C";
  if (marks >= 40) return "D";
  return "F";
}

// 2. Switch statement for grade description
export function describeGrade(grade: LetterGrade): string {
  switch (grade) {
    case "A+":
      return "Outstanding";
    case "A":
      return "Excellent";
    case "B":
      return "Very Good";
    case "C":
      return "Good";
    case "D":
      return "Pass";
    case "F":
      return "Fail - Retake Required";
  }
}

// 3. Default parameter
export function isPassed(marks: number, passThreshold: number = 40): boolean {
  return marks >= passThreshold;
}

// 4. Optional parameter
export function formatStudentLine(
  id: number,
  studentName: string,
  department: string,
  email?: string
): string {
  const contact = email ? ` <${email}>` : "";
  return `[#${id}] ${studentName} (${department})${contact}`;
}

// 5. Arrow function
export const calculatePercentage = (obtained: number, total: number = 100): number =>
  Number(((obtained / total) * 100).toFixed(2));

// 6. Rest parameters
export function calculateAverage(...scores: number[]): number {
  if (scores.length === 0) return 0;
  const total = scores.reduce((sum, score) => sum + score, 0);
  return Number((total / scores.length).toFixed(2));
}

// 7. Higher-order function with typed callback
export function applyBonus(marks: number[], rule: (score: number) => number): number[] {
  return marks.map((score) => Math.min(100, rule(score)));
}

// Run demo when executed directly
const sampleScores: number[] = [95, 82, 74, 63, 45, 32];

console.log("=== Grade Calculator (if/else + switch) ===");
for (const score of sampleScores) {
  const grade = calculateGrade(score);
  const status = isPassed(score) ? "PASS" : "FAIL";
  console.log(`Marks: ${score.toString().padStart(3)} | Grade: ${grade.padEnd(2)} | ${describeGrade(grade)} | ${status}`);
}

console.log("\n=== Optional & Default Parameters ===");
console.log(formatStudentLine(1, "Aarav Sharma", "Computer Science", "aarav.sharma@wtn.edu"));
console.log(formatStudentLine(2, "Diya Patel", "Information Technology"));
console.log(`Custom threshold pass check (marks=45, threshold=50): ${isPassed(45, 50)}`);

console.log("\n=== Arrow Function & Rest Parameters ===");
console.log(`Percentage (442 / 500): ${calculatePercentage(442, 500)}%`);
console.log(`Average of 5 scores: ${calculateAverage(92, 85, 78, 88, 91)}`);

console.log("\n=== Higher-Order Function (Bonus +5, capped at 100) ===");
const curved = applyBonus([97, 80, 62, 37], (score) => score + 5);
console.log("Curved scores:", curved);
