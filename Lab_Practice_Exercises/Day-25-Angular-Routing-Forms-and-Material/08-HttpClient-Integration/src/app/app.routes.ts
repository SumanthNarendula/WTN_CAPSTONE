
import { Routes } from '@angular/router';
import { StudentListComponent } from './pages/student-list/student-list.component';
import { StudentDetailComponent } from './pages/student-detail/student-detail.component';
import { StudentFormComponent } from './pages/student-form/student-form.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';

export const routes: Routes = [
  { path: '', redirectTo: 'students', pathMatch: 'full' },
  { path: 'students', component: StudentListComponent, title: 'Students' },
  { path: 'students/new', component: StudentFormComponent, title: 'Add Student' },
  { path: 'students/:id', component: StudentDetailComponent, title: 'Student Details' },
  { path: '**', component: NotFoundComponent, title: 'Not Found' },
];
