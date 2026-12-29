# 1. Exercise Title

**Exercise 01 — Angular 19 Setup & Project Structure**

# 2. Objective

Set up a modern standalone Angular 19 application, understand its core workspace and configuration files, and compose a clean multi-component layout using `HeaderComponent`, `HomeComponent`, `StudentComponent`, and `FooterComponent` inside `AppComponent`.

# 3. Concepts Covered

- Angular 19 standalone component architecture (no `NgModule` boilerplate)
- Bootstrapping with `bootstrapApplication(AppComponent, appConfig)`
- Role of `angular.json`, `package.json`, `tsconfig.json`, `tsconfig.app.json`, `src/index.html`, and `src/main.ts`
- Component composition in `AppComponent` using `imports: [...]`
- Basic `@Input()` / `@Output()` navigation switching between views
- Modern `@if` / `@for` template control flow
- Responsive CSS layout with CSS custom properties

# 4. Complete Source Code Overview

```text
01-Angular-Setup/
├── angular.json
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.spec.json
├── .gitignore
├── README.md
└── src/
    ├── index.html
    ├── main.ts
    ├── styles.css
    └── app/
        ├── app.config.ts
        ├── app.component.ts / .html / .css
        └── components/
            ├── header/header.component.ts / .html / .css
            ├── home/home.component.ts / .html / .css
            ├── student/student.component.ts / .html / .css
            └── footer/footer.component.ts / .html / .css
```

- **`AppComponent`**: Root shell that coordinates `HeaderComponent`, `HomeComponent`, `StudentComponent`, and `FooterComponent`.
- **`HeaderComponent`**: Brand banner and section switcher buttons (`Home & Structure` / `Student Overview`).
- **`HomeComponent`**: Visual walkthrough of workspace files and essential Angular CLI commands.
- **`StudentComponent`**: Displays a featured student summary card and sample cohort grid with calculated standing labels.
- **`FooterComponent`**: Persistent footer displaying author, framework version, and current year.

# 5. Setup Instructions

```bash
# Install Node.js LTS (v20+ or v22+), then install Angular CLI globally
npm install -g @angular/cli@19

# Verify versions
node -v
ng version

# Optional: create a fresh Angular 19 project from scratch
ng new angular-setup --standalone --style=css --routing=false

# For this existing project folder
cd Day-23-Angular-Setup-and-Components/01-Angular-Setup
npm install
```

# 6. Execution Instructions

```bash
# Start the local development server
npm start
# or
ng serve --open

# Create a production build
npm run build
```

Open `http://localhost:4200` in your browser.

# 7. Expected Output

- A blue gradient header bar displaying **Student Portal — Angular 19 Setup** with `NG19` badge and two navigation buttons (`Home & Structure` and `Student Overview`).
- On **Home & Structure**: hero welcome card, a two-column layout listing Angular 19 project files and their roles, and a dark terminal box showing CLI commands.
- Clicking **Student Overview** switches cleanly to the featured student card (**Aarav Sharma**, Computer Science, 91/100, **Distinction**) and a 3-card sample cohort grid.
- A dark footer anchored at the bottom displaying the copyright and framework version.

# 8. Actual Verification Results

- **Status:** Complete Angular 19 source code, configuration files, and CSS implemented and reviewed for strict TypeScript and Angular template compatibility.
- **Environment Limitation:** This sandbox has no internet access and `@angular/cli` (`ng`) is not installed globally, so `npm install` and `ng serve` / `ng build` have not been executed here. Run `npm install && npm start` on a machine with Node.js and internet access to compile and run the app.

# 9. Screenshot Instructions

Capture and save screenshots in `../screenshots/`:

1. `angular-01-home.png` — Home & Structure view showing header, hero card, file walkthrough, CLI box, and footer.
2. `angular-01-student.png` — Student Overview view showing the featured student card and 3-card cohort grid.
3. `angular-01-terminal.png` — Terminal output showing `ng serve` compiling successfully with `http://localhost:4200/`.
