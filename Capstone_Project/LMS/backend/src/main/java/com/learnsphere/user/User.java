package com.learnsphere.user;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "users")
public class User extends BaseDocument {
    private String fullName;
    @Indexed(unique = true)
    private String email;
    private String passwordHash;
    @Builder.Default
    private Role role = Role.STUDENT;
    @Builder.Default
    private UserStatus status = UserStatus.ACTIVE;
    private String department;
    private String avatarUrl;
}
