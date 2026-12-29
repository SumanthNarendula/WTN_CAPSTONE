import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'grade',
  standalone: true,
})
export class GradePipe implements PipeTransform {
  transform(marks: number, includeLabel = false): string {
    let letter = 'F';
    let label = 'Needs Improvement';

    if (marks >= 90) {
      letter = 'A+';
      label = 'Outstanding';
    } else if (marks >= 80) {
      letter = 'A';
      label = 'Distinction';
    } else if (marks >= 70) {
      letter = 'B';
      label = 'First Class';
    } else if (marks >= 55) {
      letter = 'C';
      label = 'Satisfactory';
    } else if (marks >= 40) {
      letter = 'D';
      label = 'Pass';
    }

    return includeLabel ? `${letter} (${label})` : letter;
  }
}
