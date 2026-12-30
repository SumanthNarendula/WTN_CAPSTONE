package com.learnsphere.skill;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.HashMap;
import java.util.Map;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Document(collection = "skill_profiles")
public class SkillProfile extends BaseDocument {
    @Indexed(unique = true)
    private String userId;
    @Builder.Default
    private Map<String, Double> skillRatings = new HashMap<>(); // skill -> 0..100
    @Builder.Default
    private int problemsSolved = 0;
    @Builder.Default
    private int totalSubmissions = 0;
}
