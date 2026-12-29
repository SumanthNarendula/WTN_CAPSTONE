
import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { StudentListComponent } from './pages/student-list/student-list.component';
import { StudentDetailComponent } from './pages/student-detail/student-detail.component';
import { StudentResultsComponent } from './pages/student-results/student-results.component';
import { StudentFormComponent } from './pages/student-form/student-form.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent, title: 'Home' },
  {
    path: 'students',
    component: StudentListComponent,
    title: 'Students',
  },
  {
    path: 'students/:id',
    component: StudentDetailComponent,
    title: 'Student Details',
    children: [
      { path: 'results', component: StudentResultsComponent, title: 'Academic Results' },
    ],
  },
  { path: 'add-student', component: StudentFormComponent, title: 'Add Student' },
  { path: '**', component: NotFoundComponent, title: 'Not Found' },
];
