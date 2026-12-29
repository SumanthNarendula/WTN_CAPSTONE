import { Component } from '@angular/core';

interface StudentSummary {
  id: number;
  studentName: string;
  department: string;
  email: string;
  marks: number;
}

@Component({
  selector: 'app-student',
  standalone: true,
  templateUrl: './student.component.html',
  styleUrl: './student.component.css',
})
export class StudentComponent {
  readonly featuredStudent: StudentSummary = {
    id: 101,
    studentName: 'Aarav Sharma',
    department: 'Computer Science',
    email: 'aarav.sharma@university.edu',
    marks: 91,
  };

  readonly highlights: StudentSummary[] = [
    {
      id: 101,
      studentName: 'Aarav Sharma',
      department: 'Computer Science',
      email: 'aarav.sharma@university.edu',
      marks: 91,
    },
    {
      id: 102,
      studentName: 'Diya Patel',
      department: 'Information Technology',
      email: 'diya.patel@university.edu',
      marks: 86,
    },
    {
      id: 103,
      studentName: 'Karthik Reddy',
      department: 'Electronics',
      email: 'karthik.reddy@university.edu',
      marks: 78,
    },
  ];

  getPerformanceLabel(marks: number): string {
    if (marks >= 85) {
      return 'Distinction';
    }
    if (marks >= 70) {
      return 'First Class';
    }
    return 'Pass';
  }
}
