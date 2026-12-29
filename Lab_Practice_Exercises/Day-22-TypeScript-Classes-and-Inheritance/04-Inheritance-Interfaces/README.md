# TypeScript Exercise 04: Inheritance, Interfaces, Polymorphism & Generics

## 1. Exercise Title
**04-Inheritance-Interfaces** — Interfaces, Abstract Classes, Inheritance, Method Overriding, Polymorphism, and Generic Repositories

## 2. Objective
Design a layered, strongly typed Student Management architecture combining TypeScript interfaces, abstract base classes, subclass inheritance (`UndergraduateStudent`, `PostgraduateStudent`), method overriding with `super`, interface polymorphism, and a reusable generic `Repository<T>`.

## 3. Concepts Covered
- Interfaces: `Identifiable`, `Gradable`, `StudentRecord`, `CourseInfo`, `PagedResult<T>`, `Repository<T extends Identifiable>`
- Abstract base class (`Person`) with `abstract getRole()`
- Inheritance hierarchy: `Person` -> `Student` -> `UndergraduateStudent` / `PostgraduateStudent`
- `super()` constructor chaining and `super.getProfileSummary()` reuse
- `override` keyword for polymorphic grading and pass thresholds (UG: 40 with +2 capstone bonus; PG: 50 stricter pass bar)
- Generics: `InMemoryRepository<T extends Identifiable>` reused for both `Student` and `CourseInfo`
- Service layer with pagination/sorting matching the backend REST contract

## 4. Complete Source Code Overview
| File | Purpose |
| --- | --- |
| `package.json` | Project metadata and scripts (`build`, `start`, `dev`, `typecheck`) |
| `tsconfig.json` | Strict ES2022 + NodeNext compiler configuration |
| `src/interfaces.ts` | `Identifiable`, `Gradable`, `StudentRecord`, `CourseInfo`, `PagedResult<T>`, `Repository<T>` |
| `src/Person.ts` | Abstract base class implementing `Identifiable` |
| `src/Student.ts` | Base `Student extends Person implements Gradable` |
| `src/UndergraduateStudent.ts` | Subclass adding `semester`, `major`, `capstoneSubmitted`, and bonus grade override |
| `src/PostgraduateStudent.ts` | Subclass adding `thesisTitle`, `advisor`, `researchCredits`, and stricter pass/grade rules |
| `src/StudentService.ts` | Generic `InMemoryRepository<T>` and `StudentService` with department, search, and pagination methods |
| `src/index.ts` | Full demo exercising polymorphism, `Gradable[]`, generic repository reuse, paging, filtering, and deletion |

## 5. Setup Instructions
```bash
cd D:\WTN-FullStack-Practice\Day-22-TypeScript-Classes-and-Inheritance\04-Inheritance-Interfaces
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
Enrolls 2 `UndergraduateStudent`s, 2 `PostgraduateStudent`s, and 1 base `Student`; prints polymorphic summaries and `Gradable[]` results showing PG student Kabir Reddy (`marks=46`) failing under the 50 threshold and UG student Aarav Sharma (`marks=89`, capstone submitted) earning `A+`; reuses `InMemoryRepository<CourseInfo>` for 3 courses; prints page 1/2 sorted by marks desc; filters Computer Science; removes `#2` leaving 4 students.

## 8. Actual Verification Results
Executed locally on Windows using **Node.js v22.12.0** (`tsc` not globally installed):
```text
Command: node --experimental-strip-types src/index.ts
Exit code: 0
Warning: ExperimentalWarning: Type Stripping is an experimental feature and might change at any time

=== 3. Interface Polymorphism (Gradable[]) ===
Aarav Sharma   -> Grade: A+               | Passed: true
Diya Patel     -> Grade: B                | Passed: true
Meera Nair     -> Grade: A+ (Distinction) | Passed: true
Kabir Reddy    -> Grade: F                | Passed: false
Rohan Verma    -> Grade: A                | Passed: true

=== 5. Generic Repository Reused for Courses ===
Stored 3 courses in InMemoryRepository<CourseInfo>:
  - [CS401] Full-Stack Web Engineering (4 cr)
  - [CS402] Microservices Architecture (4 cr)
  - [IT305] Database Management Systems (3 cr)

=== 6. Pagination & Sorting (page=0, size=3, marks desc) ===
Page 1/2 (Total: 5):
  #3 Meera Nair - 93 (Postgraduate Researcher)
  #1 Aarav Sharma - 89 (Undergraduate (Sem 6))
  #5 Rohan Verma - 82 (Student)

=== 7. Department Query & Deletion ===
Computer Science: [ 'Aarav Sharma', 'Meera Nair' ]
Removed #2: true
Remaining count: 4
```
*Note: `tsc` compilation was not executed locally because `typescript` is not installed globally.*

## 9. Screenshot Instructions
1. Run `node --experimental-strip-types src/index.ts` in `Day-22-TypeScript-Classes-and-Inheritance/04-Inheritance-Interfaces`.
2. Capture screenshots showing the polymorphic `getProfileSummary()` output, `Gradable[]` grading differences, generic `CourseInfo` repository, and pagination output.
3. Save as `../screenshots/ts-04-inheritance-interfaces.png`.
