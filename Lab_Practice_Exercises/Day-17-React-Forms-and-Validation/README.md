# Exercise 04: Forms & Validation

## 1. Exercise Title
**04 - Forms & Validation: Controlled Registration Form vs. Uncontrolled Form (`useRef`)**

## 2. Objective
Implement a full Student Registration Form with controlled inputs and real-time plus submit-time validation alongside an equivalent uncontrolled form built with `useRef`, clearly contrasting both approaches side-by-side.

## 3. Concepts Covered
- **Controlled components** (`value` / `checked` bound to `useState` + `onChange`)
- **Real-time field validation & `onBlur` touched tracking**
- **Submit-time comprehensive validation** with inline error messages
- **Uncontrolled components** using `useRef` and `defaultValue` / `defaultChecked`
- **Direct DOM focus control** (`nameRef.current.focus()`) and `formRef.current.reset()`
- **Side-by-side architectural comparison**

## 4. Complete Source Code Overview
| File | Purpose |
| --- | --- |
| `package.json` | React 18 & Vite 6 setup (port `5176`). |
| `vite.config.js` | Vite React plugin configuration. |
| `index.html` | Root HTML document. |
| `src/main.jsx` | Mounts `<App />`. |
| `src/index.css` | Global CSS reset and design tokens. |
| `src/App.css` | Side-by-side two-column responsive layout, validation states, live JSON preview, and comparison table. |
| `src/components/ControlledStudentForm.jsx` | Controlled form for `name`, `rollNumber`, `email`, `department`, `gender`, and `marks` with live + submit validation and live state snapshot. |
| `src/components/UncontrolledStudentForm.jsx` | Uncontrolled form using `useRef` reading values on submit only, plus focus button. |
| `src/App.jsx` | Displays both forms side-by-side, collects submitted students into a shared table, and shows a comparison table. |

## 5. Setup Instructions
```powershell
cd Day-17-React-Forms-and-Validation
npm install
```

## 6. Execution Instructions
- **Development server:** `npm run dev` (opens `http://localhost:5176`)
- **Production build:** `npm run build`
- **Preview build:** `npm run preview`

## 7. Expected Output
- Left column shows the Controlled Form whose live JSON state updates as you type and highlights invalid/valid borders with specific error messages.
- Right column shows the Uncontrolled Form whose JSON preview updates only upon clicking **Read Refs & Submit**.
- Submitting either form adds the student row to the **Registered Students** table with a badge indicating its source (`Controlled` or `Uncontrolled (useRef)`).

## 8. Actual Verification Results
- **File creation & review:** All source, style, config, and documentation files were created completely with no TODOs or placeholders.
- **Build/dev server status:** **Not executed in this environment** because the sandbox has no internet access for `npm install`. Run `npm install && npm run dev` locally to verify.

## 9. Screenshot Instructions
1. Enter invalid data in the Controlled Form to show inline red error messages.
2. Submit valid students from both forms and capture the full page showing both forms side-by-side and the populated **Registered Students** table.
