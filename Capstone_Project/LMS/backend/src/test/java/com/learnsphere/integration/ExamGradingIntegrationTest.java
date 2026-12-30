package com.learnsphere.integration;

import com.learnsphere.course.Course;
import com.learnsphere.exam.Exam;
import com.learnsphere.assessment.ExamAttempt;
import com.learnsphere.assessment.ExamResult;
import com.learnsphere.assessment.StudentAnswer;
import com.learnsphere.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.hamcrest.Matchers.nullValue;
import static org.junit.jupiter.api.Assertions.assertEquals;

class ExamGradingIntegrationTest extends ApiIntegrationTestBase {

    private Course course;
    private Exam exam;
    private ExamAttempt attempt;
    private ExamResult result;
    private StudentAnswer descriptive;
    private StudentAnswer answer1;
    private StudentAnswer answer2;
    private User instructorUser;
    private User studentUser;

    private Exam.QuestionSnapshot question(String id, String type, String topic, double marks,
                                           List<String> options, List<String> correct) {
        return Exam.QuestionSnapshot.builder()
                .questionId(id)
                .topic(topic)
                .type(type)
                .difficulty("MEDIUM")
                .text("Question " + id)
                .options(options)
                .correctAnswers(correct)
                .marks(marks)
                .explanation("Explanation " + id)
                .build();
    }

