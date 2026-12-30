package com.learnsphere.skill;

import com.learnsphere.common.ApiException;
import com.learnsphere.common.ApiResponse;
import com.learnsphere.security.SecurityUtils;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class SkillController {

    private final SkillRepositories.ChallengeRepo challengeRepo;
    private final SkillRepositories.SubmissionRepo submissionRepo;
    private final SkillRepositories.SimilarityRepo similarityRepo;
    private final SkillRepositories.SkillProfileRepo skillProfileRepo;
    private final SkillRepositories.StudentProjectRepo projectRepo;
    private final RestClient.Builder restClientBuilder;

    @Value("${app.code-runner.url:}")
    private String codeRunnerUrl;

    @Value("${app.code-runner.api-key:}")
    private String codeRunnerApiKey;

    @GetMapping("/challenges")
    public ResponseEntity<ApiResponse<List<Challenge>>> listChallenges(@RequestParam(required = false) String difficulty) {
        List<Challenge> list = (difficulty != null && !difficulty.isBlank())
                ? challengeRepo.findByDifficultyIgnoreCase(difficulty)
                : challengeRepo.findAll();
        // Strip hidden test cases for students
        if (!SecurityUtils.isInstructorOrAdmin()) {
            list.forEach(c -> c.setTestCases(c.getTestCases().stream().filter(t -> !t.isHidden()).toList()));
        }
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @GetMapping("/challenges/{id}")
    public ResponseEntity<ApiResponse<Challenge>> getChallenge(@PathVariable String id) {
        Challenge c = challengeRepo.findById(id)
                .orElseThrow(() -> ApiException.notFound("Challenge not found."));
        if (!SecurityUtils.isInstructorOrAdmin()) {
            c.setTestCases(c.getTestCases().stream().filter(t -> !t.isHidden()).toList());
        }
        return ResponseEntity.ok(ApiResponse.ok(c));
    }

    @PostMapping("/challenges")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<Challenge>> createChallenge(@RequestBody Challenge challenge) {
        challenge.setId(null);
        challenge.setCreatedBy(SecurityUtils.currentUserId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Challenge created", challengeRepo.save(challenge)));
    }

    /**
     * Never executes untrusted code inside Spring Boot!
     * Delegates to an external isolated code execution service configured via CODE_RUNNER_URL.
     * Also computes token-normalized similarity signals against prior peer submissions.
     */
    @PostMapping("/challenges/{id}/submit")
    public ResponseEntity<ApiResponse<ChallengeSubmission>> submitCode(
            @PathVariable String id, @Valid @RequestBody SubmitCodeRequest req) {
        String studentId = SecurityUtils.currentUserId();
        Challenge challenge = challengeRepo.findById(id)
                .orElseThrow(() -> ApiException.notFound("Challenge not found."));

        String normalized = normalizeCode(req.getSourceCode());
        ChallengeSubmission submission = ChallengeSubmission.builder()
                .challengeId(id)
                .challengeTitle(challenge.getTitle())
                .studentId(studentId)
                .language(req.getLanguage().toLowerCase())
                .sourceCode(req.getSourceCode())
                .normalizedSignature(normalized)
                .totalTests(challenge.getTestCases().size())
                .build();

        // Attempt delegation to isolated external runner if configured
        if (codeRunnerUrl != null && !codeRunnerUrl.isBlank()) {
            try {
                RestClient client = restClientBuilder.baseUrl(codeRunnerUrl).build();
                Map<String, Object> payload = Map.of(
                        "language", submission.getLanguage(),
                        "sourceCode", submission.getSourceCode(),
                        "testCases", challenge.getTestCases()
                );
                var resp = client.post()
                        .uri("/execute")
                        .header("X-Runner-Key", codeRunnerApiKey == null ? "" : codeRunnerApiKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(payload)
                        .retrieve()
                        .body(Map.class);
                if (resp != null) {
                    submission.setStatus(String.valueOf(resp.getOrDefault("status", "SUBMITTED")));
                    submission.setPassedTests(((Number) resp.getOrDefault("passedTests", 0)).intValue());
                    submission.setOutputMessage(String.valueOf(resp.getOrDefault("message", "Evaluated by isolated runner.")));
                }
            } catch (Exception e) {
                log.warn("Isolated code runner unreachable: {}", e.getMessage());
                submission.setStatus("RUNNER_UNAVAILABLE");
                submission.setOutputMessage("Submission saved safely. Untrusted code is never executed inside the Spring Boot server; configure an isolated code-runner service at CODE_RUNNER_URL to enable live test execution.");
            }
        } else {
            submission.setStatus("PENDING_RUNNER");
            submission.setOutputMessage("Submission recorded safely. Live execution requires an external isolated runner service (CODE_RUNNER_URL).");
        }

        submission = submissionRepo.save(submission);

        // Update skill profile counts
        SkillProfile profile = skillProfileRepo.findByUserId(studentId)
                .orElseGet(() -> SkillProfile.builder().userId(studentId).build());
        profile.setTotalSubmissions(profile.getTotalSubmissions() + 1);
        if ("ACCEPTED".equals(submission.getStatus())) {
            profile.setProblemsSolved(profile.getProblemsSolved() + 1);
        }
        skillProfileRepo.save(profile);

        // Compute normalized Jaccard shingle similarity signals against other students' submissions
        generateSimilarityReports(submission);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Submission recorded", submission));
    }

    @GetMapping("/submissions/me")
    public ResponseEntity<ApiResponse<List<ChallengeSubmission>>> mySubmissions() {
        return ResponseEntity.ok(ApiResponse.ok(
                submissionRepo.findByStudentIdOrderByCreatedAtDesc(SecurityUtils.currentUserId())));
    }

    @GetMapping("/submissions/{id}/result")
    public ResponseEntity<ApiResponse<ChallengeSubmission>> getSubmission(@PathVariable String id) {
        ChallengeSubmission s = submissionRepo.findById(id)
                .orElseThrow(() -> ApiException.notFound("Submission not found."));
        if (!SecurityUtils.isInstructorOrAdmin() && !s.getStudentId().equals(SecurityUtils.currentUserId())) {
            throw ApiException.forbidden("You cannot view another student's submission.");
        }
        return ResponseEntity.ok(ApiResponse.ok(s));
    }

    @GetMapping("/submissions/{id}/similarity")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<List<CodeSimilarityReport>>> getSimilarity(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(similarityRepo.findBySubmissionId(id)));
    }

    @GetMapping("/challenges/{id}/similarity-reports")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ApiResponse<List<CodeSimilarityReport>>> challengeSimilarity(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(similarityRepo.findByChallengeIdOrderBySimilarityScoreDesc(id)));
    }

    @GetMapping("/skills/me")
    public ResponseEntity<ApiResponse<SkillProfile>> mySkills() {
        String uid = SecurityUtils.currentUserId();
        return ResponseEntity.ok(ApiResponse.ok(
                skillProfileRepo.findByUserId(uid).orElseGet(() -> skillProfileRepo.save(SkillProfile.builder().userId(uid).build()))));
    }

    @PostMapping("/skills/assess")
    public ResponseEntity<ApiResponse<SkillProfile>> assessSkills(@RequestBody Map<String, Double> ratings) {
        String uid = SecurityUtils.currentUserId();
        SkillProfile profile = skillProfileRepo.findByUserId(uid)
                .orElseGet(() -> SkillProfile.builder().userId(uid).build());
        ratings.forEach((k, v) -> profile.getSkillRatings().put(k, Math.max(0, Math.min(100, v))));
        return ResponseEntity.ok(ApiResponse.ok("Skill profile updated", skillProfileRepo.save(profile)));
    }

    @GetMapping("/projects")
    public ResponseEntity<ApiResponse<List<StudentProject>>> myProjects() {
        return ResponseEntity.ok(ApiResponse.ok(projectRepo.findByUserIdOrderByCreatedAtDesc(SecurityUtils.currentUserId())));
    }

    @PostMapping("/projects")
    public ResponseEntity<ApiResponse<StudentProject>> addProject(@RequestBody StudentProject project) {
        project.setId(null);
        project.setUserId(SecurityUtils.currentUserId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Project saved", projectRepo.save(project)));
    }

    private void generateSimilarityReports(ChallengeSubmission current) {
        Set<String> currShingles = shingles(current.getNormalizedSignature(), 3);
        if (currShingles.isEmpty()) return;
        List<ChallengeSubmission> peers = submissionRepo.findByChallengeIdAndStudentIdNot(
                current.getChallengeId(), current.getStudentId());
        for (ChallengeSubmission peer : peers) {
            Set<String> peerShingles = shingles(peer.getNormalizedSignature(), 3);
            if (peerShingles.isEmpty()) continue;
            Set<String> inter = new HashSet<>(currShingles);
            inter.retainAll(peerShingles);
            Set<String> union = new HashSet<>(currShingles);
            union.addAll(peerShingles);
            double score = union.isEmpty() ? 0 : Math.round((inter.size() * 1000.0) / union.size()) / 10.0;
            if (score >= 45.0) {
                String level = score >= 80.0 ? "HIGH_REVIEW_SIGNAL" : (score >= 60.0 ? "MODERATE" : "LOW");
                similarityRepo.save(CodeSimilarityReport.builder()
                        .submissionId(current.getId())
                        .challengeId(current.getChallengeId())
                        .comparedSubmissionId(peer.getId())
                        .studentId(current.getStudentId())
                        .comparedStudentId(peer.getStudentId())
                        .similarityScore(score)
                        .reviewLevel(level)
                        .build());
            }
        }
    }

    private String normalizeCode(String code) {
        if (code == null) return "";
        String noBlock = code.replaceAll("/\\*[\\s\\S]*?\\*/", " ");
        String noLine = noBlock.replaceAll("//.*", " ").replaceAll("#.*", " ");
        return noLine.replaceAll("\\s+", " ").trim().toLowerCase();
    }

    private Set<String> shingles(String text, int k) {
        String[] tokens = text.split(" ");
        Set<String> set = new HashSet<>();
        if (tokens.length < k) {
            if (!text.isBlank()) set.add(text);
            return set;
        }
        for (int i = 0; i <= tokens.length - k; i++) {
            set.add(Arrays.stream(tokens, i, i + k).collect(Collectors.joining(" ")));
        }
        return set;
    }

    @Data
    public static class SubmitCodeRequest {
        @NotBlank(message = "Language is required") private String language;
        @NotBlank(message = "Source code is required") private String sourceCode;
    }
}
