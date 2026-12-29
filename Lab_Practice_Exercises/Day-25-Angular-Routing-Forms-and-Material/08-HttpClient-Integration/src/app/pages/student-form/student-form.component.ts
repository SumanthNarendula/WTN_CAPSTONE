
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './student-form.component.html',
  styleUrls: ['./student-form.component.css'],
})
export class StudentFormComponent {
  form: FormGroup;
  saving = false;
  error = '';

  constructor(
    private fb: FormBuilder,
    private studentService: StudentService,
    private router: Router,
  ) {
    this.form = this.fb.group({
      studentName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      department: ['CSE', Validators.required],
      marks: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    this.error = '';
    const payload = this.form.getRawValue() as {
      studentName: string;
      email: string;
      department: string;
      marks: number;
    };
    this.studentService.create(payload).subscribe({
      next: () => this.router.navigate(['/students']),
      error: (err) => {
        this.error = 'Create failed. Is the Spring Boot API running on port 8080?';
        this.saving = false;
        console.error(err);
      },
    });
  }
}
