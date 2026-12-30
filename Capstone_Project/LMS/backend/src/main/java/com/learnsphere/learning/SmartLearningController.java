package com.learnsphere.learning;

import com.learnsphere.assessment.ExamResult;
import com.learnsphere.assessment.ExamResultRepository;
import com.learnsphere.common.ApiException;
import com.learnsphere.common.ApiResponse;
import com.learnsphere.course.Course;
import com.learnsphere.course.CourseRepository;
import com.learnsphere.revision.RevisionTask;
import com.learnsphere.revision.RevisionTaskRepository;
import com.learnsphere.revision.StudyPlan;
import com.learnsphere.revision.StudyPlanRepository;
import com.learnsphere.security.SecurityUtils;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class SmartLearningController {

    private final ExamResultRepository resultRepository;
    private final KnowledgeGapRepository gapRepository;
    private final LearningPathRepository pathRepository;
    private final StudyPlanRepository studyPlanRepository;
    private final RevisionTaskRepository taskRepository;
    private final CourseRepository courseRepository;

    @GetMapping("/knowledge-gaps/me")
    public ResponseEntity<ApiResponse<List<KnowledgeGap>>> myGaps() {
        return ResponseEntity.ok(ApiResponse.ok(
                gapRepository.findByStudentIdOrderByAccuracyPercentAsc(SecurityUtils.currentUserId())));
    }

    @PostMapping("/knowledge-gaps/analyze")
    public ResponseEntity<ApiResponse<List<KnowledgeGap>>> analyzeGaps() {
        String studentId = SecurityUtils.currentUserId();
        List<ExamResult> results = resultRepository.findByStudentIdOrderByCreatedAtDesc(studentId);
        Map<String, List<Double>> topicAccuracies = new HashMap<>();
        Map<String, String> topicCourse = new HashMap<>();

        for (ExamResult r : results) {
            if (r.getTopicScores() == null) continue;
            r.getTopicScores().forEach((topic, score) -> {
                topicAccuracies.computeIfAbsent(topic, k -> new ArrayList<>()).add(score);
                topicCourse.putIfAbsent(topic, r.getCourseId());
            });
        }

        gapRepository.deleteByStudentId(studentId);
        List<KnowledgeGap> gaps = new ArrayList<>();
        topicAccuracies.forEach((topic, scores) -> {
            double avg = Math.round(scores.stream().mapToDouble(Double::doubleValue).average().orElse(0.0) * 10.0) / 10.0;
            String severity = avg < 50 ? "HIGH" : (avg < 75 ? "MEDIUM" : "LOW");
            String action = avg < 50
                    ? "Revisit core concepts, summarize notes with AI, and practice foundational questions."
                    : (avg < 75 ? "Review mistakes and solve targeted practice problems." : "Maintain mastery with light spaced revision.");
            gaps.add(KnowledgeGap.builder()
                    .studentId(studentId)
                    .courseId(topicCourse.get(topic))
                    .topic(topic)
                    .accuracyPercent(avg)
                    .severity(severity)
                    .recommendedAction(action)
                    .build());
        });
        gaps.sort(Comparator.comparingDouble(KnowledgeGap::getAccuracyPercent));
        return ResponseEntity.ok(ApiResponse.ok("Knowledge gaps updated", gapRepository.saveAll(gaps)));
    }

    @GetMapping("/learning-paths/me")
    public ResponseEntity<ApiResponse<List<LearningPath>>> myPaths() {
        return ResponseEntity.ok(ApiResponse.ok(
                pathRepository.findByStudentIdOrderByCreatedAtDesc(SecurityUtils.currentUserId())));
    }

    @PostMapping("/learning-paths/generate")
    public ResponseEntity<ApiResponse<LearningPath>> generatePath(@RequestBody(required = false) PathGenRequest req) {
        String studentId = SecurityUtils.currentUserId();
        List<KnowledgeGap> gaps = gapRepository.findByStudentIdOrderByAccuracyPercentAsc(studentId);
        List<LearningPath.PathStep> steps = new ArrayList<>();
        int order = 1;

        for (KnowledgeGap g : gaps) {
            if ("HIGH".equals(g.getSeverity()) || "MEDIUM".equals(g.getSeverity())) {
                steps.add(LearningPath.PathStep.builder()
                        .order(order++)
                        .topic(g.getTopic())
                        .title("Strengthen " + g.getTopic())
                        .resourceType("REVISION")
                        .resourceId(g.getCourseId())
                        .reason("Current accuracy is " + g.getAccuracyPercent() + "% (" + g.getSeverity() + " priority).")
                        .build());
            }
        }
        List<Course> published = courseRepository.findByStatus(Course.CourseStatus.PUBLISHED, PageRequest.of(0, 3)).getContent();
        for (Course c : published) {
            steps.add(LearningPath.PathStep.builder()
                    .order(order++)
                    .topic(c.getCategory())
                    .title("Explore: " + c.getTitle())
                    .resourceType("COURSE")
                    .resourceId(c.getId())
                    .reason("Recommended published course to broaden core mastery.")
                    .build());
        }

        LearningPath path = LearningPath.builder()
                .studentId(studentId)
                .title(req != null && req.getTitle() != null && !req.getTitle().isBlank() ? req.getTitle() : "Personalized Study Roadmap")
                .goal(req != null && req.getGoal() != null ? req.getGoal() : "Improve weak topics and placement readiness")
                .steps(steps)
                .build();
        return ResponseEntity.ok(ApiResponse.ok("Learning path generated", pathRepository.save(path)));
    }

    @GetMapping("/study-plans/me")
    public ResponseEntity<ApiResponse<List<StudyPlan>>> myPlans() {
        return ResponseEntity.ok(ApiResponse.ok(
                studyPlanRepository.findByStudentIdOrderByCreatedAtDesc(SecurityUtils.currentUserId())));
    }

    @PostMapping("/study-plans/generate")
    public ResponseEntity<ApiResponse<Map<String, Object>>> generateStudyPlan(@RequestBody PlanRequest req) {
        String studentId = SecurityUtils.currentUserId();
        LocalDate start = req.getStartDate() != null ? req.getStartDate() : LocalDate.now();
        int days = Math.max(1, Math.min(30, req.getDays() > 0 ? req.getDays() : 7));
        LocalDate end = start.plusDays(days - 1L);

        List<String> topics = req.getFocusTopics();
        if (topics == null || topics.isEmpty()) {
            topics = gapRepository.findByStudentIdOrderByAccuracyPercentAsc(studentId).stream()
                    .limit(5).map(KnowledgeGap::getTopic).toList();
        }
        if (topics.isEmpty()) {
            topics = List.of("Data Structures", "Algorithms", "Core CS Concepts", "Quantitative Aptitude", "Problem Solving");
        }

        StudyPlan plan = studyPlanRepository.save(StudyPlan.builder()
                .studentId(studentId)
                .title(req.getTitle() != null && !req.getTitle().isBlank() ? req.getTitle() : days + "-Day Revision Schedule")
                .startDate(start)
                .endDate(end)
                .dailyMinutes(Math.max(15, req.getDailyMinutes() > 0 ? req.getDailyMinutes() : 60))
                .focusTopics(topics)
                .build());

        List<RevisionTask> tasks = new ArrayList<>();
        for (int i = 0; i < days; i++) {
            String topic = topics.get(i % topics.size());
            tasks.add(RevisionTask.builder()
                    .studentId(studentId)
                    .studyPlanId(plan.getId())
                    .topic(topic)
                    .title("Revise " + topic + " (Day " + (i + 1) + ")")
                    .description("Review notes, solve 3–5 targeted questions, and log key takeaways.")
                    .dueDate(start.plusDays(i))
                    .priority(i < 2 ? "HIGH" : "MEDIUM")
                    .status("PENDING")
                    .estimatedMinutes(Math.max(15, plan.getDailyMinutes()))
                    .build());
        }
        tasks = taskRepository.saveAll(tasks);
        return ResponseEntity.ok(ApiResponse.ok("Study plan generated", Map.of("plan", plan, "tasks", tasks)));
    }

    @GetMapping("/revision-tasks/today")
    public ResponseEntity<ApiResponse<List<RevisionTask>>> todayTasks() {
        return ResponseEntity.ok(ApiResponse.ok(
                taskRepository.findByStudentIdAndDueDateLessThanEqualAndStatusOrderByDueDateAsc(
                        SecurityUtils.currentUserId(), LocalDate.now(), "PENDING")));
    }

    @GetMapping("/revision-tasks")
    public ResponseEntity<ApiResponse<List<RevisionTask>>> allTasks() {
        return ResponseEntity.ok(ApiResponse.ok(
                taskRepository.findByStudentIdOrderByDueDateAsc(SecurityUtils.currentUserId())));
    }

    @PostMapping("/revision-tasks")
    public ResponseEntity<ApiResponse<RevisionTask>> createTask(@RequestBody TaskRequest req) {
        RevisionTask task = RevisionTask.builder()
                .studentId(SecurityUtils.currentUserId())
                .topic(req.getTopic() == null ? "General" : req.getTopic())
                .title(req.getTitle())
                .description(req.getDescription())
                .dueDate(req.getDueDate() == null ? LocalDate.now() : req.getDueDate())
                .priority(req.getPriority() == null ? "MEDIUM" : req.getPriority())
                .estimatedMinutes(req.getEstimatedMinutes() > 0 ? req.getEstimatedMinutes() : 30)
                .status("PENDING")
                .build();
        return ResponseEntity.ok(ApiResponse.ok("Revision task created", taskRepository.save(task)));
    }

    @PatchMapping("/revision-tasks/{id}")
    public ResponseEntity<ApiResponse<RevisionTask>> updateTask(@PathVariable String id, @RequestBody TaskRequest req) {
        RevisionTask task = taskRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Revision task not found."));
        if (!task.getStudentId().equals(SecurityUtils.currentUserId())) {
            throw ApiException.forbidden("Cannot update another user's revision task.");
        }
        if (req.getStatus() != null) task.setStatus(req.getStatus().toUpperCase());
        if (req.getDueDate() != null) task.setDueDate(req.getDueDate());
        if (req.getPriority() != null) task.setPriority(req.getPriority().toUpperCase());
        if (req.getTitle() != null) task.setTitle(req.getTitle());
        return ResponseEntity.ok(ApiResponse.ok("Task updated", taskRepository.save(task)));
    }

    @Data public static class PathGenRequest { private String title; private String goal; }
    @Data public static class PlanRequest { private String title; private LocalDate startDate; private int days = 7; private int dailyMinutes = 60; private List<String> focusTopics; }
    @Data public static class TaskRequest { private String topic; private String title; private String description; private LocalDate dueDate; private String priority; private String status; private int estimatedMinutes; }
}
