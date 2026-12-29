# TypeScript Exercise 02: Data Types, Functions & Student Arrays

## 1. Exercise Title
**02-Data-Types-Functions** — Primitive Types, Tuples, Enums, Unions, Typed Functions, Conditionals, Loops, and Array Methods

## 2. Objective
Master TypeScript's core type system and functional programming tools by implementing type examples, a conditional grade calculator, and array-processing analytics over canonical Student records.

## 3. Concepts Covered
- Primitive types: `string`, `number`, `boolean`, `bigint`, `undefined`, `null`, `symbol`
- Arrays (`T[]` and `Array<T>`), labeled tuples, string & numeric `enum`s
- Union types, literal types, type aliases, optional properties, and `unknown` narrowing
- Functions: explicit parameter/return types, default params, optional params, arrow functions, rest params, higher-order callbacks
- Conditionals: `if / else if / else`, `switch`, ternary operator
- Loops & array methods: `for`, `for..of`, `forEach`, `map`, `filter`, `reduce`, non-mutating `sort`

## 4. Complete Source Code Overview
| File | Purpose |
| --- | --- |
| `package.json` | Scripts `dev:types`, `dev:functions`, `dev:arrays`, `build`, `start`, `typecheck` |
| `tsconfig.json` | Strict ES2022 + NodeNext TypeScript configuration |
| `src/dataTypes.ts` | Primitives, arrays, tuples, enums (`Department`, `EnrollmentStatus`), unions, type alias `StudentProfile`, `unknown` narrowing |
| `src/functions.ts` | Grade calculator (`calculateGrade`, `describeGrade`), default/optional/rest/arrow/callback functions |
| `src/studentArrays.ts` | Student roster demonstrating `for`, `for..of`, `forEach`, `map`, `filter`, `reduce`, department averages, and ranking |

## 5. Setup Instructions
```bash
cd D:\WTN-FullStack-Practice\Day-21-TypeScript-Fundamentals\02-Data-Types-Functions
```
- **Option A (Node.js 22.12+):** Ready to run immediately. Note that `dataTypes.ts` uses `enum`, which requires `--experimental-transform-types`.
- **Option B (`tsc`):** Run `npm install` to install `typescript` and `@types/node`.

## 6. Execution Instructions
```bash
# Direct execution via Node.js 22.12+
npm run dev:types      # node --experimental-transform-types src/dataTypes.ts
npm run dev:functions  # node --experimental-strip-types src/functions.ts
npm run dev:arrays     # node --experimental-strip-types src/studentArrays.ts

# Compiled execution (after npm install)
npm run build
npm start
```

## 7. Expected Output
- `dataTypes.ts`: Logs primitive examples, departments array, tuple destructuring, enum lookups, formatted union identifiers (`NUM-0007`, `STR-STU-2026`), typed `StudentProfile`, and narrowed `unknown` values.
- `functions.ts`: Prints grade table (`A+` through `F`), optional/default parameter demos, percentage `88.4%`, average `86.8`, and curved scores `[ 100, 85, 67, 42 ]`.
- `studentArrays.ts`: Outputs top 3 via `for`, all 8 students via `for..of`, pass/fail via `forEach`, email directory via `map`, CSE high scorers via `filter`, class stats (`Average: 74.25`, `Topper: Meera Nair (96)`) via `reduce`, and ranked leaderboard.

## 8. Actual Verification Results
Executed locally on Windows using **Node.js v22.12.0** (`tsc` not globally installed):
- `node --experimental-transform-types src/dataTypes.ts` -> **Exit code: 0**
  - `Department.CSE = Computer Science`, `EnrollmentStatus.Active = 2 (Active)`
  - `NUM-0007`, `STR-STU-2026`, `String of length 10: "TypeScript"`, `Number squared: 81`, `Boolean flag: true`
- `node --experimental-strip-types src/functions.ts` -> **Exit code: 0**
  - Grades verified for `95 (A+)`, `82 (A)`, `74 (B)`, `63 (C)`, `45 (D)`, `32 (F)`
  - `Percentage (442 / 500): 88.4%`, `Average of 5 scores: 86.8`, `Curved scores: [ 100, 85, 67, 42 ]`
- `node --experimental-strip-types src/studentArrays.ts` -> **Exit code: 0**
  - `Total Students : 8`, `Class Average : 74.25`, `Class Topper : Meera Nair (96)`
  - Department Averages: Computer Science `87.33` (3), Information Technology `76.50` (2), Electronics `71.50` (2), Mechanical `36.00` (1)
  - Ranked #1 `Meera Nair (96)` through #8 `Kabir Reddy (36)`
- *Note: All three commands emit Node 22's standard `ExperimentalWarning: Type Stripping is an experimental feature`. `tsc` compilation was not executed because `typescript` is not installed locally.*

## 9. Screenshot Instructions
1. Run all three scripts (`npm run dev:types`, `npm run dev:functions`, `npm run dev:arrays`) in a terminal.
2. Capture clear screenshots showing the grade calculator output, department averages, and ranked leaderboard.
3. Save as `../screenshots/ts-02-data-types-functions.png`.
