package com.learnsphere.exam;

import com.learnsphere.common.ApiException;
import com.learnsphere.common.PageResponse;
import com.learnsphere.user.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminExamService {

    private final ExamRepository examRepository;
    private final NotificationService notificationService;

    public PageResponse<AdminExamResponse> list(String q, String courseId, Exam.ExamStatus status,
                                                int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Pageable pageable = PageRequest.of(safePage, safeSize);
        String query = q == null ? null : q.trim();
        String course = courseId == null || courseId.isBlank() ? null : courseId;
        Page<Exam> exams;

        if (query != null && !query.isBlank() && course != null && status != null) {
            exams = examRepository.findByTitleContainingIgnoreCaseOrCourseTitleContainingIgnoreCaseAndCourseIdAndStatus(
                    query, query, course, status, pageable);
        } else if (query != null && !query.isBlank() && course != null) {
            exams = examRepository.findByTitleContainingIgnoreCaseOrCourseTitleContainingIgnoreCaseAndCourseId(
                    query, query, course, pageable);
        } else if (query != null && !query.isBlank() && status != null) {
            exams = examRepository.findByTitleContainingIgnoreCaseOrCourseTitleContainingIgnoreCaseAndStatus(
                    query, query, status, pageable);
        } else if (query != null && !query.isBlank()) {
            exams = examRepository.findByTitleContainingIgnoreCaseOrCourseTitleContainingIgnoreCase(
                    query, query, pageable);
        } else if (course != null && status != null) {
            exams = examRepository.findByCourseIdAndStatus(course, status, pageable);
        } else if (course != null) {
            exams = examRepository.findByCourseId(course, pageable);
        } else if (status != null) {
            exams = examRepository.findByStatus(status, pageable);
        } else {
            exams = examRepository.findAll(pageable);
        }
        return PageResponse.from(exams.map(AdminExamResponse::from));
    }

    public AdminExamResponse changeStatus(String id, Exam.ExamStatus status) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Exam not found."));
        if (status == Exam.ExamStatus.PUBLISHED
                && (exam.getPaperSnapshot() == null || exam.getPaperSnapshot().isEmpty())) {
            throw ApiException.badRequest("NO_QUESTIONS",
                    "Add questions or generate a paper before publishing this exam.");
        }
        exam.setStatus(status);
        if (status == Exam.ExamStatus.PUBLISHED) {
            exam.setPaperApproved(true);
        }
        Exam saved = examRepository.save(exam);
        notificationService.logAction("EXAM_STATUS_CHANGED", "EXAM", id,
                "Exam \"" + saved.getTitle() + "\" set to " + status,
                Map.of("status", status.name()));
        return AdminExamResponse.from(saved);
    }

    public AdminExamResponse releaseResults(String id, boolean released) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Exam not found."));
        exam.setResultsReleased(released);
        Exam saved = examRepository.save(exam);
        notificationService.logAction("EXAM_RESULTS_RELEASE_CHANGED", "EXAM", id,
                "Results release set to " + released + " for exam: " + saved.getTitle(),
                Map.of("released", released));
        return AdminExamResponse.from(saved);
    }
}
