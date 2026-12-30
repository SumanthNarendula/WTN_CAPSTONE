package com.learnsphere.skill;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface SkillRepositories {
    interface ChallengeRepo extends MongoRepository<Challenge, String> {
        List<Challenge> findByDifficultyIgnoreCase(String difficulty);
    }
    interface SubmissionRepo extends MongoRepository<ChallengeSubmission, String> {
        List<ChallengeSubmission> findByStudentIdOrderByCreatedAtDesc(String studentId);
        List<ChallengeSubmission> findByChallengeIdOrderByCreatedAtDesc(String challengeId);
        List<ChallengeSubmission> findByChallengeIdAndStudentIdNot(String challengeId, String studentId);
    }
    interface SimilarityRepo extends MongoRepository<CodeSimilarityReport, String> {
        List<CodeSimilarityReport> findBySubmissionId(String submissionId);
        List<CodeSimilarityReport> findByChallengeIdOrderBySimilarityScoreDesc(String challengeId);
    }
    interface SkillProfileRepo extends MongoRepository<SkillProfile, String> {
        Optional<SkillProfile> findByUserId(String userId);
    }
    interface StudentProjectRepo extends MongoRepository<StudentProject, String> {
        List<StudentProject> findByUserIdOrderByCreatedAtDesc(String userId);
    }
}
