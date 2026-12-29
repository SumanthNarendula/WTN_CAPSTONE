
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { StudentService } from '../../services/student.service';
import { Student } from '../../models/student.model';

@Component({
  selector: 'app-template-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './template-form.component.html',
  styleUrls: ['./template-form.component.css'],
})
export class TemplateFormComponent {
  model = { studentName: '', email: '', department: 'CSE', marks: 0 };
  submitted: Student | undefined;
  error = '';

  constructor(private studentService: StudentService) {}

  submit(form: NgForm): void {
    this.error = '';
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }
    const value = form.value as Omit<Student, 'id'>;
    this.studentService.create(value).subscribe({
      next: (student) => {
        this.submitted = student;
        form.resetForm({ studentName: '', email: '', department: 'CSE', marks: 0 });
      },
      error: () => (this.error = 'Submission failed. Start the Spring Boot API on port 8080.'),
    });
  }
}
