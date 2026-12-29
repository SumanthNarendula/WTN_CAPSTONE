# 1. Exercise Title

**Exercise 04 — Parent-Child Component Communication (`@Input` & `@Output`)**

# 2. Objective

Build a reusable child component (`StudentCardComponent`) coordinated by a parent container (`StudentListComponent`) to demonstrate unidirectional data flow using `@Input()` properties and `@Output()` `EventEmitter<Student>` events alongside a live parent activity log.

# 3. Concepts Covered

- Passing data from parent to child with `@Input({ required: true })` and optional `@Input()` values (`isSelected`, `boostStep`)
- Emitting typed events from child to parent with `@Output()` and `EventEmitter<Student>`
- Handling `select`, `boost-marks`, `edit`, and `delete` actions in the parent component
- Immutable array updates (`map`, `filter`) for clean change detection
- Inline parent edit panel updating the child cards instantaneously
- Live timestamped event activity log

# 4. Complete Source Code Overview

```text
04-Parent-Child-Communication/
├── angular.json / package.json / tsconfig*.json
├── README.md
└── src/
    ├── index.html / main.ts / styles.css
    └── app/
        ├── app.config.ts
        ├── app.component.ts / .html / .css
        ├── models/student.model.ts
        └── components/
            ├── student-list/student-list.component.ts / .html / .css
            └── student-card/student-card.component.ts / .html / .css
```

- **`StudentListComponent` (Parent)**: Owns the student array, summary stats, configurable `boostStep` input, inline edit panel, and live activity log.
- **`StudentCardComponent` (Child)**: Reusable display card receiving `student`, `isSelected`, and `boostStep` via `@Input()`, and emitting `studentSelected`, `studentEdited`, `studentDeleted`, and `marksBoosted`.

# 5. Setup Instructions

```bash
npm install -g @angular/cli@19

# Optional: scaffold a new project
ng new parent-child-communication --standalone --style=css --routing=false

# Install dependencies in this folder
cd Day-24-Angular-Directives-Services-and-Lifecycle/04-Parent-Child-Communication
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

- Summary bar displays total students, live average marks, selected student name, and a dropdown to change the `@Input() boostStep` (`+2`, `+5`, `+10`).
- Clicking **Select** highlights the child card and records a `SELECT` entry in the parent log.
- Clicking **+5 Marks** increases marks up to 100, updates the average, and records a `BOOST` entry.
- Clicking **Edit** opens the parent edit form; saving updates the child card immediately and logs `EDIT_SAVE`.
- Clicking **Delete** removes the card and logs `DELETE`. **Restore List** reloads the initial cohort.

# 8. Actual Verification Results

- **Status:** Complete Angular 19 source code, strict TypeScript models, parent/child components, and responsive CSS implemented.
- **Environment Limitation:** This sandbox has no internet access and `@angular/cli` is not installed globally, so `npm install` and `ng serve` / `ng build` have not been executed here. Run `npm install && npm start` on a machine with Node.js and internet access to verify at runtime.

# 9. Screenshot Instructions

Capture and save in `../screenshots/`:

1. `angular-04-cards-and-log.png` — Student cards grid with one card selected and events shown in the Parent Activity Log.
2. `angular-04-edit-panel.png` — Parent edit panel open for a student after clicking **Edit** on a child card.
