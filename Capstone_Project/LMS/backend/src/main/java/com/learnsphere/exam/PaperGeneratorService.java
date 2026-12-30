package com.learnsphere.exam;

import com.learnsphere.common.ApiException;
import com.learnsphere.questionbank.Question;
import com.learnsphere.questionbank.QuestionRepository;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PaperGeneratorService {

    private final QuestionRepository questionRepository;

    public GeneratedPaper generate(String courseId, GeneratePaperRequest req) {
        List<Question> pool = questionRepository.findByCourseId(courseId);

        if (req.getTopics() != null && !req.getTopics().isEmpty()) {
            Set<String> topicSet = req.getTopics().stream()
                    .map(t -> t.trim().toLowerCase())
                    .collect(Collectors.toSet());
            pool = pool.stream()
                    .filter(q -> q.getTopic() != null && topicSet.contains(q.getTopic().trim().toLowerCase()))
                    .toList();
        }
        if (req.getQuestionTypes() != null && !req.getQuestionTypes().isEmpty()) {
            Set<Question.QuestionType> types = new HashSet<>(req.getQuestionTypes());
            pool = pool.stream().filter(q -> types.contains(q.getType())).toList();
        }

        int targetCount = req.getQuestionCount();
        if (targetCount <= 0) {
            throw ApiException.badRequest("INVALID_COUNT", "Question count must be greater than zero.");
        }
        if (pool.size() < targetCount) {
            throw ApiException.badRequest("INSUFFICIENT_QUESTIONS",
                    "Only " + pool.size() + " eligible question(s) found in the question bank, but " + targetCount + " were requested.");
        }

        int easyTarget = req.getEasyCount();
        int medTarget = req.getMediumCount();
        int hardTarget = req.getHardCount();

        if (easyTarget + medTarget + hardTarget == 0) {
            // Default balanced distribution: 40% easy, 40% medium, 20% hard
            easyTarget = (int) Math.round(targetCount * 0.4);
            medTarget = (int) Math.round(targetCount * 0.4);
            hardTarget = targetCount - easyTarget - medTarget;
        } else if (easyTarget + medTarget + hardTarget != targetCount) {
            throw ApiException.badRequest("INVALID_DISTRIBUTION",
                    "Sum of easy, medium, and hard counts must equal total question count (" + targetCount + ").");
        }

        Map<Question.Difficulty, List<Question>> byDiff = new EnumMap<>(Question.Difficulty.class);
        for (Question.Difficulty d : Question.Difficulty.values()) {
            List<Question> list = new ArrayList<>(pool.stream().filter(q -> q.getDifficulty() == d).toList());
            Collections.shuffle(list);
            byDiff.put(d, list);
        }

        if (byDiff.get(Question.Difficulty.EASY).size() < easyTarget
                || byDiff.get(Question.Difficulty.MEDIUM).size() < medTarget
                || byDiff.get(Question.Difficulty.HARD).size() < hardTarget) {
            throw ApiException.badRequest("INSUFFICIENT_DIFFICULTY_DISTRIBUTION",
                    String.format("Not enough questions for requested difficulty distribution. Available: EASY=%d, MEDIUM=%d, HARD=%d. Requested: EASY=%d, MEDIUM=%d, HARD=%d.",
                            byDiff.get(Question.Difficulty.EASY).size(),
                            byDiff.get(Question.Difficulty.MEDIUM).size(),
                            byDiff.get(Question.Difficulty.HARD).size(),
                            easyTarget, medTarget, hardTarget));
        }

        List<Question> selected = new ArrayList<>();
        selected.addAll(byDiff.get(Question.Difficulty.EASY).subList(0, easyTarget));
        selected.addAll(byDiff.get(Question.Difficulty.MEDIUM).subList(0, medTarget));
        selected.addAll(byDiff.get(Question.Difficulty.HARD).subList(0, hardTarget));

        double calculatedTotalMarks = selected.stream().mapToDouble(Question::getMarks).sum();
        if (req.getTotalMarks() != null && req.getTotalMarks() > 0 && Math.abs(calculatedTotalMarks - req.getTotalMarks()) > 0.01) {
            // Normalize marks proportionally only if user specified target total marks
            double factor = req.getTotalMarks() / calculatedTotalMarks;
            calculatedTotalMarks = req.getTotalMarks();
            List<Exam.QuestionSnapshot> snapshots = new ArrayList<>();
            for (Question q : selected) {
                double scaledMarks = Math.round(q.getMarks() * factor * 100.0) / 100.0;
                snapshots.add(toSnapshot(q, scaledMarks));
            }
            return buildResult(selected, snapshots, calculatedTotalMarks);
        }

        List<Exam.QuestionSnapshot> snapshots = selected.stream()
                .map(q -> toSnapshot(q, q.getMarks()))
                .toList();
        return buildResult(selected, snapshots, calculatedTotalMarks);
    }

    private GeneratedPaper buildResult(List<Question> selected, List<Exam.QuestionSnapshot> snapshots, double totalMarks) {
        Map<String, Long> diffBreakdown = snapshots.stream()
                .collect(Collectors.groupingBy(Exam.QuestionSnapshot::getDifficulty, Collectors.counting()));
        Map<String, Long> topicBreakdown = snapshots.stream()
                .collect(Collectors.groupingBy(Exam.QuestionSnapshot::getTopic, Collectors.counting()));
        Map<String, Long> typeBreakdown = snapshots.stream()
                .collect(Collectors.groupingBy(Exam.QuestionSnapshot::getType, Collectors.counting()));
        return new GeneratedPaper(
                selected.stream().map(Question::getId).toList(),
                snapshots,
                Math.round(totalMarks * 100.0) / 100.0,
                diffBreakdown,
                topicBreakdown,
                typeBreakdown
        );
    }

    public static Exam.QuestionSnapshot toSnapshot(Question q, double marks) {
        return Exam.QuestionSnapshot.builder()
                .questionId(q.getId())
                .topic(q.getTopic())
                .type(q.getType().name())
                .difficulty(q.getDifficulty().name())
                .text(q.getText())
                .options(q.getOptions())
                .correctAnswers(q.getCorrectAnswers())
                .marks(marks)
                .explanation(q.getExplanation())
                .starterCode(q.getStarterCode())
                .language(q.getLanguage())
                .build();
    }

    public static Exam.QuestionSnapshot stripAnswers(Exam.QuestionSnapshot s) {
        return Exam.QuestionSnapshot.builder()
                .questionId(s.getQuestionId())
                .topic(s.getTopic())
                .type(s.getType())
                .difficulty(s.getDifficulty())
                .text(s.getText())
                .options(s.getOptions())
                .marks(s.getMarks())
                .starterCode(s.getStarterCode())
                .language(s.getLanguage())
                .build();
    }

    @Data
    public static class GeneratePaperRequest {
        private List<String> topics;
        private List<Question.QuestionType> questionTypes;
        private int questionCount = 10;
        private int easyCount;
        private int mediumCount;
        private int hardCount;
        private Double totalMarks;
        private int durationMinutes;
    }

    public record GeneratedPaper(
            List<String> questionIds,
            List<Exam.QuestionSnapshot> snapshots,
            double totalMarks,
            Map<String, Long> difficultyBreakdown,
            Map<String, Long> topicBreakdown,
            Map<String, Long> typeBreakdown
    ) {}
}
