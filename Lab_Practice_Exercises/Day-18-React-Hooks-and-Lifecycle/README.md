# Exercise 05: Hooks & Component Lifecycle

## 1. Exercise Title
**05 - Hooks & Lifecycle: `useRef`, Class Lifecycle Methods vs. `useEffect` with Live Event Console**

## 2. Objective
Demonstrate how React manages DOM references, previous values, and component lifecycle phases by comparing a traditional Class Component (`constructor`, `componentDidMount`, `componentDidUpdate`, `componentWillUnmount`) side-by-side with an equivalent Functional Component powered by `useEffect` and `useRef`, streaming every event to an interactive in-app log console.

## 3. Concepts Covered
- **`useRef`** for DOM access, auto-focus on mount, programmatic select, render counting, and tracking previous values
- **Class component lifecycle:** `constructor`, `componentDidMount`, `componentDidUpdate`, `componentWillUnmount`
- **Functional lifecycle with `useEffect`:** empty dependency array (mount/unmount cleanup) and reactive dependency arrays (update detection)
- **Resource cleanup** (clearing `setInterval` timers on unmount to prevent memory leaks)
- **Memoized logging callback** via `useCallback` to prevent infinite `useEffect` loops

## 4. Complete Source Code Overview
| File | Purpose |
| --- | --- |
| `package.json` | React 18 & Vite 6 configuration (dev server port `5177`). |
| `vite.config.js` | Vite React plugin configuration. |
| `index.html` | Root HTML page. |
| `src/main.jsx` | Application entry point. |
| `src/index.css` | Global reset and color tokens. |
| `src/App.css` | Styling for hero, controls bar, cards, stats, and dark live event console. |
| `src/components/UseRefDemo.jsx` | Auto-focused student name input, Focus & Select button, previous value tracker, and render counter. |
| `src/components/StudentLifecycleClass.jsx` | Class component implementing all 4 lifecycle methods with an active timer and marks counter. |
| `src/components/StudentLifecycleHooks.jsx` | Equivalent functional component using `useEffect` and `useRef`. |
| `src/App.jsx` | Orchestrates mount/unmount toggles and renders the live event log console. |

## 5. Setup Instructions
```powershell
cd Day-18-React-Hooks-and-Lifecycle
npm install
```

## 6. Execution Instructions
- **Development server:** `npm run dev` (opens `http://localhost:5177`)
- **Production build:** `npm run build`
- **Preview build:** `npm run preview`

## 7. Expected Output
- Input field is auto-focused on page load and shows current vs. previous name and render count.
- Both Class and Hooks cards tick an active timer every second.
- Clicking **+5 Marks** / **−5 Marks** logs `componentDidUpdate()` (amber) or `useEffect([marks])` (blue).
- Editing the student name logs prop updates in both cards.
- Clicking **Unmount** logs `componentWillUnmount()` or `useEffect([]) cleanup`, confirming timers are cleared.

## 8. Actual Verification Results
- **File creation & review:** All components, styling, config files, and README were created completely with zero TODOs or placeholders.
- **Build/dev server status:** **Not executed in this environment** due to offline sandbox (no internet for `npm install`). Verify locally with `npm install && npm run dev`.

## 9. Screenshot Instructions
1. Update the student name, click **+5 Marks** on both components, then unmount the Class component and capture a screenshot showing the cards and populated Live Lifecycle Event Console.
