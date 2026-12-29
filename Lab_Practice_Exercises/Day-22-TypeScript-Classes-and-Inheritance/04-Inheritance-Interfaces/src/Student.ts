/**
 * WTN Full-Stack Practice - TypeScript Exercise 04: Base Student Class
 *
 * Extends abstract Person and implements Gradable.
 */

import { Person } from "./Person.ts";
import type { Gradable, StudentRecord } from "./interfaces.ts";

export class Student extends Person implements Gradable {
  protected _department: string;
  protected _marks: number;

  constructor(
    id: number,
    studentName: string,
    department: string,
    email: string,
    marks: number
  ) {
    super(id, studentName, email);
    this._department = "";
    this._marks = 0;
    this.department = department;
    this.marks = marks;
  }

  public get studentName(): string {
    return this._fullName;
  }

  public set studentName(value: string) {
    this.fullName = value;
  }

  public get department(): string {
    return this._department;
  }

  public set department(value: string) {
    const trimmed = value.trim();
    if (!trimmed) {
      throw new Error("Department cannot be empty.");
    }
    this._department = trimmed;
  }

  public get marks(): number {
    return this._marks;
  }

  public set marks(value: number) {
    if (Number.isNaN(value) || value < 0 || value > 100) {
      throw new RangeError(`Marks must be between 0 and 100. Received: ${value}`);
    }
    this._marks = Number(value.toFixed(2));
  }

  public override getRole(): string {
    return "Student";
  }

  public calculateGrade(): string {
    if (this._marks >= 90) return "A+";
    if (this._marks >= 80) return "A";
    if (this._marks >= 70) return "B";
    if (this._marks >= 60) return "C";
    if (this._marks >= 40) return "D";
    return "F";
  }

  public isPassed(): boolean {
    return this._marks >= 40;
  }

  public override getProfileSummary(): string {
    const status = this.isPassed() ? "PASS" : "FAIL";
    return `${super.getProfileSummary()} | Dept: ${this._department} | Marks: ${this._marks} | Grade: ${this.calculateGrade()} | ${status}`;
  }

  public toRecord(): StudentRecord {
    return {
      id: this.id,
      studentName: this.studentName,
      department: this._department,
      email: this._email,
      marks: this._marks,
    };
  }
}
