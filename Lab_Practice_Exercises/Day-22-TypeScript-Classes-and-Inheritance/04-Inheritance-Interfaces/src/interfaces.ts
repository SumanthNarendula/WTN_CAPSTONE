/**
 * WTN Full-Stack Practice - TypeScript Exercise 04: Interfaces
 *
 * Defines core contracts for entities, grading behavior, canonical records,
 * pagination, and generic repositories.
 */

export interface Identifiable {
  readonly id: number;
}

export interface Gradable {
  marks: number;
  calculateGrade(): string;
  isPassed(): boolean;
}

export interface StudentRecord extends Identifiable {
  studentName: string;
  department: string;
  email: string;
  marks: number;
}

export interface CourseInfo extends Identifiable {
  courseCode: string;
  courseName: string;
  credits: number;
  department: string;
}

export interface PagedResult<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface Repository<T extends Identifiable> {
  save(item: T): T;
  findById(id: number): T | undefined;
  findAll(): T[];
  update(id: number, item: T): T;
  deleteById(id: number): boolean;
  count(): number;
}
