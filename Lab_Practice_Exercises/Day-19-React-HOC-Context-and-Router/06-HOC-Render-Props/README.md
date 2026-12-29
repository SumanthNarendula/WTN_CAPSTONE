# Exercise 06: Higher-Order Components & Render Props

## 1. Exercise Title
**06 - Advanced Composition Patterns: Higher-Order Components (`withLogger`, `withLoading`) & Render Props**

## 2. Objective
Reuse cross-cutting React behavior—lifecycle/prop logging, loading spinner states, shared data sorting, and generic list filtering—without duplicating logic across UI components by implementing both Higher-Order Components (HOCs) and Render Props components.

## 3. Concepts Covered
- **Higher-Order Components (HOC):** functions taking a component and returning an enhanced component
  - `withLogger`: tracks mount, unmount, prop updates, and render count
  - `withLoading`: intercepts `isLoading` to display a spinner before mounting the inner component
- **Component composition:** stacking `withLoading(withLogger(StudentDetails))`
- **Render Props pattern:** sharing stateful logic via a `render` prop (`StudentDataProvider`) and function-as-children (`FilterableList`)
- **Multiple UI representations** (Card View vs. Table View) consuming the same Render Props data stream

## 4. Complete Source Code Overview
| File | Purpose |
| --- | --- |
| `package.json` | React 18 & Vite 6 setup (port `5178`). |
| `vite.config.js` | Vite configuration. |
| `index.html` | Root HTML document. |
| `src/main.jsx` | Application entry point. |
| `src/index.css` | Global CSS reset and tokens. |
| `src/App.css` | Styling for HOC strips, animated spinner, filter controls, cards, tables, and dark log box. |
| `src/hoc/withLogger.jsx` | HOC logging mount, unmount, changed props, and render count. |
| `src/hoc/withLoading.jsx` | HOC rendering a loading spinner while `isLoading` is true. |
| `src/components/StudentCard.jsx` | Base card component wrapped by `withLogger`. |
| `src/components/StudentDetails.jsx` | Base details component wrapped by both `withLogger` and `withLoading`. |
| `src/components/StudentDataProvider.jsx` | Render Props provider managing student data, sorting, and average calculation. |
| `src/components/FilterableList.jsx` | Reusable Render Props filter accepting `items`, `filterFn`, and function-as-children. |
| `src/App.jsx` | Interactive demo combining both patterns. |

## 5. Setup Instructions
```powershell
cd Day-19-React-HOC-Context-and-Router/06-HOC-Render-Props
npm install
```

## 6. Execution Instructions
- **Development server:** `npm run dev` (opens `http://localhost:5178`)
- **Production build:** `npm run build`
- **Preview build:** `npm run preview`

## 7. Expected Output
- **Section 1 (HOC):** Switching students, toggling highlight, or unmounting updates the `Renders: #N` badge and streams logs to the dark console panel. Clicking **Simulate Loading** shows an animated spinner for 1.2s before rendering `StudentDetails`.
- **Section 2 (Render Props):** Sort by Name/Marks, filter by text, and switch between Card View and Table View seamlessly using the shared data and filtering providers.

## 8. Actual Verification Results
- **File creation & review:** All HOC, Render Props, UI, CSS, config, and documentation files were created completely without TODOs or placeholders.
- **Build/dev server status:** **Not executed in this environment** due to offline sandbox (cannot run `npm install`). Verify locally using `npm install && npm run dev`.

## 9. Screenshot Instructions
1. Click **Switch Student Prop** and **Toggle Highlight** so the HOC log box shows prop update logs, and capture the full page with Card View or Table View active.
