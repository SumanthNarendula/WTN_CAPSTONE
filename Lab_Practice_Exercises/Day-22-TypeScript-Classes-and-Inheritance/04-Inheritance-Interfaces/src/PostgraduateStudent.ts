/**
 * WTN Full-Stack Practice - TypeScript Exercise 04: PostgraduateStudent
 */

import { Student } from "./Student.ts";

export class PostgraduateStudent extends Student {
  public static readonly PG_PASS_MARKS: number = 50;

  public thesisTitle: string;
  public advisor: string;
  public researchCredits: number;

  constructor(
    id: number,
    studentName: string,
    department: string,
    email: string,
    marks: number,
    thesisTitle: string,
    advisor: string,
    researchCredits: number
  ) {
    super(id, studentName, department, email, marks);
    this.thesisTitle = thesisTitle;
    this.advisor = advisor;
    this.researchCredits = researchCredits;
  }

  public override getRole(): string {
    return "Postgraduate Researcher";
  }

  // Stricter PG passing standard (50 instead of 40)
  public override isPassed(): boolean {
    return this._marks >= PostgraduateStudent.PG_PASS_MARKS;
  }

  public override calculateGrade(): string {
    if (this._marks >= 92) return "A+ (Distinction)";
    if (this._marks >= 82) return "A";
    if (this._marks >= 72) return "B";
    if (this._marks >= 60) return "C";
    if (this._marks >= PostgraduateStudent.PG_PASS_MARKS) return "D";
    return "F";
  }

  public override getProfileSummary(): string {
    return `${super.getProfileSummary()} | Thesis: "${this.thesisTitle}" (Advisor: ${this.advisor}, Credits: ${this.researchCredits})`;
  }
}
