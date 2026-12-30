# LearnSphere Implementation Checklist (PRD v1.1)

Note: Per PRD v1.1, **Docker and Jenkins are excluded from project scope**. Deployment targets Vercel (frontend), Render or AWS (backend), MongoDB Atlas (`learnsphere_db`), and S3-compatible object storage.

Status Legend: `[x]` Implemented & Verified | `[!]` Requires External Service/Credentials

## Phase 1 – Foundation
- [x] Workspace inspection and tooling check
- [x] Root config (`.gitignore`, `.env.example`, `README.md`)
- [x] Spring Boot 3.4.5 backend skeleton (`pom.xml`, `application.yml`, Java 17 target)
- [x] Common API response wrapper, pagination DTO, global exception handler, health endpoint
- [x] React 18 + Vite + Tailwind CSS frontend skeleton

## Phase 2 – Authentication & Role Management
- [x] User, UserProfile, Notification, AuditLog, PlatformSettings, RefreshToken, PasswordResetToken
- [x] Registration (blocks self-ADMIN), Login, Refresh rotation, Logout, Forgot/Reset Password APIs
- [x] JWT authentication filter, Spring Security RBAC, rate limiting filter
- [x] Frontend AuthContext, Axios refresh interceptor, protected/role-gated routes

## Phase 3 – Core LMS
- [x] Course CRUD, publish/archive, search & pagination
- [x] Lessons CRUD with sections, video/PDF links, and authorized resource upload/download
- [x] Enrollment with unique `studentId + courseId` constraint
- [x] Lesson completion and progress percentage calculation

## Phase 4 & 5 – Examinations, Dynamic Paper Generator & Accessibility
- [x] Question Bank & Questions (MCQ, multi-select, aptitude, coding, descriptive)
- [x] Exam CRUD, accommodations, result release control
- [x] Dynamic Question Paper Generator (validation, balance, preview, regenerate, approve)
- [x] Timed Exam Attempt with immutable snapshot, auto-save, auto-submit on timeout
- [x] Accessible Examination Mode (keyboard nav, ARIA, text scale, high contrast, extra time)

## Phase 6 – Smart Learning & Revision Scheduler
- [x] Knowledge-gap analysis from exam results
- [x] Personalized learning path generator
- [x] Study plans & daily revision tasks with status tracking

## Phase 7 – AI Chatbot, RAG & Notes Summarizer
- [x] Configurable AI provider (`OpenAiProviderClient` + honest unconfigured fallback)
- [x] PDF upload validation & async text extraction (Apache PDFBox)
- [x] Notes summarizer (summary, key points, definitions, practice questions)
- [x] Role/ownership-scoped RAG chatbot & conversation session history

## Phase 8 – Coding Practice & Similarity Review
- [x] Coding challenges & submission history
- [x] Isolated runner HTTP client (`CODE_RUNNER_URL` — never executes untrusted code inside Spring Boot)
- [x] Token-normalized similarity review signals (human review only)
- [x] Skill profiles & student projects

## Phase 9 – Placement Preparation & Resume Analyzer
- [x] Placement resources, mock interviews, placement assessments
- [x] Curated job role profiles & Resume Skill-Gap Analyzer with reviewable extracted skills & disclaimer

## Phase 10 – Attendance & Discussion Forum
- [x] Class sessions, time-limited codes, manual correction with audit log, unique `sessionId + studentId`
- [x] Participation records & course attendance reports
- [x] Doubt discussion forum (questions, answers, unique voting, accepted answer, reports, moderation)

## Phase 11 – Analytics, Notifications & Testing
- [x] Student, Instructor & Admin dashboards & analytics APIs
- [x] Notifications API & UI
- [x] Backend JUnit 5 + Mockito tests (7/7 passing)
- [x] Frontend Vitest + React Testing Library tests (4/4 passing)

## Phase 12 – Deployment & Documentation
- [x] Vercel SPA config (`frontend/vercel.json`) & Render blueprint (`render.yaml`)
- [x] `README.md`, `docs/API.md`, `docs/DATABASE.md`, Postman collection
- [!] Live MongoDB Atlas connection string (`MONGODB_URI`) — configure in `.env` / Render
- [!] Live AI provider key (`OPENAI_API_KEY`) — optional; local RAG/extractive fallback works out of the box
- [!] External isolated code-runner service (`CODE_RUNNER_URL`) — optional for live code execution
