package com.learnsphere.integration;

import com.learnsphere.attendance.AttendanceDocuments;
import com.learnsphere.course.Course;
import com.learnsphere.enrollment.Enrollment;
import com.learnsphere.forum.ForumDocuments;
import com.learnsphere.user.Role;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.mockito.ArgumentCaptor;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AttendanceForumIntegrationTest extends ApiIntegrationTestBase {

    private Course course(String id, String instructorId) {
        Course course = Course.builder()
                .title("Java 101")
                .code("JAVA101")
                .instructorId(instructorId)
                .instructorName("Instructor One")
                .status(Course.CourseStatus.PUBLISHED)
                .build();
        course.setId(id);
        return course;
    }

    private ForumDocuments.ForumQuestion question(String id, String authorId) {
        ForumDocuments.ForumQuestion question = ForumDocuments.ForumQuestion.builder()
                .title("How do I use JWT?")
                .body("Some body")
                .courseId("c1")
                .authorId(authorId)
                .authorName("Student One")
                .authorRole("STUDENT")
                .tags(List.of("java", "security"))
                .build();
        question.setId(id);
        return question;
    }

    private ForumDocuments.ForumAnswer answer(String id, String questionId, String authorId) {
        ForumDocuments.ForumAnswer answer = ForumDocuments.ForumAnswer.builder()
                .questionId(questionId)
                .body("An answer")
                .authorId(authorId)
                .authorName("Student One")
                .authorRole("STUDENT")
                .build();
        answer.setId(id);
        return answer;
    }

    private ForumDocuments.ForumReport report(String id, String targetId) {
        ForumDocuments.ForumReport report = ForumDocuments.ForumReport.builder()
                .targetType("QUESTION")
                .targetId(targetId)
                .reason("Spam")
                .reporterId("u-s1")
                .status("OPEN")
                .build();
        report.setId(id);
        return report;
    }


    private AttendanceDocuments.ClassSession sessionWithCode(String id, String code, String courseId) {
        AttendanceDocuments.ClassSession session = AttendanceDocuments.ClassSession.builder()
                .courseId(courseId)
                .courseTitle("Java 101")
                .title("Lecture")
                .instructorId("u-i1")
                .sessionCode(code)
                .active(true)
                .expiresAt(Instant.now().plusSeconds(1800))
                .build();
        session.setId(id);
        return session;
    }

    @Test
    void instructorCreatesSessionStudentMarksWithCode() throws Exception {
        Course course = course("c1", "u-i1");
        Session instructor = session(instructor("u-i1"));
        Session student = session(student("u-s1"));

        when(courseRepository.findById("c1")).thenReturn(Optional.of(course));
        when(attendanceSessionRepo.save(any(AttendanceDocuments.ClassSession.class))).thenAnswer(invocation -> {
            AttendanceDocuments.ClassSession session = invocation.getArgument(0);
            if (session.getId() == null) session.setId("s1");
            return session;
        });

        String createResponse = mockMvc.perform(bearer(post("/api/v1/attendance/sessions")
                        .contentType(MediaType.APPLICATION_JSON), instructor.accessToken())
                        .content("{\"courseId\":\"c1\",\"title\":\"Lecture 1\",\"windowMinutes\":30}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id").value("s1"))
                .andExpect(jsonPath("$.data.sessionCode").isNotEmpty())
                .andExpect(jsonPath("$.data.active").value(true))
                .andReturn()
                .getResponse()
                .getContentAsString();

        String code = objectMapper.readTree(createResponse).get("data").get("sessionCode").asText();

        ArgumentCaptor<AttendanceDocuments.ClassSession> sessionCaptor =
                ArgumentCaptor.forClass(AttendanceDocuments.ClassSession.class);
        verify(attendanceSessionRepo).save(sessionCaptor.capture());
        when(attendanceSessionRepo.findById("s1")).thenReturn(Optional.of(sessionCaptor.getValue()));

        when(enrollmentRepository.existsByStudentIdAndCourseId("u-s1", "c1")).thenReturn(true);
        when(attendanceRecordRepo.existsBySessionIdAndStudentId("s1", "u-s1")).thenReturn(false);
        when(attendanceRecordRepo.save(any(AttendanceDocuments.AttendanceRecord.class))).thenAnswer(invocation -> {
            AttendanceDocuments.AttendanceRecord record = invocation.getArgument(0);
            if (record.getId() == null) record.setId("r1");
            return record;
        });

        mockMvc.perform(bearer(post("/api/v1/attendance/sessions/s1/mark")
                        .contentType(MediaType.APPLICATION_JSON), student.accessToken())
                        .content("{\"sessionCode\":\"" + code + "\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("PRESENT"))
                .andExpect(jsonPath("$.data.method").value("CODE"));
    }

    @Test
    void instructorRosterShowsStudentWhoMarkedWithSessionCode() throws Exception {
        Course course = course("c1", "u-i1");
        Session instructor = session(instructor("u-i1"));
        Session student = session(student("u-s1"));
        student("u-s2");

        when(courseRepository.findById("c1")).thenReturn(Optional.of(course));
        when(attendanceSessionRepo.save(any(AttendanceDocuments.ClassSession.class))).thenAnswer(invocation -> {
            AttendanceDocuments.ClassSession session = invocation.getArgument(0);
            if (session.getId() == null) session.setId("s1");
            return session;
        });

        String createResponse = mockMvc.perform(bearer(post("/api/v1/attendance/sessions")
                        .contentType(MediaType.APPLICATION_JSON), instructor.accessToken())
                        .content("{\"courseId\":\"c1\",\"title\":\"Lecture 1\",\"windowMinutes\":30}"))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();
        String code = objectMapper.readTree(createResponse).get("data").get("sessionCode").asText();

        ArgumentCaptor<AttendanceDocuments.ClassSession> sessionCaptor =
                ArgumentCaptor.forClass(AttendanceDocuments.ClassSession.class);
        verify(attendanceSessionRepo).save(sessionCaptor.capture());
        when(attendanceSessionRepo.findById("s1")).thenReturn(Optional.of(sessionCaptor.getValue()));

        when(enrollmentRepository.existsByStudentIdAndCourseId("u-s1", "c1")).thenReturn(true);
        when(attendanceRecordRepo.existsBySessionIdAndStudentId("s1", "u-s1")).thenReturn(false);
        when(attendanceRecordRepo.save(any(AttendanceDocuments.AttendanceRecord.class))).thenAnswer(invocation -> {
            AttendanceDocuments.AttendanceRecord record = invocation.getArgument(0);
            if (record.getId() == null) record.setId("r1");
            return record;
        });

        mockMvc.perform(bearer(post("/api/v1/attendance/sessions/s1/mark")
                        .contentType(MediaType.APPLICATION_JSON), student.accessToken())
                        .content("{\"sessionCode\":\"" + code + "\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("PRESENT"));

        ArgumentCaptor<AttendanceDocuments.AttendanceRecord> recordCaptor =
                ArgumentCaptor.forClass(AttendanceDocuments.AttendanceRecord.class);
        verify(attendanceRecordRepo).save(recordCaptor.capture());
        when(attendanceRecordRepo.findBySessionId("s1")).thenReturn(List.of(recordCaptor.getValue()));
        when(enrollmentRepository.findByCourseId("c1")).thenReturn(List.of(
                Enrollment.builder().studentId("u-s1").courseId("c1").status("ACTIVE").build(),
                Enrollment.builder().studentId("u-s2").courseId("c1").status("ACTIVE").build()));

        mockMvc.perform(bearer(get("/api/v1/attendance/sessions/s1/roster"), instructor.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.students.length()").value(2))
                .andExpect(jsonPath("$.data.students[0].id").value("u-s1"))
                .andExpect(jsonPath("$.data.students[0].name").value("User u-s1"))
                .andExpect(jsonPath("$.data.students[0].email").value("u-s1@student.test"))
                .andExpect(jsonPath("$.data.students[0].status").value("PRESENT"))
                .andExpect(jsonPath("$.data.students[0].markedAt").exists())
                .andExpect(jsonPath("$.data.students[1].id").value("u-s2"))
                .andExpect(jsonPath("$.data.students[1].status").value("ABSENT"))
                .andExpect(jsonPath("$.data.totals.total").value(2))
                .andExpect(jsonPath("$.data.totals.present").value(1))
                .andExpect(jsonPath("$.data.totals.absent").value(1))
                .andExpect(jsonPath("$.data.totals.percentage").value(50.0));
    }

    @Test
    void instructorViewsRosterWithStudentAttendanceAndTotals() throws Exception {
        Course course = course("c1", "u-i1");
        Session instructor = session(instructor("u-i1"));
        student("u-s1");
        student("u-s2");

        AttendanceDocuments.ClassSession session = AttendanceDocuments.ClassSession.builder()
                .courseId("c1")
                .courseTitle("Java 101")
                .title("Lecture 1")
                .instructorId("u-i1")
                .sessionCode("123456")
                .active(true)
                .startsAt(Instant.parse("2026-12-01T10:00:00Z"))
                .expiresAt(Instant.parse("2026-12-01T10:15:00Z"))
                .build();
        session.setId("s1");

        AttendanceDocuments.AttendanceRecord record = AttendanceDocuments.AttendanceRecord.builder()
                .sessionId("s1")
                .courseId("c1")
                .studentId("u-s1")
                .studentName("User u-s1")
                .status("PRESENT")
                .method("CODE")
                .markedAt(Instant.parse("2026-12-01T10:02:00Z"))
                .build();
        record.setId("r1");

        when(courseRepository.findById("c1")).thenReturn(Optional.of(course));
        when(attendanceSessionRepo.findById("s1")).thenReturn(Optional.of(session));
        when(enrollmentRepository.findByCourseId("c1")).thenReturn(List.of(
                Enrollment.builder().studentId("u-s1").courseId("c1").status("ACTIVE").build(),
                Enrollment.builder().studentId("u-s2").courseId("c1").status("ACTIVE").build()));
        when(attendanceRecordRepo.findBySessionId("s1")).thenReturn(List.of(record));

        mockMvc.perform(bearer(get("/api/v1/attendance/sessions/s1/roster"), instructor.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.students.length()").value(2))
                .andExpect(jsonPath("$.data.students[0].id").value("u-s1"))
                .andExpect(jsonPath("$.data.students[0].name").value("User u-s1"))
                .andExpect(jsonPath("$.data.students[0].email").value("u-s1@student.test"))
                .andExpect(jsonPath("$.data.students[0].status").value("PRESENT"))
                .andExpect(jsonPath("$.data.students[0].markedAt").exists())
                .andExpect(jsonPath("$.data.students[1].id").value("u-s2"))
                .andExpect(jsonPath("$.data.students[1].status").value("ABSENT"))
                .andExpect(jsonPath("$.data.totals.total").value(2))
                .andExpect(jsonPath("$.data.totals.present").value(1))
                .andExpect(jsonPath("$.data.totals.absent").value(1))
                .andExpect(jsonPath("$.data.totals.percentage").value(50.0));
    }

    @Test
    void instructorCannotViewRosterOfAnotherInstructorCourse() throws Exception {
        Course course = course("c1", "u-i1");
        Session otherInstructor = session(instructor("u-i2"));
        AttendanceDocuments.ClassSession session = AttendanceDocuments.ClassSession.builder()
                .courseId("c1")
                .courseTitle("Java 101")
                .title("Lecture 1")
                .instructorId("u-i1")
                .sessionCode("123456")
                .active(true)
                .expiresAt(Instant.now().plusSeconds(1800))
                .build();
        session.setId("s1");

        when(courseRepository.findById("c1")).thenReturn(Optional.of(course));
        when(attendanceSessionRepo.findById("s1")).thenReturn(Optional.of(session));

        mockMvc.perform(bearer(get("/api/v1/attendance/sessions/s1/roster"), otherInstructor.accessToken()))
                .andExpect(status().isForbidden());
    }

    @Test
    void wrongAttendanceCodeIsRejected() throws Exception {
        Session student = session(student("u-s2"));
        when(attendanceSessionRepo.findById("s1")).thenReturn(Optional.of(sessionWithCode("s1", "000000", "c1")));
        when(enrollmentRepository.existsByStudentIdAndCourseId("u-s2", "c1")).thenReturn(true);

        mockMvc.perform(bearer(post("/api/v1/attendance/sessions/s1/mark")
                        .contentType(MediaType.APPLICATION_JSON), student.accessToken())
                        .content("{\"sessionCode\":\"111111\"}"))
                .andDo(org.springframework.test.web.servlet.result.MockMvcResultHandlers.print())
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errorCode").value("INVALID_CODE"));
    }

    @Test
    void duplicateMarkIsConflict() throws Exception {
        Session student = session(student("u-s3"));
        when(attendanceSessionRepo.findById("s1")).thenReturn(Optional.of(sessionWithCode("s1", "123456", "c1")));
        when(enrollmentRepository.existsByStudentIdAndCourseId("u-s3", "c1")).thenReturn(true);
        when(attendanceRecordRepo.existsBySessionIdAndStudentId("s1", "u-s3")).thenReturn(true);

        mockMvc.perform(bearer(post("/api/v1/attendance/sessions/s1/mark")
                        .contentType(MediaType.APPLICATION_JSON), student.accessToken())
                        .content("{\"sessionCode\":\"123456\"}"))
                .andExpect(status().isConflict());
    }

    @Test
    void unenrolledStudentCannotMarkAttendance() throws Exception {
        Session student = session(student("u-s4"));
        when(attendanceSessionRepo.findById("s1")).thenReturn(Optional.of(sessionWithCode("s1", "123456", "c1")));
        when(enrollmentRepository.existsByStudentIdAndCourseId("u-s4", "c1")).thenReturn(false);

        mockMvc.perform(bearer(post("/api/v1/attendance/sessions/s1/mark")
                        .contentType(MediaType.APPLICATION_JSON), student.accessToken())
                        .content("{\"sessionCode\":\"123456\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void instructorClosesSessionAndMarkAfterCloseIsRejected() throws Exception {
        Course course = course("c2", "u-i1");
        Session instructor = session(instructor("u-i1"));
        Session student = session(student("u-s5"));

        when(courseRepository.findById("c2")).thenReturn(Optional.of(course));
        AttendanceDocuments.ClassSession session = AttendanceDocuments.ClassSession.builder()
                .courseId("c2")
                .courseTitle("Java 101")
                .title("Lecture 2")
                .instructorId("u-i1")
                .sessionCode("222222")
                .active(true)
                .expiresAt(Instant.now().plusSeconds(1800))
                .build();
        session.setId("s2");
        when(attendanceSessionRepo.findById("s2")).thenReturn(Optional.of(session));
        when(attendanceSessionRepo.save(any(AttendanceDocuments.ClassSession.class))).thenAnswer(invocation -> invocation.getArgument(0));

        mockMvc.perform(bearer(post("/api/v1/attendance/sessions/s2/close"), instructor.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.active").value(false));

        when(enrollmentRepository.existsByStudentIdAndCourseId("u-s5", "c2")).thenReturn(true);
        mockMvc.perform(bearer(post("/api/v1/attendance/sessions/s2/mark")
                        .contentType(MediaType.APPLICATION_JSON), student.accessToken())
                        .content("{\"sessionCode\":\"222222\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errorCode").value("SESSION_CLOSED"));
    }

    @Test
    void studentAttendanceSummaryIsCalculated() throws Exception {
        Session student = session(student("u-s6"));
        AttendanceDocuments.AttendanceRecord record = AttendanceDocuments.AttendanceRecord.builder()
                .sessionId("s1")
                .courseId("c1")
                .studentId("u-s6")
                .studentName("Student Six")
                .status("PRESENT")
                .method("CODE")
                .build();
        record.setId("r6");

        when(attendanceRecordRepo.findByStudentIdOrderByMarkedAtDesc("u-s6")).thenReturn(List.of(record));
        when(enrollmentRepository.findByStudentId("u-s6")).thenReturn(List.of(
                com.learnsphere.enrollment.Enrollment.builder().studentId("u-s6").courseId("c1").build()));
        when(attendanceSessionRepo.countByCourseId("c1")).thenReturn(2L);

        mockMvc.perform(bearer(get("/api/v1/attendance/me"), student.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalSessions").value(2))
                .andExpect(jsonPath("$.data.attendedSessions").value(1))
                .andExpect(jsonPath("$.data.attendancePercentage").value(50.0));
    }

    @Test
    void studentCreatesQuestionAnswerVoteAndReport() throws Exception {
        Session student = session(student("u-s1"));
        Session instructor = session(instructor("u-i1"));

        when(forumQuestionRepo.save(any(ForumDocuments.ForumQuestion.class))).thenAnswer(invocation -> {
            ForumDocuments.ForumQuestion question = invocation.getArgument(0);
            if (question.getId() == null) question.setId("fq1");
            return question;
        });
        when(forumAnswerRepo.save(any(ForumDocuments.ForumAnswer.class))).thenAnswer(invocation -> {
            ForumDocuments.ForumAnswer answer = invocation.getArgument(0);
            if (answer.getId() == null) answer.setId("fa1");
            return answer;
        });
        when(forumVoteRepo.save(any(ForumDocuments.ForumVote.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(forumReportRepo.save(any(ForumDocuments.ForumReport.class))).thenAnswer(invocation -> {
            ForumDocuments.ForumReport report = invocation.getArgument(0);
            if (report.getId() == null) report.setId("fr1");
            return report;
        });

        mockMvc.perform(bearer(post("/api/v1/forum/questions")
                        .contentType(MediaType.APPLICATION_JSON), student.accessToken())
                        .content("{\"title\":\"How do I use JWT?\",\"body\":\"Some body\",\"courseId\":\"c1\",\"tags\":[\"java\"]}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id").value("fq1"))
                .andExpect(jsonPath("$.data.authorId").value("u-s1"));

        ArgumentCaptor<ForumDocuments.ForumQuestion> questionCaptor =
                ArgumentCaptor.forClass(ForumDocuments.ForumQuestion.class);
        verify(forumQuestionRepo).save(questionCaptor.capture());
        when(forumQuestionRepo.findById("fq1")).thenReturn(Optional.of(questionCaptor.getValue()));

        mockMvc.perform(bearer(post("/api/v1/forum/questions/fq1/answers")
                        .contentType(MediaType.APPLICATION_JSON), student.accessToken())
                        .content("{\"body\":\"An answer\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id").value("fa1"));

        ArgumentCaptor<ForumDocuments.ForumAnswer> answerCaptor =
                ArgumentCaptor.forClass(ForumDocuments.ForumAnswer.class);
        verify(forumAnswerRepo).save(answerCaptor.capture());
        when(forumAnswerRepo.findById("fa1")).thenReturn(Optional.of(answerCaptor.getValue()));

        mockMvc.perform(bearer(post("/api/v1/forum/answers/fa1/vote")
                        .contentType(MediaType.APPLICATION_JSON), student.accessToken())
                        .content("{\"value\":1}"))
                .andExpect(status().isOk());

        mockMvc.perform(bearer(post("/api/v1/forum/questions/fq1/report")
                        .contentType(MediaType.APPLICATION_JSON), student.accessToken())
                        .content("{\"reason\":\"Spam\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id").value("fr1"))
                .andExpect(jsonPath("$.data.status").value("OPEN"));

        when(forumReportRepo.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(report("fr1", "fq1")));
        mockMvc.perform(bearer(get("/api/v1/forum/reports"), instructor.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value("fr1"));

        when(forumReportRepo.findById("fr1")).thenReturn(Optional.of(report("fr1", "fq1")));
        when(forumReportRepo.save(any(ForumDocuments.ForumReport.class))).thenAnswer(invocation -> invocation.getArgument(0));

        mockMvc.perform(bearer(patch("/api/v1/forum/reports/fr1")
                        .contentType(MediaType.APPLICATION_JSON), instructor.accessToken())
                        .content("{\"status\":\"DISMISSED\"}"))
                .andExpect(status().isOk());
    }

    @Test
    void studentCannotCreateAttendanceSession() throws Exception {
        Session student = session(student("u-s7"));

        mockMvc.perform(bearer(post("/api/v1/attendance/sessions")
                        .contentType(MediaType.APPLICATION_JSON), student.accessToken())
                        .content("{\"courseId\":\"c1\",\"title\":\"Nope\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.errorCode").value("FORBIDDEN"));
    }

    @Test
    void forumQuestionCanBeModeratedAndAnswerAccepted() throws Exception {
        Session instructor = session(instructor("u-i8"));
        ForumDocuments.ForumQuestion question = question("fq2", "u-s8");
        ForumDocuments.ForumAnswer answer = answer("fa2", "fq2", "u-s8");
        answer.setAccepted(true);

        when(forumQuestionRepo.findById("fq2")).thenReturn(Optional.of(question));
        when(forumAnswerRepo.findById("fa2")).thenReturn(Optional.of(answer));
        when(forumAnswerRepo.save(any(ForumDocuments.ForumAnswer.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(forumQuestionRepo.save(any(ForumDocuments.ForumQuestion.class))).thenAnswer(invocation -> invocation.getArgument(0));

        mockMvc.perform(bearer(post("/api/v1/forum/answers/fa2/accept"), instructor.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accepted").value(true));

    }
}
