# 1. Exercise Title

**Exercise 03 — Directives & Pipes in Angular 19**

# 2. Objective

Demonstrate both **modern Angular control flow** (`@if`, `@for`, `@switch`) and **classic structural directives** (`*ngIf`, `*ngFor`, `*ngSwitch`), attribute directives (`[ngClass]`, `[ngStyle]`), built-in pipes, and custom standalone pipes (`FilterStudentsPipe` and `GradePipe`) with interactive filtering.

# 3. Concepts Covered

- Modern control flow syntax: `@if`, `@for ... track ... @empty`, `@switch / @case / @default`
- Classic structural directives via `CommonModule`: `*ngIf ... else`, `*ngFor ... trackBy`, `*ngSwitch / *ngSwitchCase / *ngSwitchDefault`
- Attribute directives: `[ngClass]` for row/card highlighting and `[ngStyle]` for dynamic score pill colors
- Built-in pipes: `uppercase`, `lowercase`, `date`, `currency`, and `number` (decimal formatting)
- Custom standalone pipes:
  - `FilterStudentsPipe`: filters by search text, department, and active status
  - `GradePipe`: converts numeric marks into letter grades and optional descriptive labels

# 4. Complete Source Code Overview

```text
03-Directives-Pipes/
├── angular.json / package.json / tsconfig*.json
├── README.md
└── src/
    ├── index.html / main.ts / styles.css
    └── app/
        ├── app.config.ts
        ├── app.component.ts / .html / .css
        ├── models/student.model.ts
        └── pipes/
            ├── filter-students.pipe.ts
            └── grade.pipe.ts
```

- **`AppComponent`**: Hosts filter controls, a mode toggle switching between Modern (`@if/@for/@switch` table) and Classic (`*ngIf/*ngFor/*ngSwitch` card grid) views, and applies `[ngClass]`, `[ngStyle]`, built-in pipes, and custom pipes.
- **`FilterStudentsPipe`**: Pure pipe filtering `StudentRecord[]` by query string, department, and active/inactive status.
- **`GradePipe`**: Pure pipe formatting marks into `A+` through `F` grades.

# 5. Setup Instructions

```bash
npm install -g @angular/cli@19

# Optional: scaffold a new project
ng new directives-pipes --standalone --style=css --routing=false

# Install dependencies in this folder
cd Day-24-Angular-Directives-Services-and-Lifecycle/03-Directives-Pipes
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

- Header toggle switches between **Modern (`@if / @for / @switch`)** table view and **Classic (`*ngIf / *ngFor / *ngSwitch`)** card grid view.
- Names appear in uppercase, emails in lowercase, dates formatted (`mediumDate` / `dd MMM yyyy`), GPA with 2 decimals, tuition fee in INR currency format, and grades derived via `GradePipe`.
- High-scoring rows (`>= 80`) highlight green, low-scoring rows (`< 50`) highlight red, and inactive students appear dimmed.
- Typing in the search box, choosing a department, or changing status dynamically filters the list through `FilterStudentsPipe`.

# 8. Actual Verification Results

- **Status:** Complete Angular 19 source code, custom pipes, templates, and CSS implemented with strict typing.
- **Environment Limitation:** This sandbox has no internet access and `@angular/cli` is not installed globally, so `npm install` and `ng serve` / `ng build` have not been executed here. Run `npm install && npm start` on a machine with Node.js and internet access to verify at runtime.

# 9. Screenshot Instructions

Capture and save in `../screenshots/`:

1. `angular-03-modern-table.png` — Modern `@if/@for/@switch` table view with all pipes visible.
2. `angular-03-classic-cards.png` — Classic `*ngIf/*ngFor/*ngSwitch` card grid view.
3. `angular-03-filtered.png` — Filtered state showing `FilterStudentsPipe` reducing visible records.
