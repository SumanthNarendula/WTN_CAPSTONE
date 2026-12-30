package com.learnsphere.user;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "platform_settings")
public class PlatformSettings extends BaseDocument {
    @Indexed(unique = true)
    @Builder.Default
    private String key = "default";
    @Builder.Default
    private String platformName = "LearnSphere";
    @Builder.Default
    private boolean allowPublicRegistration = true;
    @Builder.Default
    private boolean allowInstructorSelfSignup = false;
    @Builder.Default
    private int defaultAttendanceWindowMinutes = 15;
    @Builder.Default
    private int maxUploadSizeMb = 15;
    @Builder.Default
    private boolean aiFeaturesEnabled = true;
    @Builder.Default
    private String supportEmail = "support@learnsphere.local";
    @Builder.Default
    private String announcementBanner = "";
}
