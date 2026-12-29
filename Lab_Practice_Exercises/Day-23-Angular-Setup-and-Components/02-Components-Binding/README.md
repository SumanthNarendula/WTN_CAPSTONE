# 1. Exercise Title

**Exercise 02 — Components & Data Binding in Angular 19**

# 2. Objective

Build an interactive `StudentProfileComponent` that demonstrates all four core Angular data binding mechanisms: Interpolation, Property Binding, Event Binding, and Two-Way Data Binding.

# 3. Concepts Covered

- **Interpolation (`{{ expression }}`)**: Rendering dynamic student name, department, marks, grade status, and live note drafts.
- **Property Binding (`[src]`, `[disabled]`, `[class.high]`, `[style.width.%]`, `[value]`)**: Dynamically updating image source, disabled states, conditional CSS classes, and progress bar width.
- **Event Binding (`(click)`, `(input)`, `(keyup.enter)`)**: Handling button clicks, real-time typing events, and Enter-key submissions.
- **Two-Way Binding (`[(ngModel)]`)**: Synchronizing form fields with component state using `FormsModule`.
- Offline-safe inline SVG avatars via data URIs.

# 4. Complete Source Code Overview

```text
02-Components-Binding/
├── angular.json / package.json / tsconfig*.json
├── README.md
└── src/
    ├── index.html / main.ts / styles.css
    └── app/
        ├── app.config.ts
        ├── app.component.ts / .html / .css
        └── components/
            └── student-profile/
                └── student-profile.component.ts / .html / .css
```

- **`StudentProfileComponent`**: Houses the live profile preview card (with `[src]` avatar switcher, `[class.high]` highlight when marks >= 85, and `[disabled]` controls), the two-way bound editor panel (`[(ngModel)]`), and the Quick Activity Notes panel showcasing `(input)` and `(keyup.enter)`.

# 5. Setup Instructions

```bash
npm install -g @angular/cli@19

# Optional: scaffold a new project
ng new components-binding --standalone --style=css --routing=false

# Install dependencies in this folder
cd Day-23-Angular-Setup-and-Components/02-Components-Binding
npm install
```

# 6. Execution Instructions

```bash
npm start
# or
ng serve --open
```

Navigate to `http://localhost:4200`.

# 7. Expected Output

- Left card displays the student profile preview with circular SVG avatar, marks meter, grade badge, and action buttons.
- Green highlight border and badge appear automatically via `[class.high]` whenever marks are `85` or above.
- Editing any field in the right card (`Student Name`, `Department`, `Email`, `Marks` slider, `Bio`) updates the left card immediately via `[(ngModel)]`.
- Clicking **Lock Editing** disables all inputs and mark-adjustment buttons via `[disabled]="isEditingLocked"`.
- Clicking **Change Avatar** swaps the `[src]` data URI between three avatar styles.
- Typing in **Quick Activity Notes** mirrors the text live via `(input)` and adds a note item when pressing **Enter** via `(keyup.enter)`.

# 8. Actual Verification Results

- **Status:** Complete Angular 19 source code, strict TypeScript component logic, templates, and responsive CSS implemented.
- **Environment Limitation:** This sandbox has no internet access and `@angular/cli` is not installed globally, so `npm install` and `ng serve` / `ng build` have not been executed here. Run `npm install && npm start` on a machine with Node.js and internet access to verify at runtime.

# 9. Screenshot Instructions

Capture and save in `../screenshots/`:

1. `angular-02-high-performer.png` — Profile preview with marks >= 85 showing `[class.high]` green border.
2. `angular-02-locked-and-notes.png` — Editing locked state with disabled inputs and newly added Quick Activity Notes.
