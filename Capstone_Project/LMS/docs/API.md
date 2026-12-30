# LearnSphere REST API Reference (`/api/v1`)

All endpoints return a consistent wrapper:
```json
{
  "success": true,
  "message": "Optional message",
  "data": { ... },
  "timestamp": "2026-12-23T05:00:00Z"
}
```
Error responses include `success: false`, `errorCode`, `message`, and optional `errors[]`.

## Authentication & Users
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/health` | Public | Service health & AI/runner configuration flags |
| POST | `/auth/register` | Public | Register account (blocks self-ADMIN) |
| POST | `/auth/login` | Public | Login and receive access + refresh tokens |
| POST | `/auth/refresh` | Public | Rotate refresh token and issue new JWT |
| POST | `/auth/logout` | Public | Revoke refresh token |
| POST | `/auth/forgot-password` | Public | Initiate password reset token |
| POST | `/auth/reset-password` | Public | Reset password with token |
| GET/PATCH/PUT | `/users/me` | Auth | Read/update profile & accessibility prefs |
| POST | `/users/me/change-password` | Auth | Change password |
| GET | `/notifications` | Auth | Paginated notifications |
| GET | `/notifications/unread-count` | Auth | Unread count |
| PATCH | `/notifications/{id}/read` | Auth | Mark one read |
| POST | `/notifications/read-all` | Auth | Mark all read |

## Courses & Lessons
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/courses` | Public / Auth | Search & paginate published courses (`?mine=true` for instructors) |
| GET | `/courses/my-courses` | Auth | Enrolled courses for current student |
| GET | `/courses/{id}` | Public / Owner | Course details |
| POST/PUT/PATCH/DELETE | `/courses` / `/courses/{id}` | Instructor/Admin | Manage owned course |
| POST | `/courses/{id}/publish` | Instructor/Admin | Publish course |
| POST | `/courses/{id}/enroll` | Auth | Enroll student (duplicate prevented) |
| GET | `/courses/{id}/progress` | Auth | Lesson completion progress |
| GET/POST | `/courses/{id}/lessons` | Auth / Owner | List or create lessons |
| PUT/DELETE | `/lessons/{id}` | Owner/Admin | Update or delete lesson |
| POST | `/lessons/{id}/resource` | Owner/Admin | Upload PDF/file lesson resource |
| GET | `/lessons/{id}/resource/download` | Enrolled/Owner | Authorized file download |
| POST | `/lessons/{id}/complete` | Enrolled | Mark lesson complete |

## Question Bank, Exams & Assessments
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET/POST | `/question-banks` | Instructor/Admin | List or create question bank |
| GET | `/question-banks/courses/{courseId}/questions` | Owner/Admin | List questions for course |
| POST/PUT/DELETE | `/question-banks/questions` | Owner/Admin | Manage questions |
| GET/POST/PUT | `/exams` / `/exams/{id}` | Auth / Owner | List (sanitized for students) or manage exams |
| POST | `/exams/{id}/generate-paper` | Owner/Admin | Dynamic balanced paper generator |
| POST | `/exams/{id}/approve-paper` | Owner/Admin | Approve generated paper |
| POST | `/exams/{id}/publish` | Owner/Admin | Publish exam & notify students |
| POST | `/exams/{id}/release-results` | Owner/Admin | Release or hide results/explanations |
| POST | `/exams/{id}/accommodations` | Owner/Admin | Configure per-student extra time |
| POST | `/exams/{examId}/start` | Enrolled | Start/resume timed attempt with immutable snapshot |
| GET | `/attempts/{id}` | Owner/Staff | Get attempt (answers stripped) |
| PUT | `/attempts/{id}/answers` | Student Owner | Auto-save answer |
| POST | `/attempts/{id}/submit` | Student Owner | Submit & auto-grade objective answers |
| GET | `/attempts/{id}/result` | Owner/Staff | Result (gated by `resultsReleased` policy) |
| POST | `/attempts/{id}/grade` | Instructor/Admin | Manually grade descriptive/coding answer |
| GET | `/attempts/my-history` | Student | Attempt history |

## Smart Learning & Revision
- `GET /knowledge-gaps/me`, `POST /knowledge-gaps/analyze`
- `GET /learning-paths/me`, `POST /learning-paths/generate`
- `GET /study-plans/me`, `POST /study-plans/generate`
- `GET /revision-tasks`, `GET /revision-tasks/today`, `POST /revision-tasks`, `PATCH /revision-tasks/{id}`

## AI Assistant & Notes Summarizer
- `GET /ai/status`
- `POST /ai/chat`, `GET /ai/chat/sessions`, `GET /ai/chat/sessions/{id}`
- `POST /ai/documents/upload`, `GET /ai/documents`, `GET /ai/documents/{id}/status`
- `GET /ai/documents/{id}/summary`, `GET /ai/summaries`, `POST /ai/documents/{id}/generate-questions`

## Coding & Placement
- `GET /challenges`, `GET /challenges/{id}`, `POST /challenges`
- `POST /challenges/{id}/submit`, `GET /submissions/me`, `GET /submissions/{id}/result`
- `GET /submissions/{id}/similarity`, `GET /challenges/{id}/similarity-reports` (Instructor/Admin)
- `GET /skills/me`, `POST /skills/assess`, `GET/POST /projects`
- `GET /placement/resources`, `POST /placement/resources`, `GET /placement/job-roles`
- `GET /placement/resumes`, `POST /placement/resumes/upload`, `PATCH /placement/resumes/{id}/skills`
- `POST /placement/resumes/{id}/analyze`, `GET /placement/skill-gaps`, `GET /placement/skill-gaps/{id}`
- `GET/POST /placement/mock-interviews`, `GET/POST /placement/assessments`, `GET /placement/readiness`

## Attendance, Forum, Analytics & Admin
- `POST /attendance/sessions`, `GET /attendance/sessions`, `POST /attendance/sessions/{id}/mark`, `POST /attendance/sessions/{id}/close`, `POST /attendance/records/manual`, `GET /attendance/me`, `GET /attendance/courses/{id}/report`
- `GET/POST /forum/questions`, `GET /forum/questions/{id}`, `POST /forum/questions/{id}/answers`, `POST /forum/answers/{id}/vote`, `POST /forum/answers/{id}/accept`, `POST /forum/questions/{id}/report`, `GET /forum/reports`, `PATCH /forum/reports/{id}`
- `GET /analytics/student`, `GET /analytics/instructor`, `GET /analytics/admin`
- `GET /admin/users`, `PATCH /admin/users/{id}/role`, `PATCH /admin/users/{id}/status`, `GET /admin/audit-logs`, `GET/PUT /admin/settings`
