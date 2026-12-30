package com.learnsphere.announcement;

import com.learnsphere.common.ApiResponse;
import com.learnsphere.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/announcements")
@PreAuthorize("isAuthenticated()")
@RequiredArgsConstructor
public class AnnouncementFeedController {

    private final AnnouncementService announcementService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<AnnouncementResponse>>> feed() {
        return ResponseEntity.ok(ApiResponse.ok(
                announcementService.feed(SecurityUtils.currentRole())));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AnnouncementResponse>> get(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(
                announcementService.visible(id, SecurityUtils.currentRole())));
    }
}
