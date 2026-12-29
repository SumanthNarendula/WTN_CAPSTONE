/**
 * WTN Full-Stack Practice - TypeScript Exercise 03: StudentManager (CRUD)
 *
 * Manages an in-memory collection of Student objects with CRUD operations,
 * custom queries matching the canonical REST API endpoints, and analytics.
 */

import { Student } from "./Student.ts";
import type { StudentData } from "./Student.ts";

export type StudentUpdateInput = Partial<Omit<StudentData, "id">>;

export class StudentManager {
  private students: Student[] = [];
  private nextId: number = 1;

  // CREATE
  public addStudent(input: Omit<StudentData, "id"> & { id?: number }): Student {
    const id = input.id ?? this.nextId;

    if (this.students.some((s) => s.id === id)) {
      throw new Error(`Student with ID ${id} already exists.`);
    }

    const normalizedEmail = input.email.trim().toLowerCase();
    if (this.students.some((s) => s.email === normalizedEmail)) {
      throw new Error(`Email "${normalizedEmail}" is already registered.`);
    }

    const student = new Student(
      id,
      input.studentName,
      input.department,
      normalizedEmail,
      input.marks
    );
    this.students.push(student);

    if (id >= this.nextId) {
      this.nextId = id + 1;
    }

    return student;
  }

  // READ (all)
  public getAllStudents(): Student[] {
    return [...this.students];
  }

  // READ (by ID)
  public getStudentById(id: number): Student | undefined {
    return this.students.find((s) => s.id === id);
  }

  // UPDATE
  public updateStudent(id: number, updates: StudentUpdateInput): Student {
    const student = this.getStudentById(id);
    if (!student) {
      throw new Error(`Student with ID ${id} not found.`);
    }

    if (updates.email !== undefined) {
      const normalized = updates.email.trim().toLowerCase();
      const duplicate = this.students.find((s) => s.email === normalized && s.id !== id);
      if (duplicate) {
        throw new Error(`Email "${normalized}" is already used by student #${duplicate.id}.`);
      }
      student.email = normalized;
    }
    if (updates.studentName !== undefined) student.studentName = updates.studentName;
    if (updates.department !== undefined) student.department = updates.department;
    if (updates.marks !== undefined) student.marks = updates.marks;

    return student;
  }

  // DELETE
  public deleteStudent(id: number): Student {
    const index = this.students.findIndex((s) => s.id === id);
    if (index === -1) {
      throw new Error(`Student with ID ${id} not found.`);
    }
    const [removed] = this.students.splice(index, 1);
    return removed;
  }

  // Custom queries matching canonical REST contract
  public getByDepartment(department: string): Student[] {
    const target = department.trim().toLowerCase();
    return this.students.filter((s) => s.department.toLowerCase() === target);
  }

  public searchByName(nameQuery: string): Student[] {
    const query = nameQuery.trim().toLowerCase();
    return this.students.filter((s) => s.studentName.toLowerCase().includes(query));
  }

  public getMarksGreaterThan(threshold: number): Student[] {
    return this.students.filter((s) => s.marks > threshold);
  }

  public getStatistics(): {
    total: number;
    passed: number;
    failed: number;
    averageMarks: number;
    topper: Student | null;
  } {
    if (this.students.length === 0) {
      return { total: 0, passed: 0, failed: 0, averageMarks: 0, topper: null };
    }
    const passed = this.students.filter((s) => s.isPassed()).length;
    const sum = this.students.reduce((acc, s) => acc + s.marks, 0);
    const topper = this.students.reduce((best, curr) =>
      curr.marks > best.marks ? curr : best
    );

    return {
      total: this.students.length,
      passed,
      failed: this.students.length - passed,
      averageMarks: Number((sum / this.students.length).toFixed(2)),
      topper,
    };
  }
}
