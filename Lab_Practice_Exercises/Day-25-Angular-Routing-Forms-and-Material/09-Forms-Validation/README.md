# Exercise 09: Angular Forms and Validation

## Implemented
- Template-driven form with `ngForm`/`ngModel`, `required`, `minlength`, `email`, `min`, `max`,
  and inline validation messages.
- Reactive form with `FormBuilder`, `FormGroup`, `Validators.required/minLength/email/min/max`,
  and displayed validation messages.
- Both forms submit a student to the Spring Boot API via `HttpClient` and show the
  returned student; failures show a backend-unavailable message.

## Build and Run
```powershell
cd Day-25-Angular-Routing-Forms-and-Material/09-Forms-Validation
npm install
npm run build
npm start
```
Production build passes. Start the Student Service API on port 8080 to submit data.

## Notes
The forms are intentionally separated so the template-driven and reactive approaches
can be compared; both use the same validation rules and payload shape.
