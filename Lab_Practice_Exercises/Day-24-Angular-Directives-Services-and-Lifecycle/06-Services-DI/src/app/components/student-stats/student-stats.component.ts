import { Component, inject } from '@angular/core';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-student-stats',
  standalone: true,
  templateUrl: './student-stats.component.html',
  styleUrl: './student-stats.component.css',
})
export class StudentStatsComponent {
  // Modern Angular inject() dependency injection
  private readonly studentService = inject(StudentService);

  get stats() {
    return this.studentService.getStatistics();
  }
}
