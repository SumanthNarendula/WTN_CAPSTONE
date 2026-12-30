package com.learnsphere.common;

import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

@Slf4j
@Component
public class PdfTextExtractor {

    public String extractText(InputStream inputStream, String contentType, String filename) {
        try {
            byte[] bytes = inputStream.readAllBytes();
            boolean isPdf = (contentType != null && contentType.toLowerCase().contains("pdf"))
                    || (filename != null && filename.toLowerCase().endsWith(".pdf"));
            if (isPdf) {
                try (PDDocument doc = Loader.loadPDF(bytes)) {
                    PDFTextStripper stripper = new PDFTextStripper();
                    String text = stripper.getText(doc);
                    return text == null ? "" : text.replaceAll("[ \\t]+", " ").trim();
                }
            }
            return new String(bytes, StandardCharsets.UTF_8).trim();
        } catch (IOException e) {
            log.error("Failed to extract text from document {}", filename, e);
            throw ApiException.badRequest("TEXT_EXTRACTION_FAILED",
                    "Could not extract text from the uploaded file. Ensure it is a valid, unencrypted PDF or text file.");
        }
    }
}
