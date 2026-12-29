import { Component, EventEmitter, inject, Output } from '@angular/core';
import { Student } from '../../models/student.model';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-student-list',
  standalone: true,
  templateUrl: './student-list.component.html',
  styleUrl: './student-list.component.css',
})
export class StudentListComponent {
  @Output() editRequested = new EventEmitter<number>();
  @Output() dataChanged = new EventEmitter<string>();

  // Modern Angular inject() DI
  private readonly studentService = inject(StudentService);
  inspectedStudent: Student | null = null;

  get students(): Student[] {
    return this.studentService.getStudents();
  }

  inspectStudent(id: number): void {
    this.inspectedStudent = this.studentService.getStudentById(id) ?? null;
  }

  editStudent(id: number): void {
    this.editRequested.emit(id);
  }

  deleteStudent(student: Student): void {
    if (student.id === undefined) {
      return;
    }
    const removed = this.studentService.deleteStudent(student.id);
    if (removed) {
      if (this.inspectedStudent?.id === student.id) {
        this.inspectedStudent = null;
      }
      this.dataChanged.emit(`Deleted student "${student.studentName}" (#${student.id}).`);
    }
  }
}
