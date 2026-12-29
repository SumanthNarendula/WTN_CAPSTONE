
import { Injectable } from '@angular/core';
import { Student } from '../models/student.model';

@Injectable({ providedIn: 'root' })
export class StudentService {
  private students: Student[] = [
    { id: 1, name: 'Aarav Sharma', email: 'aarav.sharma@wtn.edu', department: 'CSE', marks: 88.5 },
    { id: 2, name: 'Priya Nair', email: 'priya.nair@wtn.edu', department: 'ECE', marks: 92.0 },
    { id: 3, name: 'Rahul Verma', email: 'rahul.verma@wtn.edu', department: 'IT', marks: 76.5 },
    { id: 4, name: 'Ananya Iyer', email: 'ananya.iyer@wtn.edu', department: 'CSE', marks: 95.0 },
    { id: 5, name: 'Karthik Rao', email: 'karthik.rao@wtn.edu', department: 'ECE', marks: 68.0 },
  ];

  private nextId = 6;

  getStudents(): Student[] {
    return [...this.students];
  }

  getStudentById(id: number): Student | undefined {
    return this.students.find((student) => student.id === id);
  }

  addStudent(student: Omit<Student, 'id'>): Student {
    const newStudent: Student = { ...student, id: this.nextId++ };
    this.students.push(newStudent);
    return newStudent;
  }
}
