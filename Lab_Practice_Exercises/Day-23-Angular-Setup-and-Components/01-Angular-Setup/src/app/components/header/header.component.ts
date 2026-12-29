import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-header',
  standalone: true,
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent {
  @Input() title = 'Angular 19 Application';
  @Input() activeSection: 'home' | 'student' = 'home';
  @Output() sectionSelected = new EventEmitter<'home' | 'student'>();

  selectSection(section: 'home' | 'student'): void {
    this.sectionSelected.emit(section);
  }
}
