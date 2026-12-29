import { Component, EventEmitter, Output } from '@angular/core';

interface ProjectFileNote {
  path: string;
  role: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  @Output() exploreStudent = new EventEmitter<void>();

  readonly projectStructure: ProjectFileNote[] = [
    {
      path: 'angular.json',
      role: 'Workspace and build configuration using @angular-devkit/build-angular:application.',
    },
    {
      path: 'package.json',
      role: 'Declares Angular 19 dependencies, npm scripts (start, build, test), and devDependencies.',
    },
    {
      path: 'tsconfig.json / tsconfig.app.json',
      role: 'Strict TypeScript and Angular template compiler settings.',
    },
    {
      path: 'src/index.html',
      role: 'Host HTML document containing the <app-root> mounting element.',
    },
    {
      path: 'src/main.ts',
      role: 'Application entry point calling bootstrapApplication(AppComponent, appConfig).',
    },
    {
      path: 'src/app/app.config.ts',
      role: 'Provides application-level services such as zone change detection.',
    },
    {
      path: 'src/app/app.component.*',
      role: 'Root shell composing HeaderComponent, HomeComponent, StudentComponent, and FooterComponent.',
    },
  ];

  readonly cliCommands: string[] = [
    'npm install -g @angular/cli@19',
    'ng new student-portal --standalone --style=css',
    'cd student-portal',
    'ng generate component components/header',
    'ng serve --open',
  ];

  openStudentSection(): void {
    this.exploreStudent.emit();
  }
}
