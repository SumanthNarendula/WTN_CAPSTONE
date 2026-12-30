package com.learnsphere.common;

import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;

public interface FileStorageService {
    String store(MultipartFile file, String folder);
    InputStream load(String storageKey);
    void delete(String storageKey);
    boolean exists(String storageKey);
}
