import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Student } from '../../models/student.model';

@Component({
  selector: 'app-student-card',
  standalone: true,
  templateUrl: './student-card.component.html',
  styleUrl: './student-card.component.css',
})
export class StudentCardComponent {
  @Input({ required: true }) student!: Student;
  @Input() isSelected = false;
  @Input() boostStep = 5;

  @Output() studentSelected = new EventEmitter<Student>();
  @Output() studentEdited = new EventEmitter<Student>();
  @Output() studentDeleted = new EventEmitter<Student>();
  @Output() marksBoosted = new EventEmitter<Student>();

  get badgeLabel(): string {
    if (this.student.marks >= 85) {
      return 'Distinction';
    }
    if (this.student.marks >= 70) {
      return 'First Class';
    }
    if (this.student.marks >= 50) {
      return 'Pass';
    }
    return 'Needs Support';
  }

  onSelect(): void {
    this.studentSelected.emit(this.student);
  }

  onEdit(): void {
    this.studentEdited.emit(this.student);
  }

  onDelete(): void {
    this.studentDeleted.emit(this.student);
  }

  onBoost(): void {
    this.marksBoosted.emit(this.student);
  }
}
