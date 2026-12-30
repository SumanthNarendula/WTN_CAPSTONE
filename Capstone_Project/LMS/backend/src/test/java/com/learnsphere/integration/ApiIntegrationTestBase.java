package com.learnsphere.integration;

import com.learnsphere.ai.ChatMessageRepository;
import com.learnsphere.ai.ChatSessionRepository;
import com.learnsphere.ai.DocumentSummaryRepository;
import com.learnsphere.ai.UploadedDocumentRepository;
import com.learnsphere.assessment.ExamAttemptRepository;
import com.learnsphere.assessment.ExamResultRepository;
import com.learnsphere.assessment.StudentAnswerRepository;
import com.learnsphere.attendance.AttendanceRepositories;
import com.learnsphere.announcement.AnnouncementRepository;
import com.learnsphere.batch.BatchRepository;
import com.learnsphere.certificate.CertificateRepository;
import com.learnsphere.department.DepartmentRepository;
import com.learnsphere.support.SupportTicketRepository;
import com.learnsphere.auth.EmailService;
import com.learnsphere.auth.PasswordResetTokenRepository;
import com.learnsphere.auth.RefreshTokenRepository;
import com.learnsphere.course.CourseRepository;
import com.learnsphere.enrollment.EnrollmentRepository;
import com.learnsphere.enrollment.LessonProgressRepository;
import com.learnsphere.exam.ExamRepository;
import com.learnsphere.forum.ForumRepositories;
import com.learnsphere.lesson.LessonRepository;
import com.learnsphere.questionbank.QuestionRepository;
import com.learnsphere.user.AuditLogRepository;
import com.learnsphere.user.NotificationService;
import com.learnsphere.user.PlatformSettings;
import com.learnsphere.user.PlatformSettingsRepository;
import com.learnsphere.user.Role;
import com.learnsphere.user.User;
import com.learnsphere.user.UserProfile;
import com.learnsphere.user.UserProfileRepository;
import com.learnsphere.user.UserRepository;
import com.learnsphere.user.UserStatus;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.util.Optional;
import java.util.concurrent.atomic.AtomicInteger;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Full application context with MockMvc: real security filter chain, JWT,
 * controllers, validation and services; persistence and third-party services mocked.
 */
@SpringBootTest(properties = {
        "app.jwt.secret=integration-test-secret-key-with-at-least-32-bytes",
        "app.jwt.access-expiration-ms=3600000",
        "app.jwt.refresh-expiration-ms=604800000",
        "spring.data.mongodb.uri=mongodb://127.0.0.1:27017/learnsphere_it?serverSelectionTimeoutMS=2000",
        "spring.data.mongodb.auto-index-creation=false",
        "spring.mail.host=",
        "app.mail.from=no-reply@learnsphere.local",
        "app.reset.frontend-url=http://localhost:5173",
        "app.reset.expiration-minutes=30",
        "app.cors.allowed-origins=http://localhost:5173"
})
@AutoConfigureMockMvc
public abstract class ApiIntegrationTestBase {

    protected static final String PASSWORD = "Password123!";

    @Autowired protected MockMvc mockMvc;
    @Autowired protected ObjectMapper objectMapper;
    @Autowired protected PasswordEncoder passwordEncoder;

    @MockitoBean protected UserRepository userRepository;
    @MockitoBean protected UserProfileRepository profileRepository;
    @MockitoBean protected RefreshTokenRepository refreshTokenRepository;
    @MockitoBean protected PasswordResetTokenRepository resetTokenRepository;
    @MockitoBean protected PlatformSettingsRepository settingsRepository;
    @MockitoBean protected AuditLogRepository auditLogRepository;
    @MockitoBean protected EmailService emailService;
    @MockitoBean protected NotificationService notificationService;

    @MockitoBean protected CourseRepository courseRepository;
    @MockitoBean protected LessonRepository lessonRepository;
    @MockitoBean protected EnrollmentRepository enrollmentRepository;
    @MockitoBean protected LessonProgressRepository lessonProgressRepository;

    @MockitoBean protected ExamRepository examRepository;
    @MockitoBean protected ExamAttemptRepository attemptRepository;
    @MockitoBean protected StudentAnswerRepository studentAnswerRepository;
    @MockitoBean protected ExamResultRepository resultRepository;
    @MockitoBean protected QuestionRepository questionRepository;

    @MockitoBean protected AttendanceRepositories.SessionRepo attendanceSessionRepo;
    @MockitoBean protected AttendanceRepositories.RecordRepo attendanceRecordRepo;
    @MockitoBean protected AttendanceRepositories.ParticipationRepo attendanceParticipationRepo;

    @MockitoBean protected ForumRepositories.QuestionRepo forumQuestionRepo;
    @MockitoBean protected ForumRepositories.AnswerRepo forumAnswerRepo;
    @MockitoBean protected ForumRepositories.VoteRepo forumVoteRepo;
    @MockitoBean protected ForumRepositories.ReportRepo forumReportRepo;

