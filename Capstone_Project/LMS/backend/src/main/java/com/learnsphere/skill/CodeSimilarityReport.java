package com.learnsphere.skill;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "code_similarity_reports")
public class CodeSimilarityReport extends BaseDocument {
    @Indexed
    private String submissionId;
    @Indexed
    private String challengeId;
    private String comparedSubmissionId;
    private String studentId;
    private String comparedStudentId;
    private double similarityScore; // 0..100
    private String reviewLevel; // LOW, MODERATE, HIGH_REVIEW_SIGNAL
    @Builder.Default
    private String disclaimer = "Similarity scores are computational review signals for authorized instructors, NOT automatic proof of misconduct or plagiarism.";
    @Builder.Default
    private String reviewStatus = "PENDING_REVIEW"; // PENDING_REVIEW, REVIEWED_OK, ESCALATED
    private String reviewerNotes;
}
