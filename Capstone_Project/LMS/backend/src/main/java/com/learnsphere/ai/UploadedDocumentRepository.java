package com.learnsphere.ai;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface UploadedDocumentRepository extends MongoRepository<UploadedDocument, String> {
    List<UploadedDocument> findByOwnerIdOrderByCreatedAtDesc(String ownerId);
    Optional<UploadedDocument> findByIdAndOwnerId(String id, String ownerId);
}
