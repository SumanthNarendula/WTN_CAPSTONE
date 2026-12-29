
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { StudentService } from '../../services/student.service';
import { Student } from '../../models/student.model';

@Component({
  selector: 'app-reactive-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './reactive-form.component.html',
  styleUrls: ['./reactive-form.component.css'],
})
export class ReactiveFormComponent {
  form: FormGroup;
  submitted: Student | undefined;
  error = '';

  constructor(private fb: FormBuilder, private studentService: StudentService) {
    this.form = this.fb.group({
      studentName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      department: ['CSE', Validators.required],
      marks: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    });
  }

  submit(): void {
    this.error = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.studentService.create(this.form.getRawValue()).subscribe({
      next: (student) => {
        this.submitted = student;
        this.form.reset({ studentName: '', email: '', department: 'CSE', marks: 0 });
      },
      error: () => (this.error = 'Submission failed. Start the Spring Boot API on port 8080.'),
    });
  }
}
