package com.learnsphere.placement;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

public class PlacementDocuments {

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    @EqualsAndHashCode(callSuper = true)
    @Document(collection = "placement_resources")
    public static class PlacementResource extends BaseDocument {
        @Indexed
        private String category; // APTITUDE, REASONING, VERBAL, TECHNICAL, CODING, COMPANY
        private String title;
        private String description;
        private String company;
        private String difficulty;
        private String contentUrl;
        private String content;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    @EqualsAndHashCode(callSuper = true)
    @Document(collection = "mock_interviews")
    public static class MockInterview extends BaseDocument {
        @Indexed
        private String studentId;
        private String targetRole;
        private String interviewType; // TECHNICAL, HR, SYSTEM_DESIGN, APTITUDE
        private Instant scheduledAt;
        @Builder.Default
        private String status = "SCHEDULED"; // SCHEDULED, COMPLETED, CANCELLED
        private String notes;
        private String feedback;
        private Integer score;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    @EqualsAndHashCode(callSuper = true)
    @Document(collection = "resumes")
    public static class Resume extends BaseDocument {
        @Indexed
        private String ownerId;
        private String originalFilename;
        private String contentType;
        private long fileSizeBytes;
        private String storageKey;
        private String extractedText;
        @Builder.Default
        private List<String> extractedSkills = new ArrayList<>();
        @Builder.Default
        private List<String> educationKeywords = new ArrayList<>();
        @Builder.Default
        private List<String> projectKeywords = new ArrayList<>();
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    @EqualsAndHashCode(callSuper = true)
    @Document(collection = "job_role_profiles")
    public static class JobRoleProfile extends BaseDocument {
        @Indexed(unique = true)
        private String roleKey;
        private String title;
        private String description;
        @Builder.Default
        private List<String> requiredSkills = new ArrayList<>();
        @Builder.Default
        private List<String> preferredSkills = new ArrayList<>();
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    @EqualsAndHashCode(callSuper = true)
    @Document(collection = "skill_gap_reports")
    public static class SkillGapReport extends BaseDocument {
        @Indexed
        private String studentId;
        private String resumeId;
        private String jobRoleKey;
        private String jobRoleTitle;
        private double matchPercentage;
        @Builder.Default
        private List<String> matchedSkills = new ArrayList<>();
        @Builder.Default
        private List<String> missingSkills = new ArrayList<>();
        @Builder.Default
        private List<String> preferredMissing = new ArrayList<>();
        @Builder.Default
        private List<String> recommendedCourses = new ArrayList<>();
        @Builder.Default
        private List<String> recommendedChallenges = new ArrayList<>();
        @Builder.Default
        private String disclaimer = "Resume analysis compares extracted text keywords with curated role profiles. It does NOT verify actual skill mastery or guarantee placement.";
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    @EqualsAndHashCode(callSuper = true)
    @Document(collection = "placement_assessments")
    public static class PlacementAssessment extends BaseDocument {
        @Indexed
        private String studentId;
        private String category; // APTITUDE, REASONING, VERBAL, TECHNICAL
        private String title;
        private double score;
        private double maxScore;
        private double percentage;
    }
}
