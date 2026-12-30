package com.learnsphere.announcement;

import com.learnsphere.common.ApiResponse;
import com.learnsphere.common.PageResponse;
import com.learnsphere.user.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/announcements")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AnnouncementController {

    private final AnnouncementService announcementService;
    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<AnnouncementResponse>>> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Audience audience,
            @RequestParam(required = false) String courseId,
            @RequestParam(required = false) Boolean published,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                announcementService.list(q, audience, courseId, published, page, size)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<AnnouncementResponse>> create(
            @RequestBody AnnouncementRequest request) {
        AnnouncementResponse response = announcementService.create(request);
        notificationService.logAction("ANNOUNCEMENT_CREATED", "ANNOUNCEMENT", response.getId(),
                "Published announcement " + response.getTitle(),
                Map.of("audience", response.getAudience().name(), "published", response.isPublished()));
        return ResponseEntity.ok(ApiResponse.ok("Announcement created", response));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AnnouncementResponse>> update(@PathVariable String id,
                                                                    @RequestBody AnnouncementRequest request) {
        AnnouncementResponse response = announcementService.update(id, request);
        notificationService.logAction("ANNOUNCEMENT_UPDATED", "ANNOUNCEMENT", id,
                "Updated announcement " + response.getTitle(),
                Map.of("audience", response.getAudience().name()));
        return ResponseEntity.ok(ApiResponse.ok("Announcement updated", response));
    }

    @PatchMapping("/{id}/publish")
    public ResponseEntity<ApiResponse<AnnouncementResponse>> publish(@PathVariable String id,
                                                                    @RequestBody PublishRequest request) {
        AnnouncementResponse response = announcementService.publish(id, request.isPublished());
        notificationService.logAction("ANNOUNCEMENT_PUBLISHED", "ANNOUNCEMENT", id,
                "Announcement " + response.getTitle() + " set to " + response.isPublished(),
                Map.of("published", response.isPublished()));
        return ResponseEntity.ok(ApiResponse.ok("Announcement updated", response));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String id) {
        announcementService.delete(id);
        notificationService.logAction("ANNOUNCEMENT_DELETED", "ANNOUNCEMENT", id,
                "Deleted announcement", Map.of());
        return ResponseEntity.ok(ApiResponse.ok("Announcement deleted", (Void) null));
    }
}
