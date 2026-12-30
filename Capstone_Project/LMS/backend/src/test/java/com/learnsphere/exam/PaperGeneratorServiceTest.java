package com.learnsphere.exam;

import com.learnsphere.common.ApiException;
import com.learnsphere.questionbank.Question;
import com.learnsphere.questionbank.QuestionRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.never;

@ExtendWith(MockitoExtension.class)
class PaperGeneratorServiceTest {

    @Mock QuestionRepository questionRepository;
    @InjectMocks PaperGeneratorService service;

    private Question q(String id, Question.Difficulty d, String topic, double marks) {
        return Question.builder()
                .topic(topic).type(Question.QuestionType.MCQ).difficulty(d)
                .text("Question " + id).options(List.of("A", "B")).correctAnswers(List.of("A"))
                .marks(marks).build();
    }

    @Test
    void generatesBalancedPaperAndStripsAnswersCorrectly() {
        Question q1 = q("1", Question.Difficulty.EASY, "Arrays", 2); q1.setId("1");
        Question q2 = q("2", Question.Difficulty.MEDIUM, "Trees", 3); q2.setId("2");
        Question q3 = q("3", Question.Difficulty.HARD, "Graphs", 5); q3.setId("3");
        when(questionRepository.findByCourseId("c1")).thenReturn(List.of(q1, q2, q3));

        var req = new PaperGeneratorService.GeneratePaperRequest();
        req.setQuestionCount(3);
        req.setEasyCount(1); req.setMediumCount(1); req.setHardCount(1);

        var paper = service.generate("c1", req);
        assertEquals(3, paper.questionIds().size());
        assertEquals(10.0, paper.totalMarks());

        var stripped = PaperGeneratorService.stripAnswers(paper.snapshots().get(0));
        assertNull(stripped.getCorrectAnswers());
        assertNull(stripped.getExplanation());
    }

    @Test
    void generatesOnlyFromRequestedCourseWithRequestedTopicsAndDistribution() {
        List<Question> bank = new ArrayList<>();
        for (int i = 0; i < 15; i++) {
            boolean arrays = i < 6;
            Question.Difficulty difficulty = i % 5 < 2 ? Question.Difficulty.EASY
                    : i % 5 < 4 ? Question.Difficulty.MEDIUM : Question.Difficulty.HARD;
            Question q = q("q" + i, difficulty, arrays ? "Arrays" : "Graphs", 2);
            q.setId("q" + i);
            bank.add(q);
        }
        when(questionRepository.findByCourseId("c1")).thenReturn(bank);

        var req = new PaperGeneratorService.GeneratePaperRequest();
        req.setQuestionCount(5);
        req.setEasyCount(2);
        req.setMediumCount(2);
        req.setHardCount(1);
        req.setTotalMarks(20.0);
        req.setTopics(List.of("Arrays"));

        var paper = service.generate("c1", req);

        assertEquals(5, paper.snapshots().size());
        assertEquals(20.0, paper.totalMarks());
        assertEquals(2, paper.difficultyBreakdown().get("EASY"));
        assertEquals(2, paper.difficultyBreakdown().get("MEDIUM"));
        assertEquals(1, paper.difficultyBreakdown().get("HARD"));
        assertTrue(paper.snapshots().stream().allMatch(s -> "Arrays".equals(s.getTopic())));
        List<String> bankIds = bank.stream().map(Question::getId).toList();
        assertTrue(paper.questionIds().stream().allMatch(bankIds::contains));
        verify(questionRepository).findByCourseId("c1");
        verify(questionRepository, never()).findByCourseId("c2");
    }

    @Test
    void failsSafelyWhenInsufficientQuestions() {
        when(questionRepository.findByCourseId("c1")).thenReturn(List.of(q("1", Question.Difficulty.EASY, "Arrays", 2)));
        var req = new PaperGeneratorService.GeneratePaperRequest();
        req.setQuestionCount(5);

        ApiException ex = assertThrows(ApiException.class, () -> service.generate("c1", req));
        assertEquals("INSUFFICIENT_QUESTIONS", ex.getErrorCode());
    }

    @Test
    void failsWhenDistributionMismatch() {
        when(questionRepository.findByCourseId("c1")).thenReturn(List.of(
                q("1", Question.Difficulty.EASY, "A", 1),
                q("2", Question.Difficulty.MEDIUM, "A", 1)));
        var req = new PaperGeneratorService.GeneratePaperRequest();
        req.setQuestionCount(2);
        req.setEasyCount(1); req.setMediumCount(0); req.setHardCount(0);

        ApiException ex = assertThrows(ApiException.class, () -> service.generate("c1", req));
        assertEquals("INVALID_DISTRIBUTION", ex.getErrorCode());
    }
}
