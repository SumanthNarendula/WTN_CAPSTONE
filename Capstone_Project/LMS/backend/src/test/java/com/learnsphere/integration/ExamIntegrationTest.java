package com.learnsphere.integration;

import com.learnsphere.course.Course;
import com.learnsphere.enrollment.Enrollment;
import com.learnsphere.exam.Exam;
import com.learnsphere.questionbank.Question;
import com.learnsphere.assessment.ExamAttempt;
import com.learnsphere.assessment.ExamEvent;
import com.learnsphere.assessment.ExamEventRepository;
import com.learnsphere.assessment.ExamResult;
import com.learnsphere.assessment.StudentAnswer;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class ExamIntegrationTest extends ApiIntegrationTestBase {

    @org.springframework.boot.test.mock.mockito.MockBean
    private ExamEventRepository examEventRepository;

    private final AtomicReference<Exam> savedExam = new AtomicReference<>();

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

    private Question question(String id, Question.QuestionType type, List<String> options, List<String> correct, double marks) {
        Question question = Question.builder()
                .topic("Java")
                .type(type)
                .difficulty(Question.Difficulty.MEDIUM)
                .text("Question " + id)
                .options(options)
                .correctAnswers(correct)
                .marks(marks)
                .build();
        question.setId(id);
        return question;
    }

    private Exam exam(String id, String courseId, Exam.ExamStatus status) {
        Exam exam = Exam.builder()
                .courseId(courseId)
                .courseTitle("Java 101")
                .title("Exam " + id)
                .durationMinutes(30)
                .maxAttempts(1)
                .status(status)
                .build();
        exam.setId(id);
        return exam;
    }

    /** Creates an exam through the API and returns the persisted instance plus its id. */
    private Exam createAndPublishExam(String courseId, String examId, String instructorId, List<String> questionIds)
            throws Exception {
        Session instructor = session(instructor(instructorId));
        Course course = course(courseId, instructorId);
        when(courseRepository.findById(courseId)).thenReturn(Optional.of(course));
        when(questionRepository.findAllById(questionIds)).thenReturn(questionIds.stream().map(id -> {
            if (id.equals("q3")) return question("q3", Question.QuestionType.DESCRIPTIVE, List.of(), List.of(), 3.0);
            if (id.equals("q2")) return question("q2", Question.QuestionType.MCQ, List.of("A", "B"), List.of("A"), 2.0);
            return question("q1", Question.QuestionType.MCQ, List.of("A", "B"), List.of("A"), 2.0);
        }).toList());
        when(examRepository.save(any(Exam.class))).thenAnswer(invocation -> {
            Exam exam = invocation.getArgument(0);
            if (exam.getId() == null) exam.setId(examId);
            savedExam.set(exam);
            return exam;
        });

        mockMvc.perform(bearer(post("/api/v1/exams"), instructor.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseId\":\"" + courseId + "\",\"title\":\"Exam " + examId
                                + "\",\"questionIds\":[" + questionIds.stream().map(q -> "\"" + q + "\"").collect(java.util.stream.Collectors.joining(",")) + "]}"))
                .andExpect(status().isCreated());

        Exam exam = savedExam.get();

        when(examRepository.findById(examId)).thenReturn(Optional.of(exam));
        when(courseRepository.findById(courseId)).thenReturn(Optional.of(course));
        when(enrollmentRepository.findByCourseId(courseId)).thenReturn(List.of());
        mockMvc.perform(bearer(post("/api/v1/exams/" + examId + "/publish"), instructor.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("PUBLISHED"));
        return exam;
    }

    private void startAttempt(String examId, String studentId, String attemptId, Exam exam, Session student,
                              AtomicReference<ExamAttempt> holder) throws Exception {
        when(enrollmentRepository.existsByStudentIdAndCourseId(studentId, exam.getCourseId())).thenReturn(true);
        when(attemptRepository.findByExamIdAndStudentId(examId, studentId)).thenReturn(List.of());
        when(attemptRepository.save(any(ExamAttempt.class))).thenAnswer(invocation -> {
            ExamAttempt attempt = invocation.getArgument(0);
            if (attempt.getId() == null) attempt.setId(attemptId);
            holder.set(attempt);
            return attempt;
        });
        mockMvc.perform(bearer(post("/api/v1/exams/" + examId + "/start"), student.accessToken()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id").value(attemptId))
                .andExpect(jsonPath("$.data.status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.data.questions[0].correctAnswers").doesNotExist());
        when(attemptRepository.findById(attemptId)).thenReturn(Optional.of(holder.get()));
    }

    @Test
    void instructorCreatesPublishesExamStudentSubmitsAndResultsAreReleased() throws Exception {
        Exam exam = createAndPublishExam("c1", "ex1", "u-i1", List.of("q1"));
        Session student = session(student("u-s1"));

        AtomicReference<ExamAttempt> attempt = new AtomicReference<>();
        startAttempt("ex1", "u-s1", "at1", exam, student, attempt);

        StudentAnswer answer = StudentAnswer.builder()
                .attemptId("at1").questionId("q1").studentId("u-s1")
                .selectedOptions(List.of("A")).build();
        when(studentAnswerRepository.findByAttemptIdAndQuestionId("at1", "q1")).thenReturn(Optional.empty());
        when(studentAnswerRepository.save(any(StudentAnswer.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(studentAnswerRepository.findByAttemptId("at1")).thenReturn(List.of(answer));
        when(resultRepository.findByAttemptId("at1")).thenReturn(Optional.empty());
        when(resultRepository.save(any(ExamResult.class))).thenAnswer(invocation -> invocation.getArgument(0));

        mockMvc.perform(bearer(put("/api/v1/attempts/at1/answers")
                        .contentType(MediaType.APPLICATION_JSON), student.accessToken())
                        .content("{\"questionId\":\"q1\",\"selectedOptions\":[\"A\"]}"))
                .andExpect(status().isOk());

        mockMvc.perform(bearer(post("/api/v1/attempts/at1/submit"), student.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.obtainedMarks").value(2))
                .andExpect(jsonPath("$.data.percentage").value(100))
                .andExpect(jsonPath("$.data.grade").value("A+"))
                .andExpect(jsonPath("$.data.pendingManualReview").value(false))
                .andExpect(jsonPath("$.data.released").value(false));
    }

    @Test
    void resultsAreHiddenUntilInstructorReleasesThem() throws Exception {
        Exam exam = createAndPublishExam("c2", "ex2", "u-i1", List.of("q2"));
        Session student = session(student("u-s2"));

        AtomicReference<ExamAttempt> attempt = new AtomicReference<>();
        startAttempt("ex2", "u-s2", "at2", exam, student, attempt);

        StudentAnswer answer = StudentAnswer.builder()
                .attemptId("at2").questionId("q2").studentId("u-s2")
                .selectedOptions(List.of("A")).build();
        when(studentAnswerRepository.findByAttemptIdAndQuestionId("at2", "q2")).thenReturn(Optional.empty());
        when(studentAnswerRepository.save(any(StudentAnswer.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(studentAnswerRepository.findByAttemptId("at2")).thenReturn(List.of(answer));
        AtomicReference<ExamResult> result = new AtomicReference<>();
        when(resultRepository.findByAttemptId("at2")).thenAnswer(invocation -> Optional.ofNullable(result.get()));
        when(resultRepository.save(any(ExamResult.class))).thenAnswer(invocation -> {
            ExamResult saved = invocation.getArgument(0);
            result.set(saved);
            return saved;
        });

        mockMvc.perform(bearer(post("/api/v1/attempts/at2/submit"), student.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.percentage").value(100));

        // Hidden before release
        mockMvc.perform(bearer(get("/api/v1/attempts/at2/result"), student.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.resultsReleased").value(false))
                .andExpect(jsonPath("$.data.message").exists());

        // Release and re-read
        mockMvc.perform(bearer(post("/api/v1/exams/ex2/release-results")
                        .contentType(MediaType.APPLICATION_JSON), session(instructor("u-i1")).accessToken())
                        .content("{\"released\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.resultsReleased").value(true));

        mockMvc.perform(bearer(get("/api/v1/attempts/at2/result"), student.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.resultsReleased").value(true))
                .andExpect(jsonPath("$.data.result.percentage").value(100))
                .andExpect(jsonPath("$.data.canSeeAnswers").value(true));
    }

    @Test
    void studentCanRecordAndInstructorCanViewExamEvents() throws Exception {
        Exam exam = createAndPublishExam("c6", "ex6", "u-i1", List.of("q1"));
        Session student = session(student("u-s6"));
        AtomicReference<ExamAttempt> attempt = new AtomicReference<>();
        startAttempt("ex6", "u-s6", "at6", exam, student, attempt);
        when(examEventRepository.save(any(ExamEvent.class))).thenAnswer(invocation -> invocation.getArgument(0));

        mockMvc.perform(bearer(post("/api/v1/attempts/at6/events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"eventType\":\"TAB_SWITCH\",\"details\":\"tab hidden\"}"),
                        student.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.eventType").value("TAB_SWITCH"))
                .andExpect(jsonPath("$.data.attemptId").value("at6"));

        when(examEventRepository.findByAttemptIdOrderByCreatedAtAsc("at6"))
                .thenReturn(List.of(ExamEvent.builder().attemptId("at6").studentId("u-s6").eventType("TAB_SWITCH").details("tab hidden").build()));

        mockMvc.perform(bearer(get("/api/v1/attempts/at6/events"),
                        session(instructor("u-i1")).accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].eventType").value("TAB_SWITCH"));
    }

    @Test
    void generatedPaperCanBeApprovedPublishedAndVisibleToStudent() throws Exception {
        Session instructor = session(instructor("u-i1"));
        Session student = session(student("u-s7"));
        Course course = course("c7", "u-i1");
        when(courseRepository.findById("c7")).thenReturn(Optional.of(course));

        List<Question> bank = new ArrayList<>();
        for (int i = 0; i < 15; i++) {
            Question.Difficulty difficulty = i < 5 ? Question.Difficulty.EASY
                    : i < 10 ? Question.Difficulty.MEDIUM : Question.Difficulty.HARD;
            Question.QuestionType type = i % 3 == 0 ? Question.QuestionType.MCQ
                    : i % 3 == 1 ? Question.QuestionType.MULTI_SELECT : Question.QuestionType.DESCRIPTIVE;
            Question q = question("q" + (i + 1), type,
                    type == Question.QuestionType.DESCRIPTIVE ? List.of() : List.of("A", "B"),
                    type == Question.QuestionType.DESCRIPTIVE ? List.of() : List.of("A"),
                    2.0);
            q.setCourseId("c7");
            q.setTopic("Java " + (i % 5 + 1));
            q.setDifficulty(difficulty);
            bank.add(q);
        }
        when(questionRepository.findByCourseId("c7")).thenReturn(bank);
        when(examRepository.save(any(Exam.class))).thenAnswer(invocation -> {
            Exam exam = invocation.getArgument(0);
            if (exam.getId() == null) exam.setId("ex7");
            savedExam.set(exam);
            return exam;
        });
        when(examRepository.findById("ex7")).thenAnswer(invocation -> Optional.ofNullable(savedExam.get()));

        mockMvc.perform(bearer(post("/api/v1/exams"), instructor.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseId\":\"c7\",\"title\":\"Generated Paper\",\"durationMinutes\":45}"))
                .andExpect(status().isCreated());

        mockMvc.perform(bearer(post("/api/v1/exams/ex7/generate-paper"), instructor.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"questionCount\":5,\"easyCount\":2,\"mediumCount\":2,\"hardCount\":1,\"totalMarks\":20,\"durationMinutes\":60}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.snapshots.length()").value(5))
                .andExpect(jsonPath("$.data.totalMarks").value(20))
                .andExpect(jsonPath("$.data.difficultyBreakdown.EASY").value(2))
                .andExpect(jsonPath("$.data.difficultyBreakdown.MEDIUM").value(2))
                .andExpect(jsonPath("$.data.difficultyBreakdown.HARD").value(1));

        mockMvc.perform(bearer(get("/api/v1/exams/ex7"), instructor.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.durationMinutes").value(60));

        mockMvc.perform(bearer(post("/api/v1/exams/ex7/approve-paper"), instructor.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.paperApproved").value(true));

        mockMvc.perform(bearer(post("/api/v1/exams/ex7/publish"), instructor.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("PUBLISHED"));

        when(enrollmentRepository.findByStudentId("u-s7"))
                .thenReturn(List.of(Enrollment.builder().studentId("u-s7").courseId("c7").status("ACTIVE").build()));
        when(examRepository.findByCourseIdInAndStatus(List.of("c7"), Exam.ExamStatus.PUBLISHED))
                .thenReturn(List.of(savedExam.get()));

        mockMvc.perform(bearer(get("/api/v1/exams"), student.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1))
                .andExpect(jsonPath("$.data[0].id").value("ex7"))
                .andExpect(jsonPath("$.data[0].status").value("PUBLISHED"))
                .andExpect(jsonPath("$.data[0].paperSnapshot.length()").value(0));
    }

    @Test
    void generatedQuestionCanBeEditedAndPaperSnapshotRefreshed() throws Exception {
        Session instructor = session(instructor("u-i1"));
        Course course = course("c7", "u-i1");
        when(courseRepository.findById("c7")).thenReturn(Optional.of(course));

        List<Question> bank = new ArrayList<>();
        for (int i = 0; i < 15; i++) {
            Question.Difficulty difficulty = i < 5 ? Question.Difficulty.EASY
                    : i < 10 ? Question.Difficulty.MEDIUM : Question.Difficulty.HARD;
            Question.QuestionType type = i % 3 == 0 ? Question.QuestionType.MCQ
                    : i % 3 == 1 ? Question.QuestionType.MULTI_SELECT : Question.QuestionType.DESCRIPTIVE;
            Question q = question("q" + (i + 1), type,
                    type == Question.QuestionType.DESCRIPTIVE ? List.of() : List.of("A", "B"),
                    type == Question.QuestionType.DESCRIPTIVE ? List.of() : List.of("A"),
                    2.0);
            q.setCourseId("c7");
            q.setTopic("Java " + (i % 5 + 1));
            q.setDifficulty(difficulty);
            bank.add(q);
        }
        when(questionRepository.findByCourseId("c7")).thenReturn(bank);
        when(questionRepository.findAllById(anyList())).thenAnswer(invocation -> {
            List<String> ids = invocation.getArgument(0);
            return bank.stream().filter(q -> ids.contains(q.getId())).toList();
        });
        when(examRepository.save(any(Exam.class))).thenAnswer(invocation -> {
            Exam exam = invocation.getArgument(0);
            if (exam.getId() == null) exam.setId("ex7");
            savedExam.set(exam);
            return exam;
        });
        when(examRepository.findById("ex7")).thenAnswer(invocation -> Optional.ofNullable(savedExam.get()));

        mockMvc.perform(bearer(post("/api/v1/exams"), instructor.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseId\":\"c7\",\"title\":\"Generated Paper\",\"durationMinutes\":45}"))
                .andExpect(status().isCreated());
        mockMvc.perform(bearer(post("/api/v1/exams/ex7/generate-paper"), instructor.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"questionCount\":5,\"easyCount\":2,\"mediumCount\":2,\"hardCount\":1,\"totalMarks\":20,\"durationMinutes\":60}"))
                .andExpect(status().isOk());
        mockMvc.perform(bearer(post("/api/v1/exams/ex7/approve-paper"), instructor.accessToken()))
                .andExpect(status().isOk());
        mockMvc.perform(bearer(post("/api/v1/exams/ex7/publish"), instructor.accessToken()))
                .andExpect(status().isOk());

        String firstId = savedExam.get().getQuestionIds().get(0);
        Question first = bank.stream().filter(q -> q.getId().equals(firstId)).findFirst().orElseThrow();
        String oldText = first.getText();
        String updatedText = oldText + " (edited)";
        when(questionRepository.findById(firstId)).thenReturn(Optional.of(first));
        when(questionRepository.save(any(Question.class))).thenAnswer(invocation -> invocation.getArgument(0));

        String optionsJson = first.getType() == Question.QuestionType.DESCRIPTIVE ? "[]" : "[\"A\",\"B\"]";
        String correctJson = first.getType() == Question.QuestionType.DESCRIPTIVE ? "[]" : "[\"A\"]";
        String body = "{\"bankId\":null,\"courseId\":\"c7\",\"topic\":\"" + first.getTopic()
                + "\",\"type\":\"" + first.getType() + "\",\"difficulty\":\"" + first.getDifficulty()
                + "\",\"text\":\"" + updatedText + "\",\"options\":" + optionsJson
                + ",\"correctAnswers\":" + correctJson + ",\"marks\":3,\"explanation\":\"edited\"}";
        mockMvc.perform(bearer(put("/api/v1/question-banks/questions/" + firstId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body), instructor.accessToken()))
                .andExpect(status().isOk());

        String idsJson = savedExam.get().getQuestionIds().stream()
                .map(id -> "\"" + id + "\"").collect(java.util.stream.Collectors.joining(","));
        mockMvc.perform(bearer(put("/api/v1/exams/ex7"), instructor.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseId\":\"c7\",\"title\":\"Generated Paper\",\"durationMinutes\":60,\"questionIds\":[" + idsJson + "]}"))
                .andExpect(status().isOk());

        mockMvc.perform(bearer(get("/api/v1/exams/ex7"), instructor.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.paperSnapshot[?(@.questionId == '" + firstId + "')].text").value(updatedText));
    }

    @Test
    void instructorGradingDescriptiveAnswerUpdatesResult() throws Exception {
        Exam exam = createAndPublishExam("c3", "ex3", "u-i1", List.of("q3"));
        Session student = session(student("u-s3"));

        AtomicReference<ExamAttempt> attempt = new AtomicReference<>();
        startAttempt("ex3", "u-s3", "at3", exam, student, attempt);

        StudentAnswer answer = StudentAnswer.builder()
                .attemptId("at3").questionId("q3").studentId("u-s3")
                .textAnswer("My long answer").build();
        when(studentAnswerRepository.findByAttemptIdAndQuestionId("at3", "q3")).thenReturn(Optional.of(answer));
        when(studentAnswerRepository.save(any(StudentAnswer.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(studentAnswerRepository.findByAttemptId("at3")).thenReturn(List.of(answer));
        AtomicReference<ExamResult> result = new AtomicReference<>();
        when(resultRepository.findByAttemptId("at3")).thenAnswer(invocation -> Optional.ofNullable(result.get()));
        when(resultRepository.save(any(ExamResult.class))).thenAnswer(invocation -> {
            ExamResult saved = invocation.getArgument(0);
            result.set(saved);
            return saved;
        });

        mockMvc.perform(bearer(post("/api/v1/attempts/at3/submit"), student.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.pendingManualReview").value(true))
                .andExpect(jsonPath("$.data.obtainedMarks").value(0))
                .andExpect(jsonPath("$.data.percentage").value(0));

        mockMvc.perform(bearer(post("/api/v1/attempts/at3/grade")
                        .contentType(MediaType.APPLICATION_JSON), session(instructor("u-i1")).accessToken())
                        .content("{\"questionId\":\"q3\",\"marksAwarded\":3,\"feedback\":\"Well explained\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.percentage").value(100))
                .andExpect(jsonPath("$.data.grade").value("A+"))
                .andExpect(jsonPath("$.data.pendingManualReview").value(false));
    }

    @Test
    void studentCannotAccessExamWithoutEnrollmentOrCreateExams() throws Exception {
        Session student = session(student("u-s4"));
        Session instructor = session(instructor("u-i2"));
        Course course = course("c4", "u-i2");
        when(courseRepository.findById("c4")).thenReturn(Optional.of(course));
        when(examRepository.findById("ex4")).thenReturn(Optional.of(exam("ex4", "c4", Exam.ExamStatus.PUBLISHED)));

        mockMvc.perform(bearer(get("/api/v1/exams/ex4"), student.accessToken()))
                .andExpect(status().isForbidden());

        mockMvc.perform(bearer(post("/api/v1/exams"), student.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseId\":\"c4\",\"title\":\"Nope\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.errorCode").value("FORBIDDEN"));
    }

    @Test
    void instructorCanViewExamResultsAndStudentCannot() throws Exception {
        Session instructor = session(instructor("u-i3"));
        Session student = session(student("u-s5"));
        Course course = course("c5", "u-i3");
        Exam exam = exam("ex5", "c5", Exam.ExamStatus.PUBLISHED);
        ExamResult result = ExamResult.builder()
                .attemptId("at5").examId("ex5").courseId("c5").studentId("u-s5")
                .totalMarks(2).obtainedMarks(2).percentage(100).grade("A+").released(true)
                .build();

        when(courseRepository.findById("c5")).thenReturn(Optional.of(course));
        when(examRepository.findById("ex5")).thenReturn(Optional.of(exam));
        when(resultRepository.findByExamIdOrderByCreatedAtDesc("ex5")).thenReturn(List.of(result));

        mockMvc.perform(bearer(get("/api/v1/exams/ex5/results"), instructor.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].percentage").value(100));

        mockMvc.perform(bearer(get("/api/v1/exams/ex5/results"), student.accessToken()))
                .andExpect(status().isForbidden());
    }
}
