# Exercise 07: Angular Routing and Dynamic Routes

## Implemented
- Routes: `/home`, `/students`, `/students/:id`, nested `/students/:id/results`, `/add-student`, and a wildcard `**` route.
- `app.config.ts` with `provideRouter`, standalone components, `RouterLink`, `RouterOutlet`.
- Student list, detail (route parameter), nested results, add form with validation, and not-found page.
- In-memory `StudentService` (no backend required for this exercise).

## Build and Run
```powershell
cd Day-25-Angular-Routing-Forms-and-Material/07-Routing
npm install
npm run build
npm start
```
Production build passes (`npm run build`, exit 0).

## Notes
The add form uses `FormsModule` and client-side validation; data is stored in the
in-memory service and resets on page refresh. Routing, parameters, nested routes, and
the fallback route are the exercise focus.
