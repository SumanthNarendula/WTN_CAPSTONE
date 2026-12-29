/**
 * WTN Full-Stack Practice - TypeScript Exercise 04: UndergraduateStudent
 */

import { Student } from "./Student.ts";

export class UndergraduateStudent extends Student {
  public readonly semester: number;
  public major: string;
  public capstoneSubmitted: boolean;

  constructor(
    id: number,
    studentName: string,
    department: string,
    email: string,
    marks: number,
    semester: number,
    major: string,
    capstoneSubmitted: boolean = false
  ) {
    super(id, studentName, department, email, marks);
    if (semester < 1 || semester > 8) {
      throw new RangeError(`Semester must be between 1 and 8. Received: ${semester}`);
    }
    this.semester = semester;
    this.major = major;
    this.capstoneSubmitted = capstoneSubmitted;
  }

  public override getRole(): string {
    return `Undergraduate (Sem ${this.semester})`;
  }

  public override calculateGrade(): string {
    // Small bonus recognition when capstone project is submitted
    const effectiveMarks = this.capstoneSubmitted ? Math.min(100, this._marks + 2) : this._marks;
    if (effectiveMarks >= 90) return "A+";
    if (effectiveMarks >= 80) return "A";
    if (effectiveMarks >= 70) return "B";
    if (effectiveMarks >= 60) return "C";
    if (effectiveMarks >= 40) return "D";
    return "F";
  }

  public override getProfileSummary(): string {
    const capstone = this.capstoneSubmitted ? "Submitted" : "Pending";
    return `${super.getProfileSummary()} | Major: ${this.major} | Capstone: ${capstone}`;
  }
}
