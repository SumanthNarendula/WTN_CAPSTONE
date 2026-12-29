/**
 * WTN Full-Stack Practice - TypeScript Exercise 04: Generic Repository & StudentService
 */

import type { Identifiable, PagedResult, Repository } from "./interfaces.ts";
import { Student } from "./Student.ts";

export class InMemoryRepository<T extends Identifiable> implements Repository<T> {
  private readonly store = new Map<number, T>();

  public save(item: T): T {
    if (this.store.has(item.id)) {
      throw new Error(`Entity with ID ${item.id} already exists.`);
    }
    this.store.set(item.id, item);
    return item;
  }

  public findById(id: number): T | undefined {
    return this.store.get(id);
  }

  public findAll(): T[] {
    return Array.from(this.store.values());
  }

  public update(id: number, item: T): T {
    if (!this.store.has(id)) {
      throw new Error(`Entity with ID ${id} not found.`);
    }
    this.store.set(id, item);
    return item;
  }

  public deleteById(id: number): boolean {
    return this.store.delete(id);
  }

  public count(): number {
    return this.store.size;
  }
}

export class StudentService {
  private readonly repository: Repository<Student>;

  constructor(repository: Repository<Student> = new InMemoryRepository<Student>()) {
    this.repository = repository;
  }

  public enroll(student: Student): Student {
    const duplicateEmail = this.repository
      .findAll()
      .find((s) => s.email === student.email);
    if (duplicateEmail) {
      throw new Error(`Email "${student.email}" is already enrolled (ID #${duplicateEmail.id}).`);
    }
    return this.repository.save(student);
  }

  public getAll(): Student[] {
    return this.repository.findAll();
  }

  public getById(id: number): Student | undefined {
    return this.repository.findById(id);
  }

  public getByDepartment(department: string): Student[] {
    const target = department.trim().toLowerCase();
    return this.repository
      .findAll()
      .filter((s) => s.department.toLowerCase() === target);
  }

  public searchByName(name: string): Student[] {
    const query = name.trim().toLowerCase();
    return this.repository
      .findAll()
      .filter((s) => s.studentName.toLowerCase().includes(query));
  }

  public getPaged(
    page: number = 0,
    size: number = 3,
    sortBy: "marks" | "studentName" = "marks",
    direction: "asc" | "desc" = "desc"
  ): PagedResult<Student> {
    const sorted = [...this.repository.findAll()].sort((a, b) => {
      const cmp =
        sortBy === "marks"
          ? a.marks - b.marks
          : a.studentName.localeCompare(b.studentName);
      return direction === "asc" ? cmp : -cmp;
    });

    const totalElements = sorted.length;
    const totalPages = Math.max(1, Math.ceil(totalElements / size));
    const start = page * size;
    const content = sorted.slice(start, start + size);

    return { content, page, size, totalElements, totalPages };
  }

  public remove(id: number): boolean {
    return this.repository.deleteById(id);
  }
}
