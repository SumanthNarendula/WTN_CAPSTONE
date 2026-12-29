import { Pipe, PipeTransform } from '@angular/core';
import { StudentRecord } from '../models/student.model';

@Pipe({
  name: 'filterStudents',
  standalone: true,
})
export class FilterStudentsPipe implements PipeTransform {
  transform(
    students: StudentRecord[],
    searchTerm: string,
    department: string,
    statusFilter: 'all' | 'active' | 'inactive'
  ): StudentRecord[] {
    if (!students) {
      return [];
    }

    const query = searchTerm.trim().toLowerCase();

    return students.filter((student) => {
      const matchesQuery =
        !query ||
        student.studentName.toLowerCase().includes(query) ||
        student.email.toLowerCase().includes(query) ||
        student.department.toLowerCase().includes(query);

      const matchesDepartment = department === 'All' || student.department === department;

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && student.active) ||
        (statusFilter === 'inactive' && !student.active);

      return matchesQuery && matchesDepartment && matchesStatus;
    });
  }
}
