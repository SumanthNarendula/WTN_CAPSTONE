# 1. Exercise Title

**Exercise 05 — Angular Component Lifecycle Hooks (All 8 Hooks)**

# 2. Objective

Implement and visually trace **all 8 Angular lifecycle hooks** inside `LifecycleDemoComponent` with content projection (`<ng-content>`), `@ViewChild`, mount/destroy toggling, input change triggers, browser `console.log`, and a live on-screen visual log panel.

# 3. Concepts Covered

1. `ngOnChanges(changes: SimpleChanges)`
2. `ngOnInit()`
3. `ngDoCheck()`
4. `ngAfterContentInit()`
5. `ngAfterContentChecked()`
6. `ngAfterViewInit()`
7. `ngAfterViewChecked()`
8. `ngOnDestroy()`

Additional concepts:
- Content projection with `<ng-content>` and `@ContentChild`
- DOM access with `@ViewChild`
- Dynamic component mount/destroy via `@if (isMounted)`
- Safe visual logging via direct DOM updates to avoid `ExpressionChangedAfterItHasBeenCheckedError` during `*Checked` hooks

# 4. Complete Source Code Overview

```text
05-Lifecycle-Hooks/
├── angular.json / package.json / tsconfig*.json
├── README.md
└── src/
    ├── index.html / main.ts / styles.css
    └── app/
        ├── app.config.ts
        ├── app.component.ts / .html / .css
        └── components/
            └── lifecycle-demo/
                └── lifecycle-demo.component.ts / .html / .css
```

- **`AppComponent`**: Parent controller providing buttons to mount/destroy the child, mutate `@Input()` values, toggle theme, update projected `<ng-content>`, and display the color-coded visual log panel.
- **`LifecycleDemoComponent`**: Implements all 8 lifecycle interfaces, inspects `@ContentChild` and `@ViewChild`, logs every hook to `console.log`, and emits `hookTriggered` to the parent visual log.

# 5. Setup Instructions

```bash
npm install -g @angular/cli@19

# Optional: scaffold a new project
ng new lifecycle-hooks --standalone --style=css --routing=false

# Install dependencies in this folder
cd Day-24-Angular-Directives-Services-and-Lifecycle/05-Lifecycle-Hooks
npm install
```

# 6. Execution Instructions

```bash
npm start
# or
ng serve --open
```

Open `http://localhost:4200` and open browser DevTools (`F12` &rarr; Console) to view logs alongside the on-screen panel.

# 7. Expected Output

- On initial load, the visual log and browser console display the creation sequence:
  `ngOnChanges` &rarr; `ngOnInit` &rarr; `ngDoCheck` &rarr; `ngAfterContentInit` &rarr; `ngAfterContentChecked` &rarr; `ngAfterViewInit` &rarr; `ngAfterViewChecked`.
- Clicking **Change @Input() Values** logs `ngOnChanges` with `previousValue -> currentValue` followed by check hooks.
- Clicking **Update Projected Content** updates `<ng-content>` and triggers `ngDoCheck` / `ngAfterContentChecked` / `ngAfterViewChecked`.
- Clicking **Destroy Child (ngOnDestroy)** removes the child and logs `ngOnDestroy`.
- Color-coded left borders distinguish creation (green), change (blue), content (amber), view (purple), and destroy (red) hooks.

# 8. Actual Verification Results

- **Status:** Complete Angular 19 source code implementing all 8 lifecycle hooks, content projection, `@ViewChild`, console logging, and visual log panel.
- **Environment Limitation:** This sandbox has no internet access and `@angular/cli` is not installed globally, so `npm install` and `ng serve` / `ng build` have not been executed here. Run `npm install && npm start` on a machine with Node.js and internet access to verify at runtime.

# 9. Screenshot Instructions

Capture and save in `../screenshots/`:

1. `angular-05-initial-hooks.png` — Mounted child component and visual log showing initial creation sequence.
2. `angular-05-destroy-and-console.png` — Unmounted state showing `ngOnDestroy` in both the visual panel and browser DevTools console.
