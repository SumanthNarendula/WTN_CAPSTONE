import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StudentRecord } from './models/student.model';
import { FilterStudentsPipe } from './pipes/filter-students.pipe';
import { GradePipe } from './pipes/grade.pipe';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, FilterStudentsPipe, GradePipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  readonly title = 'Angular 19 Directives & Pipes Studio';

  viewMode: 'modern' | 'classic' = 'modern';
  searchTerm = '';
  selectedDepartment = 'All';
  statusFilter: 'all' | 'active' | 'inactive' = 'all';
  showDetailsBanner = true;

  readonly departments: string[] = [
    'All',
    'Computer Science',
    'Information Technology',
    'Electronics',
    'Mechanical',
  ];

  students: StudentRecord[] = [
    {
      id: 1,
      studentName: 'Rohan Kulkarni',
      department: 'Computer Science',
      email: 'rohan.k@university.edu',
      marks: 94,
      gpa: 9.42,
      tuitionFee: 75000,
      enrolledDate: new Date(2024, 7, 14),
      active: true,
    },
    {
      id: 2,
      studentName: 'Meera Nair',
      department: 'Information Technology',
      email: 'meera.n@university.edu',
      marks: 84,
      gpa: 8.65,
      tuitionFee: 72000,
      enrolledDate: new Date(2024, 7, 18),
      active: true,
    },
    {
      id: 3,
      studentName: 'Siddharth Rao',
      department: 'Electronics',
      email: 'siddharth.r@university.edu',
      marks: 72,
      gpa: 7.48,
      tuitionFee: 68500,
      enrolledDate: new Date(2023, 8, 5),
      active: true,
    },
    {
      id: 4,
      studentName: 'Ishita Banerjee',
      department: 'Computer Science',
      email: 'ishita.b@university.edu',
      marks: 61,
      gpa: 6.32,
      tuitionFee: 75000,
      enrolledDate: new Date(2023, 8, 12),
      active: false,
    },
    {
      id: 5,
      studentName: 'Vikram Joshi',
      department: 'Mechanical',
      email: 'vikram.j@university.edu',
      marks: 47,
      gpa: 5.15,
      tuitionFee: 64000,
      enrolledDate: new Date(2024, 0, 10),
      active: true,
    },
    {
      id: 6,
      studentName: 'Kavya Menon',
      department: 'Information Technology',
      email: 'kavya.m@university.edu',
      marks: 36,
      gpa: 4.1,
      tuitionFee: 72000,
      enrolledDate: new Date(2022, 7, 25),
      active: false,
    },
  ];

  trackById(_index: number, student: StudentRecord): number {
    return student.id;
  }

  getRowClasses(student: StudentRecord): Record<string, boolean> {
    return {
      'row-distinction': student.marks >= 80,
      'row-risk': student.marks < 50,
      'row-inactive': !student.active,
    };
  }

  getScoreStyles(marks: number): Record<string, string> {
    if (marks >= 80) {
      return { color: '#166534', 'background-color': '#dcfce7', 'font-weight': '700' };
    }
    if (marks >= 60) {
      return { color: '#1d4ed8', 'background-color': '#dbeafe', 'font-weight': '600' };
    }
    if (marks >= 40) {
      return { color: '#92400e', 'background-color': '#fef3c7', 'font-weight': '600' };
    }
    return { color: '#991b1b', 'background-color': '#fee2e2', 'font-weight': '700' };
  }

  getPerformanceTier(marks: number): 'top' | 'mid' | 'low' {
    if (marks >= 80) {
      return 'top';
    }
    if (marks >= 50) {
      return 'mid';
    }
    return 'low';
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedDepartment = 'All';
    this.statusFilter = 'all';
  }
}