    @BeforeEach
    void setUp() {
        instructorUser = instructor("u-i1");
        studentUser = student("u-s9");

        course = Course.builder()
                .title("Grading Course")
                .code("GRADE9")
                .instructorId("u-i1")
                .instructorName("Instructor One")
                .status(Course.CourseStatus.PUBLISHED)
                .build();
        course.setId("c9");

        Exam.QuestionSnapshot qs1 = question("q1", "MCQ", "Java", 2, List.of("A", "B"), List.of("A"));
        Exam.QuestionSnapshot qs2 = question("q2", "MULTI_SELECT", "Java", 2, List.of("A", "B", "C", "D"), List.of("A", "C"));
        Exam.QuestionSnapshot qs3 = question("q3", "DESCRIPTIVE", "Java", 3, List.of(), List.of());

        exam = Exam.builder()
                .courseId("c9")
                .courseTitle("Grading Course")
                .title("Grading Exam")
                .durationMinutes(30)
                .totalMarks(7)
                .status(Exam.ExamStatus.PUBLISHED)
                .resultsReleased(false)
                .paperSnapshot(List.of(qs1, qs2, qs3))
                .build();
        exam.setId("ex9");

        attempt = ExamAttempt.builder()
                .examId("ex9")
                .examTitle("Grading Exam")
                .courseId("c9")
                .studentId("u-s9")
                .startedAt(Instant.parse("2026-12-20T10:00:00Z"))
                .deadlineAt(Instant.parse("2026-12-20T10:30:00Z"))
                .submittedAt(Instant.parse("2026-12-20T10:20:00Z"))
                .status("SUBMITTED")
                .questionsSnapshot(List.of(qs1, qs2, qs3))
                .build();
        attempt.setId("at9");

        StudentAnswer answer1 = StudentAnswer.builder()
                .attemptId("at9").questionId("q1").studentId("u-s9")
                .selectedOptions(List.of("A")).isCorrect(true).marksAwarded(2.0)
                .build();
        StudentAnswer answer2 = StudentAnswer.builder()
                .attemptId("at9").questionId("q2").studentId("u-s9")
                .selectedOptions(List.of("A", "C")).isCorrect(true).marksAwarded(2.0)
                .build();
        descriptive = StudentAnswer.builder()
                .attemptId("at9").questionId("q3").studentId("u-s9")
                .textAnswer("A solid descriptive answer.")
                .manuallyGraded(false)
                .build();

        result = ExamResult.builder()
                .attemptId("at9")
                .examId("ex9")
                .examTitle("Grading Exam")
                .courseId("c9")
                .studentId("u-s9")
                .studentName("User u-s9")
                .totalMarks(7)
                .obtainedMarks(4)
                .percentage(57.1)
                .pendingManualReview(true)
                .released(false)
                .grade("F")
                .build();
        result.setId("res9");

        when(courseRepository.findById("c9")).thenReturn(Optional.of(course));
        when(examRepository.findById("ex9")).thenReturn(Optional.of(exam));
        when(attemptRepository.findByExamIdOrderByCreatedAtDesc("ex9")).thenReturn(List.of(attempt));
        when(attemptRepository.findById("at9")).thenReturn(Optional.of(attempt));
        when(resultRepository.findByAttemptId("at9")).thenReturn(Optional.of(result));
        when(resultRepository.findByStudentIdOrderByCreatedAtDesc("u-s9")).thenReturn(List.of(result));
        when(studentAnswerRepository.findByAttemptId("at9")).thenReturn(List.of(answer1, answer2, descriptive));
        when(studentAnswerRepository.findByAttemptIdAndQuestionId("at9", "q3")).thenReturn(Optional.of(descriptive));
        when(attemptRepository.save(any(ExamAttempt.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(studentAnswerRepository.save(any(StudentAnswer.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(resultRepository.save(any(ExamResult.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(examRepository.save(any(Exam.class))).thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void instructorViewsSubmissionGradesDescriptiveAndReleasesResults() throws Exception {
        Session instructorSession = session(instructorUser);
        Session studentSession = session(studentUser);

        // Hidden before release
        mockMvc.perform(bearer(get("/api/v1/attempts/at9/result"), studentSession.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.resultsReleased").value(false))
                .andExpect(jsonPath("$.data.message").exists());

        mockMvc.perform(bearer(get("/api/v1/exams/ex9/submissions"), instructorSession.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1))
                .andExpect(jsonPath("$.data[0].student.name").value("User u-s9"))
                .andExpect(jsonPath("$.data[0].student.email").value("u-s9@student.test"))
                .andExpect(jsonPath("$.data[0].totalMarks").value(7))
                .andExpect(jsonPath("$.data[0].obtainedMarks").value(4))
                .andExpect(jsonPath("$.data[0].percentage").value(57.1))
                .andExpect(jsonPath("$.data[0].pendingManualReview").value(true))
                .andExpect(jsonPath("$.data[0].released").value(false))
                .andExpect(jsonPath("$.data[0].answers.length()").value(3))
                .andExpect(jsonPath("$.data[0].answers[0].marksAwarded").value(2))
                .andExpect(jsonPath("$.data[0].answers[0].isCorrect").value(true))
                .andExpect(jsonPath("$.data[0].answers[1].marksAwarded").value(2))
                .andExpect(jsonPath("$.data[0].answers[1].isCorrect").value(true))
                .andExpect(jsonPath("$.data[0].answers[2].questionId").value("q3"))
                .andExpect(jsonPath("$.data[0].answers[2].marksAwarded").doesNotExist())
                .andExpect(jsonPath("$.data[0].answers[2].manuallyGraded").value(false));

        mockMvc.perform(bearer(get("/api/v1/attempts/at9/submission"), instructorSession.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.student.email").value("u-s9@student.test"))
                .andExpect(jsonPath("$.data.answers[2].textAnswer").value("A solid descriptive answer."));

        mockMvc.perform(bearer(post("/api/v1/attempts/at9/grade")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"questionId\":\"q3\",\"marksAwarded\":3,\"feedback\":\"Well explained\"}"),
                        instructorSession.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.obtainedMarks").value(7))
                .andExpect(jsonPath("$.data.percentage").value(100))
                .andExpect(jsonPath("$.data.pendingManualReview").value(false))
                .andExpect(jsonPath("$.data.grade").value("A+"));

        assertEquals(7.0, result.getObtainedMarks(), 0.001);
        assertEquals(3.0, descriptive.getMarksAwarded(), 0.001);

        mockMvc.perform(bearer(get("/api/v1/exams/ex9/submissions"), instructorSession.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].obtainedMarks").value(7))
                .andExpect(jsonPath("$.data[0].percentage").value(100))
                .andExpect(jsonPath("$.data[0].pendingManualReview").value(false))
                .andExpect(jsonPath("$.data[0].answers.length()").value(3))
                .andExpect(jsonPath("$.data[0].answers[2].questionId").value("q3"))
                .andExpect(jsonPath("$.data[0].answers[2].marksAwarded").value(3))
                .andExpect(jsonPath("$.data[0].answers[2].manuallyGraded").value(true));

        mockMvc.perform(bearer(post("/api/v1/exams/ex9/release-results")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"released\":true}"),
                        instructorSession.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.resultsReleased").value(true));

        mockMvc.perform(bearer(get("/api/v1/exams/ex9/submissions"), instructorSession.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].released").value(true));

        mockMvc.perform(bearer(get("/api/v1/attempts/my-history"), studentSession.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].released").value(true))
                .andExpect(jsonPath("$.data[0].obtainedMarks").value(7))
                .andExpect(jsonPath("$.data[0].percentage").value(100))
                .andExpect(jsonPath("$.data[0].grade").value("A+"));
    }
}
