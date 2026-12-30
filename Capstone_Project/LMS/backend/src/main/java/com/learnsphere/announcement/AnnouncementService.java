package com.learnsphere.announcement;

import com.learnsphere.common.ApiException;
import com.learnsphere.common.PageResponse;
import com.learnsphere.course.CourseRepository;
import com.learnsphere.security.SecurityUtils;
import com.learnsphere.user.Role;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AnnouncementService {

    private final AnnouncementRepository repository;
    private final CourseRepository courseRepository;

    public PageResponse<AnnouncementResponse> list(String q, Audience audience, String courseId,
                                                   Boolean published, int page, int size) {
        Pageable pageable = PageRequest.of(page, Math.min(size, 100));
        Page<Announcement> result;
        if (q != null && !q.isBlank()) {
            result = repository.findByTitleContainingIgnoreCaseOrMessageContainingIgnoreCase(
                    q.trim(), q.trim(), pageable);
        } else if (audience != null && published != null) {
            result = published
                    ? repository.findByAudienceAndPublishedTrue(audience, pageable)
                    : repository.findByAudienceAndPublishedFalse(audience, pageable);
        } else if (audience != null) {
            result = repository.findByAudience(audience, pageable);
        } else if (published != null) {
            result = published ? repository.findByPublishedTrue(pageable) : repository.findByPublishedFalse(pageable);
        } else if (courseId != null) {
            result = repository.findByCourseId(courseId, pageable);
        } else {
            result = repository.findAll(pageable);
        }
        return PageResponse.from(result.map(this::toResponse));
    }

    public AnnouncementResponse create(AnnouncementRequest request) {
        requireText(request.getTitle(), "Title is required.");
        requireText(request.getMessage(), "Message is required.");
        Audience audience = request.getAudience() == null ? Audience.ALL : request.getAudience();
        String courseTitle = null;
        if (request.getCourseId() != null && !request.getCourseId().isBlank()) {
            courseTitle = courseRepository.findById(request.getCourseId())
                    .orElseThrow(() -> ApiException.badRequest("Course not found."))
                    .getTitle();
        }
        var user = SecurityUtils.currentUser();
        boolean published = request.getPublished() != null && request.getPublished();
        Announcement announcement = Announcement.builder()
                .title(request.getTitle().trim())
                .message(request.getMessage().trim())
                .audience(audience)
                .courseId(request.getCourseId())
                .courseTitle(courseTitle)
                .published(published)
                .publishedAt(published ? Instant.now() : null)
                .authorId(user.getId())
                .authorName(user.getFullName())
                .build();
        return toResponse(repository.save(announcement));
    }

    public AnnouncementResponse update(String id, AnnouncementRequest request) {
        Announcement announcement = repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Announcement not found."));
        requireText(request.getTitle(), "Title is required.");
        requireText(request.getMessage(), "Message is required.");
        announcement.setTitle(request.getTitle().trim());
        announcement.setMessage(request.getMessage().trim());
        announcement.setAudience(request.getAudience() == null ? announcement.getAudience() : request.getAudience());
        if (request.getCourseId() != null) {
            if (request.getCourseId().isBlank()) {
                announcement.setCourseId(null);
                announcement.setCourseTitle(null);
            } else {
                announcement.setCourseId(request.getCourseId());
                announcement.setCourseTitle(courseRepository.findById(request.getCourseId())
                        .orElseThrow(() -> ApiException.badRequest("Course not found."))
                        .getTitle());
            }
        }
        if (request.getPublished() != null) {
            announcement.setPublished(request.getPublished());
            if (request.getPublished()) {
                announcement.setPublishedAt(Instant.now());
            }
        }
        return toResponse(repository.save(announcement));
    }

    public AnnouncementResponse publish(String id, boolean published) {
        Announcement announcement = repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Announcement not found."));
        announcement.setPublished(published);
        announcement.setPublishedAt(published ? Instant.now() : null);
        return toResponse(repository.save(announcement));
    }

    public void delete(String id) {
        if (!repository.existsById(id)) {
            throw ApiException.notFound("Announcement not found.");
        }
        repository.deleteById(id);
    }

    public List<AnnouncementResponse> feed(Role role) {
        Audience wanted = role == Role.STUDENT ? Audience.STUDENT
                : role == Role.INSTRUCTOR ? Audience.INSTRUCTOR : Audience.ALL;
        Page<Announcement> page = repository.findByPublishedTrue(PageRequest.of(0, 50));
        return page.getContent().stream()
                .filter(a -> a.getAudience() == Audience.ALL || a.getAudience() == wanted)
                .map(this::toResponse)
                .toList();
    }

    public AnnouncementResponse visible(String id, Role role) {
        Announcement announcement = repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Announcement not found."));
        if (!announcement.isPublished()) {
            throw ApiException.notFound("Announcement not found.");
        }
        Audience wanted = role == Role.STUDENT ? Audience.STUDENT
                : role == Role.INSTRUCTOR ? Audience.INSTRUCTOR : Audience.ALL;
        if (announcement.getAudience() != Audience.ALL && announcement.getAudience() != wanted) {
            throw ApiException.notFound("Announcement not found.");
        }
        return toResponse(announcement);
    }

    private void requireText(String value, String message) {
        if (value == null || value.isBlank()) throw ApiException.badRequest(message);
    }

    public AnnouncementResponse toResponse(Announcement announcement) {
        return AnnouncementResponse.builder()
                .id(announcement.getId())
                .title(announcement.getTitle())
                .message(announcement.getMessage())
                .audience(announcement.getAudience())
                .courseId(announcement.getCourseId())
                .courseTitle(announcement.getCourseTitle())
                .published(announcement.isPublished())
                .publishedAt(announcement.getPublishedAt())
                .authorId(announcement.getAuthorId())
                .authorName(announcement.getAuthorName())
                .createdAt(announcement.getCreatedAt())
                .updatedAt(announcement.getUpdatedAt())
                .build();
    }
}
