package com.learnsphere.ai;

import com.learnsphere.enrollment.EnrollmentRepository;
import com.learnsphere.lesson.LessonRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RagServiceTest {

    @Mock KnowledgeDocumentRepository knowledgeRepo;
    @Mock EnrollmentRepository enrollmentRepo;
    @Mock LessonRepository lessonRepo;
    @InjectMocks RagService ragService;

    @Test
    void onlyQueriesPrivateNotesOwnedByCurrentUser() {
        when(enrollmentRepo.findByStudentId("user-A")).thenReturn(List.of());
        when(knowledgeRepo.findByScope("PLATFORM")).thenReturn(List.of(
                KnowledgeDocument.builder().title("Guide").scope("PLATFORM").content("LearnSphere exam accessibility guide").build()
        ));
        when(knowledgeRepo.findByScopeAndOwnerId("PRIVATE_NOTE", "user-A")).thenReturn(List.of());

        var results = ragService.retrieveAuthorizedContext("user-A", "exam accessibility", 3);
        assertEquals(1, results.size());
        assertEquals("PLATFORM", results.get(0).scope());
        verify(knowledgeRepo).findByScopeAndOwnerId("PRIVATE_NOTE", "user-A");
        verify(knowledgeRepo, never()).findByScope("PRIVATE_NOTE");
    }
}
