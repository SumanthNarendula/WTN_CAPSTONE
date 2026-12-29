
import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './student-form.component.html',
  styleUrls: ['./student-form.component.css'],
})
export class StudentFormComponent {
  model = { name: '', email: '', department: 'CSE', marks: 0 };
  errors: string[] = [];
  saved = false;

  constructor(
    private studentService: StudentService,
    private router: Router,
  ) {}

  submit(): void {
    this.errors = [];
    if (!this.model.name.trim()) this.errors.push('Name is required.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.model.email)) {
      this.errors.push('A valid email is required.');
    }
    if (this.model.marks < 0 || this.model.marks > 100) {
      this.errors.push('Marks must be between 0 and 100.');
    }
    if (this.errors.length > 0) return;

    this.studentService.addStudent({ ...this.model });
    this.saved = true;
    setTimeout(() => this.router.navigate(['/students']), 600);
  }
}
