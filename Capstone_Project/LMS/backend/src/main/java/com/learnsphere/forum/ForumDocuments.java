package com.learnsphere.forum;

import com.learnsphere.common.BaseDocument;
import lombok.*;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.ArrayList;
import java.util.List;

public class ForumDocuments {

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    @EqualsAndHashCode(callSuper = true)
    @Document(collection = "forum_questions")
    public static class ForumQuestion extends BaseDocument {
        private String title;
        private String body;
        @Indexed
        private String courseId;
        @Indexed
        private String authorId;
        private String authorName;
        private String authorRole;
        @Builder.Default
        private List<String> tags = new ArrayList<>();
        private String acceptedAnswerId;
        @Builder.Default
        private int answerCount = 0;
        @Builder.Default
        private boolean hidden = false;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    @EqualsAndHashCode(callSuper = true)
    @Document(collection = "forum_answers")
    public static class ForumAnswer extends BaseDocument {
        @Indexed
        private String questionId;
        private String body;
        @Indexed
        private String authorId;
        private String authorName;
        private String authorRole;
        @Builder.Default
        private int voteScore = 0;
        @Builder.Default
        private boolean accepted = false;
        @Builder.Default
        private boolean hidden = false;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    @EqualsAndHashCode(callSuper = true)
    @Document(collection = "forum_votes")
    @CompoundIndex(name = "uniq_answer_user_vote", def = "{'answerId': 1, 'userId': 1}", unique = true)
    public static class ForumVote extends BaseDocument {
        @Indexed
        private String answerId;
        @Indexed
        private String userId;
        private int value; // +1 or -1
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    @EqualsAndHashCode(callSuper = true)
    @Document(collection = "forum_reports")
    public static class ForumReport extends BaseDocument {
        private String targetType; // QUESTION, ANSWER
        private String targetId;
        private String reason;
        @Indexed
        private String reporterId;
        @Builder.Default
        private String status = "OPEN"; // OPEN, RESOLVED_HIDDEN, DISMISSED
        private String moderatorNotes;
    }
}
