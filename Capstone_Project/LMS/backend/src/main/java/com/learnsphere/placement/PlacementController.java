package com.learnsphere.placement;

import com.learnsphere.common.ApiException;
import com.learnsphere.common.ApiResponse;
import com.learnsphere.common.FileStorageService;
import com.learnsphere.common.PdfTextExtractor;
import com.learnsphere.course.Course;
import com.learnsphere.course.CourseRepository;
import com.learnsphere.security.SecurityUtils;
import com.learnsphere.skill.Challenge;
import com.learnsphere.skill.SkillRepositories;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.*;

@RestController
@RequestMapping("/api/v1/placement")
@RequiredArgsConstructor
public class PlacementController {

    private static final List<String> SKILL_CATALOG = List.of(
            "java", "python", "javascript", "typescript", "c++", "c#", "sql", "mongodb", "postgresql", "mysql",
            "react", "node.js", "spring boot", "spring", "rest api", "graphql", "html", "css", "tailwind",
            "data structures", "algorithms", "oop", "operating systems", "dbms", "computer networks", "system design",
            "git", "github", "aws", "azure", "linux", "junit", "mockito", "redis", "kafka", "machine learning",
            "deep learning", "pandas", "numpy", "tensorflow", "scikit-learn", "nlp", "data analysis", "power bi",
            "tableau", "excel", "statistics", "problem solving", "agile", "ci/cd", "cybersecurity"
    );

    private final PlacementRepositories.ResourceRepo resourceRepo;
    private final PlacementRepositories.MockInterviewRepo interviewRepo;
    private final PlacementRepositories.ResumeRepo resumeRepo;
    private final PlacementRepositories.JobRoleRepo jobRoleRepo;
    private final PlacementRepositories.SkillGapReportRepo reportRepo;
    private final PlacementRepositories.AssessmentRepo assessmentRepo;
    private final CourseRepository courseRepository;
    private final SkillRepositories.ChallengeRepo challengeRepo;
    private final FileStorageService fileStorageService;
    private final PdfTextExtractor pdfTextExtractor;

    @GetMapping("/resources")
    public ResponseEntity<ApiResponse<List<PlacementDocuments.PlacementResource>>> resources(
            @RequestParam(required = false) String category) {
        if (category != null && !category.isBlank()) {
            return ResponseEntity.ok(ApiResponse.ok(resourceRepo.findByCategoryIgnoreCase(category.trim())));
        }
        return ResponseEntity.ok(ApiResponse.ok(resourceRepo.findAll()));
    }

