import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Student } from '../../models/student.model';
import { StudentCardComponent } from '../student-card/student-card.component';

interface ActivityLogEntry {
  timestamp: string;
  event: string;
  message: string;
}

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [FormsModule, StudentCardComponent],
  templateUrl: './student-list.component.html',
  styleUrl: './student-list.component.css',
})
export class StudentListComponent {
  boostStep = 5;
  selectedStudentId: number | null = null;
  editingStudent: Student | null = null;

  students: Student[] = [
    {
      id: 1,
      studentName: 'Nikhil Verma',
      department: 'Computer Science',
      email: 'nikhil.v@university.edu',
      marks: 88,
    },
    {
      id: 2,
      studentName: 'Priya Iyer',
      department: 'Information Technology',
      email: 'priya.iyer@university.edu',
      marks: 79,
    },
    {
      id: 3,
      studentName: 'Rahul Deshmukh',
      department: 'Electronics',
      email: 'rahul.d@university.edu',
      marks: 64,
    },
    {
      id: 4,
      studentName: 'Sneha Kapoor',
      department: 'Mechanical',
      email: 'sneha.k@university.edu',
      marks: 46,
    },
  ];

  activityLog: ActivityLogEntry[] = [
    {
      timestamp: this.nowTime(),
      event: 'INIT',
      message: 'Parent initialized with 4 student cards.',
    },
  ];

  get averageMarks(): number {
    if (this.students.length === 0) {
      return 0;
    }
    const total = this.students.reduce((sum, s) => sum + s.marks, 0);
    return Math.round((total / this.students.length) * 10) / 10;
  }

  get selectedStudent(): Student | undefined {
    return this.students.find((s) => s.id === this.selectedStudentId);
  }

  onStudentSelected(student: Student): void {
    this.selectedStudentId = student.id;
    this.log('SELECT', `Selected ${student.studentName} (#${student.id}).`);
  }

  onStudentEdited(student: Student): void {
    this.editingStudent = { ...student };
    this.log('EDIT_OPEN', `Opened edit form for ${student.studentName}.`);
  }

  saveEditedStudent(): void {
    if (!this.editingStudent) {
      return;
    }
    const updated: Student = {
      ...this.editingStudent,
      marks: Math.max(0, Math.min(100, Number(this.editingStudent.marks))),
    };
    this.students = this.students.map((s) => (s.id === updated.id ? updated : s));
    this.log('EDIT_SAVE', `Updated ${updated.studentName} (${updated.department}, ${updated.marks} marks).`);
    this.editingStudent = null;
  }

  cancelEdit(): void {
    if (this.editingStudent) {
      this.log('EDIT_CANCEL', `Cancelled editing ${this.editingStudent.studentName}.`);
      this.editingStudent = null;
    }
  }

  onMarksBoosted(student: Student): void {
    const nextMarks = Math.min(100, student.marks + this.boostStep);
    this.students = this.students.map((s) =>
      s.id === student.id ? { ...s, marks: nextMarks } : s
    );
    this.log(
      'BOOST',
      `Boosted ${student.studentName} from ${student.marks} to ${nextMarks} marks (+${this.boostStep}).`
    );
  }

  onStudentDeleted(student: Student): void {
    this.students = this.students.filter((s) => s.id !== student.id);
    if (this.selectedStudentId === student.id) {
      this.selectedStudentId = null;
    }
    if (this.editingStudent?.id === student.id) {
      this.editingStudent = null;
    }
    this.log('DELETE', `Removed ${student.studentName} (#${student.id}) from parent list.`);
  }

  restoreSampleStudents(): void {
    this.students = [
      {
        id: 1,
        studentName: 'Nikhil Verma',
        department: 'Computer Science',
        email: 'nikhil.v@university.edu',
        marks: 88,
      },
      {
        id: 2,
        studentName: 'Priya Iyer',
        department: 'Information Technology',
        email: 'priya.iyer@university.edu',
        marks: 79,
      },
      {
        id: 3,
        studentName: 'Rahul Deshmukh',
        department: 'Electronics',
        email: 'rahul.d@university.edu',
        marks: 64,
      },
      {
        id: 4,
        studentName: 'Sneha Kapoor',
        department: 'Mechanical',
        email: 'sneha.k@university.edu',
        marks: 46,
      },
    ];
    this.selectedStudentId = null;
    this.editingStudent = null;
    this.log('RESET', 'Restored sample students list.');
  }

  clearLog(): void {
    this.activityLog = [];
  }

  private log(event: string, message: string): void {
    this.activityLog = [{ timestamp: this.nowTime(), event, message }, ...this.activityLog].slice(
      0,
      20
    );
  }

  private nowTime(): string {
    return new Date().toLocaleTimeString();
  }
}
