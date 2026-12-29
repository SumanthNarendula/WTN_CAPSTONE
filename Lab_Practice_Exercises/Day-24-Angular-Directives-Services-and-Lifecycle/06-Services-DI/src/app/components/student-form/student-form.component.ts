import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './student-form.component.html',
  styleUrl: './student-form.component.css',
})
export class StudentFormComponent {
  @Output() dataChanged = new EventEmitter<string>();

  studentName = '';
  department = 'Computer Science';
  email = '';
  marks = 75;
  editingId: number | null = null;
  errorMessage = '';

  // Classic constructor-based dependency injection
  constructor(private readonly studentService: StudentService) {}

  loadStudentForEdit(id: number): void {
    const student = this.studentService.getStudentById(id);
    if (!student) {
      return;
    }
    this.editingId = student.id ?? null;
    this.studentName = student.studentName;
    this.department = student.department;
    this.email = student.email;
    this.marks = student.marks;
    this.errorMessage = '';
  }

  onSubmit(): void {
    const name = this.studentName.trim();
    const mail = this.email.trim();
    if (!name || !mail) {
      this.errorMessage = 'Please provide both student name and email address.';
      return;
    }
    if (this.marks < 0 || this.marks > 100) {
      this.errorMessage = 'Marks must be between 0 and 100.';
      return;
    }

    this.errorMessage = '';

    if (this.editingId !== null) {
      this.studentService.updateStudent(this.editingId, {
        studentName: name,
        department: this.department,
        email: mail,
        marks: Number(this.marks),
      });
      this.dataChanged.emit(`Updated student "${name}" (#${this.editingId}) via StudentService.`);
    } else {
      const added = this.studentService.addStudent({
        studentName: name,
        department: this.department,
        email: mail,
        marks: Number(this.marks),
      });
      this.dataChanged.emit(`Added student "${added.studentName}" (#${added.id}) via StudentService.`);
    }

    this.resetForm();
  }

  resetForm(): void {
    this.editingId = null;
    this.studentName = '';
    this.department = 'Computer Science';
    this.email = '';
    this.marks = 75;
    this.errorMessage = '';
    this.studentService.selectForEdit(null);
  }
}
