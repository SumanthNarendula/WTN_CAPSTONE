# Exercise 08: Angular HttpClient Integration

## Implemented
- `provideHttpClient()` in `app.config.ts`.
- `StudentService` with `getAll`, `getById`, `create`, `update`, and `delete` using `HttpClient`.
- Environment-based API base URL (`src/environments/environment.ts`, default
  `http://localhost:8080/api/students`).
- Pages: list (loading/error/refresh), detail (load/delete), and add form (reactive
  validation, POST).
- Routes and a not-found component.

## Build and Run
```powershell
cd Day-25-Angular-Routing-Forms-and-Material/08-HttpClient-Integration
npm install
npm run build
npm start
```
Production build passes. To exercise the API, start a Spring Boot Student Service that
serves `/api/students` on port 8080 (e.g. Day-01-Spring-Boot-REST-API or Day-07-Monolithic-Architecture), then use the app.

## Notes
The app uses real HTTP calls; when the backend is unavailable it displays an error and
a retry action. CORS must be enabled on the backend (the Student controllers include
`@CrossOrigin`).
