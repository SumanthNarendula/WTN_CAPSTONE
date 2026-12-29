import { Component, ViewChild } from '@angular/core';
import { StudentStatsComponent } from './components/student-stats/student-stats.component';
import { StudentFormComponent } from './components/student-form/student-form.component';
import { StudentListComponent } from './components/student-list/student-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [StudentStatsComponent, StudentFormComponent, StudentListComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  readonly title = 'Services & Dependency Injection';
  lastNotice = 'Shared root-scoped StudentService active across Stats, Form, and List components.';

  @ViewChild(StudentFormComponent) studentForm?: StudentFormComponent;

  onEditRequested(studentId: number): void {
    this.studentForm?.loadStudentForEdit(studentId);
    this.lastNotice = `Loaded student #${studentId} into the form via StudentService.getStudentById().`;
  }

  onDataChanged(message: string): void {
    this.lastNotice = message;
  }
}
