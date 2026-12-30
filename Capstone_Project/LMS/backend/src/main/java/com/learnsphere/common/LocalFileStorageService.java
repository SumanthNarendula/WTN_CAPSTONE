package com.learnsphere.common;

import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Service
public class LocalFileStorageService implements FileStorageService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("pdf", "txt", "md", "png", "jpg", "jpeg");

    @Value("${app.storage.local-dir:./uploads}")
    private String localDir;

    @Value("${app.storage.max-file-size-bytes:15728640}")
    private long maxFileSizeBytes;

    private Path rootLocation;

    @PostConstruct
    void init() {
        this.rootLocation = Paths.get(localDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(rootLocation);
        } catch (IOException e) {
            throw new IllegalStateException("Could not initialize file storage directory", e);
        }
    }

    @Override
    public String store(MultipartFile file, String folder) {
        if (file == null || file.isEmpty()) {
            throw ApiException.badRequest("EMPTY_FILE", "Uploaded file is empty.");
        }
        if (file.getSize() > maxFileSizeBytes) {
            throw ApiException.badRequest("FILE_TOO_LARGE", "File exceeds maximum allowed size.");
        }
        String original = file.getOriginalFilename() == null ? "file" : file.getOriginalFilename();
        String ext = extractExtension(original);
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw ApiException.badRequest("UNSUPPORTED_FILE_TYPE",
                    "Unsupported file type '." + ext + "'. Allowed: " + ALLOWED_EXTENSIONS);
        }
        String safeFolder = folder.replaceAll("[^a-zA-Z0-9_-]", "");
        String storageKey = safeFolder + "/" + UUID.randomUUID() + "." + ext;
        Path destination = rootLocation.resolve(storageKey).normalize();
        if (!destination.startsWith(rootLocation)) {
            throw ApiException.badRequest("INVALID_PATH", "Invalid storage path.");
        }
        try {
            Files.createDirectories(destination.getParent());
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, destination, StandardCopyOption.REPLACE_EXISTING);
            }
            return storageKey;
        } catch (IOException e) {
            log.error("Failed to store file {}", storageKey, e);
            throw ApiException.serviceUnavailable("STORAGE_ERROR", "Failed to store uploaded file.");
        }
    }

    @Override
    public InputStream load(String storageKey) {
        Path file = resolveSafe(storageKey);
        if (!Files.exists(file)) {
            throw ApiException.notFound("Stored file not found.");
        }
        try {
            return Files.newInputStream(file);
        } catch (IOException e) {
            throw ApiException.serviceUnavailable("STORAGE_ERROR", "Could not read stored file.");
        }
    }

    @Override
    public void delete(String storageKey) {
        if (storageKey == null || storageKey.isBlank()) return;
        try {
            Files.deleteIfExists(resolveSafe(storageKey));
        } catch (IOException e) {
            log.warn("Failed to delete file {}", storageKey, e);
        }
    }

    @Override
    public boolean exists(String storageKey) {
        return storageKey != null && Files.exists(resolveSafe(storageKey));
    }

    private Path resolveSafe(String storageKey) {
        Path file = rootLocation.resolve(storageKey).normalize();
        if (!file.startsWith(rootLocation)) {
            throw ApiException.badRequest("INVALID_PATH", "Invalid file reference.");
        }
        return file;
    }

    private String extractExtension(String filename) {
        int idx = filename.lastIndexOf('.');
        if (idx < 0 || idx == filename.length() - 1) return "";
        return filename.substring(idx + 1).toLowerCase().replaceAll("[^a-z0-9]", "");
    }
}
