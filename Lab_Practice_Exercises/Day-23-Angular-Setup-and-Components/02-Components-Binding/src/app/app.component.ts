import { Component } from '@angular/core';
import { StudentProfileComponent } from './components/student-profile/student-profile.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [StudentProfileComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  readonly title = 'Angular 19 Data Binding Playground';
}
