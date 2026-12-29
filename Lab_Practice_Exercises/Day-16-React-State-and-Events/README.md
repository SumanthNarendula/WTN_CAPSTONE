# Exercise 03: State & Event Handling

## 1. Exercise Title
**03 - State & Event Handling: `useState`, Counter App, Marks Calculator, and Live Student Search**

## 2. Objective
Master interactive UI updates in React using the `useState` hook and synthetic DOM event handlers (`onClick`, `onChange`, `onSubmit`) across three practical mini-applications: a customizable Counter, a 5-subject Marks Calculator, and a real-time Student Search & Department Filter.

## 3. Concepts Covered
- **`useState` hook** for primitive, object, and array state
- **Event handling** (`onClick`, `onChange`, `onSubmit`, `event.preventDefault()`)
- **Derived state** (computing filtered lists, parity, sign, average, percentage, and grade from state)
- **Immutable state updates** (spread operator and array slicing for history)
- **Tab-based conditional rendering**

## 4. Complete Source Code Overview
| File | Purpose |
| --- | --- |
| `package.json` | React 18 & Vite 6 setup (dev server port `5175`). |
| `vite.config.js` | Vite configuration with React plugin. |
| `index.html` | Host HTML document. |
| `src/main.jsx` | Application root mount. |
| `src/index.css` | Global CSS reset and design tokens. |
| `src/App.css` | Responsive styles for tabs, counter display, marks calculator grid, result metrics, and search table. |
| `src/components/CounterApp.jsx` | Counter with increment, decrement, reset, configurable step size (1–100), parity/sign indicators, and recent history chips. |
| `src/components/MarksCalculator.jsx` | 5-subject marks form with validation calculating total, average, percentage, grade (`O` to `F`), and PASS/FAIL status. |
| `src/components/StudentSearch.jsx` | Live text search and department dropdown filter updating the student table immediately. |
| `src/App.jsx` | Root tabbed container switching between the three modules. |

## 5. Setup Instructions
1. Navigate to the folder:
   ```powershell
   cd Day-16-React-State-and-Events
   ```
2. Install dependencies:
   ```powershell
   npm install
   ```

## 6. Execution Instructions
- **Start dev server:**
  ```powershell
  npm run dev
  ```
  Open `http://localhost:5175`.
- **Production build:**
  ```powershell
  npm run build
  ```
- **Preview build:**
  ```powershell
  npm run preview
  ```

## 7. Expected Output
- **Tab 1 (Counter App):** Live counter updates by the chosen step size; displays Positive/Negative/Zero, Even/Odd, and recent history chips.
- **Tab 2 (Marks Calculator):** Submitting 5 subject scores (0–100) displays Total/500, Average, Percentage, Grade, and green `PASS` or red `FAIL` badge (with failed subject names listed if any mark is below 40).
- **Tab 3 (Live Student Search):** Typing a name/email or selecting a department filters the table instantly and shows `Showing X of 8 students`.

## 8. Actual Verification Results
- **File creation & review:** All source files, styles, config files, and README were created completely with zero TODOs or placeholders.
- **Build/dev server status:** **Not executed in this environment** due to offline sandbox (cannot run `npm install`). Verify locally using `npm install && npm run dev`.

## 9. Screenshot Instructions
1. Capture one screenshot for each of the three tabs: Counter App (after several clicks with step > 1), Marks Calculator (with calculated result), and Live Student Search (with an active query/department filter).
