package com.learnsphere.integration;

import com.learnsphere.ai.DocumentSummary;
import com.learnsphere.ai.UploadedDocument;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AiDocumentAccessIntegrationTest extends ApiIntegrationTestBase {

    private UploadedDocument document(String id, String ownerId) {
        UploadedDocument doc = UploadedDocument.builder()
                .ownerId(ownerId)
                .originalFilename("Notes " + id)
                .status("READY")
                .build();
        doc.setId(id);
        return doc;
    }

    private DocumentSummary summary(String id, String documentId, String ownerId) {
        DocumentSummary summary = DocumentSummary.builder()
                .documentId(documentId)
                .ownerId(ownerId)
                .summary("A summary")
                .keyPoints(List.of("point one"))
                .build();
        summary.setId(id);
        return summary;
    }

    @Test
    void studentListsOnlyOwnDocuments() throws Exception {
        Session student = session(student("u-s1"));
        when(uploadedDocumentRepository.findByOwnerIdOrderByCreatedAtDesc("u-s1"))
                .thenReturn(List.of(document("doc1", "u-s1")));

        mockMvc.perform(bearer(get("/api/v1/ai/documents"), student.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value("doc1"))
                .andExpect(jsonPath("$.data[0].ownerId").value("u-s1"));
    }

    @Test
    void studentCanReadOwnSummary() throws Exception {
        Session student = session(student("u-s2"));
        when(uploadedDocumentRepository.findByIdAndOwnerId("doc1", "u-s2"))
                .thenReturn(Optional.of(document("doc1", "u-s2")));
        when(documentSummaryRepository.findByDocumentId("doc1"))
                .thenReturn(Optional.of(summary("sum1", "doc1", "u-s2")));

        mockMvc.perform(bearer(get("/api/v1/ai/documents/doc1/summary"), student.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.summary").value("A summary"));
    }

    @Test
    void studentCannotAccessAnotherUsersDocument() throws Exception {
        Session student = session(student("u-s3"));

        // Document status: the ownership lookup returns empty -> 404.
        when(uploadedDocumentRepository.findByIdAndOwnerId("doc2", "u-s3")).thenReturn(Optional.empty());
        mockMvc.perform(bearer(get("/api/v1/ai/documents/doc2/status"), student.accessToken()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.errorCode").value("NOT_FOUND"));

        // Summary: same ownership guard.
        when(uploadedDocumentRepository.findByIdAndOwnerId("doc2", "u-s3")).thenReturn(Optional.empty());
        mockMvc.perform(bearer(get("/api/v1/ai/documents/doc2/summary"), student.accessToken()))
                .andExpect(status().isNotFound());

        // Practice questions: the summary belongs to someone else -> 403.
        when(documentSummaryRepository.findByDocumentId("doc2"))
                .thenReturn(Optional.of(summary("sum2", "doc2", "u-s2")));
        mockMvc.perform(bearer(post("/api/v1/ai/documents/doc2/generate-questions"), student.accessToken()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.errorCode").value("FORBIDDEN"));
    }

    @Test
    void aiEndpointsRequireAuthentication() throws Exception {
        mockMvc.perform(get("/api/v1/ai/documents"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.errorCode").value("UNAUTHORIZED"));
    }
}
