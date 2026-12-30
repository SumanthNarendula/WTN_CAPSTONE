package com.learnsphere.placement;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface PlacementRepositories {
    interface ResourceRepo extends MongoRepository<PlacementDocuments.PlacementResource, String> {
        List<PlacementDocuments.PlacementResource> findByCategoryIgnoreCase(String category);
    }
    interface MockInterviewRepo extends MongoRepository<PlacementDocuments.MockInterview, String> {
        List<PlacementDocuments.MockInterview> findByStudentIdOrderByCreatedAtDesc(String studentId);
    }
    interface ResumeRepo extends MongoRepository<PlacementDocuments.Resume, String> {
        List<PlacementDocuments.Resume> findByOwnerIdOrderByCreatedAtDesc(String ownerId);
        Optional<PlacementDocuments.Resume> findByIdAndOwnerId(String id, String ownerId);
    }
    interface JobRoleRepo extends MongoRepository<PlacementDocuments.JobRoleProfile, String> {
        Optional<PlacementDocuments.JobRoleProfile> findByRoleKey(String roleKey);
    }
    interface SkillGapReportRepo extends MongoRepository<PlacementDocuments.SkillGapReport, String> {
        List<PlacementDocuments.SkillGapReport> findByStudentIdOrderByCreatedAtDesc(String studentId);
        Optional<PlacementDocuments.SkillGapReport> findByIdAndStudentId(String id, String studentId);
    }
    interface AssessmentRepo extends MongoRepository<PlacementDocuments.PlacementAssessment, String> {
        List<PlacementDocuments.PlacementAssessment> findByStudentIdOrderByCreatedAtDesc(String studentId);
    }
}
