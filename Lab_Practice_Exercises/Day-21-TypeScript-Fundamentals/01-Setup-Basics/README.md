# TypeScript Exercise 01: Setup & Basics

## 1. Exercise Title
**01-Setup-Basics** — TypeScript Environment Setup, `tsconfig.json` Configuration, Variables, and Template Literals

## 2. Objective
Configure a clean TypeScript project targeting ES2022 and NodeNext modules, verify runtime execution, compare `const`, `let`, and `var` scoping rules, and format structured Student output using template literals and the canonical WTN Student fields (`id`, `studentName`, `department`, `email`, `marks`).

## 3. Concepts Covered
- `package.json` and `tsconfig.json` setup (`strict`, `target`, `module`, `moduleResolution`, `rootDir`, `outDir`, `rewriteRelativeImportExtensions`)
- Explicit type annotations (`string`, `number`, `boolean`, `void`) and type inference
- Variable declaration keywords: `const`, `let`, and `var` (block scope vs function scope)
- Template literals, interpolation, and multi-line strings
- Formatted console output using `process.version` and `process.platform`

## 4. Complete Source Code Overview
| File | Purpose |
| --- | --- |
| `package.json` | Project metadata, `typescript` & `@types/node` dev dependencies, and `build`/`start`/`dev`/`typecheck` scripts |
| `tsconfig.json` | Strict TypeScript compiler configuration emitting JS, sourcemaps, and `.d.ts` declarations to `dist/` |
| `src/index.ts` | Demonstrates `const`/`let`/`var` scoping, type inference, template literals, and canonical Student summary output |

## 5. Setup Instructions
```bash
cd D:\WTN-FullStack-Practice\Day-21-TypeScript-Fundamentals\01-Setup-Basics
```
- **Option A (Zero-install via Node.js 22.12+):** No `npm install` is required to run with `--experimental-strip-types`.
- **Option B (Standard `tsc` compilation):**
  ```bash
  npm install
  ```

## 6. Execution Instructions
- **Run directly with Node.js 22.12+:**
  ```bash
  npm run dev
  # equivalent to:
  node --experimental-strip-types src/index.ts
  ```
- **Compile with `tsc` and run compiled JavaScript:**
  ```bash
  npm run build
  npm start
  ```
- **Type-check only:**
  ```bash
  npm run typecheck
  ```

## 7. Expected Output
Prints Node runtime info, a formatted summary card for student `#101 Aarav Sharma` (with `91.0 / 100`, `PASS`), a demonstration showing `var` leaking out of an `if`-block while `let` and `const` stay block-scoped, and the updated department value via `let`.

## 8. Actual Verification Results
Executed locally on Windows using **Node.js v22.12.0** (`tsc` is not globally installed in this environment):
```text
Command: node --experimental-strip-types src/index.ts
Exit code: 0
Warning: ExperimentalWarning: Type Stripping is an experimental feature and might change at any time

=== TypeScript Setup Verification ===
Node Runtime : v22.12.0
Platform     : win32
Hello from var (function-scoped)

==================================================
  WTN Full-Stack Practice - Exercise 01
==================================================
  Academic Year : 2026-2027
  Strict Mode   : Enabled
  Student ID    : 101
  Student Name  : Aarav Sharma
  Department    : Computer Science
  Email         : aarav.sharma@wtn.edu
  Total Marks   : 91.0 / 100
  Status        : PASS
==================================================

=== Variable Scoping Comparison ===
Inside block: {
  blockScoped: 'Only accessible inside the if-block (let)',
  constBlockScoped: 'Immutable and block-scoped (const)'
}
Outside block (var leaks): Accessible outside the if-block (var)

Updated department via let: CSE - AI & ML
Exercise 01 completed successfully.
```
*Note: Full `tsc` type-checking (`npm run build`) was not run here because `typescript` is not installed globally and no network install was performed.*

## 9. Screenshot Instructions
1. Open a terminal inside `Day-21-TypeScript-Fundamentals/01-Setup-Basics`.
2. Run `node --experimental-strip-types src/index.ts` (or `npm run build && npm start`).
3. Capture the terminal showing the command, the formatted Student summary card, and the scoping comparison output.
4. Save the screenshot as `../screenshots/ts-01-setup-basics.png`.
