package com.learnsphere.ai;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface KnowledgeDocumentRepository extends MongoRepository<KnowledgeDocument, String> {
    List<KnowledgeDocument> findByScope(String scope);
    List<KnowledgeDocument> findByScopeAndCourseIdIn(String scope, List<String> courseIds);
    List<KnowledgeDocument> findByScopeAndOwnerId(String scope, String ownerId);
    long countByScope(String scope);
}
