import { Injectable } from '@angular/core';
import { Student } from '../models/student.model';

@Injectable({
  providedIn: 'root',
})
export class StudentService {
  private nextId = 5;

  private students: Student[] = [
    {
      id: 1,
      studentName: 'Aarav Sharma',
      department: 'Computer Science',
      email: 'aarav.sharma@university.edu',
      marks: 91,
    },
    {
      id: 2,
      studentName: 'Diya Patel',
      department: 'Information Technology',
      email: 'diya.patel@university.edu',
      marks: 84,
    },
    {
      id: 3,
      studentName: 'Karthik Reddy',
      department: 'Electronics',
      email: 'karthik.reddy@university.edu',
      marks: 76,
    },
    {
      id: 4,
      studentName: 'Meera Nair',
      department: 'Mechanical',
      email: 'meera.nair@university.edu',
      marks: 68,
    },
  ];

  private editingStudent: Student | null = null;

  getStudents(): Student[] {
    return this.students.map((student) => ({ ...student }));
  }

  getStudentById(id: number): Student | undefined {
    const found = this.students.find((student) => student.id === id);
    return found ? { ...found } : undefined;
  }

  addStudent(student: Omit<Student, 'id'>): Student {
    const created: Student = {
      ...student,
      id: this.nextId++,
      marks: Math.max(0, Math.min(100, Number(student.marks))),
    };
    this.students = [created, ...this.students];
    return { ...created };
  }

  updateStudent(id: number, updated: Omit<Student, 'id'>): Student | undefined {
    const index = this.students.findIndex((student) => student.id === id);
    if (index === -1) {
      return undefined;
    }
    const saved: Student = {
      ...updated,
      id,
      marks: Math.max(0, Math.min(100, Number(updated.marks))),
    };
    this.students = this.students.map((student) => (student.id === id ? saved : student));
    if (this.editingStudent?.id === id) {
      this.editingStudent = null;
    }
    return { ...saved };
  }

  deleteStudent(id: number): boolean {
    const initialLength = this.students.length;
    this.students = this.students.filter((student) => student.id !== id);
    if (this.editingStudent?.id === id) {
      this.editingStudent = null;
    }
    return this.students.length < initialLength;
  }

  selectForEdit(student: Student | null): void {
    this.editingStudent = student ? { ...student } : null;
  }

  getEditingStudent(): Student | null {
    return this.editingStudent ? { ...this.editingStudent } : null;
  }

  getStatistics(): {
    total: number;
    averageMarks: number;
    highestMarks: number;
    topStudent: string;
  } {
    if (this.students.length === 0) {
      return { total: 0, averageMarks: 0, highestMarks: 0, topStudent: 'N/A' };
    }
    const totalMarks = this.students.reduce((sum, s) => sum + s.marks, 0);
    const best = this.students.reduce((top, s) => (s.marks > top.marks ? s : top), this.students[0]);
    return {
      total: this.students.length,
      averageMarks: Math.round((totalMarks / this.students.length) * 10) / 10,
      highestMarks: best.marks,
      topStudent: best.studentName,
    };
  }
}
