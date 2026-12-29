# Exercise 10: Angular Material and Student Management Dashboard

## Implemented
- MatToolbar, MatSidenav, MatNavList layout.
- Student dashboard with MatTable, MatSort, MatPaginator, search filter, and MatCard.
- Add/edit dialog with MatFormField, MatInput, MatSelect, validation, and MatDialog actions.
- Delete via the service.
- CRUD through `HttpClient` against the environment API URL (default
  `http://localhost:8080/api/students`).
- Material theme configured in `angular.json` (`azure-blue`) and animations.

## Build and Run
```powershell
cd Day-25-Angular-Routing-Forms-and-Material/10-Angular-Material
npm install
npm run build
npm start
```
Production build passes. Start a Student Service API on port 8080 to populate/edit
records; otherwise the dashboard shows a retryable error.

## Notes
The dashboard demonstrates the full Material data-grid workflow (table, sort, paginator,
filter, dialog) and the CRUD operations required by the exercise.
