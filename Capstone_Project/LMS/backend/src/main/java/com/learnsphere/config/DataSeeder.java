package com.learnsphere.config;

import com.learnsphere.ai.KnowledgeDocument;
import com.learnsphere.ai.KnowledgeDocumentRepository;
import com.learnsphere.placement.PlacementDocuments;
import com.learnsphere.placement.PlacementRepositories;
import com.learnsphere.skill.Challenge;
import com.learnsphere.skill.SkillRepositories;
import com.learnsphere.user.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Seeds only reference catalog data (job role profiles, platform RAG docs, starter coding challenges,
 * and platform settings) so core workflows work cleanly out of the box.
 * Optional admin user is created ONLY if BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD are set.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final PlacementRepositories.JobRoleRepo jobRoleRepo;
    private final PlacementRepositories.ResourceRepo resourceRepo;
    private final KnowledgeDocumentRepository knowledgeRepo;
    private final SkillRepositories.ChallengeRepo challengeRepo;
    private final PlatformSettingsRepository settingsRepo;
    private final UserRepository userRepo;
    private final UserProfileRepository profileRepo;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.bootstrap.seed-reference-data:true}")
    private boolean seedReferenceData;

    @Value("${app.bootstrap.admin-email:}")
    private String adminEmail;

    @Value("${app.bootstrap.admin-password:}")
    private String adminPassword;

    @Value("${app.bootstrap.admin-name:LearnSphere Admin}")
    private String adminName;

    @Override
    public void run(String... args) {
        try {
            if (settingsRepo.findByKey("default").isEmpty()) {
                settingsRepo.save(PlatformSettings.builder().key("default").build());
            }
            if (seedReferenceData) {
                seedJobRoles();
                seedPlatformKnowledge();
                seedPlacementResources();
                seedStarterChallenges();
            }
            seedOptionalAdmin();
        } catch (Exception e) {
            log.warn("DataSeeder skipped due to database connectivity: {}", e.getMessage());
        }
    }

    private void seedOptionalAdmin() {
        if (adminEmail == null || adminEmail.isBlank() || adminPassword == null || adminPassword.length() < 8) {
            return;
        }
        String normalized = adminEmail.trim().toLowerCase();
        if (userRepo.existsByEmail(normalized)) return;
        User admin = userRepo.save(User.builder()
                .fullName(adminName)
                .email(normalized)
                .passwordHash(passwordEncoder.encode(adminPassword))
                .role(Role.ADMIN)
                .status(UserStatus.ACTIVE)
                .department("Administration")
                .build());
        profileRepo.save(UserProfile.builder().userId(admin.getId()).build());
        log.info("Bootstrapped administrator account for {}", normalized);
    }

    private void seedJobRoles() {
        if (jobRoleRepo.count() > 0) return;
        jobRoleRepo.saveAll(List.of(
                PlacementDocuments.JobRoleProfile.builder()
                        .roleKey("fullstack-java-react")
                        .title("Full-Stack Developer (Java & React)")
                        .description("Builds end-to-end web applications using Spring Boot REST APIs, React.js, and databases.")
                        .requiredSkills(List.of("Java", "Spring Boot", "React", "JavaScript", "Rest Api", "Sql", "Mongodb", "Git", "Data Structures"))
                        .preferredSkills(List.of("Tailwind", "Aws", "Junit", "System Design", "Ci/Cd"))
                        .build(),
                PlacementDocuments.JobRoleProfile.builder()
                        .roleKey("backend-engineer")
                        .title("Backend Software Engineer")
                        .description("Designs scalable APIs, data models, security, and distributed backend systems.")
                        .requiredSkills(List.of("Java", "Spring Boot", "Data Structures", "Algorithms", "Dbms", "Sql", "Rest Api", "Git", "Oop"))
                        .preferredSkills(List.of("Mongodb", "Redis", "Kafka", "System Design", "Aws", "Linux"))
                        .build(),
                PlacementDocuments.JobRoleProfile.builder()
                        .roleKey("frontend-engineer")
                        .title("Frontend Developer (React)")
                        .description("Creates responsive, accessible, high-performance user interfaces.")
                        .requiredSkills(List.of("Javascript", "React", "Html", "Css", "Git", "Rest Api"))
                        .preferredSkills(List.of("Typescript", "Tailwind", "Node.js", "Problem Solving"))
                        .build(),
                PlacementDocuments.JobRoleProfile.builder()
                        .roleKey("data-analyst")
                        .title("Data Analyst / BI Engineer")
                        .description("Extracts insights from structured datasets using SQL, Python, and visualization tools.")
                        .requiredSkills(List.of("Python", "Sql", "Excel", "Statistics", "Data Analysis"))
                        .preferredSkills(List.of("Pandas", "Numpy", "Power Bi", "Tableau", "Machine Learning"))
                        .build(),
                PlacementDocuments.JobRoleProfile.builder()
                        .roleKey("ml-engineer")
                        .title("Machine Learning Engineer")
                        .description("Builds, evaluates, and deploys ML/AI models and data pipelines.")
                        .requiredSkills(List.of("Python", "Machine Learning", "Statistics", "Pandas", "Numpy", "Data Structures"))
                        .preferredSkills(List.of("Deep Learning", "Tensorflow", "Scikit-learn", "Nlp", "Aws", "Sql"))
                        .build()
        ));
    }

    private void seedPlatformKnowledge() {
        if (knowledgeRepo.countByScope("PLATFORM") > 0) return;
        knowledgeRepo.saveAll(List.of(
                KnowledgeDocument.builder()
                        .title("LearnSphere Platform Guide – Courses & Enrollment")
                        .scope("PLATFORM")
                        .content("Students can browse published courses under Courses, enroll with one click, view organized sections and lessons, watch linked videos, download PDF resources, and mark lessons complete to update their completion percentage.")
                        .tags(List.of("courses", "enrollment", "guide"))
                        .build(),
                KnowledgeDocument.builder()
                        .title("LearnSphere Platform Guide – Examinations & Accessibility")
                        .scope("PLATFORM")
                        .content("Timed examinations use a server-validated deadline and preserve an immutable question snapshot per attempt. Answers auto-save as you work and submit automatically when time expires. Accessible Exam Mode supports keyboard navigation, adjustable font size, high-contrast theme, and instructor-configured extra-time accommodations.")
                        .tags(List.of("exams", "accessibility", "guide"))
                        .build(),
                KnowledgeDocument.builder()
                        .title("LearnSphere Platform Guide – AI Notes Summarizer & RAG")
                        .scope("PLATFORM")
                        .content("Upload PDF or text study notes in the AI Notes Summarizer. The backend validates file type and size, extracts text asynchronously using Apache PDFBox, generates a concise summary, key points, definitions, and practice questions. Uploaded notes are scoped privately to your account so no other user can retrieve them.")
                        .tags(List.of("ai", "rag", "notes"))
                        .build(),
                KnowledgeDocument.builder()
                        .title("LearnSphere Platform Guide – Placement & Resume Skill-Gap Analyzer")
                        .scope("PLATFORM")
                        .content("In the Placement Center students can explore aptitude, reasoning, verbal, technical, and company prep resources, schedule mock interviews, and upload a resume PDF to compare extracted skills against curated job role profiles. Results are keyword-based guidance and do not verify actual mastery or guarantee placement.")
                        .tags(List.of("placement", "resume", "guide"))
                        .build(),
                KnowledgeDocument.builder()
                        .title("LearnSphere Platform Guide – Attendance & Forum")
                        .scope("PLATFORM")
                        .content("Instructors create time-limited attendance sessions with a 6-digit code. Enrolled students submit the code before expiry to mark attendance; duplicates are prevented by a unique MongoDB index. The Doubt Discussion Forum lets users post questions, answer, vote (one vote per user per answer), accept answers, and report inappropriate content.")
                        .tags(List.of("attendance", "forum", "guide"))
                        .build()
        ));
    }

    private void seedPlacementResources() {
        if (resourceRepo.count() > 0) return;
        resourceRepo.saveAll(List.of(
                PlacementDocuments.PlacementResource.builder()
                        .category("APTITUDE").title("Time, Speed & Distance Fundamentals")
                        .description("Core formulas, relative speed, trains, boats & streams shortcuts with worked examples.")
                        .difficulty("EASY").content("Remember: Speed = Distance / Time. Convert km/h to m/s by multiplying by 5/18. Relative speed adds when moving in opposite directions and subtracts in the same direction.").build(),
                PlacementDocuments.PlacementResource.builder()
                        .category("REASONING").title("Seating Arrangements & Syllogisms")
                        .description("Structured diagram approaches for linear, circular, and deductive reasoning sets.")
                        .difficulty("MEDIUM").content("Always anchor fixed clues first. For syllogisms, draw minimum-overlapping Venn diagrams to test definite conclusions quickly.").build(),
                PlacementDocuments.PlacementResource.builder()
                        .category("VERBAL").title("Reading Comprehension & Error Spotting")
                        .description("High-yield grammar rules, subject-verb agreement, and passage inference strategy.")
                        .difficulty("EASY").content("Skim the first and last sentence of each paragraph to locate the author's primary thesis before analyzing detail questions.").build(),
                PlacementDocuments.PlacementResource.builder()
                        .category("TECHNICAL").title("DBMS, OS & Computer Networks Quick Sheet")
                        .description("ACID properties, normalization, deadlock conditions, TCP vs UDP, and HTTP lifecycle.")
                        .difficulty("MEDIUM").content("Four Coffman conditions for deadlock: Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait. Break any one to prevent deadlock.").build(),
                PlacementDocuments.PlacementResource.builder()
                        .category("COMPANY").title("Service & Product Company Interview Blueprint")
                        .description("Typical round breakdown covering online assessment, DSA coding, core CS, projects, and HR.")
                        .difficulty("MEDIUM").company("General Prep")
                        .content("Prepare 2 deep project walkthroughs covering architecture decisions, trade-offs, security, and measurable outcomes.").build()
        ));
    }

    private void seedStarterChallenges() {
        if (challengeRepo.count() > 0) return;
        challengeRepo.saveAll(List.of(
                Challenge.builder()
                        .title("Two Sum")
                        .difficulty("EASY").topic("Arrays & Hashing")
                        .description("Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.")
                        .constraints("2 <= nums.length <= 10^4; exactly one valid answer exists.")
                        .starterCode("public int[] twoSum(int[] nums, int target) {\n    // Write your solution here\n    return new int[]{};\n}")
                        .examples(List.of(new Challenge.Example("[2,7,11,15], target = 9", "[0,1]", "nums[0] + nums[1] == 9.")))
                        .testCases(List.of(
                                new Challenge.TestCase("2 7 11 15\n9", "0 1", false),
                                new Challenge.TestCase("3 2 4\n6", "1 2", true)))
                        .build(),
                Challenge.builder()
                        .title("Valid Parentheses")
                        .difficulty("EASY").topic("Stacks")
                        .description("Given a string containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.")
                        .constraints("1 <= s.length <= 10^4")
                        .starterCode("public boolean isValid(String s) {\n    // Use a stack\n    return false;\n}")
                        .examples(List.of(new Challenge.Example("()[]{}", "true", "Each bracket closes in proper order.")))
                        .testCases(List.of(
                                new Challenge.TestCase("()[]{}", "true", false),
                                new Challenge.TestCase("(]", "false", false)))
                        .build(),
                Challenge.builder()
                        .title("Longest Substring Without Repeating Characters")
                        .difficulty("MEDIUM").topic("Sliding Window")
                        .description("Given a string s, find the length of the longest substring without duplicate characters.")
                        .constraints("0 <= s.length <= 5 * 10^4")
                        .starterCode("public int lengthOfLongestSubstring(String s) {\n    // Sliding window approach\n    return 0;\n}")
                        .examples(List.of(new Challenge.Example("abcabcbb", "3", "The answer is 'abc', length 3.")))
                        .testCases(List.of(
                                new Challenge.TestCase("abcabcbb", "3", false),
                                new Challenge.TestCase("bbbbb", "1", true)))
                        .build()
        ));
    }
}
