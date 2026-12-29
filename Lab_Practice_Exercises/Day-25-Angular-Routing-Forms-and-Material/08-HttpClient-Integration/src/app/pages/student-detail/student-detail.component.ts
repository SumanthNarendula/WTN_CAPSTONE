
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Student } from '../../models/student.model';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-student-detail',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './student-detail.component.html',
  styleUrls: ['./student-detail.component.css'],
})
export class StudentDetailComponent implements OnInit {
  student: Student | undefined;
  loading = false;
  error = '';
  studentId = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private studentService: StudentService,
  ) {}

  ngOnInit(): void {
    this.studentId = Number(this.route.snapshot.paramMap.get('id'));
    this.loading = true;
    this.studentService.getById(this.studentId).subscribe({
      next: (data) => {
        this.student = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Student not found or the API is unavailable.';
        this.loading = false;
      },
    });
  }

  delete(): void {
    if (!this.student) return;
    this.studentService.delete(this.student.id).subscribe({
      next: () => this.router.navigate(['/students']),
      error: () => (this.error = 'Delete failed. Check that the API is running.'),
    });
  }

  back(): void {
    this.router.navigate(['/students']);
  }
}
