package com.learnsphere.announcement;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface AnnouncementRepository extends MongoRepository<Announcement, String> {
    Page<Announcement> findByTitleContainingIgnoreCaseOrMessageContainingIgnoreCase(
            String title, String message, Pageable pageable);

    Page<Announcement> findByAudienceAndPublishedTrue(Audience audience, Pageable pageable);

    Page<Announcement> findByAudienceAndPublishedFalse(Audience audience, Pageable pageable);

    Page<Announcement> findByAudience(Audience audience, Pageable pageable);

    Page<Announcement> findByPublishedTrue(Pageable pageable);

    Page<Announcement> findByPublishedFalse(Pageable pageable);

    Page<Announcement> findByCourseId(String courseId, Pageable pageable);
}
