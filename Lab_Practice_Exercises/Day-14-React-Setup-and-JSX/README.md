# Exercise 01: React.js Setup & JSX Fundamentals

## 1. Exercise Title
**01 - React Setup: Vite Project Structure, JSX Expressions, Conditional Rendering, Lists with Keys, and Styling**

## 2. Objective
Set up a modern React 18 application using Node.js, npm, and Vite, understand the generated project directory layout, and build an interactive-looking introductory page that demonstrates core JSX syntax rules, JavaScript expressions in markup, conditional rendering, list rendering with unique keys, and both inline and external CSS styling.

## 3. Concepts Covered
- **Node.js & npm setup** (`package.json`, scripts, dependencies vs. devDependencies)
- **Vite React project structure** (`index.html`, `vite.config.js`, `src/main.jsx`, `src/App.jsx`)
- **JSX expressions** (`{}`, arithmetic, method calls, dynamic calculations)
- **Conditional rendering** (ternary `condition ? A : B` and short-circuit `condition && A`)
- **Lists with keys** (`Array.prototype.map()` with unique, stable `key` props)
- **Inline CSS & External CSS** (camelCase JS style objects paired with `index.css` / `App.css`)
- **React 18 root API** (`createRoot` wrapped in `<StrictMode>`)

## 4. Complete Source Code Overview
| File | Purpose |
| --- | --- |
| `package.json` | Defines React 18 dependencies, Vite 6 dev dependency, and `dev`/`build`/`preview` scripts. |
| `vite.config.js` | Enables `@vitejs/plugin-react` and configures the dev server on port `5173`. |
| `index.html` | Host HTML document containing `<div id="root"></div>` and module script entry. |
| `.gitignore` | Excludes `node_modules`, `dist`, and local environment files. |
| `src/main.jsx` | Mounts the `<App />` component inside `#root` using `createRoot`. |
| `src/index.css` | Global CSS reset, CSS custom properties (color tokens), and base typography. |
| `src/App.css` | External stylesheet for hero banner, responsive grid, cards, badges, tables, and footer. |
| `src/App.jsx` | Demonstrates setup details, JSX expressions, project tree, topic list with keys, conditional student snapshot, and inline style objects. |

## 5. Setup Instructions
1. Ensure Node.js (v18+ recommended; verified locally as `v22.12.0`) and npm (`10.9.0`) are installed:
   ```powershell
   node -v
   npm -v
   ```
2. Navigate to this exercise folder:
   ```powershell
   cd Day-14-React-Setup-and-JSX
   ```
3. Install dependencies:
   ```powershell
   npm install
   ```

## 6. Execution Instructions
- **Start the development server:**
  ```powershell
  npm run dev
  ```
  Open `http://localhost:5173` in your browser.
- **Create a production build:**
  ```powershell
  npm run build
  ```
- **Preview the production build locally:**
  ```powershell
  npm run preview
  ```

## 7. Expected Output
- A clean gradient hero header displaying the course name and exercise title.
- A green inline-styled status banner indicating the Vite + React environment is ready.
- Two side-by-side summary cards showing Node/npm/Vite/React versions and live JSX expression results (`96`, current year, `4 records`, `74.8%`, uppercase greeting).
- A formatted dark code block illustrating the `01-React-Setup` directory structure.
- A responsive grid of 6 topic cards rendered via `.map()` with `Covered` / `Upcoming` badges.
- A student snapshot table highlighting pass/fail status with conditional styling and a conditional warning banner rendered via `&&`.

## 8. Actual Verification Results
- **Local runtime checked:** Node.js `v22.12.0` and npm `10.9.0` are installed on the machine.
- **File creation & review:** All project files (`package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/index.css`, `src/App.css`, `src/App.jsx`, `.gitignore`, and `README.md`) were created completely with no TODOs or placeholders.
- **Build/dev server status:** **Not executed in this environment** because the sandbox has no internet access to run `npm install` and download `node_modules`. Run `npm install && npm run dev` locally with internet access to verify live rendering and `npm run build`.

## 9. Screenshot Instructions
1. Run `npm run dev` and open `http://localhost:5173`.
2. Capture a full-page screenshot showing the hero header, environment banner, setup & JSX cards, project tree, topic list with keys, and student snapshot table.
3. Save the screenshot as `screenshots/01-react-setup.png` (optional, for lab submission).
