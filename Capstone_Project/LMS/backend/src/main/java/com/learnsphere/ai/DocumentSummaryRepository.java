package com.learnsphere.ai;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface DocumentSummaryRepository extends MongoRepository<DocumentSummary, String> {
    Optional<DocumentSummary> findByDocumentId(String documentId);
    List<DocumentSummary> findByOwnerIdOrderByCreatedAtDesc(String ownerId);
}
