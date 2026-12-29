import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class FooterComponent {
  @Input() author = 'WTN Full-Stack Practice';
  @Input() frameworkVersion = 'Angular 19';
  readonly currentYear = new Date().getFullYear();
}
