# TypeScript Exercise 03: Classes, Objects & StudentManager CRUD

## 1. Exercise Title
**03-Classes-Objects** — Encapsulated `Student` Class, Access Modifiers, Getters/Setters, and In-Memory `StudentManager` CRUD

## 2. Objective
Apply object-oriented TypeScript principles by encapsulating student state inside a validated `Student` class and implementing full Create, Read, Update, Delete (CRUD) operations plus custom queries inside `StudentManager`.

## 3. Concepts Covered
- Classes and constructors with centralized setter validation
- Access modifiers: `public`, `private`, `protected`, `readonly`, and `static`
- Getters and setters (`studentName`, `department`, `email`, `marks`)
- Instance methods (`calculateGrade`, `isPassed`, `getSummary`, `toJSON`)
- Duplicate email protection, range validation (`0–100`), error handling with `try/catch`
- `StudentManager` CRUD + custom queries (`getByDepartment`, `searchByName`, `getMarksGreaterThan`, `getStatistics`)

## 4. Complete Source Code Overview
| File | Purpose |
| --- | --- |
| `package.json` | Project metadata and scripts (`build`, `start`, `dev`, `typecheck`) |
| `tsconfig.json` | Strict ES2022 + NodeNext compiler configuration |
| `src/Student.ts` | `Student` class with access modifiers, getters/setters, validation, grade/pass helpers, and static creation counter |
| `src/StudentManager.ts` | Manages `Student[]` with CRUD operations, duplicate email guard, custom queries, and statistics |
| `src/index.ts` | End-to-end runner creating 5 students, testing validation guards, updating, querying, deleting, and printing summary stats |

## 5. Setup Instructions
```bash
cd D:\WTN-FullStack-Practice\Day-22-TypeScript-Classes-and-Inheritance\03-Classes-Objects
```
- Run directly with Node.js 22.12+ (no install required), or run `npm install` for `tsc` builds.

## 6. Execution Instructions
```bash
# Direct execution via Node.js 22.12+
npm run dev
# equivalent to:
node --experimental-strip-types src/index.ts

# Compiled execution (after npm install)
npm run build
npm start
```

## 7. Expected Output
Creates 5 students, verifies `totalInstancesCreated === 5`, catches invalid marks (`115`) and duplicate email (`aarav.sharma@wtn.edu`), updates Kabir Reddy's marks from `35` (`FAIL`) to `62` (`PASS`), runs department/search/marks queries, deletes student `#3`, and prints final stats (`total: 4, passed: 4, failed: 0, averageMarks: 81.75, topper: 'Aarav Sharma'`).

## 8. Actual Verification Results
Executed locally on Windows using **Node.js v22.12.0** (`tsc` not globally installed):
```text
Command: node --experimental-strip-types src/index.ts
Exit code: 0
Warning: ExperimentalWarning: Type Stripping is an experimental feature and might change at any time

Total Student instances created: 5
Caught invalid marks error: Marks must be between 0 and 100. Received: 115
Caught duplicate email error: Email "aarav.sharma@wtn.edu" is already registered.
Updated: [#5] Kabir Reddy | Mechanical | kabir.reddy@wtn.edu | Marks: 62 | Grade: C | PASS
Department = Computer Science: [ 'Aarav Sharma', 'Rohan Verma' ]
Search 'ya': [ 'Diya Patel', 'Ananya Iyer' ]
Marks > 80: [ 'Aarav Sharma (92)', 'Diya Patel (85)', 'Ananya Iyer (88)' ]
Deleted: [#3] Rohan Verma | Computer Science | rohan.verma@wtn.edu | Marks: 74 | Grade: B | PASS
{
  total: 4,
  passed: 4,
  failed: 0,
  averageMarks: 81.75,
  topper: 'Aarav Sharma'
}
```
*Note: Uses explicit class field declarations and `import type` so Node.js 22 `--experimental-strip-types` executes cleanly without transform flags. `tsc` compilation was not executed locally.*

## 9. Screenshot Instructions
1. Run `node --experimental-strip-types src/index.ts` in `Day-22-TypeScript-Classes-and-Inheritance/03-Classes-Objects`.
2. Capture the full output including the caught validation errors, update/delete logs, and final statistics object.
3. Save as `../screenshots/ts-03-classes-objects.png`.
