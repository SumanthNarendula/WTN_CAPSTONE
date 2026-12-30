package com.learnsphere.forum;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface ForumRepositories {
    interface QuestionRepo extends MongoRepository<ForumDocuments.ForumQuestion, String> {
        Page<ForumDocuments.ForumQuestion> findByHiddenFalseOrderByCreatedAtDesc(Pageable pageable);
        Page<ForumDocuments.ForumQuestion> findByHiddenFalseAndTitleContainingIgnoreCaseOrderByCreatedAtDesc(String q, Pageable pageable);
        Page<ForumDocuments.ForumQuestion> findByHiddenFalseAndCourseIdOrderByCreatedAtDesc(String courseId, Pageable pageable);
    }
    interface AnswerRepo extends MongoRepository<ForumDocuments.ForumAnswer, String> {
        List<ForumDocuments.ForumAnswer> findByQuestionIdAndHiddenFalseOrderByAcceptedDescVoteScoreDesc(String questionId);
        long countByQuestionIdAndHiddenFalse(String questionId);
    }
    interface VoteRepo extends MongoRepository<ForumDocuments.ForumVote, String> {
        Optional<ForumDocuments.ForumVote> findByAnswerIdAndUserId(String answerId, String userId);
        List<ForumDocuments.ForumVote> findByAnswerId(String answerId);
    }
    interface ReportRepo extends MongoRepository<ForumDocuments.ForumReport, String> {
        List<ForumDocuments.ForumReport> findByStatusOrderByCreatedAtDesc(String status);
        List<ForumDocuments.ForumReport> findAllByOrderByCreatedAtDesc();
    }
}
