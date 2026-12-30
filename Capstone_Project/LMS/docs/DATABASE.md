# LearnSphere MongoDB Database Design (`learnsphere_db`)

Database name: `learnsphere_db`  
All documents inherit `id`, `createdAt`, and `updatedAt` via Spring Data MongoDB auditing (`@EnableMongoAuditing`).

## Collections by Domain

| Domain | Collections | Key Indexes / Constraints |
|---|---|---|
| Core | `users`, `user_profiles`, `notifications`, `audit_logs`, `platform_settings`, `refresh_tokens`, `password_reset_tokens` | Unique `users.email`; unique `user_profiles.userId`; unique `platform_settings.key`; TTL on `refresh_tokens.expiresAt` and `password_reset_tokens.expiresAt` |
| Learning | `courses`, `lessons`, `enrollments`, `lesson_progress` | Unique compound `enrollments(studentId, courseId)`; unique compound `lesson_progress(studentId, lessonId)` |
| Examinations | `exams`, `exam_sections`, `question_banks`, `questions`, `exam_attempts`, `student_answers`, `exam_results` | Unique compound `student_answers(attemptId, questionId)`; unique `exam_results.attemptId`; immutable `questionsSnapshot` inside `exam_attempts` |
| Smart Learning | `learning_paths`, `knowledge_gaps`, `study_plans`, `revision_tasks` | Indexed by `studentId`, `dueDate` |
| AI & Documents | `uploaded_documents`, `document_summaries`, `chat_sessions`, `chat_messages`, `knowledge_documents`, `ai_recommendations` | Unique `document_summaries.documentId`; `knowledge_documents` indexed by `scope`, `courseId`, `ownerId` for privacy-safe RAG |
| Coding & Skills | `challenges`, `challenge_submissions`, `code_similarity_reports`, `skill_profiles`, `student_projects` | Unique `skill_profiles.userId`; indexed by `challengeId`, `studentId` |
| Placement | `placement_resources`, `mock_interviews`, `resumes`, `job_role_profiles`, `skill_gap_reports`, `placement_assessments` | Unique `job_role_profiles.roleKey`; resumes scoped strictly to `ownerId` |
| Attendance | `class_sessions`, `attendance_records`, `participation_records` | Unique compound `attendance_records(sessionId, studentId)` preventing duplicates |
| Forum | `forum_questions`, `forum_answers`, `forum_votes`, `forum_reports` | Unique compound `forum_votes(answerId, userId)` enforcing one vote per user per answer |
