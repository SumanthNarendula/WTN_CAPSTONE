# 1. Exercise Title

**Exercise 06 — Services & Dependency Injection in Angular 19**

# 2. Objective

Design a root-scoped `StudentService` (`@Injectable({ providedIn: 'root' })`) implementing full in-memory CRUD methods and share its singleton state across multiple standalone components using both modern `inject()` and classic constructor-based dependency injection.

# 3. Concepts Covered

- `@Injectable({ providedIn: 'root' })` singleton service registration
- Service CRUD methods: `getStudents()`, `getStudentById(id)`, `addStudent(student)`, `updateStudent(id, student)`, `deleteStudent(id)`
- Modern functional DI (`inject(StudentService)`) in `StudentListComponent` and `StudentStatsComponent`
- Classic constructor DI (`constructor(private readonly studentService: StudentService)`) in `StudentFormComponent`
- Shared reactive cohort statistics across sibling components
- Typed `Student` interface model

# 4. Complete Source Code Overview

```text
06-Services-DI/
├── angular.json / package.json / tsconfig*.json
├── README.md
└── src/
    ├── index.html / main.ts / styles.css
    └── app/
        ├── app.config.ts
        ├── app.component.ts / .html / .css
        ├── models/student.model.ts
        ├── services/student.service.ts
        └── components/
            ├── student-stats/student-stats.component.ts / .html / .css
            ├── student-form/student-form.component.ts / .html / .css
            └── student-list/student-list.component.ts / .html / .css
```

- **`StudentService`**: Centralized state and CRUD operations for `Student[]`.
- **`StudentStatsComponent`**: Displays live count, average marks, highest score, and top performer from the shared service.
- **`StudentFormComponent`**: Supports adding and updating students using constructor-injected `StudentService`.
- **`StudentListComponent`**: Lists students, inspects a single record with `getStudentById()`, triggers edit, and deletes records using `inject(StudentService)`.

# 5. Setup Instructions

```bash
npm install -g @angular/cli@19

# Optional: scaffold a new project
ng new services-di --standalone --style=css --routing=false

# Install dependencies in this folder
cd Day-24-Angular-Directives-Services-and-Lifecycle/06-Services-DI
npm install
```

# 6. Execution Instructions

```bash
npm start
# or
ng serve --open
```

Visit `http://localhost:4200`.

# 7. Expected Output

- Top summary cards show **4** total students, average marks, highest score (**91%**), and top performer (**Aarav Sharma**).
- Adding a student in the left form immediately appends the row in the table and updates all stats cards.
- Clicking **View** calls `getStudentById(id)` and displays the detail banner below the table.
- Clicking **Edit** loads the record into the form; clicking **Save Changes** updates the row and stats.
- Clicking **Delete** removes the record and recalculates stats.

# 8. Actual Verification Results

- **Status:** Complete Angular 19 source code, root-scoped `StudentService`, multi-component DI consumers, and CSS implemented with strict TypeScript.
- **Environment Limitation:** This sandbox has no internet access and `@angular/cli` is not installed globally, so `npm install` and `ng serve` / `ng build` have not been executed here. Run `npm install && npm start` on a machine with Node.js and internet access to verify at runtime.

# 9. Screenshot Instructions

Capture and save in `../screenshots/`:

1. `angular-06-service-crud.png` — Dashboard showing stats cards, student form, table, and `getStudentById()` detail banner.
2. `angular-06-updated-state.png` — After adding/editing a student showing stats cards automatically updated from the shared singleton service.
