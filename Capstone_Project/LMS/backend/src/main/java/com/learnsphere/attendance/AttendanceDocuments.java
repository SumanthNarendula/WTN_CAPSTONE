package com.learnsphere.attendance;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;
import java.util.List;

public class AttendanceDocuments {

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    @EqualsAndHashCode(callSuper = true)
    @Document(collection = "class_sessions")
    public static class ClassSession extends BaseDocument {
        @Indexed
        private String courseId;
        private String courseTitle;
        private String title;
        @Indexed
        private String instructorId;
        private String sessionCode;
        private Instant startsAt;
        private Instant expiresAt;
        @Builder.Default
        private boolean active = true;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    @EqualsAndHashCode(callSuper = true)
    @Document(collection = "attendance_records")
    @CompoundIndex(name = "uniq_session_student", def = "{'sessionId': 1, 'studentId': 1}", unique = true)
    public static class AttendanceRecord extends BaseDocument {
        @Indexed
        private String sessionId;
        @Indexed
        private String courseId;
        @Indexed
        private String studentId;
        private String studentName;
        @Builder.Default
        private String status = "PRESENT"; // PRESENT, ABSENT, LATE, EXCUSED
        private String method; // CODE, INSTRUCTOR_MANUAL
        private Instant markedAt;
        private String correctionNote;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class RosterStudent {
        private String id;
        private String name;
        private String email;
        private String status;
        private String method;
        private Instant markedAt;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class RosterTotals {
        private long total;
        private long present;
        private long absent;
        private double percentage;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class SessionRoster {
        private String id;
        private String courseId;
        private String courseTitle;
        private String title;
        private Instant startsAt;
        private Instant expiresAt;
        private boolean active;
        private List<RosterStudent> students;
        private RosterTotals totals;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    @EqualsAndHashCode(callSuper = true)
    @Document(collection = "participation_records")
    public static class ParticipationRecord extends BaseDocument {
        @Indexed
        private String courseId;
        @Indexed
        private String studentId;
        private String activityType; // FORUM_CONTRIBUTION, CLASS_TASK, DISCUSSION
        private String description;
        @Builder.Default
        private int points = 1;
    }
}
