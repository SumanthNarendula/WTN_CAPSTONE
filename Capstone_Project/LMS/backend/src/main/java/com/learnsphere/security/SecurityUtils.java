package com.learnsphere.security;

import com.learnsphere.common.ApiException;
import com.learnsphere.user.Role;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {
    private SecurityUtils() {}

    public static CustomUserDetails currentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof CustomUserDetails details)) {
            throw ApiException.unauthorized("Authentication required.");
        }
        return details;
    }

    public static String currentUserId() {
        return currentUser().getId();
    }

    public static Role currentRole() {
        return currentUser().getRole();
    }

    public static boolean isAdmin() {
        return currentRole() == Role.ADMIN;
    }

    public static boolean isInstructorOrAdmin() {
        Role r = currentRole();
        return r == Role.INSTRUCTOR || r == Role.ADMIN;
    }
}
