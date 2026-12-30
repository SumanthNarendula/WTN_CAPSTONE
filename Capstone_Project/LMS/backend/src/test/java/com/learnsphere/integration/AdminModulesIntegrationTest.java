package com.learnsphere.integration;

import com.learnsphere.announcement.Announcement;
import com.learnsphere.announcement.Audience;
import com.learnsphere.batch.Batch;
import com.learnsphere.certificate.Certificate;
import com.learnsphere.certificate.CertificateStatus;
import com.learnsphere.department.Department;
import com.learnsphere.exam.Exam;
import com.learnsphere.support.SupportTicket;
import com.learnsphere.support.TicketPriority;
import com.learnsphere.support.TicketStatus;
import com.learnsphere.user.User;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AdminModulesIntegrationTest extends ApiIntegrationTestBase {

    private String json(Object value) throws Exception {
        return objectMapper.writeValueAsString(value);
    }

    @Test
    void departmentCrudPaginationAndSearch() throws Exception {
        Session admin = session(admin("admin1"));

        when(departmentRepository.existsByCodeIgnoreCase("CSE")).thenReturn(false);
        when(departmentRepository.save(any(Department.class))).thenAnswer(invocation -> {
            Department department = invocation.getArgument(0);
            if (department.getId() == null) department.setId("dept1");
            return department;
        });

        mockMvc.perform(post("/api/v1/admin/departments")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .contentType("application/json")
                        .content(json(Map.of(
                                "code", "CSE",
                                "name", "Computer Science",
                                "description", "Computing and engineering",
                                "active", true))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value("dept1"))
                .andExpect(jsonPath("$.data.code").value("CSE"));

        Department department = Department.builder()
                .code("CSE")
                .name("Computer Science")
                .description("Computing and engineering")
                .active(true)
                .build();
        department.setId("dept1");
        when(departmentRepository.findAll(any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(department), Pageable.unpaged(), 1));
        when(departmentRepository.findByNameContainingIgnoreCaseOrCodeContainingIgnoreCase(
                eq("CSE"), eq("CSE"), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(department), Pageable.unpaged(), 1));

        mockMvc.perform(get("/api/v1/admin/departments")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .param("page", "0").param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.items[0].name").value("Computer Science"));

        mockMvc.perform(get("/api/v1/admin/departments")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .param("q", "CSE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].code").value("CSE"));
    }

    @Test
    void batchCreateAssignStudentsPaginationAndUpdate() throws Exception {
        Session admin = session(admin("admin1"));
        User student = student("student1");

        when(batchRepository.existsByCodeIgnoreCase("CSE-2026")).thenReturn(false);
        when(batchRepository.save(any(Batch.class))).thenAnswer(invocation -> {
            Batch batch = invocation.getArgument(0);
            if (batch.getId() == null) batch.setId("batch1");
            return batch;
        });
        when(userRepository.findAllById(List.of("student1"))).thenReturn(List.of(student));

        mockMvc.perform(post("/api/v1/admin/batches")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .contentType("application/json")
                        .content(json(Map.of(
                                "code", "CSE-2026",
                                "name", "CSE Batch A",
                                "academicYear", "2026-27",
                                "capacity", 30,
                                "active", true,
                                "studentIds", List.of("student1")))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.studentCount").value(1))
                .andExpect(jsonPath("$.data.capacity").value(30));

        Batch batch = Batch.builder()
                .code("CSE-2026")
                .name("CSE Batch A")
                .capacity(30)
                .studentIds(List.of("student1"))
                .active(true)
                .build();
        batch.setId("batch1");
        when(batchRepository.findAll(any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(batch), Pageable.unpaged(), 1));
        when(batchRepository.findById("batch1")).thenReturn(Optional.of(batch));
        mockMvc.perform(get("/api/v1/admin/batches")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .param("page", "0").param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.items[0].code").value("CSE-2026"));

        mockMvc.perform(put("/api/v1/admin/batches/batch1")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .contentType("application/json")
                        .content(json(Map.of("name", "CSE Batch B"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("CSE Batch B"));
    }

    @Test
    void certificateIssueVerifyRevokeRestore() throws Exception {
        Session admin = session(admin("admin1"));
        User student = student("student1");

        when(certificateRepository.existsByCertificateNumber(any())).thenReturn(false);
        when(certificateRepository.save(any(Certificate.class))).thenAnswer(invocation -> {
            Certificate certificate = invocation.getArgument(0);
            if (certificate.getId() == null) certificate.setId("cert1");
            return certificate;
        });
        com.learnsphere.course.Course course = com.learnsphere.course.Course.builder()
                .title("Java").build();
        course.setId("course1");
        when(courseRepository.findById("course1")).thenReturn(Optional.of(course));

        mockMvc.perform(post("/api/v1/admin/certificates")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .contentType("application/json")
                        .content(json(Map.of(
                                "studentId", "student1",
                                "courseId", "course1",
                                "issueReason", "Course completion"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("VERIFIED"));

        ArgumentCaptor<Certificate> captor = ArgumentCaptor.forClass(Certificate.class);
        verify(certificateRepository).save(captor.capture());
        Certificate issued = captor.getValue();
        when(certificateRepository.findByCertificateNumber(issued.getCertificateNumber()))
                .thenReturn(Optional.of(issued));
        when(certificateRepository.findById("cert1")).thenReturn(Optional.of(issued));

        mockMvc.perform(get("/api/v1/admin/certificates/verify/" + issued.getCertificateNumber())
                        .header("Authorization", "Bearer " + admin.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.found").value(true))
                .andExpect(jsonPath("$.data.certificate.studentName").value("User student1"));

        mockMvc.perform(patch("/api/v1/admin/certificates/cert1/revoke")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .contentType("application/json")
                        .content(json(Map.of("reason", "Duplicate issuance")))
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("REVOKED"));

        mockMvc.perform(patch("/api/v1/admin/certificates/cert1/restore")
                        .header("Authorization", "Bearer " + admin.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("VERIFIED"));
    }

    @Test
    void announcementCreateListPublishAndDelete() throws Exception {
        Session admin = session(admin("admin1"));
        Announcement announcement = Announcement.builder()
                .title("Semester schedule")
                .message("Exams begin next week.")
                .audience(Audience.ALL)
                .published(true)
                .authorName("Administrator")
                .build();
        announcement.setId("ann1");

        when(announcementRepository.save(any(Announcement.class))).thenAnswer(invocation -> {
            Announcement saved = invocation.getArgument(0);
            if (saved.getId() == null) saved.setId("ann1");
            return saved;
        });

        mockMvc.perform(post("/api/v1/admin/announcements")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .contentType("application/json")
                        .content(json(Map.of(
                                "title", "Semester schedule",
                                "message", "Exams begin next week.",
                                "audience", "ALL",
                                "published", true))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value("ann1"));

        when(announcementRepository.findAll(any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(announcement), Pageable.unpaged(), 1));
        mockMvc.perform(get("/api/v1/admin/announcements")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .param("page", "0").param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.items[0].title").value("Semester schedule"));

        when(announcementRepository.findById("ann1")).thenReturn(Optional.of(announcement));
        mockMvc.perform(patch("/api/v1/admin/announcements/ann1/publish")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .contentType("application/json")
                        .content(json(Map.of("published", false))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.published").value(false));

        when(announcementRepository.existsById("ann1")).thenReturn(true);
        mockMvc.perform(delete("/api/v1/admin/announcements/ann1")
                        .header("Authorization", "Bearer " + admin.accessToken()))
                .andExpect(status().isOk());
        verify(announcementRepository).deleteById("ann1");
    }

    @Test
    void supportTicketCreateStatusAssignReplyAndDelete() throws Exception {
        Session admin = session(admin("admin1"));
        User adminUser = admin("admin1");

        when(supportTicketRepository.save(any(SupportTicket.class))).thenAnswer(invocation -> {
            SupportTicket ticket = invocation.getArgument(0);
            if (ticket.getId() == null) ticket.setId("ticket1");
            return ticket;
        });

        mockMvc.perform(post("/api/v1/admin/support-tickets")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .contentType("application/json")
                        .content(json(Map.of(
                                "subject", "Login loop",
                                "description", "Students cannot log in.",
                                "category", "Technical",
                                "userId", "admin1",
                                "priority", "HIGH"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("OPEN"));

        ArgumentCaptor<SupportTicket> captor = ArgumentCaptor.forClass(SupportTicket.class);
        verify(supportTicketRepository).save(captor.capture());
        SupportTicket ticket = captor.getValue();
        when(supportTicketRepository.findById("ticket1")).thenReturn(Optional.of(ticket));
        when(userRepository.findById("admin1")).thenReturn(Optional.of(adminUser));

        mockMvc.perform(patch("/api/v1/admin/support-tickets/ticket1/status")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .contentType("application/json")
                        .content(json(Map.of("status", "IN_PROGRESS"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("IN_PROGRESS"));

        mockMvc.perform(patch("/api/v1/admin/support-tickets/ticket1/assign")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .contentType("application/json")
                        .content(json(Map.of("assigneeId", "admin1"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.assigneeName").value("User admin1"));

        mockMvc.perform(post("/api/v1/admin/support-tickets/ticket1/reply")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .contentType("application/json")
                        .content(json(Map.of("message", "We are investigating."))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.replies.length()").value(1));

        when(supportTicketRepository.existsById("ticket1")).thenReturn(true);
        mockMvc.perform(delete("/api/v1/admin/support-tickets/ticket1")
                        .header("Authorization", "Bearer " + admin.accessToken()))
                .andExpect(status().isOk());
        verify(supportTicketRepository).deleteById("ticket1");
    }

    @Test
    void examListStatusChangeAndResultRelease() throws Exception {
        Session admin = session(admin("admin1"));
        Exam exam = Exam.builder()
                .title("Java Exam")
                .courseId("course1")
                .courseTitle("Java")
                .status(Exam.ExamStatus.DRAFT)
                .durationMinutes(60)
                .maxAttempts(2)
                .totalMarks(20)
                .paperSnapshot(List.of(
                        Exam.QuestionSnapshot.builder().questionId("q1").marks(2).build()))
                .createdBy("admin1")
                .build();
        exam.setId("exam1");
        Exam emptyExam = Exam.builder()
                .title("Unpublished Exam")
                .courseId("course1")
                .courseTitle("Java")
                .status(Exam.ExamStatus.DRAFT)
                .build();
        emptyExam.setId("exam2");
        when(examRepository.findAll(any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(exam, emptyExam), Pageable.unpaged(), 2));
        when(examRepository.findById("exam1")).thenReturn(Optional.of(exam));
        when(examRepository.findById("exam2")).thenReturn(Optional.of(emptyExam));
        when(examRepository.save(any(Exam.class))).thenAnswer(invocation -> invocation.getArgument(0));

        mockMvc.perform(get("/api/v1/admin/exams")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .param("page", "0").param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(2))
                .andExpect(jsonPath("$.data.items[0].title").value("Java Exam"))
                .andExpect(jsonPath("$.data.items[0].questionCount").value(1));

        mockMvc.perform(patch("/api/v1/admin/exams/exam2/status")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .contentType("application/json")
                        .content(json(Map.of("status", "PUBLISHED"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errorCode").value("NO_QUESTIONS"));

        mockMvc.perform(patch("/api/v1/admin/exams/exam1/status")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .contentType("application/json")
                        .content(json(Map.of("status", "PUBLISHED"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("PUBLISHED"))
                .andExpect(jsonPath("$.data.paperApproved").value(true));

        mockMvc.perform(post("/api/v1/admin/exams/exam1/release-results")
                        .header("Authorization", "Bearer " + admin.accessToken())
                        .contentType("application/json")
                        .content(json(Map.of("released", true))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.resultsReleased").value(true));
    }

    @Test
    void nonAdminCannotAccessAnyAdminModule() throws Exception {
        Session student = session(student("student1"));

        for (String endpoint : List.of(
                "/api/v1/admin/departments",
                "/api/v1/admin/batches",
                "/api/v1/admin/certificates",
                "/api/v1/admin/announcements",
                "/api/v1/admin/support-tickets",
                "/api/v1/admin/exams")) {
            mockMvc.perform(get(endpoint).header("Authorization", "Bearer " + student.accessToken()))
                    .andExpect(status().isForbidden())
                    .andExpect(jsonPath("$.errorCode").value("FORBIDDEN"));
        }
    }
}
