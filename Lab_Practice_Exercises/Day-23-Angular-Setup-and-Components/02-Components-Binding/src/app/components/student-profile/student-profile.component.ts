import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface AvatarOption {
  label: string;
  url: string;
}

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './student-profile.component.html',
  styleUrl: './student-profile.component.css',
})
export class StudentProfileComponent {
  readonly avatarOptions: AvatarOption[] = [
    {
      label: 'Cobalt Scholar',
      url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='60' fill='%232563eb'/><circle cx='60' cy='46' r='22' fill='%23dbeafe'/><path d='M22 104c6-24 24-34 38-34s32 10 38 34' fill='%23dbeafe'/></svg>",
    },
    {
      label: 'Emerald Coder',
      url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='60' fill='%23059669'/><circle cx='60' cy='46' r='22' fill='%23d1fae5'/><path d='M22 104c6-24 24-34 38-34s32 10 38 34' fill='%23d1fae5'/></svg>",
    },
    {
      label: 'Amber Architect',
      url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='60' fill='%23d97706'/><circle cx='60' cy='46' r='22' fill='%23fef3c7'/><path d='M22 104c6-24 24-34 38-34s32 10 38 34' fill='%23fef3c7'/></svg>",
    },
  ];

  // Two-way bound fields ([(ngModel)])
  studentName = 'Ananya Verma';
  department = 'Computer Science';
  email = 'ananya.verma@university.edu';
  marks = 88;
  bio = 'Full-stack learner exploring Angular 19 and Spring Boot APIs.';
  isEditingLocked = false;

  // Property binding ([src])
  selectedAvatarIndex = 0;

  // Event binding ((input), (keyup.enter), (click))
  liveNoteDraft = '';
  notes: string[] = ['Completed TypeScript module', 'Configured Angular 19 standalone workspace'];
  interactionCount = 0;
  lastEventMessage = 'No events triggered yet.';

  get currentAvatarUrl(): string {
    return this.avatarOptions[this.selectedAvatarIndex].url;
  }

  get isHighPerformer(): boolean {
    return this.marks >= 85;
  }

  get gradeStatus(): string {
    if (this.marks >= 90) {
      return 'Outstanding (A+)';
    }
    if (this.marks >= 85) {
      return 'Distinction (A)';
    }
    if (this.marks >= 70) {
      return 'First Class (B+)';
    }
    if (this.marks >= 50) {
      return 'Pass (C)';
    }
    return 'Needs Improvement (F)';
  }

  cycleAvatar(): void {
    this.selectedAvatarIndex = (this.selectedAvatarIndex + 1) % this.avatarOptions.length;
    this.recordEvent(`Switched avatar to "${this.avatarOptions[this.selectedAvatarIndex].label}"`);
  }

  adjustMarks(delta: number): void {
    const next = Math.max(0, Math.min(100, this.marks + delta));
    this.marks = next;
    this.recordEvent(`Adjusted marks by ${delta >= 0 ? '+' : ''}${delta} (now ${this.marks})`);
  }

  toggleLock(): void {
    this.isEditingLocked = !this.isEditingLocked;
    this.recordEvent(this.isEditingLocked ? 'Profile editing locked' : 'Profile editing unlocked');
  }

  onNoteInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.liveNoteDraft = target.value;
    this.recordEvent(`(input) draft length: ${this.liveNoteDraft.length}`);
  }

  addNoteOnEnter(): void {
    const trimmed = this.liveNoteDraft.trim();
    if (!trimmed) {
      return;
    }
    this.notes = [trimmed, ...this.notes];
    this.liveNoteDraft = '';
    this.recordEvent(`(keyup.enter) added note: "${trimmed}"`);
  }

  removeNote(index: number): void {
    const removed = this.notes[index];
    this.notes = this.notes.filter((_, i) => i !== index);
    this.recordEvent(`Removed note: "${removed}"`);
  }

  resetProfile(): void {
    this.studentName = 'Ananya Verma';
    this.department = 'Computer Science';
    this.email = 'ananya.verma@university.edu';
    this.marks = 88;
    this.bio = 'Full-stack learner exploring Angular 19 and Spring Boot APIs.';
    this.selectedAvatarIndex = 0;
    this.isEditingLocked = false;
    this.recordEvent('Profile reset to default values');
  }

  private recordEvent(message: string): void {
    this.interactionCount += 1;
    this.lastEventMessage = message;
  }
}
