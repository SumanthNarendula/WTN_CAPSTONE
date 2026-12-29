/**
 * WTN Full-Stack Practice - TypeScript Exercise 03: Student Class
 *
 * Demonstrates:
 * - Access modifiers: public, private, protected, readonly
 * - Constructor initialization with validation
 * - Getters and setters with encapsulation
 * - Instance methods: calculateGrade, isPassed, getSummary, toJSON
 * - Static property and helper method
 */

export type StudentData = {
  id: number;
  studentName: string;
  department: string;
  email: string;
  marks: number;
};

export class Student {
  public static readonly PASS_MARKS: number = 40;
  private static totalInstancesCreated: number = 0;

  public readonly id: number;
  private _studentName: string;
  private _department: string;
  private _email: string;
  protected _marks: number;
  public readonly enrolledAt: Date;

  constructor(
    id: number,
    studentName: string,
    department: string,
    email: string,
    marks: number
  ) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error(`Student ID must be a positive integer. Received: ${id}`);
    }
    this.id = id;
    this._studentName = "";
    this._department = "";
    this._email = "";
    this._marks = 0;
    this.enrolledAt = new Date();

    // Reuse setters for centralized validation
    this.studentName = studentName;
    this.department = department;
    this.email = email;
    this.marks = marks;

    Student.totalInstancesCreated += 1;
  }

  public static getTotalCreated(): number {
    return Student.totalInstancesCreated;
  }

  // Getters and setters
  public get studentName(): string {
    return this._studentName;
  }

  public set studentName(value: string) {
    const trimmed = value.trim();
    if (trimmed.length < 2) {
      throw new Error("studentName must be at least 2 characters long.");
    }
    this._studentName = trimmed;
  }

  public get department(): string {
    return this._department;
  }

  public set department(value: string) {
    const trimmed = value.trim();
    if (trimmed.length === 0) {
      throw new Error("department cannot be empty.");
    }
    this._department = trimmed;
  }

  public get email(): string {
    return this._email;
  }

  public set email(value: string) {
    const trimmed = value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      throw new Error(`Invalid email address: "${value}"`);
    }
    this._email = trimmed;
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

  // Domain methods
  public calculateGrade(): string {
    if (this._marks >= 90) return "A+";
    if (this._marks >= 80) return "A";
    if (this._marks >= 70) return "B";
    if (this._marks >= 60) return "C";
    if (this._marks >= Student.PASS_MARKS) return "D";
    return "F";
  }

  public isPassed(): boolean {
    return this._marks >= Student.PASS_MARKS;
  }

  public getSummary(): string {
    const status = this.isPassed() ? "PASS" : "FAIL";
    return `[#${this.id}] ${this._studentName} | ${this._department} | ${this._email} | Marks: ${this._marks} | Grade: ${this.calculateGrade()} | ${status}`;
  }

  public toJSON(): StudentData {
    return {
      id: this.id,
      studentName: this._studentName,
      department: this._department,
      email: this._email,
      marks: this._marks,
    };
  }
}
