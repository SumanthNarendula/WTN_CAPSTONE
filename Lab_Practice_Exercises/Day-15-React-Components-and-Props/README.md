# Exercise 02: Components & Props

## 1. Exercise Title
**02 - Components & Props: Functional Components, Composition, Destructuring, Default Values, and Callback Props**

## 2. Objective
Decompose a student directory application into clean, reusable functional React components (`Header`, `Footer`, `StudentList`, `StudentCard`, and `StudentDetails`). Practice passing data downward via props, providing safe ES6 default parameter values, destructuring nested props, and communicating events upward from child to parent components using callback props.

## 3. Concepts Covered
- **Functional components** and modular file organization
- **Component composition** (`App` -> `StudentList` -> `StudentCard`, alongside `StudentDetails`, `Header`, `Footer`)
- **Props destructuring** directly in component parameter lists
- **Default prop values** using JavaScript default parameters
- **Callback props** (`onSelect`, `onSelectStudent`, `onEndorse`) to lift interaction handling to the parent component
- **External data module** (`src/data/students.js`) with helper utilities
- **Accessible keyboard interaction** (`role="button"`, `tabIndex`, `Enter`/`Space` handling)

## 4. Complete Source Code Overview
| File | Purpose |
| --- | --- |
| `package.json` | React 18 & Vite 6 configuration and npm scripts. |
| `vite.config.js` | Vite React plugin configuration (dev server port `5174`). |
| `index.html` | Root HTML document. |
| `src/main.jsx` | Application entry point mounting `<App />`. |
| `src/index.css` | Global CSS reset and design tokens. |
| `src/App.css` | Layout styles for header, department toolbar, responsive card grid, sticky details panel, and footer. |
| `src/data/students.js` | Sample dataset of 6 students plus `getInitials()` and `getGradeLabel()` helpers. |
| `src/components/Header.jsx` | Reusable header accepting title, subtitle, badge, and computed stats props with default values. |
| `src/components/Footer.jsx` | Reusable footer accepting course, exercise, and year props with defaults. |
| `src/components/StudentCard.jsx` | Reusable card component displaying student summary, marks badge, endorsement count, and firing `onSelect(student)`. |
| `src/components/StudentList.jsx` | Composes a grid of `StudentCard` components and handles empty states cleanly. |
| `src/components/StudentDetails.jsx` | Displays detailed profile for the selected student and invokes `onEndorse(id)` callback. |
| `src/App.jsx` | Parent orchestrator managing department filter, selected student ID, and endorsement counts. |

## 5. Setup Instructions
1. Navigate to the project folder:
   ```powershell
   cd Day-15-React-Components-and-Props
   ```
2. Install packages:
   ```powershell
   npm install
   ```

## 6. Execution Instructions
- **Run development server:**
  ```powershell
  npm run dev
  ```
  Open `http://localhost:5174`.
- **Build for production:**
  ```powershell
  npm run build
  ```
- **Preview production build:**
  ```powershell
  npm run preview
  ```

## 7. Expected Output
- A header displaying dynamic **Students** count and **Avg Marks** calculated from the active filter.
- Department filter pills (`ALL`, `CSE`, `ECE`, `IT`) that update the rendered `StudentList`.
- Clicking any `StudentCard` highlights it and displays that student's complete details (roll number, email, semester, grade, pass/fail pill, attendance, mentor, skill chips) in the right-side `StudentDetails` panel.
- Clicking **+ Endorse** increments the endorsement count via callback prop and updates both the card and the details panel simultaneously.

## 8. Actual Verification Results
- **File creation & review:** All component, data, stylesheet, config, and documentation files were created completely without placeholders or TODOs.
- **Build/dev server status:** **Not executed in this environment** because the sandbox lacks internet access for `npm install`. Run `npm install && npm run dev` locally to verify compilation and interactive UI behavior.

## 9. Screenshot Instructions
1. Start the app with `npm run dev` and open `http://localhost:5174`.
2. Click a student card and click **+ Endorse** twice, then capture a full view showing the header stats, filter bar, card grid, and details panel.
3. Also capture a second screenshot filtered by `CSE` to verify dynamic prop recalculation.
