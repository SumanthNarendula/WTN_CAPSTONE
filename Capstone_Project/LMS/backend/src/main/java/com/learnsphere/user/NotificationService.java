package com.learnsphere.user;

import com.learnsphere.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class NotificationService {
    private final NotificationRepository notificationRepository;
    private final AuditLogRepository auditLogRepository;

    public void notifyUser(String userId, String title, String message, String type, String link) {
        if (userId == null || userId.isBlank()) return;
        notificationRepository.save(Notification.builder()
                .userId(userId)
                .title(title)
                .message(message)
                .type(type)
                .link(link)
                .read(false)
                .build());
    }

    public void logAction(String action, String targetType, String targetId, String summary, Map<String, Object> metadata) {
        var user = SecurityUtils.currentUser();
        auditLogRepository.save(AuditLog.builder()
                .actorId(user.getId())
                .actorEmail(user.getEmail())
                .actorRole(user.getRole().name())
                .action(action)
                .targetType(targetType)
                .targetId(targetId)
                .summary(summary)
                .metadata(metadata)
                .build());
    }
}
