# Exercise 07: React Context API

## 1. Exercise Title
**07 - Context API: `ThemeContext`, `StudentContext`, and `AuthContext` Without Prop Drilling**

## 2. Objective
Replace multi-level prop drilling with React's Context API by designing three dedicated providers—`ThemeContext` (light/dark toggle), `AuthContext` (login/logout user session), and `StudentContext` (add, delete, and select actions)—consumed directly by `Navbar`, `Sidebar`, `StudentDashboard`, and `StudentCard`.

## 3. Concepts Covered
- **`createContext` & `useContext`** with custom hooks (`useTheme`, `useAuth`, `useStudents`)
- **Multiple composed Context Providers** wrapped at the application root (`src/main.jsx`)
- **Elimination of prop drilling** across deeply nested components
- **Global theming** (light & dark mode via CSS custom properties)
- **Role/auth-aware UI controls** (hiding add/delete actions when logged out)

## 4. Complete Source Code Overview
| File | Purpose |
| --- | --- |
| `package.json` | React 18 & Vite 6 setup (port `5179`). |
| `vite.config.js` | Vite configuration. |
| `index.html` | Root HTML document. |
| `src/main.jsx` | Wraps `<App />` with `ThemeProvider`, `AuthProvider`, and `StudentProvider`. |
| `src/index.css` | Light and dark theme CSS custom properties (`.theme-light`, `.theme-dark`). |
| `src/App.css` | Responsive layout styles for navbar, sidebar, dashboard stats, and student cards. |
| `src/context/ThemeContext.jsx` | Provides `theme`, `isDark`, and `toggleTheme`. |
| `src/context/AuthContext.jsx` | Provides `user`, `isAuthenticated`, `login`, and `logout`. |
| `src/context/StudentContext.jsx` | Provides `students`, `selectedId`, `selectedStudent`, `addStudent`, `deleteStudent`, and `selectStudent`. |
| `src/components/Navbar.jsx` | Displays student count, theme toggle button, and login/logout controls. |
| `src/components/Sidebar.jsx` | Shows selected student summary and the Add Student form (when authenticated). |
| `src/components/StudentDashboard.jsx` | Shows summary metrics and maps student cards with zero drilled props. |
| `src/components/StudentCard.jsx` | Consumes `StudentContext` and `AuthContext` directly for select/delete actions. |
| `src/App.jsx` | Composes layout without passing a single prop to children. |

## 5. Setup Instructions
```powershell
cd Day-19-React-HOC-Context-and-Router/07-Context-API
npm install
```

## 6. Execution Instructions
- **Development server:** `npm run dev` (opens `http://localhost:5179`)
- **Production build:** `npm run build`
- **Preview build:** `npm run preview`

## 7. Expected Output
- Toggle **Theme: Light / Dark** in the navbar to switch the entire interface seamlessly.
- Select any student card to update the Sidebar summary instantly.
- Add a new student via the Sidebar or delete an existing student card; Navbar count and Dashboard metrics update everywhere immediately.
- Click **Logout** to switch to read-only guest mode (hides Add Student form and Delete buttons).

## 8. Actual Verification Results
- **File creation & review:** All contexts, components, styles, config files, and README were created completely with no TODOs or placeholders.
- **Build/dev server status:** **Not executed in this environment** due to offline sandbox (no internet for `npm install`). Verify locally using `npm install && npm run dev`.

## 9. Screenshot Instructions
1. Capture one screenshot in **Light Mode** showing the Navbar, Sidebar, and StudentDashboard.
2. Capture a second screenshot in **Dark Mode** after adding a new student.
