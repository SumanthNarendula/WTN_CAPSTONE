package com.learnsphere.ai;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface AiRecommendationRepository extends MongoRepository<AiRecommendation, String> {
    List<AiRecommendation> findByUserIdAndDismissedFalseOrderByCreatedAtDesc(String userId);
}
