# Angular Documentation (Exercises 01–10)

## Module Index
| # | Folder | Concepts Covered |
|---|--------|------------------|
| 01 | `01-Angular-Setup` | Angular CLI, Header/Footer/Home/Student components |
| 02 | `02-Components-Binding` | Interpolation, property/event/two-way (`ngModel`) binding |
| 03 | `03-Directives-Pipes` | `@if/@for/@switch`, `*ngIf/*ngFor/*ngSwitch`, `ngClass`, `ngStyle`, built-in & custom pipes |
| 04 | `04-Parent-Child-Communication` | `@Input`, `@Output`, `EventEmitter`, reusable `StudentCard` |
| 05 | `05-Lifecycle-Hooks` | All 8 lifecycle hooks with console + UI logs |
| 06 | `06-Services-DI` | `StudentService` CRUD with Dependency Injection |
| 07 | `07-Routing` | `/home`, `/students`, `/students/:id`, `/add-student` |
| 08 | `08-HttpClient-Integration` | `HttpClient` + RxJS connected to Spring Boot `:8080` |
| 09 | `09-Forms-Validation` | Template-driven & Reactive forms with validators & API submit |
| 10 | `10-Angular-Material` | Toolbar, Sidenav, Table, Paginator, Sort, Dialog, FormField, SnackBar |

## Setup & Execution (Windows PowerShell)
```powershell
npm.cmd install -g @angular/cli
cd D:\WTN-FullStack-Practice\Day-23-Angular-Setup-and-Components\01-Angular-Setup
npm.cmd install
npm.cmd start
```
Open `http://localhost:4200`. For exercises 08–10, start a Spring Boot backend on port `8080` first.