    @PostMapping("/resources")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<PlacementDocuments.PlacementResource>> createResource(
            @RequestBody PlacementDocuments.PlacementResource res) {
        res.setId(null);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(resourceRepo.save(res)));
    }

    @GetMapping("/job-roles")
    public ResponseEntity<ApiResponse<List<PlacementDocuments.JobRoleProfile>>> jobRoles() {
        return ResponseEntity.ok(ApiResponse.ok(jobRoleRepo.findAll()));
    }

    @GetMapping("/resumes")
    public ResponseEntity<ApiResponse<List<PlacementDocuments.Resume>>> myResumes() {
        return ResponseEntity.ok(ApiResponse.ok(resumeRepo.findByOwnerIdOrderByCreatedAtDesc(SecurityUtils.currentUserId())));
    }

    @PostMapping("/resumes/upload")
    public ResponseEntity<ApiResponse<PlacementDocuments.Resume>> uploadResume(@RequestParam("file") MultipartFile file) {
        String userId = SecurityUtils.currentUserId();
        String storageKey = fileStorageService.store(file, "resumes");
        String extracted;
        try (InputStream in = fileStorageService.load(storageKey)) {
            extracted = pdfTextExtractor.extractText(in, file.getContentType(), file.getOriginalFilename());
        } catch (java.io.IOException e) {
            fileStorageService.delete(storageKey);
            throw ApiException.badRequest("TEXT_EXTRACTION_FAILED", "Failed to read uploaded resume file.");
        } catch (RuntimeException e) {
            fileStorageService.delete(storageKey);
            throw e;
        }
        String lower = extracted.toLowerCase();
        List<String> detectedSkills = SKILL_CATALOG.stream()
                .filter(lower::contains)
                .map(this::titleCase)
                .toList();
        List<String> eduKeywords = List.of("b.tech", "b.e", "m.tech", "b.sc", "bca", "mca", "computer science", "cgpa", "gpa").stream()
                .filter(lower::contains).toList();
        List<String> projectKeywords = List.of("project", "developed", "built", "deployed", "github", "api", "dashboard").stream()
                .filter(lower::contains).toList();

        PlacementDocuments.Resume resume = resumeRepo.save(PlacementDocuments.Resume.builder()
                .ownerId(userId)
                .originalFilename(file.getOriginalFilename())
                .contentType(file.getContentType())
                .fileSizeBytes(file.getSize())
                .storageKey(storageKey)
                .extractedText(extracted.length() > 12000 ? extracted.substring(0, 12000) : extracted)
                .extractedSkills(detectedSkills)
                .educationKeywords(eduKeywords)
                .projectKeywords(projectKeywords)
                .build());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Resume uploaded and analyzed for skills", resume));
    }

    @PatchMapping("/resumes/{id}/skills")
    public ResponseEntity<ApiResponse<PlacementDocuments.Resume>> updateExtractedSkills(
            @PathVariable String id, @RequestBody List<String> skills) {
        PlacementDocuments.Resume resume = resumeRepo.findByIdAndOwnerId(id, SecurityUtils.currentUserId())
                .orElseThrow(() -> ApiException.notFound("Resume not found."));
        resume.setExtractedSkills(skills.stream().map(String::trim).filter(s -> !s.isBlank()).distinct().toList());
        return ResponseEntity.ok(ApiResponse.ok("Skills updated", resumeRepo.save(resume)));
    }

    @PostMapping("/resumes/{id}/analyze")
    public ResponseEntity<ApiResponse<PlacementDocuments.SkillGapReport>> analyze(
            @PathVariable String id, @RequestBody AnalyzeRequest req) {
        String userId = SecurityUtils.currentUserId();
        PlacementDocuments.Resume resume = resumeRepo.findByIdAndOwnerId(id, userId)
                .orElseThrow(() -> ApiException.notFound("Resume not found."));
        PlacementDocuments.JobRoleProfile role = jobRoleRepo.findByRoleKey(req.getRoleKey())
                .orElseThrow(() -> ApiException.notFound("Selected job role profile not found."));

        Set<String> userSkills = new HashSet<>();
        resume.getExtractedSkills().forEach(s -> userSkills.add(s.trim().toLowerCase()));

        List<String> matched = new ArrayList<>();
        List<String> missing = new ArrayList<>();
        for (String rSkill : role.getRequiredSkills()) {
            if (userSkills.contains(rSkill.toLowerCase())) matched.add(rSkill);
            else missing.add(rSkill);
        }
        List<String> prefMissing = role.getPreferredSkills().stream()
                .filter(p -> !userSkills.contains(p.toLowerCase())).toList();

        double pct = role.getRequiredSkills().isEmpty() ? 0.0
                : Math.round((matched.size() * 1000.0) / role.getRequiredSkills().size()) / 10.0;

        List<String> recCourses = courseRepository.findByStatus(Course.CourseStatus.PUBLISHED, PageRequest.of(0, 4))
                .getContent().stream().map(Course::getTitle).toList();
        List<String> recChallenges = challengeRepo.findAll().stream().limit(4).map(Challenge::getTitle).toList();

        PlacementDocuments.SkillGapReport report = reportRepo.save(PlacementDocuments.SkillGapReport.builder()
                .studentId(userId)
                .resumeId(resume.getId())
                .jobRoleKey(role.getRoleKey())
                .jobRoleTitle(role.getTitle())
                .matchPercentage(pct)
                .matchedSkills(matched)
                .missingSkills(missing)
                .preferredMissing(prefMissing)
                .recommendedCourses(recCourses)
                .recommendedChallenges(recChallenges)
                .build());
        return ResponseEntity.ok(ApiResponse.ok("Skill gap report generated", report));
    }

    @GetMapping("/skill-gaps")
    public ResponseEntity<ApiResponse<List<PlacementDocuments.SkillGapReport>>> myReports() {
        return ResponseEntity.ok(ApiResponse.ok(reportRepo.findByStudentIdOrderByCreatedAtDesc(SecurityUtils.currentUserId())));
    }

    @GetMapping("/skill-gaps/{id}")
    public ResponseEntity<ApiResponse<PlacementDocuments.SkillGapReport>> getReport(@PathVariable String id) {
        PlacementDocuments.SkillGapReport report = reportRepo.findByIdAndStudentId(id, SecurityUtils.currentUserId())
                .orElseThrow(() -> ApiException.notFound("Skill gap report not found."));
        return ResponseEntity.ok(ApiResponse.ok(report));
    }

    @GetMapping("/mock-interviews")
    public ResponseEntity<ApiResponse<List<PlacementDocuments.MockInterview>>> myInterviews() {
        return ResponseEntity.ok(ApiResponse.ok(interviewRepo.findByStudentIdOrderByCreatedAtDesc(SecurityUtils.currentUserId())));
    }

    @PostMapping("/mock-interviews")
    public ResponseEntity<ApiResponse<PlacementDocuments.MockInterview>> scheduleInterview(
            @RequestBody PlacementDocuments.MockInterview req) {
        req.setId(null);
        req.setStudentId(SecurityUtils.currentUserId());
        req.setStatus("SCHEDULED");
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Mock interview scheduled", interviewRepo.save(req)));
    }

    @GetMapping("/assessments")
    public ResponseEntity<ApiResponse<List<PlacementDocuments.PlacementAssessment>>> myAssessments() {
        return ResponseEntity.ok(ApiResponse.ok(assessmentRepo.findByStudentIdOrderByCreatedAtDesc(SecurityUtils.currentUserId())));
    }

    @PostMapping("/assessments")
    public ResponseEntity<ApiResponse<PlacementDocuments.PlacementAssessment>> recordAssessment(
            @RequestBody PlacementDocuments.PlacementAssessment req) {
        req.setId(null);
        req.setStudentId(SecurityUtils.currentUserId());
        double pct = req.getMaxScore() <= 0 ? 0.0 : Math.round((req.getScore() * 1000.0) / req.getMaxScore()) / 10.0;
        req.setPercentage(pct);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(assessmentRepo.save(req)));
    }

    @GetMapping("/readiness")
    public ResponseEntity<ApiResponse<Map<String, Object>>> readiness() {
        String uid = SecurityUtils.currentUserId();
        var assessments = assessmentRepo.findByStudentIdOrderByCreatedAtDesc(uid);
        var reports = reportRepo.findByStudentIdOrderByCreatedAtDesc(uid);
        var interviews = interviewRepo.findByStudentIdOrderByCreatedAtDesc(uid);
        double avgAssessment = assessments.isEmpty() ? 0.0
                : assessments.stream().mapToDouble(PlacementDocuments.PlacementAssessment::getPercentage).average().orElse(0.0);
        double latestMatch = reports.isEmpty() ? 0.0 : reports.get(0).getMatchPercentage();
        double readiness = Math.round(((avgAssessment * 0.5) + (latestMatch * 0.5)) * 10.0) / 10.0;
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "readinessScore", readiness,
                "averageAssessmentScore", Math.round(avgAssessment * 10.0) / 10.0,
                "latestResumeMatch", latestMatch,
                "mockInterviewsCount", interviews.size(),
                "assessmentsCount", assessments.size(),
                "note", "Readiness indicator is for self-tracking only and does not guarantee placement outcomes."
        )));
    }

    private String titleCase(String s) {
        return Arrays.stream(s.split(" "))
                .map(w -> w.isEmpty() ? w : Character.toUpperCase(w.charAt(0)) + w.substring(1))
                .reduce((a, b) -> a + " " + b).orElse(s);
    }

    @Data
    public static class AnalyzeRequest {
        private String roleKey;
    }
}
