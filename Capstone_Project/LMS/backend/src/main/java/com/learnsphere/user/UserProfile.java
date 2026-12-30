package com.learnsphere.user;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.ArrayList;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "user_profiles")
public class UserProfile extends BaseDocument {
    @Indexed(unique = true)
    private String userId;
    private String bio;
    private String phone;
    private String institution;
    private String graduationYear;
    private String targetRole;
    private String githubUrl;
    private String linkedinUrl;
    @Builder.Default
    private List<String> skills = new ArrayList<>();
    @Builder.Default
    private boolean highContrastMode = false;
    @Builder.Default
    private int fontScalePercent = 100;
}