    @MockitoBean protected DepartmentRepository departmentRepository;
    @MockitoBean protected BatchRepository batchRepository;
    @MockitoBean protected CertificateRepository certificateRepository;
    @MockitoBean protected AnnouncementRepository announcementRepository;
    @MockitoBean protected SupportTicketRepository supportTicketRepository;

    @MockitoBean protected ChatSessionRepository chatSessionRepository;
    @MockitoBean protected ChatMessageRepository chatMessageRepository;
    @MockitoBean protected UploadedDocumentRepository uploadedDocumentRepository;
    @MockitoBean protected DocumentSummaryRepository documentSummaryRepository;

    private static final AtomicInteger REQUEST_COUNTER = new AtomicInteger();

    protected record Session(String accessToken, String refreshToken, String role, String userId) {}

    @BeforeEach
    void stubSavesThatReturnTheEntity() {
        // Controllers/services often use the saved entity (id, generated state); a Mockito mock
        // returns null by default, which would cause spurious NPEs in the code under test.
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(profileRepository.save(any(UserProfile.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(departmentRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        when(batchRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        when(certificateRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        when(announcementRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        when(supportTicketRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
    }

    protected String uniqueIp() {
        // Unique per request across the whole JVM so the in-memory rate limiter never
        // throttles one test because another test used the same address.
        int n = REQUEST_COUNTER.incrementAndGet();
        return "10.99." + (n / 250) + "." + (n % 250);
    }

    protected MockHttpServletRequestBuilder bearer(MockHttpServletRequestBuilder builder, String token) {
        return builder.header("Authorization", "Bearer " + token);
    }

    protected User user(String id, String email, Role role) {
        User user = User.builder()
                .fullName("User " + id)
                .email(email)
                .passwordHash(passwordEncoder.encode(PASSWORD))
                .role(role)
                .status(UserStatus.ACTIVE)
                .department("CSE")
                .build();
        user.setId(id);
        lenient().when(userRepository.findById(id)).thenReturn(Optional.of(user));
        lenient().when(userRepository.findByEmail(email)).thenReturn(Optional.of(user));
        return user;
    }

    protected User student(String id) {
        return user(id, id + "@student.test", Role.STUDENT);
    }

    protected User instructor(String id) {
        return user(id, id + "@instructor.test", Role.INSTRUCTOR);
    }

    protected User admin(String id) {
        return user(id, id + "@admin.test", Role.ADMIN);
    }

    protected Session login(String email, String password) {
        try {
            MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .header("X-Forwarded-For", uniqueIp())
                            .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                    .andExpect(status().isOk())
                    .andReturn();
            JsonNode data = objectMapper.readTree(result.getResponse().getContentAsString()).get("data");
            JsonNode user = data.get("user");
            return new Session(
                    data.get("accessToken").asText(),
                    data.get("refreshToken").asText(),
                    user.get("role").asText(),
                    user.get("id").asText());
        } catch (Exception e) {
            throw new IllegalStateException("Login failed for " + email, e);
        }
    }

    protected Session session(User user) {
        return login(user.getEmail(), PASSWORD);
    }

    protected Session register(String fullName, String email, Role role) {
        try {
            when(settingsRepository.findByKey("default")).thenReturn(Optional.of(
                    PlatformSettings.builder()
                            .allowPublicRegistration(true)
                            .allowInstructorSelfSignup(false)
                            .build()));
            when(userRepository.existsByEmail(email)).thenReturn(false);
            when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
                User saved = invocation.getArgument(0);
                if (saved.getId() == null) {
                    saved.setId("user-" + Math.abs(fullName.hashCode()) + "-" + email.hashCode());
                }
                return saved;
            });

            mockMvc.perform(post("/api/v1/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .header("X-Forwarded-For", uniqueIp())
                            .content("{\"fullName\":\"" + fullName + "\",\"email\":\"" + email
                                    + "\",\"password\":\"" + PASSWORD + "\",\"role\":\"" + role + "\"}"))
                    .andExpect(status().isCreated())
                    .andReturn();

            org.mockito.ArgumentCaptor<User> captor = org.mockito.ArgumentCaptor.forClass(User.class);
            verify(userRepository).save(captor.capture());
            when(userRepository.findByEmail(email)).thenReturn(Optional.of(captor.getValue()));

            return login(email, PASSWORD);
        } catch (Exception e) {
            throw new IllegalStateException("Registration failed for " + email, e);
        }
    }

    protected void stubSettings(boolean publicRegistration, boolean instructorSignup) {
        when(settingsRepository.findByKey("default")).thenReturn(Optional.of(
                PlatformSettings.builder()
                        .allowPublicRegistration(publicRegistration)
                        .allowInstructorSelfSignup(instructorSignup)
                        .build()));
    }
}
